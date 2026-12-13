#!/usr/bin/env bash
# gh stack が無ければ入れる。失敗してもセッションは止めない。
command -v gh >/dev/null 2>&1 || exit 0
gh stack --help >/dev/null 2>&1 && exit 0
gh extension install github/gh-stack >/dev/null 2>&1 \
  && echo "gh-stack extension installed" \
  || echo "gh-stack extension could not be installed; run: gh extension install github/gh-stack" >&2
exit 0
