# webpro_06のページ遷移図

### じゃんけん関係
#### ページ遷移図
```mermaid
stateDiagram-v2
[*] --> /public/janken.html
/public/janken.html --> /janken:手を選択(1)
/janken --> /janken:手を選択(2)
```

#### (1)のパラメータ

パラメータ名 | 属性 | 内容 | 値
-|-|-|-
hand | text | ユーザの手 | グー/チョキ/パー
win | hidden | 勝利数 | 0
total | hidden | 対戦数 | 0

#### (2)のパラメータ

パラメータ名 | 属性 | 内容 | 値
-|-|-|-
hand | text | ユーザの手 | グー/チョキ/パー
win | hidden | 勝利数 | これまでの勝利数
total | hidden | 対戦数 | これまでの対戦数

### 京葉線データベースアプリ（keiyo2）
#### ページ遷移図
削除は詳細ページから実行する．

```mermaid
stateDiagram-v2
state "一覧 GET /keiyo2" as list
state "新規登録 GET /keiyo2/create" as create
state "新規登録フォーム /public/keiyo2_new.html" as newform
state "新規登録処理 POST /keiyo2" as insert
state "詳細表示 GET /keiyo2/:number" as detail
state "編集 GET /keiyo2/edit/:number" as edit
state "更新処理 POST /keiyo2/update/:number" as update
state "削除処理 GET /keiyo2/delete/:number" as delete

[*] --> list
list --> create : 追加
create --> newform : リダイレクト
newform --> insert : 登録(1)
insert --> list : リダイレクト
newform --> list : 駅一覧に戻る
list --> detail : 駅名をクリック
detail --> edit : 編集
edit --> update : 登録(2)
update --> list : リダイレクト
edit --> list : 駅一覧に戻る
detail --> delete : 削除
delete --> list : リダイレクト
detail --> list : 駅一覧に戻る
```

`:number` は配列の添字（0始まり）．

#### (1)(2)のパラメータ（リクエストボディ）

パラメータ名 | 属性 | 内容 | 値
-|-|-|-
code | text | 駅コード | 例：JE01
name | text | 駅名 | 例：東京駅
change | text | 乗り換え線 | 空でもよい
passengers | text | 乗降客数 | 数値
distance | text | 東京駅からの距離 | 数値

### レポート用システムのリソース名
3つのシステムはkeiyo2と同じリソース名・ページ遷移に統一する（`<base>` を各システムの名前に置き換える）．

機能 | 表示・フォーム | 実際の処理
-|-|-
一覧 | GET `/<base>` | -
新規登録 | GET `/<base>/create` | POST `/<base>`
詳細表示 | GET `/<base>/:number` | -
編集・更新 | GET `/<base>/edit/:number` | POST `/<base>/update/:number`
削除 | - | GET `/<base>/delete/:number`

システム | `<base>`
-|-
授業科目管理 | courses
食堂メニュー | menu
ほしい物リスト | wishlist
