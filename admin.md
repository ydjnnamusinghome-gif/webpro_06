# 管理者向け仕様書

授業科目管理・食堂メニュー・ほしい物リストの3システムを動かすための手順をまとめる．

## 1. 必要なもの
- Node.js（v22.24.0 で動作を確認）と npm
- Git

## 2. インストール方法
```
git clone https://github.com/ydjnnamusinghome-gif/webpro_06.git
cd webpro_06
npm install
```
`npm install` で，`package.json` に書かれた Express と EJS が `node_modules` に入る．

## 3. 起動方法
```
npm start
```
`Example app listening on port 8080!` と表示されたら起動している．ブラウザで次のURLを開く．

システム | URL
-|-
授業科目管理 | http://localhost:8080/courses
食堂メニュー | http://localhost:8080/menu
ほしい物リスト | http://localhost:8080/wishlist

## 4. 起動できない場合
表示されるメッセージ | 原因 | 対処
-|-|-
`Error: Cannot find module 'express'` | `npm install` をしていない | `npm install` を実行する
`Error: listen EADDRINUSE: address already in use :::8080` | ポート8080を別のプログラムが使っている | 前に起動したサーバを Ctrl+C で止める．どこで動いているかわからない場合は `lsof -i :8080` でプロセス番号を調べ，`kill プロセス番号` で止める
`command not found: npm` | Node.js が入っていない | Node.js をインストールする

## 5. 終了方法
サーバを起動したターミナルで Ctrl+C を押す．

## 6. 分かっている不具合
- データはサーバの変数に記録しているため，サーバを終了すると追加・編集・削除した内容はすべて失われ，初期データに戻る．
- URLの番号は配列の添字なので，削除すると後ろのデータの番号が1つずつずれる．別のタブで開いていた詳細・編集ページから操作すると，意図しない別のデータを編集・削除することがある．
- 「データが見つかりません」「入力が正しくありません」のページは文字だけの簡単なページで，ブラウザの戻るボタンで戻る必要がある．
- `app5.js` には授業の練習用のページ（`/keiyo2`，`/janken` など）も含まれており，同じサーバで動く．
