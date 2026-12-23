<div align="center">

<img src="assets/usagi-banner.png" alt="UsagiGo Banner" width="760" />

# UsagiGo

**A programming language for Usagi from Chiikawa.**

[![Web Playground](https://img.shields.io/badge/Playground-Live-F59E0B?style=flat-square)](https://daexung.github.io/usagigo/)
[![License: MIT](https://img.shields.io/badge/License-MIT-F59E0B.svg?style=flat-square)](LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?style=flat-square&logo=node.js&logoColor=white)](package.json)
[![Zero Dependencies](https://img.shields.io/badge/Dependencies-0-F59E0B?style=flat-square)](package.json)
[![Dialects](https://img.shields.io/badge/Dialects-EN%20%7C%20KR%20%7C%20JP-F472B6?style=flat-square)](#kr--jp--en-support-polyglot-chaos)
[![Turing Complete](https://img.shields.io/badge/Turing-Complete-6366F1?style=flat-square)](SPEC.md)

<h3>
  <a href="https://daexung.github.io/usagigo/">Web Playground</a> &nbsp;|&nbsp;
  <a href="README.md">한국어</a> &nbsp;|&nbsp;
  <a href="README.ja.md">日本語</a> &nbsp;|&nbsp;
  <strong>English</strong> &nbsp;|&nbsp;
  <a href="SPEC.md">Formal Spec</a>
</h3>

> **"`TSUTSU URAURA`"**

</div>

---

## Quick example

The first line is `TSUTSU URAURA` and the last line is `PURIT`. This prints `6`.

```text
TSUTSU URAURA
YAHA !! !!!     # 2 × 3 = 6
PURIT
```

<a href="https://daexung.github.io/usagigo/"><img src="assets/playground.png" alt="The UsagiGo Playground showing code, output and variable memory side by side" width="760" /></a>

### Addition and multiplication

`!` is +1 and `~` is -1. Terms written together are added; terms separated by a space are multiplied. With `HA` (variable 1) set to 5:

| Code | Calculation | Result |
| :--- | :--- | :--- |
| `HA!!` | 5 + 1 + 1 | 7 |
| `HA !!` | 5 × 2 | 10 |
| `HA~` | 5 - 1 | 4 |
| `HA ~` | 5 × (-1) | -5 |

Note that `HA~` and `HA ~` give different results.

---

## UNA YAHA (Example: star pyramid)

URA URA URAYAHA
<table>
<tr>
<th>UsagiGo Code (<code>examples/pyramid.usagi</code>)</th>
<th>Output</th>
</tr>
<tr>
<td>

```text
TSUTSU URAURA
PURU !
PURURU !!!!!
PURURURU HA ~
PURURURU HAHA!HAHAHA~
FUUN HAHAHA? UNA !! !!!!!
II~ !!!!!!!! !!!!
PURURURU HAHAHA~
UNA !!!!!!
PURURURURU HA !!
PURURURURU HAHAHAHA~
II~ !!!!!! !!!!!!!
PURURURURU HAHAHAHA~
FUUN HAHAHAHA? UNA !!!! !!!!
UNA !!! !!!!
II~
PURU HA!
FUUN HA~~~~~~? PURIT
UNA !!!!
PURIT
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

## KR · JP · EN Support (Polyglot Chaos)

```text
쯔쯔 우라우라        # Korean header
푸루 !!!!!           # var[1] = 5
ヤハ HA              # Japanese print + English variable!
II~                  # English newline
PURU ハ~             # English assign + Japanese variable - 1
フゥン 하? PURIT      # Japanese if-zero + Korean var + English halt
UNA !!!              # English jump (line 3)
プリッ                # Japanese footer!
```
```text
# Output:
5
4
3
2
1
```

---

## Installation & Usage

Try it instantly in your browser via the [Web Playground](https://daexung.github.io/usagigo/) with zero setup.

### CLI Installation (Node.js 18+)

```bash
npm install -g github:daexung/usagigo
```

Or clone the repository locally:

```bash
git clone https://github.com/daexung/usagigo.git
cd usagigo
npm link
```

### Usage

```bash
# Run a .usagi file
usagi examples/pyramid.usagi

# Evaluate inline code
usagi -e "TSUTSU URAURA; YAHA !!!; PURIT"

# Generate UsagiGo code from text
usagi gen "Hello, Usagi!" --lang en

# Convert between dialects (ko | ja | en)
usagi convert examples/pyramid.usagi --to en

# Pass input for HAA? (either way works)
echo 5 | usagi examples/factorial.usagi
usagi examples/factorial.usagi --stdin "5"

# Pack a program into a one-liner
usagi oneline examples/countdown.usagi > one.usagi

# Start interactive REPL
usagi repl --lang en
```

---

## Syntax Guide

Every program starts with **`TSUTSU URAURA`** and ends with **`PURIT`**. (Extension: `.usagi`)

### 1. Trilingual Keyword Table

| Feature | English | 한국어 | 日本語 | Example |
| :--- | :--- | :--- | :--- | :--- |
| **Start** | `TSUTSU URAURA` | `쯔쯔 우라우라` | `ツツ ウラウラ` | Required first line |
| **End / Halt** | `PURIT` | `뿌릿` | `プリッ` | Required last line (`PURIT [expr]` exits early) |
| **Numbers & Mul** | `!` (+1), `~` (-1), ` ` (×) | Same | Same | `!!!` = 3, `!! !!!` = 6, `~~` = -2 |
| **Read Variable** | `HA`, `HAHA`, `HAHAHA`... | `하`, `하하`, `하하하`... | `ハ`, `ハハ`, `ハハハ`... | Repeat count = variable index (default `0`) |
| **Assign Variable** | `PURU`, `PURURU`, `PURURURU`... | `푸루`, `푸루루`... | `プル`, `プルル`... | Count of `RU` = target variable index |
| **Dynamic Array** | `PURU[expr] [val]` / `[expr]` | `푸루[식] [값]` / `[식]` | `プル[式] [値]` / `[式]` | `PURU[HA] !!!`, `YAHA [!!!!!]` |
| **Print Number** | `YAHA [expr]` | `야하 [식]` | `ヤハ [式]` | Inline integer output |
| **Print Char** | `II~ [expr]` / `II~` | `이~ [식]` / `이~` | `イ〜 [式]` / `イ〜` | Unicode char (`\n` if omitted or 0) |
| **Read Integer** | `PURU HAA?` | `푸루 하아?` | `プル ハァ?` | Reads stdin integer into variable |
| **Conditional** | `FUUN [expr]? [stmt]` | `후웅 [식]? [명령]` | `フゥン [式]? [命令]` | Runs `stmt` when `expr == 0` |
| **Jump (`goto`)** | `UNA [expr]` | `우나 [식]` | `ウナ [式]` | Jumps to 1-based line number |
| **Comments / 1-line** | `#`, `//` / `;` | Same | Same | End-of-line comments / `;` one-liners |

Integers are exact at any size. Full-width symbols such as `！` `～` `？` `［］` work too.

When something is wrong, you get `PURURURU!!` with the line number and the reason.

```console
$ usagi -e "TSUTSU URAURA; YAHA 3; PURIT"
PURURURU!! (Line 2)
Use ! instead of the digit 3. 3 is written !!!
```

### 2. UsagiGo Arithmetic Tips
- **Addition (`A + B`)**: `HA!HAHA~` → `HA + 1 + HAHA - 1` = **`HA + HAHA`**
- **Negation (`-A`)**: `HA ~` → `HA × (-1)` = **`-HA`**
- **Subtraction (`A - B`)**: `PURURURU HAHA ~` then `HA!HAHAHA~` = **`HA - HAHA`**

---

## Implementations & Contributing

| Language | Status | Path |
| :--- | :---: | :--- |
| **JavaScript (Node.js + CLI + REPL)** | Official | [`src/index.js`](src/index.js), [`bin/usagi.js`](bin/usagi.js) |
| **Web Playground (Browser)** | Official | [`web/index.html`](web/index.html) |
| **Python** | Welcome | PRs welcome! |
| **Rust / Go / C / C++** | Welcome | PRs welcome! |
| **VS Code Syntax Highlighting** | Welcome | PRs welcome! |

See [`SPEC.md`](SPEC.md) for the full specification. Ports to other languages, bug reports, and Stars are all welcome!

The Playground loads the same `src/index.js` as the CLI. To run it from a clone, use the command below and open `http://localhost:8080`.

```bash
npm run web
```

---

> This is an unofficial, non-commercial fan project. Rights to Chiikawa and Usagi belong to Nagano and the Chiikawa Committee, and the MIT License does not cover the character artwork.

MIT License · Made with `YAHA!`
