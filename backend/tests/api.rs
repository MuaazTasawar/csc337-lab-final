use axum::{
    Router,
    body::Body,
    http::{Request, StatusCode},
};
use http_body_util::BodyExt;
use labloan_api::{AppState, app};
use serde_json::{Value, json};
use tower::ServiceExt;

async fn call(app: &Router, method: &str, uri: &str, token: Option<&str>, body: Option<Value>) -> (StatusCode, Value) {
    let mut req = Request::builder().method(method).uri(uri);
    if let Some(t) = token {
        req = req.header("authorization", format!("Bearer {t}"));
    }
    let req = match body {
        Some(b) => req.header("content-type", "application/json").body(Body::from(b.to_string())),
        None => req.body(Body::empty()),
    };
    let res = app.clone().oneshot(req.unwrap()).await.unwrap();
    let status = res.status();
    let bytes = res.into_body().collect().await.unwrap().to_bytes();
    (status, serde_json::from_slice(&bytes).unwrap())
}

async fn login(app: &Router, username: &str) -> String {
    let creds = json!({ "username": username, "password": "pass1234" });
    let (status, body) = call(app, "POST", "/api/v1/auth/login", None, Some(creds)).await;
    assert_eq!(status, 200);
    assert!(body["user"].get("password_hash").is_none());
    body["accessToken"].as_str().unwrap().to_owned()
}

fn new_app() -> Router {
    app(AppState::seeded("test-secret"))
}

#[tokio::test]
async fn login_returns_role_and_rejects_bad_password() {
    let app = new_app();
    let creds = json!({ "username": "staff1", "password": "pass1234" });
    let (_, body) = call(&app, "POST", "/api/v1/auth/login", None, Some(creds)).await;
    assert_eq!(body["user"]["role"], "staff");
    for username in ["staff1", "nobody"] {
        let creds = json!({ "username": username, "password": "nope" });
        assert_eq!(call(&app, "POST", "/api/v1/auth/login", None, Some(creds)).await.0, 401);
    }
}

#[tokio::test]
async fn resources_are_public_paged_and_searchable() {
    let app = new_app();
    let (status, body) = call(&app, "GET", "/api/v1/resources?page=2&limit=6", None, None).await;
    assert_eq!(status, 200);
    assert_eq!(body["meta"], json!({ "page": 2, "limit": 6, "total": 16, "totalPages": 3 }));
    assert_eq!(body["data"][0]["id"], 7);
    let (_, body) = call(&app, "GET", "/api/v1/resources?q=OSCILLO", None, None).await;
    assert_eq!(body["meta"]["total"], 2);
    assert_eq!(call(&app, "GET", "/api/v1/resources?page=0", None, None).await.0, 422);
    assert_eq!(call(&app, "GET", "/api/v1/resources/999", None, None).await.0, 404);
    assert_eq!(call(&app, "GET", "/api/v1/resources/abc", None, None).await.0, 404);
}

#[tokio::test]
async fn booking_rules() {
    let app = new_app();
    let (student, staff) = (login(&app, "student1").await, login(&app, "staff1").await);
    let uri = "/api/v1/bookings";
    let want = |q: i64| Some(json!({ "resourceId": 4, "quantity": q }));

    assert_eq!(call(&app, "POST", uri, None, want(1)).await.0, 401);
    assert_eq!(call(&app, "POST", uri, Some(&staff), want(1)).await.0, 403);
    assert_eq!(call(&app, "POST", uri, Some(&student), want(0)).await.0, 422);
    assert_eq!(call(&app, "POST", uri, Some(&student), Some(json!({}))).await.0, 422);
    assert_eq!(call(&app, "POST", uri, Some(&student), want(2)).await.0, 201);

    let (status, body) = call(&app, "POST", uri, Some(&student), want(2)).await;
    assert_eq!(status, 409);
    assert_eq!(
        body["error"]["message"],
        "Not enough units left: you asked for 2, but 1 of 3 is available."
    );

    let (_, mine) = call(&app, "GET", "/api/v1/bookings/mine", Some(&student), None).await;
    assert_eq!(mine["data"].as_array().unwrap().len(), 1);
    let other = login(&app, "student2").await;
    let (_, theirs) = call(&app, "GET", "/api/v1/bookings/mine", Some(&other), None).await;
    assert_eq!(theirs["data"], json!([]));
}

#[tokio::test]
async fn status_only_moves_forward_and_returns_units() {
    let app = new_app();
    let (student, staff) = (login(&app, "student1").await, login(&app, "staff1").await);
    call(&app, "POST", "/api/v1/bookings", Some(&student), Some(json!({ "resourceId": 4, "quantity": 3 }))).await;
    let uri = "/api/v1/bookings/1/status";
    let to = |s: &str| Some(json!({ "status": s }));

    assert_eq!(call(&app, "PATCH", uri, Some(&student), to("confirmed")).await.0, 403);
    assert_eq!(call(&app, "PATCH", uri, Some(&staff), to("completed")).await.0, 409);
    assert_eq!(call(&app, "PATCH", uri, Some(&staff), to("confirmed")).await.0, 200);
    assert_eq!(call(&app, "PATCH", uri, Some(&staff), to("pending")).await.0, 409);
    assert_eq!(call(&app, "PATCH", uri, Some(&staff), to("lost")).await.0, 422);
    let left = async || call(&app, "GET", "/api/v1/resources/4", None, None).await.1["data"]["availableQuantity"].clone();
    assert_eq!(left().await, 0);
    assert_eq!(call(&app, "PATCH", uri, Some(&staff), to("completed")).await.0, 200);
    assert_eq!(left().await, 3);
}

#[tokio::test(flavor = "multi_thread", worker_threads = 4)]
async fn racing_for_the_last_unit_has_one_winner() {
    let app = new_app();
    let token = login(&app, "student1").await;
    // Resource 10 has a single unit.
    let tasks: Vec<_> = (0..8)
        .map(|_| {
            let (app, token) = (app.clone(), token.clone());
            tokio::spawn(async move {
                call(&app, "POST", "/api/v1/bookings", Some(&token), Some(json!({ "resourceId": 10, "quantity": 1 }))).await.0
            })
        })
        .collect();
    let mut created = 0;
    for t in tasks {
        match t.await.unwrap().as_u16() {
            201 => created += 1,
            other => assert_eq!(other, 409),
        }
    }
    assert_eq!(created, 1);
}
