// Usagi-lang Core Interpreter, Steppable VM, Dialect Converter & Code Generator
// Supports Korean (ko), Japanese (ja), and English (en) dialects seamlessly.

export const DIALECTS = {
  ko: {
    code: 'ko',
    name: '한국어',
    start: '쯔쯔 우라우라',
    end: '뿌릿',
    printTextPrefix: '우~라~',
    whileKw: '푸루야',
    loopEnd: '후운~',
    breakKw: '우깃!!',
    elseKw: '하아?하아?',
    funcHead: '먀',
    funcUnit: '아',
    funcEnd: '하!',
    callUnit: '우라',
    errorQuote: '후와~앙..',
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
    printTextPrefix: 'ウ〜ラ〜',
    whileKw: 'プルヤ',
    loopEnd: 'フーン〜',
    breakKw: 'ウギッ!!',
    elseKw: 'ハァ?ハァ?',
    funcHead: 'ミャ',
    funcUnit: 'ア',
    funcEnd: 'ハ!',
    callUnit: 'ウラ',
    errorQuote: 'フワ〜ン..',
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
    printTextPrefix: 'U~RA~',
    whileKw: 'PURUYA',
    loopEnd: 'HUUN~',
    breakKw: 'UGI!!',
    elseKw: 'HAA?HAA?',
    funcHead: 'MYA',
    funcUnit: 'A',
    funcEnd: 'HA!',
    callUnit: 'URA',
    errorQuote: 'FUWA~N..',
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

/** Name of variable `n`: 푸루, 푸루루, ... */
export function varName(dialect, n) {
  const d = DIALECTS[dialect];
  return d.assignHead + d.assignUnit.repeat(n);
}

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
    question: () => '후웅 조건 뒤에 ? 가 없습니다. 예: 후웅 푸루? 뿌릿',
    then: () => '? 뒤에 실행할 명령이 없습니다. 예: 후웅 푸루? 뿌릿',
    text: () => '출력할 말을 큰따옴표로 감싸 주세요. 예: 우~라~ "안녕"',
    while: () => '푸루야 줄은 조건과 ? 로 끝나야 합니다. 예: 푸루야 푸루?',
    noLoop: () => '우깃!! 은 푸루야 와 후운~ 사이에서만 쓸 수 있습니다.',
    noOpen: x => `${x} 와 짝이 되는 시작 줄이 없습니다. 푸루야 는 후운~ 으로, 먀아 는 하! 로 닫습니다.`,
    unclosed: x => `${x} 가 닫히지 않았습니다. 푸루야 는 후운~ 으로, 먀아 는 하! 로 닫습니다.`,
    noIf: () => '하아?하아? 는 후웅 줄 바로 다음에 와야 합니다.',
    inline: x => `${x} 는 한 줄에 따로 써야 합니다.`,
    nested: () => '함수(먀아)는 다른 함수나 반복문 안에 만들 수 없습니다.',
    defined: x => `${x} 함수가 이미 있습니다. 아 개수를 다르게 해 주세요.`,
    noFunc: x => `${x} 로 부를 함수가 없습니다. 우라! 는 먀아, 우라우라! 는 먀아아 를 부릅니다.`,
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
    question: () => 'フゥン の条件の後に ? がありません。例: フゥン プル? プリッ',
    then: () => '? の後に実行する命令がありません。例: フゥン プル? プリッ',
    text: () => '出力する文を二重引用符で囲んでください。例: ウ〜ラ〜 "こんにちは"',
    while: () => 'プルヤ の行は条件と ? で終わる必要があります。例: プルヤ プル?',
    noLoop: () => 'ウギッ!! は プルヤ と フーン〜 の間でだけ使えます。',
    noOpen: x => `${x} に対応する始まりの行がありません。プルヤ は フーン〜 で、ミャア は ハ! で閉じます。`,
    unclosed: x => `${x} が閉じられていません。プルヤ は フーン〜 で、ミャア は ハ! で閉じます。`,
    noIf: () => 'ハァ?ハァ? は フゥン の行のすぐ次に書いてください。',
    inline: x => `${x} は単独の行に書いてください。`,
    nested: () => '関数(ミャア)は、他の関数や繰り返しの中には作れません。',
    defined: x => `関数 ${x} はすでにあります。ア の数を変えてください。`,
    noFunc: x => `${x} で呼ぶ関数がありません。ウラ! は ミャア、ウラウラ! は ミャアア を呼びます。`,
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
    question: () => 'FUUN needs a ? after its condition, as in: FUUN PURU? PURIT',
    then: () => 'There is no command after the ?. Example: FUUN PURU? PURIT',
    text: () => 'Put the text in double quotes, as in: U~RA~ "Hello"',
    while: () => 'A PURUYA line must end with a condition and ?, as in: PURUYA PURU?',
    noLoop: () => 'UGI!! only works between PURUYA and HUUN~.',
    noOpen: x => `Nothing above is closed by this ${x}. HUUN~ closes PURUYA, and HA! closes MYAA.`,
    unclosed: x => `${x} is never closed. HUUN~ closes PURUYA, and HA! closes MYAA.`,
    noIf: () => 'HAA?HAA? must come right after a FUUN line.',
    inline: x => `${x} needs a line of its own.`,
    nested: () => 'A function (MYAA) cannot be defined inside a loop or another function.',
    defined: x => `Function ${x} already exists. Use a different number of As.`,
    noFunc: x => `There is no function for ${x} to call. URA! calls MYAA, and URAURA! calls MYAAA.`,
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

  if (/ツツ|プリッ|ヤハ|ウナ|フゥン|プル|ウ~ラ~/.test(source)) return 'ja';
  if (/\b(TSUTSU|PURIT|YAHA|UNA|FUUN|PU(?:RU)+|PURUYA)\b/i.test(source)) return 'en';
  return 'ko';
}

// Japanese IMEs type full-width symbols. Every mapping is one character to one
// character, so positions in the normalized text match the original.
const FULLWIDTH = {
  '！': '!', '～': '~', '〜': '~', '？': '?', '；': ';', '＃': '#', '［': '[', '］': ']', '　': ' '
};

const QUOTES = ['"＂', '“”'];

/** Index of the quote that closes the one at `start`, or -1. A backslash escapes the next character. */
function closingQuote(text, start) {
  const pair = QUOTES.find(q => q.includes(text[start]));
  for (let i = start + 1; i < text.length; i++) {
    if (text[i] === '\\') i++;
    else if (pair.includes(text[i])) return i;
  }
  return -1;
}

/**
 * Normalizes one line and finds where its comment starts (-1 if none) and where
 * ';' separates statements. Quoted text is copied as it is.
 */
function scanLine(line) {
  let text = '';
  const separators = [];
  for (let i = 0; i < line.length; i++) {
    const ch = FULLWIDTH[line[i]] ?? line[i];
    if (QUOTES.some(q => q.includes(ch))) {
      const close = closingQuote(line, i);
      const end = close === -1 ? line.length : close + 1;
      text += line.slice(i, end);
      i = end - 1;
      continue;
    }
    if (ch === '#' || (ch === '/' && line[i + 1] === '/')) {
      return { text: text + line.slice(i), comment: i, separators };
    }
    if (ch === ';') separators.push(i);
    text += ch;
  }
  return { text, comment: -1, separators };
}

/** Replaces full-width symbols outside quoted text and comments. */
export function normalizeSymbols(text) {
  return scanLine(text).text;
}

export function stripComment(line) {
  // Supports # comment and // comment
  const { text, comment } = scanLine(line);
  return (comment === -1 ? text : text.slice(0, comment)).trim();
}

/** The statements of a single line, separated by ';' */
function splitOneLiner(line) {
  const { text, comment, separators } = scanLine(line);
  const ends = [...separators, comment === -1 ? text.length : comment];
  return ends.map((end, i) => text.slice(i ? ends[i - 1] + 1 : 0, end).trim());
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
  return used.length === 1 && scanLine(lines[used[0]]).separators.length > 0 ? used[0] : -1;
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
    : splitOneLiner(lines[single]);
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

const VARIABLE = '푸루+|プル+|PU(?:RU)+|하+|ハ+|(?:HA)+';
const VARIABLE_AT = new RegExp(VARIABLE, 'iy');
const VARIABLES = new RegExp(VARIABLE, 'gi');

function variableIndex(token) {
  const units = token.replace(/^(?:푸|プ|PU)/i, '');
  return /^[A-Z]/i.test(units) ? units.length / 2 : units.length;
}

/**
 * Evaluate an Usagi-lang arithmetic expression to a BigInt:
 * - Space separates multiplication factors: A B => A * B
 * - Within a factor:
 *   - '!' => +1
 *   - '~' => -1
 *   - '푸루' / 'プル' / 'PURU' with N times 루 / ル / RU => +vars[N]
 *     (v1.0 wrote this as '하' / 'ハ' / 'HA' repeated N times, which still works)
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
      VARIABLE_AT.lastIndex = i;
      const variable = VARIABLE_AT.exec(factor);
      if (variable) {
        sum += readCell(vars, variableIndex(variable[0]));
        i += variable[0].length;
      } else if (ch === '!') {
        sum += 1n;
        i++;
      } else if (ch === '~') {
        sum -= 1n;
        i++;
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

// Commands that take an expression may be followed by it without a space
const EXPR = '(?=$|[\\s!~하ハ푸プ\\[])([\\s\\S]*)$';
const SYNTAX = {
  halt: new RegExp(`^(?:뿌릿|プリッ|PURIT)${EXPR}`, 'i'),
  else: /^(?:하아\?\s*하아\?|ハァ\?\s*ハァ\?|HAA\?\s*HAA\?)([\s\S]*)$/i,
  if: /^(?:후웅|フゥン|FUUN)([\s\S]*?)\?([\s\S]*)$/i,
  while: /^(?:푸루야|プルヤ|PURUYA)([\s\S]*)$/i,
  loopEnd: /^(?:후운|フーン|HUUN)~*$/i,
  break: /^(?:우깃|ウギッ|UGI)!*$/i,
  func: /^(?:먀(아+)|ミャ(ア+)|MYA(A+))$/i,
  return: /^(?:하|ハ|HA)!$/i,
  call: /^((?:우라)+|(?:ウラ)+|(?:URA)+)!+$/i,
  goto: new RegExp(`^(?:우나|ウナ|UNA)${EXPR}`, 'i'),
  printText: /^(?:우~라~|ウ~ラ~|U~RA~)([\s\S]*)$/i,
  printChar: /^(?:이~|イ~|II~)([\s\S]*)$/i,
  printNum: new RegExp(`^(?:야하|ヤハ|YAHA)${EXPR}`, 'i')
};

/** Which command a normalized statement is, with its parts still as text. Null if unknown. */
function readStatement(s) {
  for (const [type, pattern] of Object.entries(SYNTAX)) {
    const m = s.match(pattern);
    if (!m) continue;
    if (type === 'if') return { type, cond: m[1].trim(), rest: m[2].trim() };
    if (type === 'func') return { type, id: (m[1] ?? m[2] ?? m[3]).length };
    if (type === 'call') return { type, id: m[1].length / (/^U/i.test(m[1]) ? 3 : 2) };
    return { type, rest: (m[1] ?? '').trim() };
  }
  const assigned = parseAssign(s);
  return assigned && { type: isInputToken(assigned.rhs) ? 'input' : 'assign', ...assigned };
}

/** "text" -> its characters, with \n, \" and \\ resolved. Null if it is not one quoted text. */
function readText(raw) {
  if (!QUOTES.some(q => q.includes(raw[0])) || closingQuote(raw, 0) !== raw.length - 1) return null;
  return raw.slice(1, -1).replace(/\\([n\\"＂“”])/g, (_, ch) => (ch === 'n' ? '\n' : ch));
}

/**
 * Parse a single stripped statement into an AST node (validates syntax!).
 * `inline` is set for the statement behind a condition, which can't open or close a block.
 */
export function parseStatement(stmt, { dialect = 'ko', line = null, inline = false } = {}) {
  const s = normalizeSymbols(stmt).trim();
  if (!s) return { type: 'noop' };

  const where = { dialect, line };
  const st = readStatement(s);
  const body = () => {
    if (!st.rest) throw usagiError('then', where);
    return parseStatement(st.rest, { ...where, inline: true });
  };

  switch (st?.type) {
    case 'halt':
    case 'printChar':
    case 'printNum':
      return { type: st.type, expr: st.rest };
    case 'if':
      return { type: 'if', condExpr: st.cond, thenNode: body() };
    case 'else':
      if (inline) throw usagiError('noIf', where);
      return { type: 'else', thenNode: body() };
    case 'while': {
      const cond = st.rest.match(/^([^?]*\S)\s*\?$/);
      if (!cond) throw usagiError('while', where);
      if (inline) throw usagiError('inline', where, DIALECTS[dialect].whileKw);
      return { type: 'while', condExpr: cond[1].trim() };
    }
    case 'loopEnd':
      if (inline) throw usagiError('inline', where, DIALECTS[dialect].loopEnd);
      return { type: 'loopEnd' };
    case 'func':
      if (inline) throw usagiError('inline', where, funcName(dialect, st.id));
      return { type: 'func', id: st.id };
    case 'return':
      return { type: inline ? 'return' : 'funcEnd' };
    case 'break':
      return { type: 'break' };
    case 'call':
      return { type: 'call', id: st.id };
    case 'goto':
      if (!st.rest) throw usagiError('target', where);
      return { type: 'goto', targetExpr: st.rest };
    case 'printText': {
      const text = readText(st.rest);
      if (text === null) throw usagiError('text', where);
      return { type: 'printText', text };
    }
    case 'input':
      return { type: 'input', varIdx: st.varIdx ?? null, indirectExpr: st.indirectExpr ?? null };
    case 'assign':
      return { type: 'assign', varIdx: st.varIdx ?? null, indirectExpr: st.indirectExpr ?? null, expr: st.rhs };
  }

  if (/^(?:후웅|フゥン|FUUN)(?=$|[\s!~하ハ푸プ\[])/i.test(s)) throw usagiError('question', where);
  if (/^(?:푸루|プル|PURU)\[/i.test(s)) throw usagiError('bracket', where);
  // A known command with something odd attached, such as 푸루3
  const attached = s.match(/^(?:푸루+|プル+|PU(?:RU)+|야하|ヤハ|YAHA|우나|ウナ|UNA|뿌릿|プリッ|PURIT)(\d+)/i);
  if (attached) throw usagiError('digit', where, attached[1]);
  throw usagiError('command', where, s.split(/\s/)[0]);
}

function funcName(dialect, id) {
  const d = DIALECTS[dialect];
  return d.funcHead + d.funcUnit.repeat(id);
}

function callName(dialect, id) {
  return DIALECTS[dialect].callUnit.repeat(id) + '!';
}

/** The command behind any conditions on the same line */
function innermost(node) {
  while (node.thenNode) node = node.thenNode;
  return node;
}

/**
 * Pairs up blocks and tells each loop, break, function and call which line to go
 * to (1-based). Throws when something is unpaired.
 */
function linkBlocks(ast, dialect) {
  const open = [];
  const breaks = [];
  const calls = [];
  const functions = new Map();
  const fail = (reason, line, detail) => { throw usagiError(reason, { dialect, line }, detail); };
  let previous = null;

  ast.forEach((node, i) => {
    if (node.type === 'noop') return;
    const line = i + 1;
    const inner = innermost(node);

    if (node.type === 'else') {
      const chained = previous.type === 'if' || (previous.type === 'else' && previous.thenNode.type === 'if');
      if (!chained) fail('noIf', line);
    }
    if (node.type === 'while') open.push({ node, line });
    if (node.type === 'func') {
      if (open.length > 0) fail('nested', line);
      if (functions.has(node.id)) fail('defined', line, funcName(dialect, node.id));
      functions.set(node.id, line + 1);
      open.push({ node, line });
    }
    if (node.type === 'loopEnd' || node.type === 'funcEnd') {
      const block = open.pop();
      if (block?.node.type !== (node.type === 'loopEnd' ? 'while' : 'func')) {
        fail('noOpen', line, DIALECTS[dialect][node.type]);
      }
      block.node.exitLine = line + 1;
      if (node.type === 'loopEnd') node.startLine = block.line;
    }
    if (inner.type === 'break') {
      const loop = open.at(-1);
      if (loop?.node.type !== 'while') fail('noLoop', line);
      breaks.push([inner, loop.node]);
    }
    if (inner.type === 'return' && open[0]?.node.type !== 'func') fail('noOpen', line, DIALECTS[dialect].funcEnd);
    if (inner.type === 'call') calls.push([inner, line]);
    previous = node;
  });

  if (open.length > 0) {
    const { node, line } = open.at(-1);
    fail('unclosed', line, node.type === 'while' ? DIALECTS[dialect].whileKw : funcName(dialect, node.id));
  }
  for (const [node, loop] of breaks) node.exitLine = loop.exitLine;
  for (const [node, line] of calls) {
    if (!functions.has(node.id)) fail('noFunc', line, callName(dialect, node.id));
    node.targetLine = functions.get(node.id);
  }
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
 * Returns { action: 'next' | 'jump' | 'call' | 'return' | 'halt', ... }. For conditions,
 * `ran` says whether the statement behind them was executed.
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
      return evaluate(node.condExpr) === 0n
        ? { ran: true, ...executeNode(node.thenNode, ctx, line) }
        : { action: 'next', ran: false };
    case 'else':
      return executeNode(node.thenNode, ctx, line);
    case 'while':
      return evaluate(node.condExpr) === 0n ? { action: 'jump', targetLine: node.exitLine } : { action: 'next' };
    case 'loopEnd':
      return { action: 'jump', targetLine: node.startLine };
    case 'break':
    case 'func': // only a call enters the body
      return { action: 'jump', targetLine: node.exitLine };
    case 'call':
      return { action: 'call', targetLine: node.targetLine };
    case 'return':
    case 'funcEnd':
      return { action: 'return' };
    case 'printText':
      return print(node.text);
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

    linkBlocks(this.ast, this.dialect);

    this.firstIdx = firstIdx;
    this.lastIdx = lastIdx;
    this.inputs = parseInputs(stdin);
    this.inputPtr = 0;

    this.vars = {};
    this.callStack = []; // where to continue after each running function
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

  /** Index of the statement after `pc`, past the 하아?하아? lines when a condition above them held */
  _following(ran) {
    let next = this.pc + 1;
    while (next < this.lastIdx && (this.ast[next].type === 'noop' || (ran && this.ast[next].type === 'else'))) next++;
    return next;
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
    } else {
      // Landing on a real statement lets the debugger point at it
      if (res.action === 'jump') {
        this.pc = res.targetLine - 1;
      } else if (res.action === 'call') {
        this.callStack.push(this._following(res.ran));
        this.pc = res.targetLine - 1;
      } else if (res.action === 'return' && this.callStack.length > 0) {
        this.pc = this.callStack.pop();
      } else {
        this.pc = this._following(res.ran);
      }
      if (this.pc < 0 || this.pc > this.lastIdx) this.halted = true;
      else this._skipBlank();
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
  return expr.replace(VARIABLES, m => varName(targetDialect, variableIndex(m)));
}

function convertStatement(s, targetDialect) {
  const d = DIALECTS[targetDialect];
  const expr = text => replaceVarsInExpr(text, targetDialect);
  const join = (...parts) => parts.filter(Boolean).join(' ');

  if (isStartLine(s)) return d.start;
  const st = readStatement(s);
  switch (st?.type) {
    case 'halt': return join(d.end, expr(st.rest));
    case 'if': return join(`${join(d.ifKw, expr(st.cond))}?`, convertStatement(st.rest, targetDialect));
    case 'else': return join(d.elseKw, convertStatement(st.rest, targetDialect));
    case 'while': return join(d.whileKw, expr(st.rest));
    case 'loopEnd': return d.loopEnd;
    case 'break': return d.breakKw;
    case 'func': return funcName(targetDialect, st.id);
    case 'return': return d.funcEnd;
    case 'call': return callName(targetDialect, st.id);
    case 'goto': return join(d.gotoKw, expr(st.rest));
    case 'printText': return join(d.printTextPrefix, st.rest);
    case 'printChar': return join(d.printCharPrefix, expr(st.rest));
    case 'printNum': return join(d.printNumPrefix, expr(st.rest));
    case 'input':
    case 'assign': {
      const target = st.indirectExpr ? `${varName(targetDialect, 1)}[${expr(st.indirectExpr)}]` : varName(targetDialect, st.varIdx);
      return join(target, st.type === 'input' ? d.input : expr(st.rhs));
    }
    default: return s;
  }
}

export function convertStmt(rawLine, targetDialect) {
  const { text, comment } = scanLine(rawLine);
  const code = comment === -1 ? text : text.slice(0, comment);
  const s = code.trim();
  if (!s) return rawLine;
  const note = comment === -1 ? '' : ` ${rawLine.slice(comment).trim()}`;
  return code.match(/^\s*/)[0] + convertStatement(s, targetDialect) + note;
}

export function convertCode(source, targetDialect) {
  const lines = splitLines(source);
  const single = oneLinerIndex(lines);
  return lines.map((line, i) => {
    if (i !== single) return convertStmt(line, targetDialect);
    const { comment } = scanLine(line);
    const code = splitOneLiner(line).map(s => convertStmt(s, targetDialect)).join('; ');
    return comment === -1 ? code : `${code} ${line.slice(comment)}`;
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
  const assign1 = varName(d.code, 1);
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
      lines.push(`${d.printCharPrefix} ${assign1}${adj}`);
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
        lines.push(`${d.printCharPrefix} ${assign1}`);
        prevVal = n;
      } else {
        const base = bestA * bestB;
        lines.push(`${assign1} ${pluses(bestA)} ${pluses(bestB)}`);
        const adj = bestRem > 0 ? pluses(bestRem) : minuses(-bestRem);
        lines.push(`${d.printCharPrefix} ${assign1}${adj}`);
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
        lines.push(`${d.printCharPrefix} ${assign1}`);
      } else {
        const adj = bestRem > 0 ? pluses(bestRem) : minuses(-bestRem);
        lines.push(`${d.printCharPrefix} ${assign1}${adj}`);
      }
      prevVal = base;
    }
  }

  lines.push(d.end);
  return lines.join('\n');
}
