#!/usr/bin/env node
import fs from 'node:fs';
import readline from 'node:readline';
import {
  DIALECTS,
  UsagiError,
  UsagiVM,
  convertCode,
  generateUsagiForText,
  toOneLiner,
  parseStatement,
  evalExpr,
  stripComment,
  executeNode,
  parseInteger,
  detectDialect,
  varName
} from '../src/index.js';

const ANSI = {
  reset: '\x1b[0m',
  bold: '\x1b[1m',
  yellow: '\x1b[38;5;221m',
  gold: '\x1b[38;5;214m',
  pink: '\x1b[38;5;211m',
  cyan: '\x1b[38;5;117m',
  red: '\x1b[38;5;203m',
  dim: '\x1b[2m'
};

function printHelp() {
  console.log(`${ANSI.gold}${ANSI.bold}UsagiGo (우사기고 · ウサギ語) v1.1.0${ANSI.reset}

${ANSI.bold}Usage:${ANSI.reset}
  usagi <file.usagi> [--stdin "10 20"]     Run an UsagiGo program (reads stdin by default)
  usagi run <file.usagi> [--stdin "..."]   Run an UsagiGo program
  usagi -e "<one-liner code>"              Evaluate inline UsagiGo code
  usagi convert <file> --to <ko|ja|en>     Convert dialect (KR ↔ JP ↔ EN)
  usagi gen "<text>" [--lang <ko|ja|en>]   Generate UsagiGo code for text
  usagi oneline <file>                     Pack program into a semicolon one-liner
  usagi repl [--lang <ko|ja|en>]           Start interactive UsagiGo REPL
  usagi --help                             Show this help message
`);
}

/** Reads whitespace- or comma-separated tokens from stdin, only as they are needed. */
function createStdinReader() {
  const chunk = Buffer.alloc(65536);
  let buffer = '';
  let ended = false;
  const fill = () => {
    for (;;) {
      try {
        const n = fs.readSync(0, chunk, 0, chunk.length, null);
        if (n === 0) ended = true;
        buffer += chunk.toString('latin1', 0, n);
        return;
      } catch (err) {
        if (err.code === 'EAGAIN') {
          Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 10);
          continue;
        }
        if (err.code !== 'EOF') throw err; // Windows reports a closed stdin this way
        ended = true;
        return;
      }
    }
  };
  return () => {
    for (;;) {
      buffer = buffer.replace(/^[\s,]+/, '');
      const end = buffer.search(/[\s,]/);
      if (end !== -1 || ended) {
        const token = end === -1 ? buffer : buffer.slice(0, end);
        buffer = buffer.slice(token.length);
        return token;
      }
      fill();
    }
  };
}

/** Runs a program; whatever it printed is shown even when it then fails. */
function runProgram(source, { stdin = null, readStdin = true } = {}) {
  let vm = null;
  let written = 0;
  const flush = () => {
    if (!vm || vm.output.length === written) return;
    process.stdout.write(vm.output.slice(written));
    written = vm.output.length;
  };
  const nextToken = createStdinReader();
  const onInput = stdin === null && readStdin
    ? () => { flush(); return nextToken(); }
    : null;

  try {
    vm = new UsagiVM(source, { stdin: stdin ?? '', dialect: detectDialect(source), onInput });
    const { exitCode } = vm.run();
    flush();
    process.exitCode = exitCode & 255;
  } catch (err) {
    if (!(err instanceof UsagiError)) throw err;
    if (vm) {
      flush();
      if (vm.output && !vm.output.endsWith('\n')) process.stdout.write('\n');
    }
    const lineHint = err.line ? ` ${ANSI.dim}(Line ${err.line})${ANSI.reset}` : '';
    console.error(`${ANSI.red}${err.message}${ANSI.reset}${lineHint}`);
    if (err.hint) console.error(err.hint);
    process.exitCode = 1;
  }
}

function startRepl(lang = 'ko') {
  let dialect = DIALECTS[lang] ? lang : 'ko';
  const vars = {};
  const inputs = [];
  let waiting = null; // an input statement that needs a value from the next line
  console.log(`${ANSI.gold}${ANSI.bold}UsagiGo Interactive REPL (${DIALECTS[dialect].name})${ANSI.reset}`);
  console.log(`${ANSI.dim}명령어를 한 줄씩 입력해 보세요! (:lang ko|ja|en, :vars, :clear, :quit)${ANSI.reset}`);

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
    prompt: `${ANSI.yellow}usagi(${dialect})> ${ANSI.reset}`
  });

  const setPrompt = () => rl.setPrompt(waiting
    ? `${ANSI.pink}${DIALECTS[dialect].input} ${ANSI.reset}`
    : `${ANSI.yellow}usagi(${dialect})> ${ANSI.reset}`);

  const execute = (node) => {
    const ctx = { vars, dialect, output: '', readInput: () => inputs.shift() ?? 0n };

    // Resolve conditions first so that the statement behind them can ask for input
    while (node.type === 'if') {
      const cond = evalExpr(node.condExpr, vars, { dialect, line: 1 });
      console.log(`${ANSI.dim}(조건값 = ${cond} → ${cond === 0n ? '실행!' : '건너뜀'})${ANSI.reset}`);
      if (cond !== 0n) return;
      node = node.thenNode;
    }
    if (node.type === 'goto') {
      console.log(`${ANSI.dim}(REPL에서는 줄 이동을 할 수 없습니다)${ANSI.reset}`);
      return;
    }
    if (['else', 'while', 'loopEnd', 'break', 'func', 'funcEnd', 'return', 'call'].includes(node.type)) {
      console.log(`${ANSI.dim}(반복문, 함수, 하아?하아? 는 REPL에서 쓸 수 없습니다. 파일로 저장해서 실행해 주세요)${ANSI.reset}`);
      return;
    }
    if (node.type === 'input' && inputs.length === 0 && !waiting) {
      waiting = node;
      setPrompt();
      return;
    }

    const res = executeNode(node, ctx, 1);
    if (res.action === 'halt') {
      console.log(`${ANSI.gold}${DIALECTS[dialect].end}!${ANSI.reset}`);
      process.exitCode = res.exitCode & 255;
      rl.close();
    } else if (res.outputDelta) {
      process.stdout.write(res.outputDelta === '\n' ? '\n' : res.outputDelta + '\n');
    } else if (res.changedVar != null) {
      const num = Number(res.changedVar);
      const label = num >= 1 && num <= 6
        ? `${varName(dialect, num)}(#${num})`
        : `[${res.changedVar}]`;
      console.log(`${ANSI.dim}${label} = ${vars[res.changedVar]}${ANSI.reset}`);
    }
  };

  let closed = false;
  rl.on('close', () => { closed = true; });
  rl.prompt();
  rl.on('line', (raw) => {
    if (closed) return;
    const trimmed = raw.trim();
    if (waiting) {
      inputs.push(...trimmed.split(/[\s,]+/).filter(Boolean).map(parseInteger));
      try {
        execute(waiting);
      } catch (err) {
        console.error(`${ANSI.red}${err.message}${ANSI.reset}${err.hint ? ` ${err.hint}` : ''}`);
      }
      waiting = null;
      setPrompt();
      rl.prompt();
      return;
    }
    if (!trimmed) {
      rl.prompt();
      return;
    }
    if (trimmed === ':quit' || trimmed === ':q' || trimmed === '뿌릿' || trimmed === 'プリッ' || trimmed.toUpperCase() === 'PURIT') {
      console.log(`${ANSI.gold}${DIALECTS[dialect].end}!${ANSI.reset}`);
      rl.close();
      return;
    }
    if (trimmed === ':vars') {
      console.log(Object.fromEntries(Object.entries(vars).map(([k, v]) => [k, String(v)])));
      rl.prompt();
      return;
    }
    if (trimmed === ':clear') {
      for (const k of Object.keys(vars)) delete vars[k];
      console.log(`${ANSI.dim}(변수 초기화 완료)${ANSI.reset}`);
      rl.prompt();
      return;
    }
    if (trimmed.startsWith(':lang ')) {
      const next = trimmed.split(/\s+/)[1];
      if (DIALECTS[next]) {
        dialect = next;
        setPrompt();
        console.log(`${ANSI.cyan}언어 전환: ${DIALECTS[dialect].name}${ANSI.reset}`);
      }
      rl.prompt();
      return;
    }

    const stmt = stripComment(trimmed);
    if (!stmt) {
      rl.prompt();
      return;
    }

    try {
      execute(parseStatement(stmt, { dialect, line: 1 }));
    } catch (err) {
      console.error(`${ANSI.red}${err.message}${ANSI.reset}${err.hint ? ` ${err.hint}` : ''}`);
    }
    if (!closed) rl.prompt();
  });
}

async function main() {
  const args = process.argv.slice(2);
  if (args.length === 0) {
    if (process.stdin.isTTY) {
      startRepl('ko');
    } else {
      runProgram(fs.readFileSync(0, 'utf8'), { readStdin: false });
    }
    return;
  }

  const getFlag = (name, def = null) => {
    const idx = args.indexOf(name);
    return idx !== -1 && idx + 1 < args.length ? args[idx + 1] : def;
  };

  const cmd = args[0];

  if (cmd === '--help' || cmd === '-h' || cmd === 'help') {
    printHelp();
    return;
  }

  if (cmd === 'repl') {
    startRepl(getFlag('--lang', 'ko'));
    return;
  }

  if (cmd === 'gen') {
    const text = args[1] || '야하!';
    const lang = getFlag('--lang', 'ko');
    console.log(generateUsagiForText(text, lang));
    return;
  }

  if (cmd === 'convert') {
    const file = args[1];
    const to = getFlag('--to', 'ja');
    if (!file || !DIALECTS[to]) {
      console.error('Usage: usagi convert <file.usagi> --to <ko|ja|en>');
      process.exit(1);
    }
    const src = fs.readFileSync(file, 'utf8');
    console.log(convertCode(src, to));
    return;
  }

  if (cmd === 'oneline') {
    const file = args[1];
    if (!file) {
      console.error('Usage: usagi oneline <file.usagi>');
      process.exit(1);
    }
    const src = fs.readFileSync(file, 'utf8');
    console.log(toOneLiner(src));
    return;
  }

  let source = '';
  if (cmd === '-e' || cmd === '--eval') {
    source = args[1] || '';
  } else {
    const filePath = cmd === 'run' ? args[1] : cmd;
    if (!filePath || !fs.existsSync(filePath)) {
      console.error(`${ANSI.red}뿌루루루!! (파일을 찾을 수 없습니다: ${filePath || ''})${ANSI.reset}`);
      process.exit(1);
    }
    source = fs.readFileSync(filePath, 'utf8');
  }

  runProgram(source, { stdin: getFlag('--stdin') });
}

main();
