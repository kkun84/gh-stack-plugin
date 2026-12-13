---
description: 現在の作業を、レビューしやすいスタックPRに分割する
argument-hint: "[分割の方針]"
---
gh-stackスキルに従い、今の変更をスタックPRに分割する。方針: $ARGUMENTS

1. `gh stack view --json` と `git status` で現状を確かめる。
2. 層の切り方を先に提案し、ユーザーの同意を得てから `gh stack init <branch>...` を実行する。
3. 土台になる変更を下の層、それに依存する変更を上の層に置く。
4. 各層でcommitしたら、`gh stack submit --auto` は同意を得てから実行する。
