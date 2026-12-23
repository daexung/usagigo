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
  constructor(message, { kind = 'syntax', line = null, dialect = 'ko' } = {}) {
    super(message);
    this.name = 'UsagiError';
    this.kind = kind; // 'syntax' | 'loop'
    this.line = line; // 1-based line number
    this.dialect = dialect;
  }
}

export function detectDialect(source) {
  if (/ツツ|プリッ|ヤハ|ウナ|フゥン|プル/.test(source)) return 'ja';
  if (/\b(TSUTSU|PURIT|YAHA|UNA|FUUN|PURU)\b/i.test(source)) return 'en';
  return 'ko';
}

export function stripComment(line) {
  // Supports # comment and // comment
  let out = line;
  const hashIdx = out.indexOf('#');
  if (hashIdx !== -1) out = out.slice(0, hashIdx);
  const slashIdx = out.indexOf('//');
  if (slashIdx !== -1) out = out.slice(0, slashIdx);
  return out.trim();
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
  return norm === '하아?' || norm === 'ハァ?' || norm === '하아？' || norm === 'ハァ？' || norm.toUpperCase() === 'HAA?';
}

/**
 * Evaluate an Usagi-lang arithmetic expression:
 * - Space separates multiplication factors: A B => A * B
 * - Within a factor:
 *   - '!' => +1
 *   - '~' => -1
 *   - '하' / 'ハ' / 'HA' repeated N times => +vars[N]
 *   - '[expr]' => indirect memory access +vars[evalExpr(expr)]
 */
export function evalExpr(expr, vars, { dialect = 'ko', line = null } = {}) {
  const trimmed = expr.trim();
  if (!trimmed) return 0;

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
      if (depth < 0) {
        throw new UsagiError(DIALECTS[dialect].syntaxErr, { kind: 'syntax', line, dialect });
      }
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
  if (depth !== 0) {
    throw new UsagiError(DIALECTS[dialect].syntaxErr, { kind: 'syntax', line, dialect });
  }
  if (current) factors.push(current);

  let product = 1;
  for (const factor of factors) {
    let sum = 0;
    let i = 0;
    while (i < factor.length) {
      const ch = factor[i];
      if (ch === '!') {
        sum += 1;
        i++;
      } else if (ch === '~') {
        sum -= 1;
        i++;
      } else if (ch === '하' || ch === 'ハ') {
        let count = 0;
        while (i < factor.length && factor[i] === ch) {
          count++;
          i++;
        }
        sum += (vars[count] || 0);
      } else if (factor.slice(i, i + 2).toUpperCase() === 'HA') {
        let count = 0;
        while (factor.slice(i, i + 2).toUpperCase() === 'HA') {
          count++;
          i += 2;
        }
        sum += (vars[count] || 0);
      } else if (ch === '[') {
        let d = 1;
        let j = i + 1;
        while (j < factor.length && d > 0) {
          if (factor[j] === '[') d++;
          else if (factor[j] === ']') d--;
          j++;
        }
        const inner = factor.slice(i + 1, j - 1);
        const idx = evalExpr(inner, vars, { dialect, line });
        sum += (vars[idx] || 0);
        i = j;
      } else {
        throw new UsagiError(DIALECTS[dialect].syntaxErr, { kind: 'syntax', line, dialect });
      }
    }
    product *= sum;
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
  let m = stmt.match(/^(?:푸루|プル|PURU)\[([\s\S]+?)\]([\s\S]*)$/i);
  if (m) {
    return { indirectExpr: m[1].trim(), rhs: m[2].trim() };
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
  m = stmt.match(/^푸(루+)(하아[\?？])$/);
  if (m) return { varIdx: m[1].length, rhs: m[2] };
  m = stmt.match(/^プ(ル+)(ハァ[\?？])$/);
  if (m) return { varIdx: m[1].length, rhs: m[2] };
  m = stmt.match(/^PU((?:RU)+)(HAA\?)$/i);
  if (m) return { varIdx: m[1].length / 2, rhs: m[2] };

  return null;
}

/**
 * Parse a single stripped statement into an AST node (validates syntax!)
 */
export function parseStatement(stmt, { dialect = 'ko', line = null } = {}) {
  const s = stmt.trim();
  if (!s) return { type: 'noop' };

  // END / HALT with optional exit code: 뿌릿 [expr]
  const endMatch = s.match(/^(뿌릿|プリッ|PURIT)(?=$|[\s!~하ハ\[])([\s\S]*)$/i);
  if (endMatch) {
    return { type: 'halt', expr: endMatch[2].trim() };
  }

  // IF: 후웅 [cond]? [cmd]
  const ifMatch = s.match(/^(후웅|フゥン|FUUN)([\s\S]*?)[\?？]([\s\S]*)$/i);
  if (ifMatch) {
    const condExpr = ifMatch[2].trim();
    const thenRaw = ifMatch[3].trim();
    if (!thenRaw) {
      throw new UsagiError(DIALECTS[dialect].syntaxErr, { kind: 'syntax', line, dialect });
    }
    const thenNode = parseStatement(thenRaw, { dialect, line });
    return { type: 'if', condExpr, thenNode };
  }

  // GOTO: 우나 [lineExpr]
  const gotoMatch = s.match(/^(우나|ウナ|UNA)(?=$|[\s!~하ハ\[])([\s\S]*)$/i);
  if (gotoMatch) {
    const targetExpr = gotoMatch[2].trim();
    if (!targetExpr) {
      throw new UsagiError(DIALECTS[dialect].syntaxErr, { kind: 'syntax', line, dialect });
    }
    return { type: 'goto', targetExpr };
  }

  // PRINT CHAR: 이~ [expr]
  const printCharMatch = s.match(/^(이~|イ〜|イ~|II~)([\s\S]*)$/i);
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

  throw new UsagiError(DIALECTS[dialect].syntaxErr, { kind: 'syntax', line, dialect });
}

/**
 * Steppable Virtual Machine for Usagi-lang (powers both fast run & interactive debugger)
 */
export class UsagiVM {
  constructor(source, { stdin = '', dialect = null, maxSteps = 100000, onInput = null } = {}) {
    this.dialect = dialect || detectDialect(source);
    this.maxSteps = maxSteps;
    this.onInput = onInput;

    const rawLines = source.includes('\n')
      ? source.replace(/\r\n/g, '\n').split('\n')
      : source.split(';');

    this.rawLines = rawLines;
    this.lines = rawLines.map(stripComment);

    let firstIdx = this.lines.findIndex(l => l.length > 0);
    let lastIdx = this.lines.length - 1;
    while (lastIdx >= 0 && this.lines[lastIdx].length === 0) lastIdx--;

    if (firstIdx === -1 || firstIdx === lastIdx) {
      throw new UsagiError(DIALECTS[this.dialect].syntaxErr, {
        kind: 'syntax',
        line: 1,
        dialect: this.dialect
      });
    }
    if (!isStartLine(this.lines[firstIdx])) {
      throw new UsagiError(DIALECTS[this.dialect].syntaxErr, {
        kind: 'syntax',
        line: firstIdx + 1,
        dialect: this.dialect
      });
    }
    if (!isEndFooter(this.lines[lastIdx])) {
      throw new UsagiError(DIALECTS[this.dialect].syntaxErr, {
        kind: 'syntax',
        line: lastIdx + 1,
        dialect: this.dialect
      });
    }

    // Pre-parse all statements between header and footer so syntax errors are caught upfront with exact line!
    this.ast = new Array(this.lines.length).fill(null);
    this.ast[firstIdx] = { type: 'start' };
    this.ast[lastIdx] = { type: 'halt', expr: '' };

    for (let i = 0; i < this.lines.length; i++) {
      if (i === firstIdx || i === lastIdx) continue;
      if (!this.lines[i]) {
        this.ast[i] = { type: 'noop' };
      } else if (i < firstIdx || i > lastIdx) {
        throw new UsagiError(DIALECTS[this.dialect].syntaxErr, {
          kind: 'syntax',
          line: i + 1,
          dialect: this.dialect
        });
      } else {
        this.ast[i] = parseStatement(this.lines[i], { dialect: this.dialect, line: i + 1 });
      }
    }

    // Validate expressions statically via dry-check on dummy empty vars (catches invalid tokens even on unreached branches!)
    for (let i = firstIdx + 1; i < lastIdx; i++) {
      this._validateNodeExprs(this.ast[i], i + 1);
    }

    this.firstIdx = firstIdx;
    this.lastIdx = lastIdx;
    this.inputs = typeof stdin === 'string'
      ? (stdin.trim() ? stdin.trim().split(/[\s,]+/).map(v => parseInt(v, 10) || 0) : [])
      : Array.isArray(stdin) ? stdin.map(v => Number(v) || 0) : [];
    this.inputPtr = 0;

    this.vars = {};
    this.output = '';
    this.steps = 0;
    this.halted = false;
    this.exitCode = 0;
    this.pc = firstIdx + 1; // 0-based line index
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

  _execNode(node, line) {
    if (!node || node.type === 'noop' || node.type === 'start') {
      return { action: 'next' };
    }
    if (node.type === 'halt') {
      this.exitCode = node.expr ? evalExpr(node.expr, this.vars, { dialect: this.dialect, line }) : 0;
      this.halted = true;
      return { action: 'halt' };
    }
    if (node.type === 'if') {
      const cond = evalExpr(node.condExpr, this.vars, { dialect: this.dialect, line });
      if (cond === 0) {
        return this._execNode(node.thenNode, line);
      }
      return { action: 'next' };
    }
    if (node.type === 'goto') {
      const targetLine = evalExpr(node.targetExpr, this.vars, { dialect: this.dialect, line });
      return { action: 'jump', targetLine };
    }
    if (node.type === 'printChar') {
      const val = node.expr ? evalExpr(node.expr, this.vars, { dialect: this.dialect, line }) : 0;
      let ch = '\n';
      if (val !== 0) {
        try {
          ch = String.fromCodePoint(val);
        } catch {
          ch = '?';
        }
      }
      this.output += ch;
      return { action: 'next', outputDelta: ch };
    }
    if (node.type === 'printNum') {
      const val = evalExpr(node.expr, this.vars, { dialect: this.dialect, line });
      const s = String(val);
      this.output += s;
      return { action: 'next', outputDelta: s };
    }
    if (node.type === 'input') {
      const idx = node.indirectExpr
        ? evalExpr(node.indirectExpr, this.vars, { dialect: this.dialect, line })
        : node.varIdx;
      let val = 0;
      if (this.inputPtr < this.inputs.length) {
        val = this.inputs[this.inputPtr++];
      } else if (typeof this.onInput === 'function') {
        val = Number(this.onInput()) || 0;
      }
      this.vars[idx] = val;
      return { action: 'next' };
    }
    if (node.type === 'assign') {
      const idx = node.indirectExpr
        ? evalExpr(node.indirectExpr, this.vars, { dialect: this.dialect, line })
        : node.varIdx;
      this.vars[idx] = evalExpr(node.expr, this.vars, { dialect: this.dialect, line });
      return { action: 'next' };
    }
    return { action: 'next' };
  }

  /**
   * Execute one non-empty line step.
   */
  step() {
    // Skip empty/comment lines without burning step budget
    while (!this.halted && this.pc <= this.lastIdx && (!this.ast[this.pc] || this.ast[this.pc].type === 'noop')) {
      this.pc++;
    }
    if (this.halted || this.pc < 0 || this.pc > this.lastIdx) {
      this.halted = true;
      return { halted: true, line: this.pc + 1 };
    }

    this.steps++;
    if (this.steps > this.maxSteps) {
      throw new UsagiError(DIALECTS[this.dialect].loopErr, {
        kind: 'loop',
        line: this.pc + 1,
        dialect: this.dialect
      });
    }

    const executedLine = this.pc + 1;
    const node = this.ast[this.pc];
    const res = this._execNode(node, executedLine);

    if (res.action === 'halt') {
      this.halted = true;
    } else if (res.action === 'jump') {
      this.pc = res.targetLine - 1;
      if (this.pc < 0 || this.pc > this.lastIdx) {
        this.halted = true;
      }
    } else {
      this.pc++;
      // Advance past trailing blanks so debugger lands on next real statement
      while (!this.halted && this.pc <= this.lastIdx && (!this.ast[this.pc] || this.ast[this.pc].type === 'noop')) {
        this.pc++;
      }
      if (this.pc > this.lastIdx) this.halted = true;
    }

    return {
      halted: this.halted,
      executedLine,
      nextLine: this.halted ? null : this.pc + 1,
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
  let codePart = rawLine;
  let commentPart = '';
  const hashIdx = rawLine.indexOf('#');
  const slashIdx = rawLine.indexOf('//');
  let cutIdx = -1;
  if (hashIdx !== -1 && slashIdx !== -1) cutIdx = Math.min(hashIdx, slashIdx);
  else if (hashIdx !== -1) cutIdx = hashIdx;
  else if (slashIdx !== -1) cutIdx = slashIdx;

  if (cutIdx !== -1) {
    codePart = rawLine.slice(0, cutIdx);
    commentPart = rawLine.slice(cutIdx);
  }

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

  const ifMatch = s.match(/^(후웅|フゥン|FUUN)([\s\S]*?)[\?？]([\s\S]*)$/i);
  if (ifMatch) {
    const cond = replaceVarsInExpr(ifMatch[2].trim(), targetDialect);
    const inner = convertStmt(ifMatch[3].trim(), targetDialect);
    return finish(`${d.ifKw}${cond ? ' ' + cond : ''}? ${inner}`);
  }

  const gotoMatch = s.match(/^(우나|ウナ|UNA)(?=$|[\s!~하ハ\[])([\s\S]*)$/i);
  if (gotoMatch) {
    return finish(`${d.gotoKw} ${replaceVarsInExpr(gotoMatch[2].trim(), targetDialect)}`);
  }

  const printCharMatch = s.match(/^(이~|イ〜|イ~|II~)([\s\S]*)$/i);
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
  if (!source.includes('\n') && source.includes(';')) {
    return source.split(';').map(s => convertStmt(s.trim(), targetDialect)).join('; ');
  }
  return source.replace(/\r\n/g, '\n').split('\n').map(line => convertStmt(line, targetDialect)).join('\n');
}

export function toOneLiner(source) {
  const stripped = source
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map(stripComment);
  while (stripped.length > 0 && stripped[stripped.length - 1] === '') {
    stripped.pop();
  }
  return stripped.join('; ');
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
