use std::{env, net::SocketAddr};

use labloan_api::{AppState, app, init_logging};

/// Long-running server: local work, tests and Docker. `api/index.rs` is the Vercel entry point.
#[tokio::main]
async fn main() {
    init_logging();
    let port: u16 = env::var("PORT").ok().and_then(|p| p.parse().ok()).unwrap_or(4000);
    let addr = SocketAddr::from(([0, 0, 0, 0], port));
    let listener = tokio::net::TcpListener::bind(addr).await.expect("port is already in use");
    tracing::info!(%addr, "api listening");
    axum::serve(listener, app(AppState::from_env()))
        .with_graceful_shutdown(async {
            let _ = tokio::signal::ctrl_c().await;
        })
        .await
        .expect("server error");
}
