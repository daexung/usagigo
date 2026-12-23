# UsagiGo v1.1 Formal Specification (`SPEC.md`)

## 1. Program Structure

- **Encoding**: UTF-8
- **File Extension**: `.usagi`
- **Line Separation**: Newline (`\n` or `\r\n`), or semicolon (`;`) when all code is on a single line. Blank and comment-only lines around that line are ignored, and statement numbers then act as line numbers.
- **Full-width symbols**: `！` `～` `〜` `？` `；` `＃` `［` `］` and the ideographic space are equivalent to their ASCII forms outside comments and quoted text.
- **Comments**: `# ...` or `// ...` until the end of the line. Comments do not alter 1-based line numbering. `#`, `//` and `;` inside quoted text have no special meaning.
- **Boundaries**:
  - The first non-empty, non-comment statement MUST be `쯔쯔 우라우라` (`ツツ ウラウラ` / `TSUTSU URAURA`).
  - The last non-empty, non-comment statement MUST be `뿌릿` (`プリッ` / `PURIT`).
  - Any violation of boundaries or statement grammar raises a `UsagiError` (`kind: 'syntax'`) with message `뿌루루루!!` (`プルルル!!` / `PURURURU!!`).
  - The error also carries the line number and `hint`, a plain explanation in the language of the opening line.

## 2. Variables

- Variables are numbered and hold integers, positive or negative. A variable that was never set is `0`.
- The number of `루` / `ル` / `RU` after `푸` / `プ` / `PU` is the variable number, both when storing and when reading: `푸루` is variable 1, `푸루루` is variable 2, and so on.
- `[E]` picks a variable by a calculated number: `[!!!]` reads variable 3 and `푸루[!!!] !` stores 1 in it. This number may also be `0` or negative.
- For compatibility with v1.0, reading a variable may also be written as `하` / `ハ` / `HA`, repeated as many times as the variable number.
- Integers are exact at any size. An implementation may stop a program with a `UsagiError` (`kind: 'overflow'`) when a value grows too large; the reference implementation does so once a product is beyond 2 to the power of 1,000,000 (about 300,000 digits), in either direction.

## 3. Expressions (`E`)

These parts can appear in an expression:

| Part | Value |
| :--- | :--- |
| `!` | +1 |
| `~` | -1 |
| `푸루`, `푸루루`, ... | the value of variable 1, 2, ... |
| `[E]` | the value of the variable whose number is `E` |

1. Parts written together are **added**: `!!!` is 3, and `푸루!!` is variable 1 plus 2.
2. Groups separated by spaces are then **multiplied**: `!! !!!` is 2 × 3 = 6. Spaces inside `[ ]` belong to the expression in the brackets.
3. An empty expression is `0`.

Adding always comes before multiplying: `푸루! !!` is (variable 1 + 1) × 2.

### Common calculations

With A in `푸루` and B in `푸루루`:

| Calculation | Code |
| :--- | :--- |
| A + B | `푸루푸루루` |
| A × B | `푸루 푸루루` |
| A × 2 | `푸루 !!` or `푸루푸루` |
| -A | `푸루 ~` |
| A - B | `푸루루루 푸루루 ~` stores -B in variable 3, then `푸루푸루루루` |

## 4. Statements

1. **Assignment**: `푸루... E` or `푸루[E_idx] E` — evaluates `E` and stores into target memory cell.
2. **Input**: `푸루... 하아?` or `푸루[E_idx] 하아?` — reads next integer token from standard input (tokens are separated by whitespace or commas; defaults to `0` on EOF).
3. **Numeric Output**: `야하 E` — writes decimal representation of `eval(E)` without trailing newline.
4. **Character Output**: `이~ E` — if `E` is omitted or `eval(E) == 0`, writes `\n`; otherwise writes the character with code point `eval(E)`, or `?` if there is no such code point.
5. **Conditional (`if-zero`)**: `후웅 E? S` — if `eval(E) == 0`, executes statement `S` on the same step; otherwise advances to next line.
6. **Unconditional Jump**: `우나 E` — sets instruction pointer to 1-based line `eval(E)`. Jumping outside `[1, lastLine]` halts execution.
7. **Early Halt**: `뿌릿 E` — sets process exit code to `eval(E)` (0 if omitted) and halts immediately.
8. **Text Output**: `우~라~ "text"` (`ウ〜ラ〜` / `U~RA~`) — writes the quoted text without a trailing newline. The text is closed by the same kind of quote that opened it, `"…"` or `“…”`, on the same line. `\n`, `\"` and `\\` are the escapes; any other backslash is literal.
9. **Else**: `하아?하아? S` (`ハァ?ハァ?` / `HAA?HAA?`) — must follow an `후웅` statement, or an `하아?하아?` whose `S` is an `후웅` statement, with only blank or comment lines between. When the statement behind the condition(s) above ran, control skips every directly following `하아?하아?`; otherwise `S` is executed.
10. **Loop**: `푸루야 E?` … `후운~` (`プルヤ` … `フーン〜` / `PURUYA` … `HUUN~`) — evaluates `E` before every pass and continues after `후운~` once it is `0`. `E` must not be empty.
11. **Break**: `우깃!!` (`ウギッ!!` / `UGI!!`) — continues after the innermost enclosing loop.
12. **Function**: `먀아…` … `하!` (`ミャア…` … `ハ!` / `MYAA…` … `HA!`) — defines a function. Its number is the number of `아` / `ア` / `A` after `먀` / `ミャ` / `MYA`. Reaching the definition in normal flow skips the body. Each number may be defined once. `하!` behind a condition returns early.
13. **Call**: `우라!` (`ウラ!` / `URA!`) — runs the function whose number is the number of `우라` / `ウラ` / `URA`. When it ends, the program continues with the statement after the call. The function may be defined anywhere in the program. Recursion is allowed. Functions share all memory and take no arguments.

### Blocks
- The lines that open or close a loop or function must be statements of their own, not behind `후웅` or `하아?하아?`.
- Loops nest. Functions can only be defined at the top level.
- Unpaired blocks, a misplaced `우깃!!` or `하아?하아?`, and calls to undefined functions are syntax errors, reported before the program starts.
- `우나` may jump into or out of blocks. `후운~` always returns to its `푸루야`, and `하!` returns to the latest call still pending, or continues with the next line when there is none.

## 5. Execution & Turing Completeness

- Step counter increments on every executed non-empty statement. Exceeding `maxSteps` (default `100,000`) raises `UsagiError` (`kind: 'loop'`) with message `뿌루루루루루루루루루루루루루!!`.
- Output written before an error is kept.
- UsagiGo is **Turing-complete**, meaning it can compute anything other programming languages can: numbers and variables are unlimited, `!` and `~` count up and down, and `후웅` and `우나` make decisions and repeat. The only practical limits are `maxSteps` and the size limit on numbers.
