mod error;
mod seed;
pub mod store;

use std::{env, sync::Arc, time::Instant};

use axum::{
    Json, Router,
    extract::{FromRequestParts, Path, Query, Request, State, rejection::JsonRejection},
    http::{HeaderValue, StatusCode, header::AUTHORIZATION, request::Parts},
    middleware::{self, Next},
    response::Response,
    routing::{get, patch, post},
};
use chrono::Utc;
use jsonwebtoken::{DecodingKey, EncodingKey, Header, Validation, decode, encode};
use serde::{Deserialize, Serialize};
use serde_json::{Value, json};
use tracing_subscriber::EnvFilter;

use error::ApiError;
use store::{Role, Status, Store};

const TOKEN_HOURS: i64 = 8;
const MAX_LIMIT: usize = 50;

#[derive(Clone)]
pub struct AppState(Arc<Shared>);

struct Shared {
    store: Store,
    encoding: EncodingKey,
    decoding: DecodingKey,
    /// Compared against when the username is unknown, so both failures take the same time.
    dummy_hash: String,
    started: Instant,
}

/// One JSON object per line on stdout.
pub fn init_logging() {
    tracing_subscriber::fmt()
        .json()
        .flatten_event(true)
        .with_target(false)
        .with_env_filter(EnvFilter::try_from_default_env().unwrap_or_else(|_| "info".into()))
        .init();
}

impl AppState {
    pub fn from_env() -> Self {
        let production = env::var("APP_ENV").is_ok_and(|v| v == "production");
        let secret = match env::var("JWT_SECRET") {
            Ok(s) if !s.is_empty() => s,
            // Never fall back to a known secret in production.
            _ if production => panic!("JWT_SECRET must be set in production"),
            _ => "dev-only-secret".to_owned(),
        };
        Self::seeded(&secret)
    }

    pub fn seeded(secret: &str) -> Self {
        let store = Store::seeded();
        let dummy_hash = store.user_by_username("student1").map(|u| u.password_hash).unwrap_or_default();
        Self(Arc::new(Shared {
            store,
            encoding: EncodingKey::from_secret(secret.as_bytes()),
            decoding: DecodingKey::from_secret(secret.as_bytes()),
            dummy_hash,
            started: Instant::now(),
        }))
    }
}

pub fn app(state: AppState) -> Router {
    let v1 = Router::new()
        .route("/auth/login", post(login))
        .route("/resources", get(list_resources))
        .route("/resources/{id}", get(get_resource))
        .route("/bookings", post(create_booking).get(all_bookings))
        .route("/bookings/mine", get(my_bookings))
        .route("/bookings/{id}/status", patch(change_status));

    Router::new()
        .route("/health", get(health))
        .nest("/api/v1", v1)
        .fallback(async || ApiError::not_found("Route not found"))
        .layer(middleware::from_fn(log_request))
        .with_state(state)
}

/// Reuses the caller's x-correlation-id so frontend and API log lines can be joined.
async fn log_request(req: Request, next: Next) -> Response {
    let id = req.headers().get("x-correlation-id").and_then(|v| v.to_str().ok()).unwrap_or("none").to_owned();
    let (method, path, start) = (req.method().clone(), req.uri().path().to_owned(), Instant::now());
    let mut res = next.run(req).await;
    tracing::info!(correlationId = %id, %method, path, status = res.status().as_u16(), ms = start.elapsed().as_millis() as u64, "api request");
    if let Ok(v) = HeaderValue::from_str(&id) {
        res.headers_mut().insert("x-correlation-id", v);
    }
    res
}

// ---------- auth ----------

#[derive(Serialize, Deserialize)]
struct Claims {
    sub: String,
    role: Role,
    exp: i64,
}

struct Actor {
    id: u32,
    role: Role,
}

impl Actor {
    fn require(&self, role: Role) -> Result<(), ApiError> {
        if self.role == role {
            return Ok(());
        }
        Err(ApiError::forbidden(match role {
            Role::Student => "Only students can do this",
            Role::Staff => "Only staff can do this",
        }))
    }
}

impl FromRequestParts<AppState> for Actor {
    type Rejection = ApiError;

    async fn from_request_parts(parts: &mut Parts, state: &AppState) -> Result<Self, ApiError> {
        let token = parts
            .headers
            .get(AUTHORIZATION)
            .and_then(|v| v.to_str().ok())
            .and_then(|v| v.strip_prefix("Bearer "))
            .ok_or_else(|| ApiError::unauthorized("Missing bearer token"))?;
        let bad = || ApiError::unauthorized("Invalid or expired token");
        let claims = decode::<Claims>(token, &state.0.decoding, &Validation::default()).map_err(|_| bad())?.claims;
        Ok(Self { id: claims.sub.parse().map_err(|_| bad())?, role: claims.role })
    }
}

#[derive(Deserialize)]
struct LoginBody {
    username: String,
    password: String,
}

type JsonBody<T> = Result<Json<T>, JsonRejection>;

fn body<T>(b: JsonBody<T>) -> Result<T, ApiError> {
    b.map(|Json(v)| v).map_err(|e| ApiError::invalid("body", e.body_text()))
}

async fn login(State(s): State<AppState>, b: JsonBody<LoginBody>) -> Result<Json<Value>, ApiError> {
    let LoginBody { username, password } = body(b)?;
    let user = s.0.store.user_by_username(username.trim());
    let hash = user.as_ref().map_or(s.0.dummy_hash.clone(), |u| u.password_hash.clone());
    // bcrypt is slow on purpose, so keep it off the async threads.
    let ok = tokio::task::spawn_blocking(move || bcrypt::verify(password, &hash).unwrap_or(false))
        .await
        .unwrap_or(false);
    let user = user.filter(|_| ok).ok_or_else(|| ApiError::unauthorized("Wrong username or password"))?;
    let claims = Claims {
        sub: user.id.to_string(),
        role: user.role,
        exp: (Utc::now() + chrono::Duration::hours(TOKEN_HOURS)).timestamp(),
    };
    let token = encode(&Header::default(), &claims, &s.0.encoding)
        .map_err(|_| ApiError::unauthorized("Could not create a token"))?;
    Ok(Json(json!({ "accessToken": token, "user": user })))
}

// ---------- resources ----------

#[derive(Deserialize)]
struct ListQuery {
    page: Option<String>,
    limit: Option<String>,
    #[serde(default)]
    q: String,
}

fn positive(field: &str, v: Option<String>, default: usize) -> Result<usize, ApiError> {
    match v {
        None => Ok(default),
        Some(s) => s
            .parse()
            .ok()
            .filter(|n| *n >= 1)
            .ok_or_else(|| ApiError::invalid(field, format!("{field} must be a whole number of 1 or more"))),
    }
}

async fn list_resources(State(s): State<AppState>, Query(q): Query<ListQuery>) -> Result<Json<Value>, ApiError> {
    let page = positive("page", q.page, 1)?;
    let limit = positive("limit", q.limit, 10)?.min(MAX_LIMIT);
    let (data, total) = s.0.store.search(&q.q, page, limit);
    let meta = json!({ "page": page, "limit": limit, "total": total, "totalPages": total.div_ceil(limit) });
    Ok(Json(json!({ "data": data, "meta": meta })))
}

async fn get_resource(State(s): State<AppState>, Path(id): Path<String>) -> Result<Json<Value>, ApiError> {
    let found = id.parse().ok().and_then(|id| s.0.store.resource(id));
    let r = found.ok_or_else(|| ApiError::not_found("Equipment not found"))?;
    Ok(Json(json!({ "data": r })))
}

// ---------- bookings ----------

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct BookingBody {
    resource_id: u32,
    quantity: i64,
}

async fn create_booking(
    State(s): State<AppState>,
    actor: Actor,
    b: JsonBody<BookingBody>,
) -> Result<(StatusCode, Json<Value>), ApiError> {
    actor.require(Role::Student)?;
    let b = body(b)?;
    let quantity = u32::try_from(b.quantity)
        .ok()
        .filter(|q| (1..=1000).contains(q))
        .ok_or_else(|| ApiError::invalid("quantity", "Quantity must be between 1 and 1000"))?;
    let booking = s.0.store.book(actor.id, b.resource_id, quantity)?;
    Ok((StatusCode::CREATED, Json(json!({ "data": booking }))))
}

async fn my_bookings(State(s): State<AppState>, actor: Actor) -> Result<Json<Value>, ApiError> {
    actor.require(Role::Student)?;
    Ok(Json(json!({ "data": s.0.store.bookings(Some(actor.id)) })))
}

/// Not in the exam's table: carried over from the midterm (rule 3) because /staff needs a list to act on.
async fn all_bookings(State(s): State<AppState>, actor: Actor) -> Result<Json<Value>, ApiError> {
    actor.require(Role::Staff)?;
    Ok(Json(json!({ "data": s.0.store.bookings(None) })))
}

#[derive(Deserialize)]
struct StatusBody {
    status: Status,
}

async fn change_status(
    State(s): State<AppState>,
    actor: Actor,
    Path(id): Path<String>,
    b: JsonBody<StatusBody>,
) -> Result<Json<Value>, ApiError> {
    actor.require(Role::Staff)?;
    let id = id.parse().map_err(|_| ApiError::not_found("Loan not found"))?;
    Ok(Json(json!({ "data": s.0.store.change_status(id, body(b)?.status)? })))
}

async fn health(State(s): State<AppState>) -> Json<Value> {
    Json(json!({ "status": "ok", "uptime": s.0.started.elapsed().as_secs() }))
}
