<div align="center">

<img src="assets/usagi-banner.png" alt="UsagiGo Banner" width="760" />

# UsagiGo (ウサギ語)

**ちいかわのうさぎ専用プログラミング言語です。**

[![Web Playground](https://img.shields.io/badge/Playground-Live-F59E0B?style=flat-square)](https://daexung.github.io/usagigo/)
[![License: MIT](https://img.shields.io/badge/License-MIT-F59E0B.svg?style=flat-square)](LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?style=flat-square&logo=node.js&logoColor=white)](package.json)
[![Zero Dependencies](https://img.shields.io/badge/Dependencies-0-F59E0B?style=flat-square)](package.json)
[![Dialects](https://img.shields.io/badge/Dialects-JP%20%7C%20KR%20%7C%20EN-F472B6?style=flat-square)](#日韓英対応-polyglot-chaos)
[![Turing Complete](https://img.shields.io/badge/Turing-Complete-6366F1?style=flat-square)](SPEC.md)

<h3>
  <a href="https://daexung.github.io/usagigo/">Web Playground</a> &nbsp;|&nbsp;
  <a href="README.md">한국어</a> &nbsp;|&nbsp;
  <strong>日本語</strong> &nbsp;|&nbsp;
  <a href="README.en.md">English</a> &nbsp;|&nbsp;
  <a href="SPEC.md">言語仕様 (SPEC)</a>
</h3>

> **"`ツツ ウラウラ`"**

</div>

---

## 簡単な例

最初の行は `ツツ ウラウラ`、最後の行は `プリッ` です。実行すると `6` が出ます。

```text
ツツ ウラウラ
ヤハ !! !!!     # 2 × 3 = 6
プリッ
```

<a href="https://daexung.github.io/usagigo/"><img src="assets/playground.png" alt="コード、実行結果、変数メモリを並べて表示する UsagiGo プレイグラウンド" width="760" /></a>

### 足し算と掛け算

`!` は +1、`~` は -1 です。続けて書くと足し算、スペースを空けると掛け算になります。以下は `ハ`(1番の変数)が 5 のときの例です。

| コード | 計算 | 結果 |
| :--- | :--- | :--- |
| `ハ!!` | 5 + 1 + 1 | 7 |
| `ハ !!` | 5 × 2 | 10 |
| `ハ~` | 5 - 1 | 4 |
| `ハ ~` | 5 × (-1) | -5 |

`ハ~` と `ハ ~` は結果が違います。

---

## ウナ ヤハ (例: 星のピラミッド)

ウラ ウラ ウラヤハ
<table>
<tr>
<th>ウサギ語コード (<code>examples/pyramid.usagi</code>)</th>
<th>実行結果</th>
</tr>
<tr>
<td>

```text
ツツ ウラウラ
プル !
プルル !!!!!
プルルル ハ ~
プルルル ハハ!ハハハ~
フゥン ハハハ? ウナ !! !!!!!
イ〜 !!!!!!!! !!!!
プルルル ハハハ~
ウナ !!!!!!
プルルルル ハ !!
プルルルル ハハハハ~
イ〜 !!!!!! !!!!!!!
プルルルル ハハハハ~
フゥン ハハハハ? ウナ !!!! !!!!
ウナ !!! !!!!
イ〜
プル ハ!
フゥン ハ~~~~~~? プリッ
ウナ !!!!
プリッ
```

</td>
<td valign="top">

```text
    *
   ***
  *****
 *******
*********
```

</td>
</tr>
</table>

---

## 日・韓・英対応 (Polyglot Chaos)

```text
쯔쯔 우라우라        # 韓国語で開始
푸루 !!!!!           # 変数1 = 5
ヤハ HA              # 日本語出力 + 英語変数!
II~                  # 英語で改行
PURU ハ~             # 英語代入 + 日本語変数 - 1
フゥン 하? PURIT      # 日本語分岐 + 韓国語変数 + 英語終了
UNA !!!              # 英語ジャンプ (3行目へ)
プリッ                # 日本語で終了!
```
```text
# 実行結果:
5
4
3
2
1
```

---

## インストールと使い方

インストール不要で [Web Playground](https://daexung.github.io/usagigo/) からそのまま実行できます。

### CLI インストール (Node.js 18+)

```bash
npm install -g github:daexung/usagigo
```

またはリポジトリをクローンしてローカルで実行できます。

```bash
git clone https://github.com/daexung/usagigo.git
cd usagigo
npm link
```

### 使い方

```bash
# ファイルを実行
usagi examples/pyramid.usagi

# ワンライナー実行
usagi -e "ツツ ウラウラ; ヤハ !!!; プリッ"

# テキストをウサギ語コードに変換
usagi gen "Hello, Usagi!" --lang ja

# 言語(方言)変換 (ko | ja | en)
usagi convert examples/pyramid.usagi --to ja

# ハァ? で読む入力値を渡す (どちらでも可)
echo 5 | usagi examples/factorial.usagi
usagi examples/factorial.usagi --stdin "5"

# ワンライナーに圧縮して保存
usagi oneline examples/countdown.usagi > one.usagi

# 対話型 REPL
usagi repl --lang ja
```

---

## 文法ガイド

すべてのプログラムは **`ツツ ウラウラ`** で始まり、**`プリッ`** で終わります。(拡張子: `.usagi`)

### 1. キーワード3言語対照表

| 機能 | 日本語 | 한국어 | English | 例 |
| :--- | :--- | :--- | :--- | :--- |
| **開始** | `ツツ ウラウラ` | `쯔쯔 우라우라` | `TSUTSU URAURA` | 1行目必須 |
| **終了** | `プリッ` | `뿌릿` | `PURIT` | 最終行必須 (途中で `プリッ [式]` 終了可) |
| **数値 & 乗算** | `!` (+1), `~` (-1), ` ` (×) | 共通 | 共通 | `!!!` = 3, `!! !!!` = 6, `~~` = -2 |
| **変数参照** | `ハ`, `ハハ`, `ハハハ`... | `하`, `하하`, `하하하`... | `HA`, `HAHA`, `HAHAHA`... | 繰り返し回数 = 変数番号 (初期値 `0`) |
| **変数代入** | `プル`, `プルル`, `プルルル`... | `푸루`, `푸루루`... | `PURU`, `PURURU`... | `ル`の個数番目の変数に代入 |
| **動的配列** | `プル[式] [値]` / `[式]` | `푸루[식] [값]` / `[식]` | `PURU[expr] [val]` / `[expr]` | `プル[ハ] !!!`, `ヤハ [!!!!!]` |
| **数値出力** | `ヤハ [式]` | `야하 [식]` | `YAHA [expr]` | 整数を改行なしで出力 |
| **文字出力** | `イ〜 [式]` / `イ〜` | `이~ [식]` / `이~` | `II~ [expr]` / `II~` | Unicode文字を出力 (省略または0で `\n`) |
| **整数入力** | `プル ハァ?` | `푸루 하아?` | `PURU HAA?` | 標準入力の整数を変数に保存 |
| **条件分岐** | `フゥン [式]? [命令]` | `후웅 [식]? [명령]` | `FUUN [expr]? [stmt]` | 式が `0` なら `?` 以降の命令を実行 |
| **行ジャンプ (`goto`)** | `ウナ [式]` | `우나 [식]` | `UNA [expr]` | 1始まりの行番号へジャンプ |
| **コメント / 1行** | `#`, `//` / `;` | 共通 | 共通 | 行末コメント対応 / `;` で1行記述 |

整数は桁数の制限なく正確に計算します。`！` `～` `？` `［］` などの全角記号もそのまま使えます。

コードに間違いがあると、`プルルル!!` と一緒に行番号と理由を表示します。

```console
$ usagi -e "ツツ ウラウラ; ヤハ 3; プリッ"
プルルル!! (Line 2)
数字 3 の代わりに ! を使ってください。3 は !!! です。
```

### 2. ウサギ語 四則演算テクニック
- **加算 (`A + B`)**: `ハ!ハハ~` → `ハ + 1 + ハハ - 1` = **`ハ + ハハ`**
- **符号反転 (`-A`)**: `ハ ~` → `ハ × (-1)` = **`-ハ`**
- **減算 (`A - B`)**: `プルルル ハハ ~` の後 `ハ!ハハハ~` = **`ハ - ハハ`**

---

## 実装 & コントリビュート (Contributing)

| 言語 | ステータス | パス |
| :--- | :---: | :--- |
| **JavaScript (Node.js + CLI + REPL)** | 公式実装 | [`src/index.js`](src/index.js), [`bin/usagi.js`](bin/usagi.js) |
| **Web Playground (Browser)** | 公式実装 | [`web/index.html`](web/index.html) |
| **Python** | PR 歓迎 | PR 歓迎! |
| **Rust / Go / C / C++** | PR 歓迎 | PR 歓迎! |
| **VS Code シンタックスハイライト拡張** | PR 歓迎 | PR 歓迎! |

詳しい言語仕様は [`SPEC.md`](SPEC.md) をご覧ください。他言語ポーティング、バグ報告、Star、すべて歓迎します!

プレイグラウンドは CLI と同じ `src/index.js` を読み込みます。クローンしたリポジトリで次のコマンドを実行し、`http://localhost:8080` を開いてください。

```bash
npm run web
```

---

> 本プロジェクトは非公式・非営利のファンメイドです。ちいかわ・うさぎのキャラクターの権利はナガノ先生およびちいかわ製作委員会に帰属し、MIT ライセンスはキャラクターの画像には適用されません。

MIT License · Made with `ヤハ!`
