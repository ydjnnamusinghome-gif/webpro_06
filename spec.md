# 開発者向け仕様書（仮）

授業科目管理・食堂メニュー・ほしい物リストの3システムの開発者向け仕様書．
「**未定**」と書いた箇所は今後決める．

## 1. 共通事項

### 1.1 動作環境
- Node.js，Express，EJSで動作する．
- `app5.js` で起動し（`npm start`），ポート8080で待ち受ける．`app5.js` には授業の練習用のルート（keiyo2 など）も含まれる．
- データはサーバの変数（配列）に記録する．サーバを終了するとデータは初期状態に戻る．

### 1.2 HTTPメソッドとリソース名
3システムは同じリソース名とページ遷移に統一する．`<base>` は各システムのリソース名に置き換える．

機能 | 表示・フォーム | 実際の処理
-|-|-
一覧 | GET `/<base>` | -
新規登録 | GET `/<base>/create` | POST `/<base>`
詳細表示 | GET `/<base>/:number` | -
編集・更新 | GET `/<base>/edit/:number` | POST `/<base>/update/:number`
削除 | GET `/<base>/delete/:number`（確認画面） | POST `/<base>/delete/:number`

システム | `<base>`
-|-
授業科目管理 | `courses`
食堂メニュー | `menu`
ほしい物リスト | `wishlist`

`:number` はデータの**配列の添字（0始まり）**であり，データの `id` とは異なる．
`/<base>/create` は `/<base>/:number` より前に定義する（逆にすると `create` が `:number` に一致する）．

削除の前に確認画面を挟む．確認画面で「削除する」を押したときだけ削除し，「やめる」を押したときは詳細へ戻る．

### 1.3 ページ遷移図

```mermaid
stateDiagram-v2
state "一覧 GET /<base>" as list
state "新規登録 GET /<base>/create" as create
state "新規登録フォーム（ファイル名は未定）" as newform
state "新規登録処理 POST /<base>" as insert
state "詳細表示 GET /<base>/:number" as detail
state "編集 GET /<base>/edit/:number" as edit
state "更新処理 POST /<base>/update/:number" as update
state "削除確認 GET /<base>/delete/:number" as confirm
state "削除処理 POST /<base>/delete/:number" as delete

[*] --> list
list --> create : 追加
create --> newform : リダイレクト
newform --> insert : 登録
insert --> list : リダイレクト
newform --> list : 一覧に戻る
list --> detail : 名前をクリック
detail --> edit : 編集
edit --> update : 登録
update --> list : リダイレクト
edit --> list : 一覧に戻る
detail --> confirm : 削除
confirm --> delete : 削除する
confirm --> detail : やめる
delete --> list : リダイレクト
detail --> list : 一覧に戻る
```

一覧から詳細へ移るときにクリックする項目はシステムごとに異なる（各システムの節を参照）．

### 1.4 リソース名ごとの機能の詳細

リソース名 | 受け取るパラメータ | 処理 | 応答
-|-|-|-
GET `/<base>` | なし | なし | 一覧を表示
GET `/<base>/create` | なし | なし | 新規登録フォームを表示
POST `/<base>` | リクエストボディ（各項目） | 新しいidを付けて配列の末尾に追加 | `/<base>` へリダイレクト
GET `/<base>/:number` | パスパラメータ `number` | なし | 詳細を表示
GET `/<base>/edit/:number` | パスパラメータ `number` | なし | 編集フォームを表示
POST `/<base>/update/:number` | パスパラメータ `number`，リクエストボディ（各項目） | 添字 `number` のデータを書き換える | `/<base>` へリダイレクト
GET `/<base>/delete/:number` | パスパラメータ `number` | なし | 削除確認画面を表示
POST `/<base>/delete/:number` | パスパラメータ `number` | 添字 `number` のデータを削除する | `/<base>` へリダイレクト

- テンプレート・HTMLのファイル名は**未定**．
- リクエストボディの値は文字列なので，数値の項目は `Number()` で数値に変換して記録する．変換結果が `NaN` の場合，またはデータ構造の表に範囲を書いた項目（時限，評価，優先度）が範囲外の場合は，登録・更新せず，入力が正しくないことを伝えるページを表示する．
- チェックボックス（課題の `submitted`）はチェックがないと値が送られないため，値が `"on"` なら `true`，それ以外は `false` として記録する．
- `number` が「0以上・配列の長さ未満の整数」でない場合は，「データが見つかりません」というページをステータス404で表示する．この判定は詳細・編集・更新・削除確認・削除のすべてのルートで行う．
- 新しいidはシステムごとのカウンタ変数で決める．カウンタの初期値は初期データのidの最大値＋1とし，新規登録のたびにその値をidに使ってから1増やす．削除してもカウンタは戻さないので，同じidが再び使われることはない．

## 2. 授業科目管理（`courses`）

### 2.1 概要
**未定**

### 2.2 データ構造

#### 科目
項目名 | 型 | 内容
-|-|-
id | 数値 | 科目ID
name | 文字列 | 科目名
teacher | 文字列 | 担当教員
day | 文字列 | 曜日（月〜金）
period | 数値 | 時限（1〜10）
credit | 数値 | 単位数
room | 文字列 | 教室

#### 課題
項目名 | 型 | 内容
-|-|-
id | 数値 | 課題ID
course_id | 数値 | どの科目の課題か（科目の `id` と対応）
title | 文字列 | 課題名
deadline | 文字列 | 締切（`YYYY-MM-DD` の形式．入力欄は `type="date"`）
submitted | 真偽値 | 提出済みか（true / false）

### 2.3 一覧と詳細
- 一覧の表示項目：科目名，曜日，時限．
- 一覧で**科目名**をクリックすると詳細へ移る．
- 詳細には科目の全項目と，`course_id` が一致する課題の一覧を表示する．

### 2.4 統一できない部分とその理由
科目のほかに課題というデータがあり，課題の追加・編集・削除は他の2システムにない操作である．
統一できない理由は**未定**．

- 課題のリソース名は `assignments` とし，1.2の表と同じ形のURL（`/assignments/create`，`/assignments/edit/:number` など）を使う．どの科目の課題かは，フォームで受け取る `course_id` で決める．
- 課題の追加は科目の詳細ページから行い，`course_id` はフォームの隠し項目（`type="hidden"`）で渡す．
- 課題の登録・更新のとき，`course_id` と一致する `id` の科目が存在しなければ，登録・更新せず，入力が正しくないことを伝えるページを表示する．
- 科目を削除したときは，`course_id` がその科目の `id` と一致する課題も一緒に削除する．

## 3. 食堂メニュー（`menu`）

### 3.1 概要
**未定**

### 3.2 データ構造
項目名 | 型 | 内容
-|-|-
id | 数値 | メニューID
cafeteria | 文字列 | 食堂名
name | 文字列 | メニュー名
price | 数値 | 値段（円）
taste | 数値 | 味の評価（1〜5，5が最高）
comment | 文字列 | 感想メモ

### 3.3 一覧と詳細
- 一覧の表示項目：食堂名，メニュー名，値段．
- 一覧で**メニュー名**をクリックすると詳細へ移る．
- 詳細には全項目を表示する．

## 4. ほしい物リスト（`wishlist`）

### 4.1 概要
**未定**

### 4.2 データ構造
項目名 | 型 | 内容
-|-|-
id | 数値 | ほしい物ID
name | 文字列 | 品名
price | 数値 | 値段（円）
priority | 数値 | 優先度（1〜5，5が最優先）
memo | 文字列 | ほしい理由メモ

### 4.3 一覧と詳細
- 一覧の表示項目：品名，値段，優先度．
- 一覧で**品名**をクリックすると詳細へ移る．
- 詳細には全項目を表示する．
