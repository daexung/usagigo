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

## 2. Memory Model

- Memory consists of an unbounded map of signed integers $M: \mathbb{Z} \to \mathbb{Z}$, where every uninitialized cell defaults to $0$.
- Integers are exact (arbitrary precision). An implementation may stop a program with a `UsagiError` (`kind: 'overflow'`) when a value grows too large; the reference implementation does so beyond $2^{1000000}$.
- Direct variable names address positive indices $k \ge 1$ by repeating `루` / `ル` / `RU` $k$ times after `푸` / `プ` / `PU`, both for reads and for writes. For compatibility with v1.0, a read may also be written as `하` / `ハ` / `HA` repeated $k$ times.
- Indirect addressing `[E]` evaluates expression $E$ to integer $i$ and reads/writes $M[i]$.

## 3. Expressions (`E`)

An expression `E` consists of one or more whitespace-separated **factors** $F_1, F_2, \dots, F_m$ ($m \ge 1$). An empty expression evaluates to $0$.

$$\text{eval}(F_1\ F_2\ \cdots\ F_m) = \prod_{j=1}^{m} \text{evalFactor}(F_j)$$

Each factor $F$ is a concatenation of terms whose values are **summed**:
- `!` $\rightarrow +1$
- `~` $\rightarrow -1$
- $\text{푸}\underbrace{\text{루}\cdots\text{루}}_{k}$ (or `プル…` / `PURU…`, or the v1.0 form `하…` / `ハ…` / `HA…`) $\rightarrow +M[k]$
- `[E']` $\rightarrow +M[\text{eval}(E')]$

### Derived Arithmetic Idioms
- **Addition ($A + B$)**: `푸루푸루루` $= M[1] + M[2]$
- **Self-Addition ($2A$)**: `푸루푸루` $= M[1] + M[1]$ or `푸루 !!` $= M[1] \times 2$
- **Negation ($-A$)**: `푸루 ~` $= M[1] \times (-1) = -M[1]$
- **Subtraction ($A - B$)**: Store `푸루루루 푸루루 ~` ($M[3] = -M[2]$), then evaluate `푸루푸루루루` ($M[1] - M[2]$).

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
10. **Loop**: `푸루야 E?` … `후운~` (`プルヤ` … `フーン〜` / `PURUYA` … `HUUN~`) — evaluates `E` before every pass and continues after `후운~` once it is $0$. `E` must not be empty.
11. **Break**: `우깃!!` (`ウギッ!!` / `UGI!!`) — continues after the innermost enclosing loop.
12. **Function**: `먀아…` … `하!` (`ミャア…` … `ハ!` / `MYAA…` … `HA!`) — defines function $k$, where $k$ is the number of `아` / `ア` / `A` after `먀` / `ミャ` / `MYA`. Reaching the definition in normal flow skips the body. Each number may be defined once. `하!` behind a condition returns early.
13. **Call**: `우라!` (`ウラ!` / `URA!`) with `우라` repeated $k$ times — runs function $k$, which may be defined anywhere in the program, then continues with the next statement. Recursion is allowed. Functions share all memory and take no arguments.

### Blocks
- The lines that open or close a loop or function must be statements of their own, not behind `후웅` or `하아?하아?`.
- Loops nest. Functions can only be defined at the top level.
- Unpaired blocks, a misplaced `우깃!!` or `하아?하아?`, and calls to undefined functions are syntax errors, reported before the program starts.
- `우나` may jump into or out of blocks. `후운~` always returns to its `푸루야`, and `하!` returns to the latest call still pending, or continues with the next line when there is none.

## 5. Execution & Turing Completeness

- Step counter increments on every executed non-empty statement. Exceeding `maxSteps` (default `100,000`) raises `UsagiError` (`kind: 'loop'`) with message `뿌루루루루루루루루루루루루루!!`.
- Output written before an error is kept.
- With unbounded integer registers, indirect addressing (`푸루[E]`, `[E]`), increment (`!`), decrement (`~`), and conditional zero-branching (`후웅 E? 우나 Target`), UsagiGo directly simulates a Minsky Register Machine / RAM machine and is therefore **Turing-complete** (up to configurable `maxSteps`).
