#!/usr/bin/env bash
# Managed by Foundation (kit/deploy) — do not edit in the project.
# Runs on the GitHub runner: uploads the release, then runs scripts/deploy-server.sh on the server.
# Usage: deploy-remote.sh release.tar.gz
set -euo pipefail

archive="$1"
fail() { echo "::error::$*"; exit 1; }
for name in VPS_HOST VPS_USER VPS_SSH_KEY VPS_KNOWN_HOSTS DEPLOY_PATH; do
    [ -n "${!name:-}" ] || fail "missing repository secret: $name"
done
# It ends up in a remote command line: only plain characters.
[[ "$DEPLOY_PATH" =~ ^(/[A-Za-z0-9_][A-Za-z0-9._-]*){2,}/?$ ]] || fail "DEPLOY_PATH must be an absolute path, e.g. /home/user/htdocs/example.com"

umask 077
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
printf '%s\n' "$VPS_SSH_KEY" | tr -d '\r' > "$work/key"
printf '%s\n' "$VPS_KNOWN_HOSTS" | tr -d '\r' > "$work/known_hosts"
# ConnectionAttempts: a timeout now and then must not fail a deploy.
remote() {
    ssh -i "$work/key" -o IdentitiesOnly=yes -o BatchMode=yes -o StrictHostKeyChecking=yes -o UserKnownHostsFile="$work/known_hosts" \
        -o ConnectTimeout=20 -o ConnectionAttempts=5 -o ServerAliveInterval=15 -p "${VPS_PORT:-22}" "$VPS_USER@$VPS_HOST" "$@"
}

# The private MS-Connect client at the pinned commit. Without it only the sign-in through MS is missing.
if [ -n "${MS_CONNECT_REF:-}" ]; then
    printf '%s\n' "${MS_CONNECT_KEY:-}" | tr -d '\r' > "$work/ms-key"
    # GitHub's own host key, from https://api.github.com/meta
    echo "github.com ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIOMqqnkVzrm0SdG6UOoqKLsabgH5C9okWi0dh2l9GKJl" > "$work/github_hosts"
    git init -q --object-format=sha256 "$work/ms-connect"
    if GIT_SSH_COMMAND="ssh -i $work/ms-key -o IdentitiesOnly=yes -o BatchMode=yes -o StrictHostKeyChecking=yes -o UserKnownHostsFile=$work/github_hosts" \
        git -C "$work/ms-connect" fetch -q --depth 1 "${MS_CONNECT_REPO:-git@github.com:moaz-sabri/MS-Connect.git}" "$MS_CONNECT_REF"; then
        git -C "$work/ms-connect" checkout -q FETCH_HEAD
        mkdir -p "$work/add/private/ms-connect"
        cp -r "$work/ms-connect/src" "$work/add/private/ms-connect/src"
        chmod -R u=rwX,go=rX "$work/add"
        gzip -dc "$archive" > "$work/release.tar"
        tar -rf "$work/release.tar" -C "$work/add" ./private
        gzip "$work/release.tar"
        archive="$work/release.tar.gz"
        echo "✓ MS-Connect ${MS_CONNECT_REF:0:7}"
    else
        echo "::warning::MS-Connect was not fetched (secret MS_CONNECT_KEY): deployed without it"
    fi
fi

# Unique for every run; /api/health (static sites: /health.json) shows it.
release="${DEPLOY_SHA:0:7}-$GITHUB_RUN_ID-$GITHUB_RUN_ATTEMPT"
remote "umask 077 && mkdir -p ~/.deploy-incoming && cat > ~/.deploy-incoming/$release.tar.gz" < "$archive"
echo "✓ uploaded"
remote bash -s -- "${DEPLOY_PATH%/}" "$release" "$DEPLOY_SHA" "$GITHUB_RUN_NUMBER" "$GITHUB_RUN_ID" < scripts/deploy-server.sh
