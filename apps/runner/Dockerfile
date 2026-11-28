# syntax=docker/dockerfile:1
# Blueprint LLD runner: compiles, runs and tests learner Java in sandboxed child JVMs.
# Build from the repository root: docker build -f apps/runner/Dockerfile .

FROM eclipse-temurin:21-jdk AS build
WORKDIR /src
COPY gradlew ./
COPY gradle ./gradle
COPY apps/runner ./apps/runner
RUN chmod +x gradlew && ./gradlew --no-daemon -p apps/runner installDist

FROM eclipse-temurin:21-jdk
# setpriv (util-linux) switches child JVMs to the unprivileged sandbox user.
RUN if ! command -v setpriv >/dev/null; then \
      apt-get update && apt-get install -y --no-install-recommends util-linux && rm -rf /var/lib/apt/lists/*; \
    fi \
 && groupadd --system --gid 10002 sandbox \
 && useradd --system --uid 10002 --gid sandbox --home-dir /nonexistent --no-create-home \
      --shell /usr/sbin/nologin sandbox
COPY --from=build /src/apps/runner/build/install/runner /opt/runner
# The service starts as root with only SETUID, SETGID and KILL (see docker-compose.yml) and runs
# every child JVM as "sandbox". Only /tmp is written, so the container can run read-only.
# It listens on 8787, or on PORT when a hosting platform (Railway, Render, Cloud Run) sets one.
ENV RUNNER_HOST=0.0.0.0 \
    RUNNER_SANDBOX_USER=sandbox \
    RUNNER_WORK_DIR=/tmp/blueprint-runner
EXPOSE 8787
ENTRYPOINT ["/opt/runner/bin/runner"]
