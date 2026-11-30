#!/usr/bin/env bash
# Build script for local use (macOS/Linux) and for Cloudflare Workers Builds.
#
#   ./build.sh            lint + build into ./public
#   ./build.sh serve      lint + dev server with live reload (http://127.0.0.1:1111)
#   ./build.sh lint       only check the Markdown math
#
# Dependencies: zola and python3. On macOS: `brew bundle` (see Brewfile).
# On Workers Builds (Linux x86_64, no zola installed) the pinned zola
# release is downloaded instead.
#
# On Workers Builds, WORKERS_CI_BRANCH is set. For any branch other than the
# production branch, the site is built for its preview URL
#   https://<branch>.ethpages.withjannis.dev
# so absolute links point at the preview, not at production.

set -euo pipefail

# Keep in sync with Homebrew's zola (`brew info zola`): local and CI builds
# must use the same version, templates break across Zola minor versions.
ZOLA_VERSION=0.23.6
PRODUCTION_BRANCH=main
PREVIEW_DOMAIN=ethpages.withjannis.dev

cd "$(dirname "$0")"

die() {
    echo "build.sh: $*" >&2
    exit 1
}

# Prints the zola binary to use.
resolve_zola() {
    if command -v zola >/dev/null 2>&1; then
        local found
        found="$(zola --version | awk '{print $2}')"
        if [[ "${found}" != "${ZOLA_VERSION}" ]]; then
            echo "build.sh: warning: zola ${found} installed, site is pinned to ${ZOLA_VERSION}" >&2
            echo "build.sh: (brew upgrade zola, or bump ZOLA_VERSION in build.sh after testing)" >&2
        fi
        echo zola
        return
    fi

    if [[ -x ./zola ]] && ./zola --version | grep -qF "${ZOLA_VERSION}"; then
        echo ./zola
        return
    fi

    case "$(uname -s)-$(uname -m)" in
        Linux-x86_64)
            local tarball="zola-v${ZOLA_VERSION}-x86_64-unknown-linux-gnu.tar.gz"
            curl -fsSL -o "${tarball}" \
                "https://github.com/getzola/zola/releases/download/v${ZOLA_VERSION}/${tarball}" >&2
            # The archive also carries licenses and man pages; take only the binary.
            tar -xzf "${tarball}" zola >&2
            rm -f "${tarball}"
            echo ./zola
            ;;
        Darwin-*)
            die "zola not found. Install the dependencies with: brew bundle"
            ;;
        *)
            die "zola not found and no download for $(uname -s)-$(uname -m); install zola ${ZOLA_VERSION}"
            ;;
    esac
}

lint() {
    if ! command -v python3 >/dev/null 2>&1; then
        if [[ -n "${WORKERS_CI:-}" ]]; then
            echo "build.sh: python3 not available, skipping math lint" >&2
            return
        fi
        die "python3 not found. Install the dependencies with: brew bundle"
    fi
    python3 scripts/lint-math.py content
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
    local cmd="${1:-build}"
    case "${cmd}" in
        lint)
            lint
            ;;
        serve)
            local zola
            zola="$(resolve_zola)"
            lint
            exec "${zola}" serve
            ;;
        build)
            local zola
            zola="$(resolve_zola)"
            lint
            # shellcheck disable=SC2046
            "${zola}" build $(base_url_args)
            ;;
        *)
            die "unknown command '${cmd}' (build, serve, lint)"
            ;;
    esac
}

main "$@"
