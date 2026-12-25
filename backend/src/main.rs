use std::{env, net::SocketAddr};

use labloan_api::{AppState, app};
use tracing_subscriber::EnvFilter;

#[tokio::main]
async fn main() {
    tracing_subscriber::fmt()
        .json()
        .flatten_event(true)
        .with_target(false)
        .with_env_filter(EnvFilter::try_from_default_env().unwrap_or_else(|_| "info".into()))
        .init();

    let production = env::var("APP_ENV").is_ok_and(|v| v == "production");
    let secret = match env::var("JWT_SECRET") {
        Ok(s) if !s.is_empty() => s,
        // Never fall back to a known secret in production.
        _ if production => panic!("JWT_SECRET must be set in production"),
        _ => "dev-only-secret".to_owned(),
    };
    let port: u16 = env::var("PORT").ok().and_then(|p| p.parse().ok()).unwrap_or(4000);

    let addr = SocketAddr::from(([0, 0, 0, 0], port));
    let listener = tokio::net::TcpListener::bind(addr).await.expect("port is already in use");
    tracing::info!(%addr, "api listening");
    axum::serve(listener, app(AppState::seeded(&secret)))
        .with_graceful_shutdown(async {
            let _ = tokio::signal::ctrl_c().await;
        })
        .await
        .expect("server error");
}
