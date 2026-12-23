<div align="center">

<img src="assets/usagi-banner.png" alt="UsagiGo Banner" width="760" />

# UsagiGo

**A programming language for Usagi from Chiikawa.**

[![Web Playground](https://img.shields.io/badge/Playground-Live-F59E0B?style=flat-square)](https://daexung.github.io/usagigo/)
[![License: MIT](https://img.shields.io/badge/License-MIT-F59E0B.svg?style=flat-square)](LICENSE)
[![Python](https://img.shields.io/badge/Python-3.8%2B-3776AB?style=flat-square&logo=python&logoColor=white)](pyproject.toml)
[![Zero Dependencies](https://img.shields.io/badge/Dependencies-0-F59E0B?style=flat-square)](pyproject.toml)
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

`!` is +1 and `~` is -1. Terms written together are added; terms separated by a space are multiplied. With `PURU` (variable 1) set to 5:

| Code | Calculation | Result |
| :--- | :--- | :--- |
| `PURU!!` | 5 + 1 + 1 | 7 |
| `PURU !!` | 5 × 2 | 10 |
| `PURU~` | 5 - 1 | 4 |
| `PURU ~` | 5 × (-1) | -5 |

Note that `PURU~` and `PURU ~` give different results.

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
PURUYA PURURU?
  PURURURU PURURU~
  PURUYA PURURURU?
    U~RA~ " "
    PURURURU PURURURU~
  HUUN~
  PURURURU PURUPURU~
  PURUYA PURURURU?
    U~RA~ "*"
    PURURURU PURURURU~
  HUUN~
  II~
  PURU PURU!
  PURURU PURURU~
HUUN~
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
ヤハ PURU            # Japanese print + English variable!
II~                  # English newline
PURU プル~           # English assign + Japanese variable - 1
フゥン 푸루? PURIT    # Japanese if-zero + Korean var + English halt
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

### CLI Installation (Python 3.8+)

```bash
pip install git+https://github.com/daexung/usagigo.git
```

Or clone the repository locally. `python -m usagigo` also runs it without installing.

```bash
git clone https://github.com/daexung/usagigo.git
cd usagigo
pip install -e .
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

You can also use it from Python code.

```python
from usagigo import run_usagi

print(run_usagi("TSUTSU URAURA; YAHA !! !!!; PURIT").output)  # 6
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
| **Read Variable** | `PURU`, `PURURU`... | `푸루`, `푸루루`... | `プル`, `プルル`... | `PURU` = variable 1, `PURURU` = variable 2 (default `0`) |
| **Assign Variable** | `PURU`, `PURURU`, `PURURURU`... | `푸루`, `푸루루`... | `プル`, `プルル`... | Count of `RU` = target variable index |
| **Dynamic Array** | `PURU[expr] [val]` / `[expr]` | `푸루[식] [값]` / `[식]` | `プル[式] [値]` / `[式]` | `PURU[PURU] !!!`, `YAHA [!!!!!]` |
| **Print Number** | `YAHA [expr]` | `야하 [식]` | `ヤハ [式]` | Inline integer output |
| **Print Char** | `II~ [expr]` / `II~` | `이~ [식]` / `이~` | `イ〜 [式]` / `イ〜` | Unicode char (`\n` if omitted or 0) |
| **Print Text** | `U~RA~ "text"` | `우~라~ "글"` | `ウ〜ラ〜 "文"` | Prints the quoted text (`\n` is a newline) |
| **Read Integer** | `PURU HAA?` | `푸루 하아?` | `プル ハァ?` | Reads stdin integer into variable |
| **Conditional** | `FUUN [expr]? [stmt]` | `후웅 [식]? [명령]` | `フゥン [式]? [命令]` | Runs `stmt` when `expr == 0` |
| **Else** | `HAA?HAA? [stmt]` | `하아?하아? [명령]` | `ハァ?ハァ? [命令]` | Runs when the command of the `FUUN` line above did not |
| **Loop** | `PURUYA [expr]?` … `HUUN~` | `푸루야 [식]?` … `후운~` | `プルヤ [式]?` … `フーン〜` | Repeats the lines between until `expr` is `0` |
| **Leave a Loop** | `UGI!!` | `우깃!!` | `ウギッ!!` | Ends the innermost loop |
| **Define a Function** | `MYAA` … `HA!` | `먀아` … `하!` | `ミャア` … `ハ!` | Number of `A`s after `MYA` = function number. `FUUN [expr]? HA!` returns early |
| **Call a Function** | `URA!`, `URAURA!` | `우라!`, `우라우라!` | `ウラ!`, `ウラウラ!` | Number of `URA`s = function number |
| **Jump (`goto`)** | `UNA [expr]` | `우나 [식]` | `ウナ [式]` | Jumps to 1-based line number |
| **Comments / 1-line** | `#`, `//` / `;` | Same | Same | End-of-line comments / `;` one-liners |

Integers are exact at any size. Full-width symbols such as `！` `～` `？` `［］` work too.

When something is wrong, you get `PURURURU!!` with the line number and the reason.

```console
$ usagi -e "TSUTSU URAURA; YAHA 3; PURIT"
PURURURU!! (Line 2)
Use ! instead of the digit 3. 3 is written !!!
```

### 2. Loops, conditions and functions

The lines between `PURUYA` and `HUUN~` repeat until the expression is `0`, so there are no line numbers to count.

```text
TSUTSU URAURA
PURU !!!!!
PURUYA PURU?      # repeat until PURU is 0
  YAHA PURU
  II~
  PURU PURU~
HUUN~
U~RA~ "Done!"
PURIT
```

The lines between `MYAA` and `HA!` are function 1, and `URA!` calls it. Variables are shared between functions and the rest of the program.

```text
TSUTSU URAURA
MYAA              # function 1
  YAHA PURU
  FUUN PURU? U~RA~ " is zero\n"
  HAA?HAA? U~RA~ " is not zero\n"
HA!
PURU !!!
URA!              # 3 is not zero
PURU PURU~~~
URA!              # 0 is zero
PURIT
```

The lines that open and close a loop or function hold nothing else. Indentation is up to you.

> v1.0 read variables as `HA`, `HAHA`. Those programs still run, and `usagi convert file --to en` rewrites them with `PURU`.

### 3. UsagiGo Arithmetic Tips
- **Addition (`A + B`)**: `PURUPURURU` = **`PURU + PURURU`**
- **Negation (`-A`)**: `PURU ~` → `PURU × (-1)` = **`-PURU`**
- **Subtraction (`A - B`)**: `PURURURU PURURU ~` then `PURUPURURURU` = **`PURU - PURURU`**

---

## Implementations & Contributing

| Language | Status | Path |
| :--- | :---: | :--- |
| **Python (main)** | Official | [`usagigo/`](usagigo) |
| **JavaScript (for the Playground)** | Official | [`src/index.js`](src/index.js), [`bin/usagi.js`](bin/usagi.js) |
| **Web Playground (Browser)** | Official | [`web/index.html`](web/index.html) |
| **Rust / Go / C / C++** | Welcome | PRs welcome! |
| **VS Code Syntax Highlighting** | Welcome | PRs welcome! |

See [`SPEC.md`](SPEC.md) for the full specification. Ports to other languages, bug reports, and Stars are all welcome!

Browsers can't run Python directly, so the Playground uses the JavaScript version (`src/index.js`). Both versions must pass the same tests in `test/cases.json`, so please change them together.

```bash
python -m unittest discover test/python
npm test
```

To run the Playground from a clone, use the command below and open `http://localhost:8080`. (Needs Node.js 18+)

```bash
npm run web
```

---

> This is an unofficial, non-commercial fan project. Rights to Chiikawa and Usagi belong to Nagano and the Chiikawa Committee, and the MIT License does not cover the character artwork.

MIT License · Made with `YAHA!`
