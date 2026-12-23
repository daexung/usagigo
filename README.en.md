<div align="center">

<img src="assets/usagi-banner.png" alt="UsagiGo Banner" width="760" />

# UsagiGo

[![License: MIT](https://img.shields.io/badge/License-MIT-F59E0B.svg?style=flat-square)](LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?style=flat-square&logo=node.js&logoColor=white)](package.json)
[![Zero Dependencies](https://img.shields.io/badge/Dependencies-0-F59E0B?style=flat-square)](package.json)
[![Dialects](https://img.shields.io/badge/Dialects-EN%20%7C%20KR%20%7C%20JP-F472B6?style=flat-square)](#polyglot-chaos-mix-ko-ja-en-in-one-file)
[![Turing Complete](https://img.shields.io/badge/Turing-Complete-6366F1?style=flat-square)](SPEC.md)

<h3>
  <a href="README.md">🇰🇷 한국어</a> &nbsp;|&nbsp;
  <a href="README.ja.md">🇯🇵 日本語</a> &nbsp;|&nbsp;
  <strong>🇺🇸 English</strong> &nbsp;|&nbsp;
  <a href="SPEC.md">📐 Formal Spec</a>
</h3>

> **"How is a program made entirely of `TSUTSU URAURA`, `YAHA`, `PURU`, and `PURIT` computing Fibonacci numbers and star pyramids?!"**
>
> A **trilingual (Korean · Japanese · English), Turing-complete esoteric programming language** inspired by Usagi from *Chiikawa* and Korean esolang *umjunsik-lang*.

</div>

---

## 👀 Yes, This Actually Runs

Below is a real UsagiGo program that prints a **5-row star (`*`) pyramid**:

<table>
<tr>
<th>UsagiGo Code (English dialect)</th>
<th>🖥️ Output</th>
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

- ⏱️ Executed in `181 steps`
- 🌐 Auto-translatable between English, Korean, and Japanese
- 👣 Watch it jump line-by-line in the **Visual Step Debugger Playground**!

</td>
</tr>
</table>

---

## 🌍 Polyglot Chaos: Mix KO, JA, EN in One File!

UsagiGo understands **Korean (`ko`)**, **Japanese (`ja`)**, and **English (`en`)** keywords natively in the same VM — and all three share the exact same memory registers. You can literally mix all three languages inside a single program and it runs cleanly:

```text
쯔쯔 우라우라        # 🇰🇷 Korean header
푸루 !!!!!           # 🇰🇷 var[1] = 5
ヤハ HA              # 🇯🇵 Japanese print + 🇺🇸 English variable!
II~                  # 🇺🇸 English newline
PURU ハ~             # 🇺🇸 English assign + 🇯🇵 Japanese variable - 1
フゥン 하? PURIT      # 🇯🇵 Japanese if-zero + 🇰🇷 Korean var + 🇺🇸 English halt
UNA !!!              # 🇺🇸 English jump to line 3
プリッ                # 🇯🇵 Japanese footer!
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

## ✨ Highlights

- **Turing-Complete Bunny Syntax**: Variables (`PURU`, `HA`), unbounded dynamic arrays (`PURU[expr]`, `[expr]`), zero-branch conditionals (`FUUN`), 1-based line jumps (`UNA`), and full Unicode I/O (`YAHA`, `II~`, `HAA?`).
- **Trilingual Execution & Auto-Translator**: Translate any `.usagi` file between English, Korean, and Japanese with `usagi convert` (comments preserved!).
- **Delta-Optimized Text Generator**: Convert any string — including Korean, Japanese, and emojis — into compact UsagiGo code via `usagi gen`.
- **100% In-Character Errors**:
  | Error Kind | 🇺🇸 English | 🇰🇷 한국어 | 🇯🇵 日本語 |
  | :--- | :--- | :--- | :--- |
  | **Syntax Error** | `PURURURU!!` | `뿌루루루!!` | `プルルル!!` |
  | **Infinite Loop Guard** | `PURURURURURURURURURURURURU!!` | `뿌루루루루루루루루루루루루루!!` | `プルルルルルルルルルルルルル!!` |
- **Visual Step Debugger Web Playground (`web/index.html`)**: Synced line numbers, single-step & auto-trace execution, semicolon one-liner packer, shareable URL hash, and optional 8-bit Web Audio synth.
- **Zero Dependencies**: Built strictly on Node.js 18+ built-in modules.

---

## 🚀 Quick Start (CLI & REPL)

```bash
git clone https://github.com/daexung/usagigo.git
cd usagigo

# 1. Run 10-term Fibonacci sequence
node ./bin/usagi.js examples/fibonacci.usagi
# => 1 1 2 3 5 8 13 21 34 55

# 2. Calculate 5! = 120 using stdin (HAA?)
node ./bin/usagi.js examples/factorial.usagi --stdin "5"

# 3. Translate any program to English or Japanese
node ./bin/usagi.js convert examples/pyramid.usagi --to en
node ./bin/usagi.js convert examples/pyramid.usagi --to ja

# 4. Generate UsagiGo code for any text
node ./bin/usagi.js gen "Hello, Usagi!" --lang en

# 5. Pack into a semicolon one-liner
node ./bin/usagi.js oneline examples/countdown.usagi

# 6. Start interactive REPL
node ./bin/usagi.js repl --lang en

# 7. Run automated tests
npm test
```

---

## 📖 Syntax Reference

Every program MUST begin with **`TSUTSU URAURA`** and end with **`PURIT`** (file extension: `.usagi`).

| Feature | 🇺🇸 English | 🇰🇷 한국어 | 🇯🇵 日本語 | Example |
| :--- | :--- | :--- | :--- | :--- |
| **Start** | `TSUTSU URAURA` | `쯔쯔 우라우라` | `ツツ ウラウラ` | Required first line |
| **End / Halt** | `PURIT` | `뿌릿` | `プリッ` | Required last line (`PURIT [expr]` exits early) |
| **Numbers & Mul** | `!` (+1), `~` (-1), ` ` (×) | Same | Same | `!!!` = 3, `!! !!!` = 6, `~~` = -2 |
| **Read Variable** | `HA`, `HAHA`, `HAHAHA`... | `하`, `하하`... | `ハ`, `ハハ`... | Count of `HA` = 1-based register index |
| **Assign Variable** | `PURU`, `PURURU`... | `푸루`, `푸루루`... | `プル`, `プルル`... | Count of `RU` = target register index |
| **Dynamic Array** | `PURU[expr] [val]` / `[expr]` | `푸루[식] [값]` | `プル[式] [値]` | `PURU[HA] !!!`, `YAHA [!!!!!]` |
| **Print Number** | `YAHA [expr]` | `야하 [식]` | `ヤハ [式]` | Inline decimal output |
| **Print Char** | `II~ [expr]` / `II~` | `이~ [식]` / `이~` | `イ〜 [式]` / `イ〜` | Unicode code point (`\n` if 0 or omitted) |
| **Read Integer** | `PURU HAA?` | `푸루 하아?` | `プル ハァ?` | Reads integer from stdin into register |
| **If-Zero** | `FUUN [expr]? [stmt]` | `후웅 [식]? [명령]` | `フゥン [式]? [命令]` | Executes `stmt` when `expr == 0` |
| **Jump (`goto`)** | `UNA [expr]` | `우나 [식]` | `ウナ [式]` | Jumps to 1-based line number |
| **Comments / 1-line** | `#`, `//` / `;` | Same | Same | End-of-line comments & `;` one-liners |

### 💡 Arithmetic Idioms
- **Addition (`A + B`)**: `HA!HAHA~` → `HA + 1 + HAHA - 1` = **`HA + HAHA`**
- **Negation (`-A`)**: `HA ~` → `HA × (-1)` = **`-HA`**

---

## 🛠️ Implementations & Contributing

**Community ports to other languages are very welcome!** ✨

| Implementation | Status | Location |
| :--- | :---: | :--- |
| **JavaScript (Node.js + CLI + REPL)** | ✅ Official | [`src/index.js`](src/index.js), [`bin/usagi.js`](bin/usagi.js) |
| **Web Playground (Browser)** | ✅ Official | [`web/index.html`](web/index.html) |
| **Python / Rust / Go / C++** | 🙋 Help Wanted | Open a PR! |
| **VS Code Syntax Highlighting** | 🙋 Help Wanted | Open a PR! |

See [`SPEC.md`](SPEC.md) for the complete formal specification. If this made you laugh, consider leaving a ⭐ Star!

---

## ⚖️ Disclaimer

This is an **unofficial, non-commercial fan-made open-source project**. Original *Chiikawa* characters and IP belong to Nagano / Chiikawa Committee.

MIT License · Made with `YAHA!`
