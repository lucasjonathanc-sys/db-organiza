#!/usr/bin/env bash
# Roda cada teste SQL em paralelo, dentro de uma transação que é desfeita no fim.
cd "$(dirname "$0")/../supabase/tests" || exit 1
URL=${DB_URL:-postgresql://postgres:postgres@127.0.0.1:54322/postgres}
run() { out=$( (echo 'begin;'; cat _base.sql "$1"; echo 'set constraints all immediate; rollback;') | psql "$URL" -qAt -v ON_ERROR_STOP=1 2>&1 >/dev/null); r=$?
  echo "== $1: $(grep -c 'ok - ' <<<"$out") verificações ok"; [ $r -eq 0 ] || { grep -v 'ok - ' <<<"$out"; return 1; }; }
pids=(); for f in [0-9]*.sql; do run "$f" & pids+=($!); done
s=0; for p in "${pids[@]}"; do wait "$p" || s=1; done; exit $s
