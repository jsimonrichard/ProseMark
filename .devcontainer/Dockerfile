# Development toolchain for this repo. The Bun and Playwright versions come from package.json and bun.lock.
# Node's major version matches @types/node in package.json.
FROM docker.io/library/node:24-trixie-slim

# jq is for .claude/gate.sh.
RUN apt-get update && apt-get install -y --no-install-recommends \
        ca-certificates curl git jq unzip \
    && rm -rf /var/lib/apt/lists/*

# Chromium's system libraries need root, so they are installed here; postCreateCommand downloads the browser itself.
COPY package.json bun.lock /tmp/repo/
RUN npm install --global "$(jq -er '.packageManager | select(startswith("bun@"))' /tmp/repo/package.json)" \
    && bun --version \
    && playwright="$(grep -oE '"playwright@[0-9.]+"' /tmp/repo/bun.lock | sort -u | tr -d '"')" \
    && test "$(echo "$playwright" | wc -w)" = 1 \
    && npx --yes "$playwright" install-deps chromium \
    && rm -rf /tmp/repo /root/.npm /var/lib/apt/lists/*
