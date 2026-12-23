// Usagi-lang Core Interpreter, Steppable VM, Dialect Converter & Code Generator
// Supports Korean (ko), Japanese (ja), and English (en) dialects seamlessly.

export const DIALECTS = {
  ko: {
    code: 'ko',
    name: '한국어',
    start: '쯔쯔 우라우라',
    end: '뿌릿',
    varToken: '하',
    assignHead: '푸',
    assignUnit: '루',
    printNumPrefix: '야하',
    printCharPrefix: '이~',
    input: '하아?',
    ifKw: '후웅',
    gotoKw: '우나',
    syntaxErr: '뿌루루루!!',
    loopErr: '뿌루루루루루루루루루루루루루!!',
    quotes: ['쯔쯔 우라우라!', '야하!', '우나!', '뿌루루루!!', '후웅?', '뿌릿!']
  },
  ja: {
    code: 'ja',
    name: '日本語',
    start: 'ツツ ウラウラ',
    end: 'プリッ',
    varToken: 'ハ',
    assignHead: 'プ',
    assignUnit: 'ル',
    printNumPrefix: 'ヤハ',
    printCharPrefix: 'イ〜',
    input: 'ハァ?',
    ifKw: 'フゥン',
    gotoKw: 'ウナ',
    syntaxErr: 'プルルル!!',
    loopErr: 'プルルルルルルルルルルルルル!!',
    quotes: ['ツツ ウラウラ！', 'ヤハ！', 'ウナ！', 'プルルル!!', 'フゥン?', 'プリッ！']
  },
  en: {
    code: 'en',
    name: 'English',
    start: 'TSUTSU URAURA',
    end: 'PURIT',
    varToken: 'HA',
    assignHead: 'PU',
    assignUnit: 'RU',
    printNumPrefix: 'YAHA',
    printCharPrefix: 'II~',
    input: 'HAA?',
    ifKw: 'FUUN',
    gotoKw: 'UNA',
    syntaxErr: 'PURURURU!!',
    loopErr: 'PURURURURURURURURURURURURU!!',
    quotes: ['TSUTSU URAURA!', 'YAHA!', 'UNA!', 'PURURURU!!', 'FUUN?', 'PURIT!']
  }
};

export class UsagiError extends Error {
  constructor(message, { kind = 'syntax', line = null, dialect = 'ko', reason = null, hint = '' } = {}) {
    super(message);
    this.name = 'UsagiError';
    this.kind = kind; // 'syntax' | 'loop' | 'overflow'
    this.line = line; // 1-based line number
    this.dialect = dialect;
    this.reason = reason; // key of HINTS
    this.hint = hint; // plain explanation in the program's language
  }
}

// What went wrong, in plain words. `x` is the offending text or number.
const HINTS = {
  ko: {
    start: () => '첫 줄은 쯔쯔 우라우라 여야 합니다.',
    end: () => '마지막 줄은 뿌릿 이어야 합니다.',
    command: x => `모르는 명령어입니다: ${x}`,
    symbol: x => `여기에 쓸 수 없는 글자입니다: ${x}`,
    digit: x => `숫자 ${x} 대신 ! 를 쓰세요. 3은 !!! 입니다.`,
    bracket: () => '대괄호 [ ] 의 짝이 맞지 않거나 안이 비어 있습니다.',
    question: () => '후웅 조건 뒤에 ? 가 없습니다. 예: 후웅 하? 뿌릿',
    then: () => '? 뒤에 실행할 명령이 없습니다. 예: 후웅 하? 뿌릿',
    target: () => '우나 뒤에 이동할 줄 번호가 없습니다. 예: 우나 !!!',
    loop: x => `${x}스텝을 넘겨서 멈췄습니다. 끝나지 않는 반복이 있는지 확인하세요.`,
    overflow: () => '숫자가 너무 커져서 멈췄습니다.'
  },
  ja: {
    start: () => '最初の行は ツツ ウラウラ にしてください。',
    end: () => '最後の行は プリッ にしてください。',
    command: x => `知らない命令です: ${x}`,
    symbol: x => `ここでは使えない文字です: ${x}`,
    digit: x => `数字 ${x} の代わりに ! を使ってください。3 は !!! です。`,
    bracket: () => '角括弧 [ ] の対応が合っていないか、中が空です。',
    question: () => 'フゥン の条件の後に ? がありません。例: フゥン ハ? プリッ',
    then: () => '? の後に実行する命令がありません。例: フゥン ハ? プリッ',
    target: () => 'ウナ の後に移動先の行番号がありません。例: ウナ !!!',
    loop: x => `${x} ステップを超えたので止めました。終わらない繰り返しがないか確認してください。`,
    overflow: () => '数が大きくなりすぎたので止めました。'
  },
  en: {
    start: () => 'The first line must be TSUTSU URAURA.',
    end: () => 'The last line must be PURIT.',
    command: x => `Unknown command: ${x}`,
    symbol: x => `This character can't be used here: ${x}`,
    digit: x => `Use ! instead of the digit ${x}. 3 is written !!!`,
    bracket: () => 'The brackets [ ] are unbalanced or empty.',
    question: () => 'FUUN needs a ? after its condition, as in: FUUN HA? PURIT',
    then: () => 'There is no command after the ?. Example: FUUN HA? PURIT',
    target: () => 'UNA needs a line number to jump to, as in: UNA !!!',
    loop: x => `Stopped after ${x} steps. Check for a loop that never ends.`,
    overflow: () => 'Stopped because a number grew too large.'
  }
};

function usagiError(reason, { dialect = 'ko', line = null } = {}, detail = '') {
  const kind = reason === 'loop' || reason === 'overflow' ? reason : 'syntax';
  const message = kind === 'loop' ? DIALECTS[dialect].loopErr : DIALECTS[dialect].syntaxErr;
  return new UsagiError(message, { kind, line, dialect, reason, hint: HINTS[dialect][reason](detail) });
}

export function detectDialect(source) {
  // The opening line decides; otherwise look for keywords outside comments
  const statements = splitStatements(source);
  const first = statements.find(Boolean) ?? '';
  if (isStartLine(first)) return /^쯔/.test(first) ? 'ko' : /^ツ/.test(first) ? 'ja' : 'en';
  source = statements.join('\n');

  if (/ツツ|プリッ|ヤハ|ウナ|フゥン|プル/.test(source)) return 'ja';
  if (/\b(TSUTSU|PURIT|YAHA|UNA|FUUN|PURU)\b/i.test(source)) return 'en';
  return 'ko';
}

// Japanese IMEs type full-width symbols. Every mapping is one character to one
// character, so positions in the normalized text match the original.
const FULLWIDTH = {
  '！': '!', '～': '~', '〜': '~', '？': '?', '；': ';', '＃': '#', '［': '[', '］': ']', '　': ' '
};

export function normalizeSymbols(text) {
  return text.replace(/[！～〜？；＃［］　]/g, ch => FULLWIDTH[ch]);
}

function commentStart(normalizedLine) {
  return normalizedLine.search(/#|\/\//);
}

export function stripComment(line) {
  // Supports # comment and // comment
  const norm = normalizeSymbols(line);
  const cut = commentStart(norm);
  return (cut === -1 ? norm : norm.slice(0, cut)).trim();
}

function splitLines(source) {
  return source.replace(/\r\n/g, '\n').split('\n');
}

/**
 * A program is a one-liner when a single line holds all its code, separated by
 * ';'. Blank and comment-only lines around it (such as a final newline) are fine.
 * Returns the index of that line, or -1.
 */
function oneLinerIndex(lines) {
  const used = lines.map(stripComment).flatMap((l, i) => (l ? [i] : []));
  return used.length === 1 && stripComment(lines[used[0]]).includes(';') ? used[0] : -1;
}

export function isOneLiner(source) {
  return oneLinerIndex(splitLines(source)) !== -1;
}

/** Split source into statements with comments removed. Index + 1 is the line number. */
export function splitStatements(source) {
  const lines = splitLines(source);
  const single = oneLinerIndex(lines);
  return single === -1
    ? lines.map(stripComment)
    : stripComment(lines[single]).split(';').map(l => l.trim());
}

export function isStartLine(line) {
  const norm = line.replace(/\s+/g, ' ').trim();
  return norm === '쯔쯔 우라우라' || norm === 'ツツ ウラウラ' || norm.toUpperCase() === 'TSUTSU URAURA';
}

export function isEndFooter(line) {
  const norm = line.trim();
  return norm === '뿌릿' || norm === 'プリッ' || norm.toUpperCase() === 'PURIT';
}

export function isInputToken(rhs) {
  const norm = rhs.replace(/\s+/g, '').trim();
  return norm === '하아?' || norm === 'ハァ?' || norm.toUpperCase() === 'HAA?';
}

// Integers are unbounded, but a squaring loop would freeze the host long before
// the engine gives up, so values past 2^1,000,000 (about 300,000 digits) stop.
const MAX_MAGNITUDE = 1n << 1000000n;

function readCell(vars, idx) {
  return vars[idx] ?? 0n;
}

/**
 * Evaluate an Usagi-lang arithmetic expression to a BigInt:
 * - Space separates multiplication factors: A B => A * B
 * - Within a factor:
 *   - '!' => +1
 *   - '~' => -1
 *   - '하' / 'ハ' / 'HA' repeated N times => +vars[N]
 *   - '[expr]' => indirect memory access +vars[evalExpr(expr)]
 */
export function evalExpr(expr, vars, { dialect = 'ko', line = null } = {}) {
  const trimmed = expr.trim();
  if (!trimmed) return 0n;

  // Split into whitespace-separated multiplication factors, keeping [...] blocks intact
  const factors = [];
  let current = '';
  let depth = 0;
  for (let i = 0; i < trimmed.length; i++) {
    const ch = trimmed[i];
    if (ch === '[') {
      depth++;
      current += ch;
    } else if (ch === ']') {
      depth--;
      if (depth < 0) throw usagiError('bracket', { dialect, line });
      current += ch;
    } else if (/\s/.test(ch) && depth === 0) {
      if (current) {
        factors.push(current);
        current = '';
      }
    } else {
      current += ch;
    }
  }
  if (depth !== 0) throw usagiError('bracket', { dialect, line });
  if (current) factors.push(current);

  let product = 1n;
  for (const factor of factors) {
    let sum = 0n;
    let i = 0;
    while (i < factor.length) {
      const ch = factor[i];
      if (ch === '!') {
        sum += 1n;
        i++;
      } else if (ch === '~') {
        sum -= 1n;
        i++;
      } else if (ch === '하' || ch === 'ハ') {
        let count = 0;
        while (i < factor.length && factor[i] === ch) {
          count++;
          i++;
        }
        sum += readCell(vars, count);
      } else if (factor.slice(i, i + 2).toUpperCase() === 'HA') {
        let count = 0;
        while (factor.slice(i, i + 2).toUpperCase() === 'HA') {
          count++;
          i += 2;
        }
        sum += readCell(vars, count);
      } else if (ch === '[') {
        let d = 1;
        let j = i + 1;
        while (j < factor.length && d > 0) {
          if (factor[j] === '[') d++;
          else if (factor[j] === ']') d--;
          j++;
        }
        const inner = factor.slice(i + 1, j - 1);
        if (!inner.trim()) throw usagiError('bracket', { dialect, line });
        const idx = evalExpr(inner, vars, { dialect, line });
        sum += readCell(vars, idx);
        i = j;
      } else {
        const number = factor.slice(i).match(/^\d+/);
        if (number) throw usagiError('digit', { dialect, line }, number[0]);
        throw usagiError('symbol', { dialect, line }, String.fromCodePoint(factor.codePointAt(i)));
      }
    }
    product *= sum;
    if (product > MAX_MAGNITUDE || product < -MAX_MAGNITUDE) {
      throw usagiError('overflow', { dialect, line });
    }
  }
  return product;
}

/**
 * Parse assignment statement:
 * - Direct: 푸루... [rhs] / プル... [rhs] / PURU... [rhs]
 * - Indirect array: 푸루[indexExpr] [rhs] / プル[indexExpr] [rhs] / PURU[indexExpr] [rhs]
 */
export function parseAssign(stmt) {
  // Indirect indexing: 푸루[expr] rhs / プル[expr] rhs / PURU[expr] rhs
  let m = stmt.match(/^(?:푸루|プル|PURU)\[/i);
  if (m) {
    const open = m[0].length - 1;
    let depth = 0;
    for (let i = open; i < stmt.length; i++) {
      if (stmt[i] === '[') depth++;
      else if (stmt[i] === ']' && --depth === 0) {
        const indirectExpr = stmt.slice(open + 1, i).trim();
        return indirectExpr ? { indirectExpr, rhs: stmt.slice(i + 1).trim() } : null;
      }
    }
    return null;
  }
  m = stmt.match(/^푸(루+)(?=$|[\s!~하ハ\[])([\s\S]*)$/);
  if (m) return { varIdx: m[1].length, rhs: m[2].trim() };

  m = stmt.match(/^プ(ル+)(?=$|[\s!~하ハ\[])([\s\S]*)$/);
  if (m) return { varIdx: m[1].length, rhs: m[2].trim() };

  m = stmt.match(/^PU((?:RU)+)(?=$|[\s!~\[])/i);
  if (m) {
    const kwLen = 2 + m[1].length;
    return { varIdx: m[1].length / 2, rhs: stmt.slice(kwLen).trim() };
  }
  // Also allow attached input like 푸루하아?
  m = stmt.match(/^푸(루+)(하아\?)$/);
  if (m) return { varIdx: m[1].length, rhs: m[2] };
  m = stmt.match(/^プ(ル+)(ハァ\?)$/);
  if (m) return { varIdx: m[1].length, rhs: m[2] };
  m = stmt.match(/^PU((?:RU)+)(HAA\?)$/i);
  if (m) return { varIdx: m[1].length / 2, rhs: m[2] };

  return null;
}

/**
 * Parse a single stripped statement into an AST node (validates syntax!)
 */
export function parseStatement(stmt, { dialect = 'ko', line = null } = {}) {
  const s = normalizeSymbols(stmt).trim();
  if (!s) return { type: 'noop' };

  // END / HALT with optional exit code: 뿌릿 [expr]
  const endMatch = s.match(/^(뿌릿|プリッ|PURIT)(?=$|[\s!~하ハ\[])([\s\S]*)$/i);
  if (endMatch) {
    return { type: 'halt', expr: endMatch[2].trim() };
  }

  // IF: 후웅 [cond]? [cmd]
  const ifMatch = s.match(/^(후웅|フゥン|FUUN)([\s\S]*?)\?([\s\S]*)$/i);
  if (ifMatch) {
    const condExpr = ifMatch[2].trim();
    const thenRaw = ifMatch[3].trim();
    if (!thenRaw) throw usagiError('then', { dialect, line });
    const thenNode = parseStatement(thenRaw, { dialect, line });
    return { type: 'if', condExpr, thenNode };
  }

  // GOTO: 우나 [lineExpr]
  const gotoMatch = s.match(/^(우나|ウナ|UNA)(?=$|[\s!~하ハ\[])([\s\S]*)$/i);
  if (gotoMatch) {
    const targetExpr = gotoMatch[2].trim();
    if (!targetExpr) throw usagiError('target', { dialect, line });
    return { type: 'goto', targetExpr };
  }

  // PRINT CHAR: 이~ [expr]
  const printCharMatch = s.match(/^(이~|イ~|II~)([\s\S]*)$/i);
  if (printCharMatch) {
    return { type: 'printChar', expr: printCharMatch[2].trim() };
  }

  // PRINT NUM: 야하 [expr]
  const printNumMatch = s.match(/^(야하|ヤハ|YAHA)(?=$|[\s!~하ハ\[])([\s\S]*)$/i);
  if (printNumMatch) {
    return { type: 'printNum', expr: printNumMatch[2].trim() };
  }

  // ASSIGN / INPUT
  const assigned = parseAssign(s);
  if (assigned) {
    if (isInputToken(assigned.rhs)) {
      return {
        type: 'input',
        varIdx: assigned.varIdx ?? null,
        indirectExpr: assigned.indirectExpr ?? null
      };
    }
    return {
      type: 'assign',
      varIdx: assigned.varIdx ?? null,
      indirectExpr: assigned.indirectExpr ?? null,
      expr: assigned.rhs
    };
  }

  const where = { dialect, line };
  if (/^(?:후웅|フゥン|FUUN)(?=$|[\s!~하ハ\[])/i.test(s)) throw usagiError('question', where);
  if (/^(?:푸루|プル|PURU)\[/i.test(s)) throw usagiError('bracket', where);
  // A known command with something odd attached, such as 푸루3
  const attached = s.match(/^(?:푸루+|プル+|PU(?:RU)+|야하|ヤハ|YAHA|우나|ウナ|UNA|뿌릿|プリッ|PURIT)(\d+)/i);
  if (attached) throw usagiError('digit', where, attached[1]);
  throw usagiError('command', where, s.split(/\s/)[0]);
}

function parseInputs(stdin) {
  if (Array.isArray(stdin)) return stdin.map(v => parseInteger(String(v)));
  const text = String(stdin ?? '').trim();
  return text ? text.split(/[\s,]+/).map(parseInteger) : [];
}

/** Leading integer of a token as a BigInt, 0n when there is none. */
export function parseInteger(token) {
  const m = token.trim().match(/^[+-]?\d+/);
  return m ? BigInt(m[0]) : 0n;
}

/**
 * Execute one parsed statement. `ctx` holds { vars, dialect, output, readInput() }.
 * Returns { action: 'next' | 'jump' | 'halt', ... }.
 */
export function executeNode(node, ctx, line = null) {
  const evaluate = expr => evalExpr(expr, ctx.vars, { dialect: ctx.dialect, line });
  const target = () => String(node.indirectExpr ? evaluate(node.indirectExpr) : node.varIdx);
  const print = (text) => {
    ctx.output += text;
    return { action: 'next', outputDelta: text };
  };

  switch (node?.type) {
    case 'halt':
      return { action: 'halt', exitCode: Number(evaluate(node.expr)) };
    case 'if':
      return evaluate(node.condExpr) === 0n ? executeNode(node.thenNode, ctx, line) : { action: 'next' };
    case 'goto':
      return { action: 'jump', targetLine: Number(evaluate(node.targetExpr)) };
    case 'printChar': {
      const val = evaluate(node.expr);
      if (val === 0n) return print('\n');
      return print(val > 0n && val <= 0x10ffffn ? String.fromCodePoint(Number(val)) : '?');
    }
    case 'printNum':
      return print(String(evaluate(node.expr)));
    case 'input': {
      const idx = target();
      ctx.vars[idx] = ctx.readInput();
      return { action: 'next', changedVar: idx };
    }
    case 'assign': {
      const idx = target();
      ctx.vars[idx] = evaluate(node.expr);
      return { action: 'next', changedVar: idx };
    }
    default:
      return { action: 'next' };
  }
}

/**
 * Steppable Virtual Machine for Usagi-lang (powers the CLI, the fast run and the
 * Playground debugger). Cells in `vars` are BigInts. `onInput` is called for
 * `하아?` once `stdin` is used up and may return a number, BigInt or string.
 */
export class UsagiVM {
  constructor(source, { stdin = '', dialect = null, maxSteps = 100000, onInput = null } = {}) {
    this.dialect = dialect || detectDialect(source);
    this.maxSteps = maxSteps;
    this.onInput = onInput;

    this.lines = splitStatements(source);

    let firstIdx = this.lines.findIndex(l => l.length > 0);
    let lastIdx = this.lines.length - 1;
    while (lastIdx >= 0 && this.lines[lastIdx].length === 0) lastIdx--;

    const at = i => ({ dialect: this.dialect, line: i + 1 });
    if (firstIdx === -1) throw usagiError('start', at(0));
    if (!isStartLine(this.lines[firstIdx])) throw usagiError('start', at(firstIdx));
    if (!isEndFooter(this.lines[lastIdx])) throw usagiError('end', at(lastIdx));

    // Pre-parse all statements between header and footer so syntax errors are caught upfront with exact line!
    this.ast = new Array(this.lines.length).fill(null);
    this.ast[firstIdx] = { type: 'start' };
    this.ast[lastIdx] = { type: 'halt', expr: '' };

    // Expressions are checked against empty memory, which also catches bad tokens on branches that never run
    for (let i = 0; i < this.lines.length; i++) {
      if (i === firstIdx || i === lastIdx) continue;
      this.ast[i] = parseStatement(this.lines[i], at(i));
      this._validateNodeExprs(this.ast[i], i + 1);
    }

    this.firstIdx = firstIdx;
    this.lastIdx = lastIdx;
    this.inputs = parseInputs(stdin);
    this.inputPtr = 0;

    this.vars = {};
    this.output = '';
    this.steps = 0;
    this.halted = false;
    this.exitCode = 0;
    this.pc = firstIdx + 1; // 0-based line index
    this._skipBlank();
  }

  _validateNodeExprs(node, line) {
    if (!node) return;
    const dummy = {};
    if (node.expr) evalExpr(node.expr, dummy, { dialect: this.dialect, line });
    if (node.condExpr) evalExpr(node.condExpr, dummy, { dialect: this.dialect, line });
    if (node.targetExpr) evalExpr(node.targetExpr, dummy, { dialect: this.dialect, line });
    if (node.indirectExpr) evalExpr(node.indirectExpr, dummy, { dialect: this.dialect, line });
    if (node.thenNode) this._validateNodeExprs(node.thenNode, line);
  }

  readInput() {
    if (this.inputPtr < this.inputs.length) return this.inputs[this.inputPtr++];
    return this.onInput ? parseInteger(String(this.onInput() ?? '')) : 0n;
  }

  _skipBlank() {
    while (this.pc <= this.lastIdx && this.ast[this.pc].type === 'noop') this.pc++;
  }

  /**
   * Execute one non-empty line step.
   */
  step() {
    // Blank and comment lines never use up a step
    if (!this.halted) this._skipBlank();
    if (this.halted || this.pc < 0 || this.pc > this.lastIdx) {
      this.halted = true;
      return { halted: true, executedLine: null, nextLine: null, changedVar: null, outputDelta: '' };
    }

    this.steps++;
    if (this.steps > this.maxSteps) {
      throw usagiError('loop', { dialect: this.dialect, line: this.pc + 1 }, this.maxSteps.toLocaleString('en-US'));
    }

    const executedLine = this.pc + 1;
    const node = this.ast[this.pc];
    const res = executeNode(node, this, executedLine);

    if (res.action === 'halt') {
      this.exitCode = res.exitCode;
      this.halted = true;
    } else if (res.action === 'jump') {
      this.pc = res.targetLine - 1;
      if (this.pc < 0 || this.pc > this.lastIdx) {
        this.halted = true;
      } else {
        this._skipBlank();
      }
    } else {
      this.pc++;
      // Land on the next real statement so the debugger can point at it
      this._skipBlank();
      if (this.pc > this.lastIdx) this.halted = true;
    }

    return {
      halted: this.halted,
      executedLine,
      nextLine: this.halted ? null : this.pc + 1,
      changedVar: res.changedVar ?? null,
      outputDelta: res.outputDelta || ''
    };
  }

  run() {
    while (!this.halted) {
      this.step();
    }
    return {
      output: this.output,
      vars: { ...this.vars },
      steps: this.steps,
      exitCode: this.exitCode,
      dialect: this.dialect
    };
  }
}

export function runUsagi(source, stdin = '', options = {}) {
  const vm = new UsagiVM(source, { stdin, ...options });
  return vm.run();
}

// =========================================================
// Dialect Converter (ko <-> ja <-> en, preserving comments!)
// =========================================================
function replaceVarsInExpr(expr, targetDialect) {
  const d = DIALECTS[targetDialect];
  return expr.replace(/하+|ハ+|(?:HA)+/gi, (m) => {
    const count = m.toUpperCase().startsWith('HA') ? m.length / 2 : m.length;
    return d.varToken.repeat(count);
  });
}

export function convertStmt(rawLine, targetDialect) {
  const d = DIALECTS[targetDialect];
  // Preserve comment suffix if present
  const norm = normalizeSymbols(rawLine);
  const cutIdx = commentStart(norm);
  const codePart = cutIdx === -1 ? norm : norm.slice(0, cutIdx);
  const commentPart = cutIdx === -1 ? '' : rawLine.slice(cutIdx);

  const leadingWS = (codePart.match(/^\s*/) || [''])[0];
  const s = codePart.trim();
  if (!s) return rawLine;

  const finish = (converted) => leadingWS + converted + (commentPart ? (converted ? ' ' + commentPart.trim() : commentPart) : '');

  if (isStartLine(s)) return finish(d.start);
  if (isEndFooter(s)) return finish(d.end);

  const endMatch = s.match(/^(뿌릿|プリッ|PURIT)(?=$|[\s!~하ハ\[])([\s\S]*)$/i);
  if (endMatch) {
    const rest = replaceVarsInExpr(endMatch[2].trim(), targetDialect);
    return finish(rest ? `${d.end} ${rest}` : d.end);
  }

  const ifMatch = s.match(/^(후웅|フゥン|FUUN)([\s\S]*?)\?([\s\S]*)$/i);
  if (ifMatch) {
    const cond = replaceVarsInExpr(ifMatch[2].trim(), targetDialect);
    const inner = convertStmt(ifMatch[3].trim(), targetDialect);
    return finish(`${d.ifKw}${cond ? ' ' + cond : ''}? ${inner}`);
  }

  const gotoMatch = s.match(/^(우나|ウナ|UNA)(?=$|[\s!~하ハ\[])([\s\S]*)$/i);
  if (gotoMatch) {
    return finish(`${d.gotoKw} ${replaceVarsInExpr(gotoMatch[2].trim(), targetDialect)}`);
  }

  const printCharMatch = s.match(/^(이~|イ~|II~)([\s\S]*)$/i);
  if (printCharMatch) {
    const rest = replaceVarsInExpr(printCharMatch[2].trim(), targetDialect);
    return finish(rest ? `${d.printCharPrefix} ${rest}` : d.printCharPrefix);
  }

  const printNumMatch = s.match(/^(야하|ヤハ|YAHA)(?=$|[\s!~하ハ\[])([\s\S]*)$/i);
  if (printNumMatch) {
    const rest = replaceVarsInExpr(printNumMatch[2].trim(), targetDialect);
    return finish(rest ? `${d.printNumPrefix} ${rest}` : d.printNumPrefix);
  }

  const assigned = parseAssign(s);
  if (assigned) {
    const kw = assigned.indirectExpr
      ? `${d.assignHead}${d.assignUnit}[${replaceVarsInExpr(assigned.indirectExpr, targetDialect)}]`
      : `${d.assignHead}${d.assignUnit.repeat(assigned.varIdx)}`;
    if (isInputToken(assigned.rhs)) {
      return finish(`${kw} ${d.input}`);
    }
    const rest = replaceVarsInExpr(assigned.rhs, targetDialect);
    return finish(rest ? `${kw} ${rest}` : kw);
  }

  return rawLine;
}

export function convertCode(source, targetDialect) {
  const lines = splitLines(source);
  const single = oneLinerIndex(lines);
  return lines.map((line, i) => {
    if (i !== single) return convertStmt(line, targetDialect);
    const cut = commentStart(normalizeSymbols(line));
    const code = stripComment(line).split(';').map(s => convertStmt(s.trim(), targetDialect)).join('; ');
    return cut === -1 ? code : `${code} ${line.slice(cut)}`;
  }).join('\n');
}

export function toOneLiner(source) {
  const statements = splitStatements(source);
  while (statements.length > 0 && statements[statements.length - 1] === '') statements.pop();
  return statements.join('; ');
}

/** Spread a one-liner over several lines; line numbers stay the same. */
export function toMultiLine(source) {
  return splitStatements(source).join('\n');
}

// =========================================================
// Text -> Usagi-lang Optimal Code Generator
// =========================================================
function pluses(n) { return '!'.repeat(n); }
function minuses(n) { return '~'.repeat(n); }

export function generateUsagiForText(text, dialect = 'ko') {
  const d = DIALECTS[dialect] || DIALECTS.ko;
  const assign1 = d.assignHead + d.assignUnit;
  const lines = [d.start];
  const chars = Array.from(text);

  let prevVal = null;

  for (const ch of chars) {
    if (ch === '\n') {
      lines.push(`${d.printCharPrefix}`);
      continue;
    }
    const n = ch.codePointAt(0);

    // Delta optimization: if close to previous stored var[1], reuse var[1]!
    if (prevVal !== null && Math.abs(n - prevVal) <= 10) {
      const diff = n - prevVal;
      const adj = diff === 0 ? '' : diff > 0 ? pluses(diff) : minuses(-diff);
      lines.push(`${d.printCharPrefix} ${d.varToken}${adj}`);
      continue;
    }

    if (n <= 14) {
      lines.push(`${d.printCharPrefix} ${pluses(n)}`);
    } else if (n <= 255) {
      let bestA = 1, bestB = n, bestRem = 0, bestScore = Infinity;
      const sq = Math.round(Math.sqrt(n));
      for (let a = Math.max(2, sq - 5); a <= sq + 5; a++) {
        const b = Math.max(1, Math.round(n / a));
        const rem = n - a * b;
        const score = a + b + Math.abs(rem) * 2;
        if (score < bestScore) {
          bestScore = score; bestA = a; bestB = b; bestRem = rem;
        }
      }
      if (bestRem === 0) {
        lines.push(`${assign1} ${pluses(bestA)} ${pluses(bestB)}`);
        lines.push(`${d.printCharPrefix} ${d.varToken}`);
        prevVal = n;
      } else {
        const base = bestA * bestB;
        lines.push(`${assign1} ${pluses(bestA)} ${pluses(bestB)}`);
        const adj = bestRem > 0 ? pluses(bestRem) : minuses(-bestRem);
        lines.push(`${d.printCharPrefix} ${d.varToken}${adj}`);
        prevVal = base;
      }
    } else {
      const cb = Math.max(2, Math.round(Math.cbrt(n)));
      let bestA = cb, bestB = cb, bestC = cb, bestRem = n - cb * cb * cb, bestScore = Infinity;
      for (let a = Math.max(2, cb - 5); a <= cb + 5; a++) {
        const rem2 = n / a;
        const sq = Math.max(2, Math.round(Math.sqrt(rem2)));
        for (let b = Math.max(2, sq - 4); b <= sq + 4; b++) {
          const c = Math.max(1, Math.round(n / (a * b)));
          const rem = n - a * b * c;
          const score = a + b + c + Math.abs(rem) * 2;
          if (score < bestScore) {
            bestScore = score; bestA = a; bestB = b; bestC = c; bestRem = rem;
          }
        }
      }
      const base = bestA * bestB * bestC;
      lines.push(`${assign1} ${pluses(bestA)} ${pluses(bestB)} ${pluses(bestC)}`);
      if (bestRem === 0) {
        lines.push(`${d.printCharPrefix} ${d.varToken}`);
      } else {
        const adj = bestRem > 0 ? pluses(bestRem) : minuses(-bestRem);
        lines.push(`${d.printCharPrefix} ${d.varToken}${adj}`);
      }
      prevVal = base;
    }
  }

  lines.push(d.end);
  return lines.join('\n');
}
