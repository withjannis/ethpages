#!/usr/bin/env bash
# Build script used by Cloudflare Workers Builds (see wrangler.toml) and locally.
#
#   ./build.sh            build into ./public
#   ./build.sh serve      local dev server (zola serve)
#
# On Workers Builds, WORKERS_CI_BRANCH is set. For any branch other than the
# production branch, the site is built for its preview URL
#   https://<branch>.ethpages.withjannis.dev
# so absolute links point at the preview, not at production.

set -euo pipefail

ZOLA_VERSION=0.22.1
PRODUCTION_BRANCH=main
PREVIEW_DOMAIN=ethpages.withjannis.dev

fetch_zola() {
    if [[ -x ./zola ]] && ./zola --version | grep -q "${ZOLA_VERSION}"; then
        return
    fi
    local tarball="zola-v${ZOLA_VERSION}-x86_64-unknown-linux-gnu.tar.gz"
    curl -fsSL -o "${tarball}" \
        "https://github.com/getzola/zola/releases/download/v${ZOLA_VERSION}/${tarball}"
    tar -xzf "${tarball}"
    rm -f "${tarball}"
}

base_url_args() {
    local branch="${WORKERS_CI_BRANCH:-}"
    if [[ -n "${BASE_URL:-}" ]]; then
        echo "--base-url ${BASE_URL}"
    elif [[ -n "${branch}" && "${branch}" != "${PRODUCTION_BRANCH}" ]]; then
        # Same normalisation Cloudflare applies to preview names:
        # lowercase, everything outside [a-z0-9] becomes '-'.
        local slug
        slug="$(printf '%s' "${branch}" | tr '[:upper:]' '[:lower:]' | sed 's/[^a-z0-9]/-/g')"
        echo "--base-url https://${slug}.${PREVIEW_DOMAIN}"
    fi
}

main() {
    fetch_zola

    if [[ "${1:-}" == "serve" ]]; then
        exec ./zola serve
    fi

    if command -v python3 >/dev/null; then
        python3 scripts/lint-math.py content
    fi

    # shellcheck disable=SC2046
    ./zola build $(base_url_args)
}

main "$@"
