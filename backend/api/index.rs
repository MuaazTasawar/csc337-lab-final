use labloan_api::{AppState, app, init_logging};
use tower::ServiceBuilder;
use vercel_runtime::{Error, axum::VercelLayer};

/// The same API as `src/main.rs`, run as a Vercel Function. `vercel.json` sends every path here.
#[tokio::main]
async fn main() -> Result<(), Error> {
    init_logging();
    let api = ServiceBuilder::new().layer(VercelLayer::new()).service(app(AppState::from_env()));
    vercel_runtime::run(api).await
}
