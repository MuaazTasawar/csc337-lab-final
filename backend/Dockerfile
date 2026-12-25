FROM rust:1-slim AS build
WORKDIR /app
COPY Cargo.toml Cargo.lock ./
COPY src ./src
RUN cargo build --release --locked

FROM debian:stable-slim
RUN useradd --system app
COPY --from=build /app/target/release/labloan-api /usr/local/bin/labloan-api
USER app
ENV APP_ENV=production PORT=4000
EXPOSE 4000
CMD ["labloan-api"]
