#!/usr/bin/env bash
# Managed by Foundation (kit/deploy) — do not edit in the project.
# Runs on the server, sent over SSH by scripts/deploy-remote.sh: puts the uploaded release into the site folder.
# Usage: deploy-server.sh SITE RELEASE COMMIT NUMBER RUN_ID
#
# Replaced: what the package has. Never touched: .env, storage/, public/uploads and every other file.
# The replaced files of the last 5 deploys are in ~/.deploy/<site>/backups, outside the web.
set -euo pipefail

main() {
    local site="$1" release="$2" commit="$3" number="$4" run_id="$5"
    local package="$HOME/.deploy-incoming/$release.tar.gz" state stage backup item old stamp
    state="$HOME/.deploy/$(basename "$site")"
    stamp="$(date -u +%Y%m%d%H%M%S)-${commit:0:7}"
    stage="$state/new-$stamp" backup="$state/backups/$stamp"
    umask 022
    [ -d "$site" ] || { echo "::error::DEPLOY_PATH does not exist on the server"; exit 1; }

    (umask 077; mkdir -p "$state/backups")
    mkdir -p "$stage" "$backup"
    tar -xzf "$package" -C "$stage" --no-same-owner
    rm -f "$package"
    echo "✓ package extracted"

    # Which deploy this is. PHP answers it in /api/health, a static site as a file.
    local marker=health.json
    if [ -f "$stage/public/index.php" ]; then marker=release.json; fi
    printf '{"release":"%s","number":"%s","commit":"%s","run_id":"%s","deployed_at":"%s"}\n' \
        "$release" "$number" "$commit" "$run_id" "$(date -u +%Y-%m-%dT%H:%M:%SZ)" > "$stage/$marker"

    if [ "$marker" = release.json ]; then
        mkdir -p "$site"/storage/{cache,logs,db,uploads} "$site/public/uploads"
        for item in storage/.htaccess public/uploads/.htaccess; do
            if [ -f "$stage/$item" ] && [ ! -e "$site/$item" ]; then cp "$stage/$item" "$site/$item"; fi
        done
    fi
    # As root: the files belong to the owner of the site, not to root.
    if [ "$(id -u)" = 0 ]; then
        chown -R --reference="$site" "$stage"
        if [ "$marker" = release.json ]; then chown --reference="$site" "$site"/storage "$site"/storage/{cache,logs,db,uploads} "$site"/public "$site"/public/uploads; fi
    fi

    # public/ is replaced piece by piece, because uploads/ stays.
    { find "$stage" -mindepth 1 -maxdepth 1 ! -name .env ! -name storage ! -name public -printf '%f\n'
      if [ -d "$stage/public" ]; then find "$stage/public" -mindepth 1 -maxdepth 1 ! -name uploads -printf 'public/%f\n'; fi
    } > "$state/items"
    while IFS= read -r item; do
        mkdir -p "$(dirname "$backup/$item")"
        if [ -e "$site/$item" ]; then mv -T "$site/$item" "$backup/$item"; fi
        mv -T "$stage/$item" "$site/$item"
    done < "$state/items"
    rm -rf "$stage"
    echo "✓ files activated"

    if [ "$marker" = release.json ]; then
        # Compiled templates never outlive the code that wrote them.
        find "$site/templates" -type f -exec touch {} +
        find "$site/storage/cache" -mindepth 1 ! -name .gitkeep -delete 2>/dev/null || true
        # Builds an empty database; one with tables is never changed.
        if [ -f "$site/.env" ] && [ "$(id -u)" != 0 ]; then
            (cd "$site" && { php bin/console db:status || php bin/console db:install; }) </dev/null || echo "::warning::database: see the lines above"
        fi
    fi
    find "$state/backups" -mindepth 1 -maxdepth 1 -type d -printf '%f\n' | LC_ALL=C sort -r | tail -n +6 | while IFS= read -r old; do
        rm -rf "${state:?}/backups/$old"
    done
    echo "::notice::deployed: release $release, number $number"
}
# On the last line: bash has read the whole script from SSH before it runs anything.
main "$@"
