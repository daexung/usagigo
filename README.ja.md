<div align="center">

<img src="assets/usagi-banner.png" alt="UsagiGo Banner" width="760" />

# UsagiGo (ウサギ語)

[![License: MIT](https://img.shields.io/badge/License-MIT-F59E0B.svg?style=flat-square)](LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?style=flat-square&logo=node.js&logoColor=white)](package.json)
[![Zero Dependencies](https://img.shields.io/badge/Dependencies-0-F59E0B?style=flat-square)](package.json)
[![Dialects](https://img.shields.io/badge/Dialects-JP%20%7C%20KR%20%7C%20EN-F472B6?style=flat-square)](#日韓英ごちゃ混ぜコーディング対応-polyglot-chaos)
[![Turing Complete](https://img.shields.io/badge/Turing-Complete-6366F1?style=flat-square)](SPEC.md)

<h3>
  <a href="README.md">🇰🇷 한국어</a> &nbsp;|&nbsp;
  <strong>🇯🇵 日本語</strong> &nbsp;|&nbsp;
  <a href="README.en.md">🇺🇸 English</a> &nbsp;|&nbsp;
  <a href="SPEC.md">📐 言語仕様 (SPEC)</a>
</h3>

> **「コードが全部『ツツ ウラウラ』『ヤハ』『プル』『プリッ』なのに、フィボナッチ数列もピラミッドも動く難解プログラミング言語」**
>
> 『ちいかわ』のうさぎの口癖にインスパイアされた、**日本語・韓国語・英語の3言語対応チューリング完全 Esolang**

</div>

---

## 👀 本当に動きます

以下は **5段の星(`*`)ピラミッドを出力する実際のウサギ語コード** です。

<table>
<tr>
<th>ウサギ語コード (日本語版)</th>
<th>🖥️ 実行結果</th>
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

- ⏱️ 実行ステップ: `181 steps`
- 🌐 日本語・韓国語・英語をワンコマンドで相互変換
- 👣 Web Playground で **1行ずつのステップ実行デバッグ** に対応！

</td>
</tr>
</table>

---

## 🌍 日・韓・英ごちゃ混ぜコーディング対応 (Polyglot Chaos)

ウサギ語は **日本語(`ja`)・韓国語(`ko`)・英語(`en`)** の3方言を同じインタープリタでそのまま実行できます。
なんと **1つのプログラムの中で3言語を混ぜて書いても** ちゃんと動きます！ 😂

```text
쯔쯔 우라우라        # 🇰🇷 韓国語で開始
푸루 !!!!!           # 🇰🇷 変数1 = 5
ヤハ HA              # 🇯🇵 日本語出力 + 🇺🇸 英語変数名！
II~                  # 🇺🇸 英語で改行
PURU ハ~             # 🇺🇸 英語代入 + 🇯🇵 日本語変数 - 1
フゥン 하? PURIT      # 🇯🇵 日本語分岐 + 🇰🇷 韓国語変数 + 🇺🇸 英語終了
UNA !!!              # 🇺🇸 英語ジャンプ (3行目へ)
プリッ                # 🇯🇵 日本語で終了！
```
```text
# 出力結果:
5
4
3
2
1
```

---

## ✨ 主な特徴

- **100% うさぎの口癖だけでチューリング完全**: 変数(`プル`, `ハ`)、動的配列(`プル[式]`, `[式]`)、条件分岐(`フゥン`)、行ジャンプ(`ウナ`)、Unicode入出力(`ヤハ`, `イ〜`, `ハァ?`)
- **3言語リアルタイム実行＆自動変換**: `usagi convert --to ja` でコメントを保ったまま日本語・韓国語・英語を相互変換
- **文字列 → ウサギコード自動生成器**: 日本語・韓国語・英語・絵文字どんなテキストもデルタ最適化で圧縮生成 (`usagi gen`)
- **エラーメッセージまで100%うさぎ**:
  | エラー種別 | 🇯🇵 日本語 | 🇰🇷 한국어 | 🇺🇸 English |
  | :--- | :--- | :--- | :--- |
  | **構文エラー** | `プルルル!!` | `뿌루루루!!` | `PURURURU!!` |
  | **無限ループ検出** | `プルルルルルルルルルルルルル!!` | `뿌루루루루루루루루루루루루루!!` | `PURURURURURURURURURURURURU!!` |
- **ステップ実行デバッガ搭載 Web Playground (`web/index.html`)**: 行番号表示、1行ステップ実行、自動トレース、ワンライナー(`;`)圧縮、URL共有、8bit効果音シンセ搭載
- **外部依存ゼロ**: Node.js 18+ 標準モジュールのみで動作

---

## 🚀 クイックスタート (CLI & REPL)

```bash
git clone https://github.com/daexung/usagigo.git
cd usagigo

# 1. フィボナッチ数列10項を実行 (日本語に変換してそのまま実行もOK!)
node ./bin/usagi.js convert examples/fibonacci.usagi --to ja | node ./bin/usagi.js
# 出力: 1 1 2 3 5 8 13 21 34 55

# 2. 入力値(ハァ?)を使って階乗 (5! = 120) を計算
node ./bin/usagi.js examples/factorial.usagi --stdin "5"

# 3. 好きな文字列を出力するウサギコードを自動生成
node ./bin/usagi.js gen "ヤハ！ウサギ語最高！" --lang ja

# 4. 対話型 REPL を日本語モードで起動
node ./bin/usagi.js repl --lang ja

# 5. テストスイートを実行
npm test
```

---

## 📖 文法リファレンス

すべてのプログラムは **`ツツ ウラウラ`** で始まり、**`プリッ`** で終わります。(拡張子: `.usagi`)

| 機能 | 🇯🇵 日本語 | 🇰🇷 한국어 | 🇺🇸 English | 例 |
| :--- | :--- | :--- | :--- | :--- |
| **開始** | `ツツ ウラウラ` | `쯔쯔 우라우라` | `TSUTSU URAURA` | 1行目必須 |
| **終了** | `プリッ` | `뿌릿` | `PURIT` | 最終行必須 (途中で `プリッ [式]` 終了可) |
| **数値・乗算** | `!` (+1), `~` (-1), ` ` (×) | 共通 | 共通 | `!!!` = 3, `!! !!!` = 6, `~~` = -2 |
| **変数参照** | `ハ`, `ハハ`, `ハハハ`... | `하`, `하하`... | `HA`, `HAHA`... | `ハ`の個数 = 変数番号 (初期値 `0`) |
| **変数代入** | `プル`, `プルル`... | `푸루`, `푸루루`... | `PURU`, `PURURU`... | `ル`の個数番目の変数に保存 |
| **動的配列** | `プル[式] [値]` / `[式]` | `푸루[식] [값]` | `PURU[expr] [val]` | `プル[ハ] !!!`, `ヤハ [!!!!!]` |
| **数値出力** | `ヤハ [式]` | `야하 [식]` | `YAHA [expr]` | 整数を改行なしで出力 |
| **文字出力** | `イ〜 [式]` / `イ〜` | `이~ [식]` / `이~` | `II~ [expr]` / `II~` | Unicode文字を出力 (省略または0で `\n`) |
| **整数入力** | `プル ハァ?` | `푸루 하아?` | `PURU HAA?` | 標準入力の整数を変数に保存 |
| **条件分岐** | `フゥン [式]? [命令]` | `후웅 [식]? [명령]` | `FUUN [expr]? [stmt]` | 式が `0` なら `?` 以降の命令を実行 |
| **行ジャンプ** | `ウナ [式]` | `우나 [식]` | `UNA [expr]` | 1始まりの行番号へジャンプ |
| **コメント / 1行** | `#`, `//` / `;` | 共通 | 共通 | 行末コメント・セミコロン区切り対応 |

### 💡 四則演算のテクニック
- **加算 (`A + B`)**: `ハ!ハハ~` → `ハ + 1 + ハハ - 1` = **`ハ + ハハ`**
- **符号反転 (`-A`)**: `ハ ~` → `ハ × (-1)` = **`-ハ`**

---

## 🛠️ 実装一覧・コントリビュート (Contributing)

**他言語での UsagiGo 実装・ポーティング PR を大歓迎します！** ✨

| 言語 | ステータス | パス |
| :--- | :---: | :--- |
| **JavaScript (Node.js + CLI + REPL)** | ✅ 公式実装 | [`src/index.js`](src/index.js), [`bin/usagi.js`](bin/usagi.js) |
| **Web Playground (Browser)** | ✅ 公式実装 | [`web/index.html`](web/index.html) |
| **Python / Rust / Go / C++** | 🙋 PR 募集中 | コントリビュート大歓迎！ |
| **VS Code シンタックスハイライト** | 🙋 PR 募集中 | コントリビュート大歓迎！ |

仕様の詳細は [`SPEC.md`](SPEC.md) をご覧ください。気に入っていただけたら Star ⭐ を押してもらえると嬉しいです！

---

## ⚖️ 免責事項 (Disclaimer)

本プロジェクトはファンによる**非公式・非営利のオープンソースプロジェクト**です。『ちいかわ』の原作および関連キャラクターの権利はナガノ先生および公式権利者に帰属します。

MIT License · Made with `ヤハ！`
