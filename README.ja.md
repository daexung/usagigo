<div align="center">

<img src="assets/usagi-banner.png" alt="UsagiGo Banner" width="760" />

# UsagiGo (ウサギ語)

**ちいかわのうさぎ専用プログラミング言語です。**

[![Web Playground](https://img.shields.io/badge/Playground-Live-F59E0B?style=flat-square)](https://daexung.github.io/usagigo/)
[![License: MIT](https://img.shields.io/badge/License-MIT-F59E0B.svg?style=flat-square)](LICENSE)
[![Python](https://img.shields.io/badge/Python-3.8%2B-3776AB?style=flat-square&logo=python&logoColor=white)](pyproject.toml)
[![Zero Dependencies](https://img.shields.io/badge/Dependencies-0-F59E0B?style=flat-square)](pyproject.toml)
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

`!` は +1、`~` は -1 です。続けて書くと足し算、スペースを空けると掛け算になります。以下は `プル`(1番の変数)が 5 のときの例です。

| コード | 計算 | 結果 |
| :--- | :--- | :--- |
| `プル!!` | 5 + 1 + 1 | 7 |
| `プル !!` | 5 × 2 | 10 |
| `プル~` | 5 - 1 | 4 |
| `プル ~` | 5 × (-1) | -5 |

`プル~` と `プル ~` は結果が違います。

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
プルヤ プルル?
  プルルル プルル~
  プルヤ プルルル?
    ウ〜ラ〜 " "
    プルルル プルルル~
  フーン〜
  プルルル プルプル~
  プルヤ プルルル?
    ウ〜ラ〜 "*"
    プルルル プルルル~
  フーン〜
  イ〜
  プル プル!
  プルル プルル~
フーン〜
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
ヤハ PURU            # 日本語出力 + 英語変数!
II~                  # 英語で改行
PURU プル~           # 英語代入 + 日本語変数 - 1
フゥン 푸루? PURIT    # 日本語分岐 + 韓国語変数 + 英語終了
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

### CLI インストール (Python 3.8+)

```bash
pip install git+https://github.com/daexung/usagigo.git
```

またはリポジトリをクローンしてローカルで実行できます。インストールせずに `python -m usagigo` で実行することもできます。

```bash
git clone https://github.com/daexung/usagigo.git
cd usagigo
pip install -e .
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

Python のコードから直接使うこともできます。

```python
from usagigo import run_usagi

print(run_usagi("ツツ ウラウラ; ヤハ !! !!!; プリッ").output)  # 6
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
| **変数参照** | `プル`, `プルル`... | `푸루`, `푸루루`... | `PURU`, `PURURU`... | `プル` = 1番、`プルル` = 2番の変数の値 (初期値 `0`) |
| **変数代入** | `プル`, `プルル`, `プルルル`... | `푸루`, `푸루루`... | `PURU`, `PURURU`... | `ル`の個数番目の変数に代入 |
| **動的配列** | `プル[式] [値]` / `[式]` | `푸루[식] [값]` / `[식]` | `PURU[expr] [val]` / `[expr]` | `プル[プル] !!!`, `ヤハ [!!!!!]` |
| **数値出力** | `ヤハ [式]` | `야하 [식]` | `YAHA [expr]` | 整数を改行なしで出力 |
| **文字出力** | `イ〜 [式]` / `イ〜` | `이~ [식]` / `이~` | `II~ [expr]` / `II~` | Unicode文字を出力 (省略または0で `\n`) |
| **文の出力** | `ウ〜ラ〜 "文"` | `우~라~ "글"` | `U~RA~ "text"` | 二重引用符の中をそのまま出力 (`\n` は改行) |
| **整数入力** | `プル ハァ?` | `푸루 하아?` | `PURU HAA?` | 標準入力の整数を変数に保存 |
| **条件分岐** | `フゥン [式]? [命令]` | `후웅 [식]? [명령]` | `FUUN [expr]? [stmt]` | 式が `0` なら `?` 以降の命令を実行 |
| **それ以外 (`else`)** | `ハァ?ハァ? [命令]` | `하아?하아? [명령]` | `HAA?HAA? [stmt]` | すぐ上の `フゥン` の命令が実行されなかったときに実行 |
| **繰り返し** | `プルヤ [式]?` … `フーン〜` | `푸루야 [식]?` … `후운~` | `PURUYA [expr]?` … `HUUN~` | 式が `0` になるまで間の行を繰り返す |
| **繰り返しを抜ける** | `ウギッ!!` | `우깃!!` | `UGI!!` | 一番内側の繰り返しをすぐに終える |
| **関数を作る** | `ミャア` … `ハ!` | `먀아` … `하!` | `MYAA` … `HA!` | `ア` の個数 = 関数の番号。`フゥン [式]? ハ!` で途中で終えられる |
| **関数を実行** | `ウラ!`, `ウラウラ!` | `우라!`, `우라우라!` | `URA!`, `URAURA!` | `ウラ` の個数 = 関数の番号 |
| **行ジャンプ (`goto`)** | `ウナ [式]` | `우나 [식]` | `UNA [expr]` | 1始まりの行番号へジャンプ |
| **コメント / 1行** | `#`, `//` / `;` | 共通 | 共通 | 行末コメント対応 / `;` で1行記述 |

整数は桁数の制限なく正確に計算します。`！` `～` `？` `［］` などの全角記号もそのまま使えます。

コードに間違いがあると、`プルルル!!` と一緒に行番号と理由を表示します。

```console
$ usagi -e "ツツ ウラウラ; ヤハ 3; プリッ"
プルルル!! (Line 2)
数字 3 の代わりに ! を使ってください。3 は !!! です。
```

### 2. 繰り返し、条件、関数

`プルヤ` と `フーン〜` の間の行は、式が `0` になるまで繰り返されます。行番号を数える必要はありません。

```text
ツツ ウラウラ
プル !!!!!
プルヤ プル?      # プル が 0 になるまで繰り返す
  ヤハ プル
  イ〜
  プル プル~
フーン〜
ウ〜ラ〜 "おわり!"
プリッ
```

`ミャア` と `ハ!` の間は1番の関数で、`ウラ!` で実行します。変数は関数の中と外で共通です。

```text
ツツ ウラウラ
ミャア            # 1番の関数
  ヤハ プル
  フゥン プル? ウ〜ラ〜 " は 0\n"
  ハァ?ハァ? ウ〜ラ〜 " は 0 ではない\n"
ハ!
プル !!!
ウラ!             # 3 は 0 ではない
プル プル~~~
ウラ!             # 0 は 0
プリッ
```

繰り返しと関数の始まりと終わりは、それぞれ単独の行に書きます。字下げは自由です。

> v1.0 では変数を `ハ`、`ハハ` で読んでいました。以前のコードもそのまま動き、`usagi convert ファイル --to ja` で `プル` に書き換えられます。

### 3. ウサギ語 四則演算テクニック
- **加算 (`A + B`)**: `プルプルル` = **`プル + プルル`**
- **符号反転 (`-A`)**: `プル ~` → `プル × (-1)` = **`-プル`**
- **減算 (`A - B`)**: `プルルル プルル ~` の後 `プルプルルル` = **`プル - プルル`**

---

## 実装 & コントリビュート (Contributing)

| 言語 | ステータス | パス |
| :--- | :---: | :--- |
| **Python (基本)** | 公式実装 | [`usagigo/`](usagigo) |
| **JavaScript (プレイグラウンド用)** | 公式実装 | [`src/index.js`](src/index.js), [`bin/usagi.js`](bin/usagi.js) |
| **Web Playground (Browser)** | 公式実装 | [`web/index.html`](web/index.html) |
| **Rust / Go / C / C++** | PR 歓迎 | PR 歓迎! |
| **VS Code シンタックスハイライト拡張** | PR 歓迎 | PR 歓迎! |

詳しい言語仕様は [`SPEC.md`](SPEC.md) をご覧ください。他言語ポーティング、バグ報告、Star、すべて歓迎します!

ブラウザは Python を直接実行できないため、プレイグラウンドは JavaScript 版(`src/index.js`)を使います。2つの版は `test/cases.json` の同じテストに合格する必要があります。文法を変えるときは両方を直してください。

```bash
python -m unittest discover test/python
npm test
```

プレイグラウンドを手元で動かすには、次のコマンドを実行して `http://localhost:8080` を開いてください。(Node.js 18+ が必要)

```bash
npm run web
```

---

> 本プロジェクトは非公式・非営利のファンメイドです。ちいかわ・うさぎのキャラクターの権利はナガノ先生およびちいかわ製作委員会に帰属し、MIT ライセンスはキャラクターの画像には適用されません。

MIT License · Made with `ヤハ!`
