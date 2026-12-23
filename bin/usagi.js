#!/usr/bin/env node
import fs from 'node:fs';
import readline from 'node:readline';
import {
  DIALECTS,
  UsagiError,
  runUsagi,
  convertCode,
  generateUsagiForText,
  toOneLiner,
  parseStatement,
  evalExpr,
  stripComment,
  detectDialect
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
  console.log(`${ANSI.gold}${ANSI.bold}UsagiGo (우사기고 · ウサギ語) v1.0.0${ANSI.reset}

${ANSI.bold}Usage:${ANSI.reset}
  usagi <file.usagi> [--stdin "10 20"]     Run an UsagiGo program
  usagi run <file.usagi> [--stdin "..."]   Run an UsagiGo program
  usagi -e "<one-liner code>"              Evaluate inline UsagiGo code
  usagi convert <file> --to <ko|ja|en>     Convert dialect (KR ↔ JP ↔ EN)
  usagi gen "<text>" [--lang <ko|ja|en>]   Generate UsagiGo code for text
  usagi oneline <file>                     Pack program into a semicolon one-liner
  usagi repl [--lang <ko|ja|en>]           Start interactive UsagiGo REPL
  usagi --help                             Show this help message
`);
}

function startRepl(lang = 'ko') {
  let dialect = DIALECTS[lang] ? lang : 'ko';
  const vars = {};
  console.log(`${ANSI.gold}${ANSI.bold}UsagiGo Interactive REPL (${DIALECTS[dialect].name})${ANSI.reset}`);
  console.log(`${ANSI.dim}명령어를 한 줄씩 입력해 보세요! (:lang ko|ja|en, :vars, :clear, :quit)${ANSI.reset}`);

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
    prompt: `${ANSI.yellow}usagi(${dialect})> ${ANSI.reset}`
  });

  rl.prompt();
  rl.on('line', (raw) => {
    const trimmed = raw.trim();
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
      console.log(vars);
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
        rl.setPrompt(`${ANSI.yellow}usagi(${dialect})> ${ANSI.reset}`);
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
      const node = parseStatement(stmt, { dialect, line: 1 });
      if (node.type === 'printNum') {
        console.log(evalExpr(node.expr, vars, { dialect, line: 1 }));
      } else if (node.type === 'printChar') {
        const val = node.expr ? evalExpr(node.expr, vars, { dialect, line: 1 }) : 0;
        process.stdout.write(val === 0 ? '\n' : String.fromCodePoint(val) + '\n');
      } else if (node.type === 'assign') {
        const idx = node.indirectExpr
          ? evalExpr(node.indirectExpr, vars, { dialect, line: 1 })
          : node.varIdx;
        vars[idx] = evalExpr(node.expr, vars, { dialect, line: 1 });
        const label = DIALECTS[dialect].varToken.repeat(Math.max(1, Math.min(idx, 6)));
        console.log(`${ANSI.dim}${label}(#${idx}) = ${vars[idx]}${ANSI.reset}`);
      } else if (node.type === 'if') {
        const cond = evalExpr(node.condExpr, vars, { dialect, line: 1 });
        console.log(`${ANSI.dim}(조건값 = ${cond} → ${cond === 0 ? '실행!' : '건너뜀'})${ANSI.reset}`);
      } else {
        console.log(`${ANSI.dim}(REPL에서는 줄 이동 없이 단문만 실행됩니다)${ANSI.reset}`);
      }
    } catch (err) {
      console.error(`${ANSI.red}${err.message}${ANSI.reset}`);
    }
    rl.prompt();
  });
}

async function main() {
  const args = process.argv.slice(2);
  if (args.length === 0) {
    if (process.stdin.isTTY) {
      startRepl('ko');
    } else {
      const piped = fs.readFileSync(0, 'utf8');
      const res = runUsagi(piped);
      process.stdout.write(res.output);
      process.exit(res.exitCode);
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

  const stdinVal = getFlag('--stdin', '');
  try {
    const dialect = detectDialect(source);
    const res = runUsagi(source, stdinVal, { dialect });
    process.stdout.write(res.output);
    process.exit(res.exitCode);
  } catch (err) {
    if (err instanceof UsagiError) {
      const lineHint = err.line ? ` ${ANSI.dim}(Line ${err.line})${ANSI.reset}` : '';
      console.error(`${ANSI.red}${err.message}${ANSI.reset}${lineHint}`);
      process.exit(1);
    }
    throw err;
  }
}

main();
