import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  runUsagi,
  UsagiVM,
  UsagiError,
  convertCode,
  generateUsagiForText,
  isOneLiner,
  toMultiLine,
  toOneLiner
} from '../src/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const examplesDir = path.join(__dirname, '..', 'examples');
const v10Dir = path.join(__dirname, 'v1.0');

test('basic arithmetic (!, ~, space multiplication, variable addition 하!하하~)', () => {
  const code = [
    '쯔쯔 우라우라',
    '푸루 !!!',          // 하 = 3
    '푸루루 !!!!',       // 하하 = 4
    '야하 하!하하~',     // 3 + 4 = 7
    '이~ !!!!!!!! !!!!', // ' '
    '야하 하 하하',      // 3 * 4 = 12
    '뿌릿'
  ].join('\n');
  const res = runUsagi(code);
  assert.equal(res.output, '7 12');
});

test('indirect array memory access 푸루[식] and [식]', () => {
  const code = [
    '쯔쯔 우라우라',
    '푸루 !!!!!',          // idx = 5
    '푸루[하] !!! !!!!',   // vars[5] = 12
    '야하 [!!!!!]',        // vars[5] => 12
    '뿌릿'
  ].join('\n');
  const res = runUsagi(code);
  assert.equal(res.output, '12');
});

test('strict syntax error returns pure Usagi 뿌루루루!! with exact line number', () => {
  const badHeader = '안녕\n야하 !\n뿌릿';
  assert.throws(
    () => runUsagi(badHeader),
    (err) => err instanceof UsagiError && err.message === '뿌루루루!!' && err.line === 1
  );

  const badStmt = [
    '쯔쯔 우라우라',
    '푸루 !!!',
    '이상한명령어 !!!',
    '뿌릿'
  ].join('\n');
  assert.throws(
    () => runUsagi(badStmt),
    (err) => err instanceof UsagiError && err.message === '뿌루루루!!' && err.line === 3
  );
});

test('infinite loop guard returns pure Usagi 뿌루루루루루루루루루루루루루!!', () => {
  const loopCode = [
    '쯔쯔 우라우라',
    '우나 !!',
    '뿌릿'
  ].join('\n');
  assert.throws(
    () => runUsagi(loopCode, '', { maxSteps: 200 }),
    (err) => err instanceof UsagiError && err.message === '뿌루루루루루루루루루루루루루!!' && err.kind === 'loop'
  );
});

test('steppable UsagiVM debugger steps accurately across jumps', () => {
  const code = [
    '쯔쯔 우라우라',
    '푸루 !!',
    '야하 하',
    '푸루 하~',
    '후웅 하? 뿌릿',
    '우나 !!!',
    '뿌릿'
  ].join('\n');
  const vm = new UsagiVM(code);
  const visited = [];
  while (!vm.halted) {
    const s = vm.step();
    visited.push(s.executedLine);
  }
  assert.equal(vm.output, '21');
  assert.deepEqual(visited, [2, 3, 4, 5, 6, 3, 4, 5]);
});

const PYRAMID = '    *\n   ***\n  *****\n *******\n*********\n';
const GUGUDAN = [2, 3, 4, 5, 6, 7, 8, 9]
  .map(a => [1, 2, 3, 4, 5, 6, 7, 8, 9].map(b => `${a} * ${b} = ${a * b}\n`).join('')).join('\n');

function checkEverywhere(code, stdin, expected, name) {
  for (const lang of ['ko', 'ja', 'en']) {
    const converted = convertCode(code, lang);
    assert.equal(runUsagi(converted, stdin).output, expected, `${name} ${lang}`);
    assert.equal(runUsagi(toOneLiner(converted), stdin).output, expected, `${name} ${lang} one-liner`);
    assert.equal(convertCode(converted, 'ko'), convertCode(code, 'ko'), `${name} ${lang} and back`);
  }
}

test('all examples produce identical output across KO, JA, EN, and one-liner mode', () => {
  const expected = {
    countdown: '5\n4\n3\n2\n1\n끝!',
    factorial: '120',
    fibonacci: '1 1 2 3 5 8 13 21 34 55\n',
    function: '3은 0이 아니다\n0은 0이다\n',
    gugudan: `${GUGUDAN}\n`,
    helloworld: 'Hello, World!',
    pyramid: PYRAMID
  };
  const names = fs.readdirSync(examplesDir).map(f => path.basename(f, '.usagi')).sort();
  assert.deepEqual(names, Object.keys(expected));
  for (const name of names) {
    const code = fs.readFileSync(path.join(examplesDir, `${name}.usagi`), 'utf8');
    assert.equal(runUsagi(code, '5').output, expected[name], name);
    checkEverywhere(code, '5', expected[name], name);
  }
});

test('v1.0 programs, which read variables as 하, still work', () => {
  const expected = {
    countdown: '5\n4\n3\n2\n1\n',
    factorial: '120',
    fibonacci: '1 1 2 3 5 8 13 21 34 55\n',
    gugudan: GUGUDAN,
    helloworld: 'Hello, World',
    pyramid: PYRAMID
  };
  for (const [name, output] of Object.entries(expected)) {
    const code = fs.readFileSync(path.join(v10Dir, `${name}.usagi`), 'utf8');
    const actual = runUsagi(code, '5').output;
    assert.ok(name === 'helloworld' ? actual.startsWith(output) : actual === output, name);
    checkEverywhere(code, '5', actual, name);
    assert.doesNotMatch(convertCode(code, 'ko').replace(/#.*/g, ''), /(?<!야)하(?!아\?)/, name);
  }
});

test('variables are read with the name they are assigned to', () => {
  const run = body => runUsagi(`쯔쯔 우라우라\n푸루 !!!\n푸루루 !!!!\n${body}\n뿌릿`).output;
  assert.equal(run('야하 푸루푸루루'), '7');
  assert.equal(run('야하 푸루 푸루루'), '12');
  assert.equal(run('야하 푸루푸루!~~'), '5');
  assert.equal(run('푸루[푸루푸루루] !!\n야하 [!!!!!!!]'), '2');
  assert.equal(run('야하 PURU!プルル하'), '11');
});

const program = (...lines) => ['쯔쯔 우라우라', ...lines, '뿌릿'].join('\n');

test('text output keeps symbols, comment marks and separators inside quotes', () => {
  const code = program('우~라~ "a; b # c // d ！\\n\\"q\\" \\\\n" # note', 'ウ〜ラ〜 “こんにちは！”', 'U~RA~ ""');
  const expected = 'a; b # c // d ！\n"q" \\nこんにちは！';
  assert.equal(runUsagi(code).output, expected);
  checkEverywhere(code, '', expected, 'text');
  assert.ok(!isOneLiner('우~라~ "a;b"'));
});

test('loops repeat until zero, nest, and can be left early', () => {
  assert.equal(runUsagi(program('푸루야 푸루?', '야하 !', '후운~', '야하 !!')).output, '2');
  const nested = program('푸루 !!!', '푸루야 푸루?', '푸루루 !!', '푸루야 푸루루?', '야하 푸루', '푸루루 푸루루~', '후운~', '푸루 푸루~', '후운~');
  assert.equal(runUsagi(nested).output, '332211');
  const early = program('푸루야 !?', '푸루야 !?', '우깃!!', '후운~', '푸루 푸루!', '후웅 푸루~~~? 우깃!!', '후운~', '야하 푸루');
  assert.equal(runUsagi(early).output, '3');
  checkEverywhere(early, '', '3', 'break');
});

test('하아?하아? runs only when the command above did not', () => {
  const code = program('푸루 하아?', '후웅 푸루? 우~라~ "0"', '', '# note', '하아?하아? 후웅 푸루~? 우~라~ "1"', '하아?하아? 우~라~ "many"', '우~라~ "."');
  for (const [stdin, expected] of [['0', '0.'], ['1', '1.'], ['7', 'many.']]) checkEverywhere(code, stdin, expected, 'else');
  const twice = program('후웅 ? 후웅 !? 야하 !', '하아?하아? 야하 !!');
  assert.equal(runUsagi(twice).output, '2');
  const call = program('먀아', '야하 !', '하!', '후웅 ? 우라!', '하아?하아? 야하 !!', '야하 !!!');
  assert.equal(runUsagi(call).output, '13');
});

test('functions can be called before their definition, call each other and return early', () => {
  const code = program(
    '푸루 하아?', '푸루루 !', '우라우라!', '야하 푸루루', '뿌릿',
    '먀아아', '후웅 푸루? 하!', '푸루루 푸루 푸루루', '푸루 푸루~', '우라!', '하!',
    '먀아', '우라우라!', '하!'
  );
  checkEverywhere(code, '5', '120', 'recursion');
  assert.equal(runUsagi(program('먀아', '야하 !', '하!', '야하 !!')).output, '2');
  assert.throws(() => runUsagi(program('먀아', '우라!', '하!', '우라!')), err => err.kind === 'loop');
});

test('the debugger follows loops and calls line by line', () => {
  const vm = new UsagiVM(program('먀아', '푸루 푸루~', '하!', '푸루 !', '푸루야 푸루?', '우라!', '후운~'));
  const visited = [];
  while (!vm.halted) visited.push(vm.step().executedLine);
  assert.deepEqual(visited, [2, 5, 6, 7, 3, 4, 8, 6, 9]);
});

test('unpaired or misplaced blocks are explained at the right line', () => {
  const cases = [
    [['푸루야 푸루?', '야하 !'], 'unclosed', 2, /푸루야/], [['먀아아', '야하 !'], 'unclosed', 2, /^먀아아/],
    [['야하 !', '후운~'], 'noOpen', 3, /^후운~/], [['하!'], 'noOpen', 2, /^하!/], [['후웅 ? 하!'], 'noOpen', 2],
    [['먀아', '푸루야 !?', '하!', '후운~'], 'noOpen', 4], [['우깃!!'], 'noLoop', 2], [['푸루야 푸루'], 'while', 2],
    [['푸루야 ?'], 'while', 2], [['푸루야 푸루? 야하 !'], 'while', 2], [['하아?하아? 야하 !'], 'noIf', 2],
    [['후웅 푸루? 야하 !', '하아?하아? 야하 !', '하아?하아? 야하 !'], 'noIf', 4], [['후웅 푸루? 푸루야 !?'], 'inline', 2],
    [['푸루야 !?', '먀아', '하!', '후운~'], 'nested', 3], [['먀아', '하!', '먀아', '하!'], 'defined', 4], [['우라우라!'], 'noFunc', 2, /^우라우라!/],
    [['우~라~ 안녕'], 'text', 2], [['우~라~ "안녕'], 'text', 2], [['우~라~ "a" "b"'], 'text', 2], [['우~라~'], 'text', 2],
    [['후웅 푸루?', '하아?하아? 야하 !'], 'then', 2], [['푸루 !', '하아?하아?'], 'then', 3]
  ];
  for (const [lines, reason, line, hint = /./] of cases) {
    for (const lang of ['ko', 'ja', 'en']) {
      assert.throws(() => runUsagi(convertCode(program(...lines), lang)), (err) => {
        assert.deepEqual([err.reason, err.line], [reason, line], `${lang} ${lines}`);
        if (lang === 'ko') assert.match(err.hint, hint);
        return err instanceof UsagiError;
      });
    }
  }
});

test('text-to-Usagi generator supports multilingual text and emojis across dialects', () => {
  for (const lang of ['ko', 'ja', 'en']) {
    const sample = '✨ 야하! ヤハ! Usagi 123!';
    const generated = generateUsagiForText(sample, lang);
    assert.equal(runUsagi(generated).output, sample);
  }
});

test('mixed KO/JA/EN polyglot chaos program executes seamlessly', () => {
  const mixed = [
    '쯔쯔 우라우라',
    '푸루 !!!!!',
    'ヤハ HA',
    'II~',
    'PURU ハ~',
    'フゥン 하? PURIT',
    'UNA !!!',
    'プリッ'
  ].join('\n');
  assert.equal(runUsagi(mixed).output, '5\n4\n3\n2\n1\n');
});


test('integers are exact at any size', () => {
  const fact = fs.readFileSync(path.join(examplesDir, 'factorial.usagi'), 'utf8');
  assert.equal(runUsagi(fact, '30').output, '265252859812191058636308480000000');
  assert.equal(runUsagi('쯔쯔 우라우라; 푸루 하아?; 야하 하!; 뿌릿', '-9007199254740993').output, '-9007199254740992');
});

test('a runaway squaring loop stops with an overflow error', () => {
  assert.throws(
    () => runUsagi('쯔쯔 우라우라\n푸루 !!\n푸루 하 하\n우나 !!!\n뿌릿'),
    (err) => err instanceof UsagiError && err.kind === 'overflow' && err.line === 3
  );
});

test('nested brackets work on both sides of an assignment', () => {
  const code = '쯔쯔 우라우라\n푸루 !!!\n푸루[[!]] !!!!!\n야하 [[!]]\n야하 [!!!]\n뿌릿';
  assert.equal(runUsagi(code).output, '55');
  assert.equal(runUsagi(convertCode(code, 'en')).output, '55');
  assert.throws(() => runUsagi('쯔쯔 우라우라\n푸루[[!] !!\n뿌릿'), UsagiError);
});

test('full-width symbols from Japanese IMEs are accepted', () => {
  const code = 'ツツ　ウラウラ\nプル　！！！　＃ メモ！\nヤハ　ハ～\nイ～\nフゥン　ハ～～～？　ヤハ　ハ〜〜\nプル［！！］　！\nヤハ ［！！］\nプリッ';
  assert.equal(runUsagi(code).output, '2\n11');
  assert.equal(runUsagi(convertCode(code, 'ko')).output, '2\n11');
  assert.match(convertCode(code, 'ko'), /＃ メモ！/);
  assert.equal(runUsagi('ツツ ウラウラ；ヤハ ！！；プリッ').output, '2');
});

test('one-liners survive a final newline, comments and conversion', () => {
  const src = fs.readFileSync(path.join(v10Dir, 'countdown.usagi'), 'utf8');
  const packed = toOneLiner(src) + ' # a; b\n';
  assert.ok(isOneLiner(packed));
  assert.equal(runUsagi(packed).output, '5\n4\n3\n2\n1\n');
  assert.equal(runUsagi(convertCode(packed, 'ja')).output, '5\n4\n3\n2\n1\n');
  assert.equal(runUsagi(toMultiLine(packed)).output, '5\n4\n3\n2\n1\n');
  assert.ok(!isOneLiner(src));
});

test('the Playground imports only names that the core exports', async () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'web', 'index.html'), 'utf8');
  const names = html.match(/import \{([^}]+)\} from '\.\/usagi-core\.js'/)[1].split(',').map(n => n.trim());
  const core = await import('../src/index.js');
  for (const name of names) assert.ok(name in core, `${name} is not exported`);
});

test('syntax errors explain what is wrong', () => {
  const cases = [
    ['', 'start', 1], ['야하 !\n뿌릿', 'start', 1], ['쯔쯔 우라우라', 'end', 1], ['쯔쯔 우라우라\n야하 !', 'end', 2],
    ['몰라 !!', 'command', 2, /몰라$/], ['야하 !a', 'symbol', 2, /a$/], ['푸루 3', 'digit', 2, /3/], ['푸루12', 'digit', 2, /12/],
    ['야하 [!', 'bracket', 2], ['야하 !]', 'bracket', 2], ['야하 []', 'bracket', 2], ['푸루[] !', 'bracket', 2], ['푸루[[!] !', 'bracket', 2],
    ['후웅 하 뿌릿', 'question', 2], ['후웅 하?', 'then', 2], ['우나', 'target', 2], ['후웅 하? 우나', 'target', 2],
    ['우나 !!', 'loop', 2, /100,000/], ['야하 3\n몰라', 'digit', 2]
  ];
  for (const [body, reason, line, hint = /./] of cases) {
    const whole = reason === 'start' || reason === 'end' ? body : `쯔쯔 우라우라\n${body}\n뿌릿`;
    assert.throws(() => runUsagi(whole), (err) => {
      assert.deepEqual([err.reason, err.line], [reason, line], whole);
      assert.match(err.hint, hint);
      return err instanceof UsagiError;
    });
  }
});

test('explanations follow the language of the opening line', () => {
  const hintOf = (code) => { try { runUsagi(code); } catch (err) { return err.hint; } };
  assert.match(hintOf('쯔쯔 우라우라 # ヤハ\nヤハ x\n뿌릿'), /글자/);
  assert.match(hintOf('ツツ ウラウラ\nヤハ x\nプリッ'), /文字/);
  assert.match(hintOf('TSUTSU URAURA\nYAHA x\nPURIT'), /character/);
});

test('every translated element of the Playground has text in all three languages', () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'web', 'index.html'), 'utf8');
  const table = Object.fromEntries([...html.matchAll(/^ {6}(\w+): (\["[^\n]*"\]),?$/gm)].map(m => [m[1], JSON.parse(m[2])]));
  const used = [...html.matchAll(/data-t(?:-[a-z-]+)?="(\w+)"|\bt\('(\w+)'/g)].map(m => m[1] || m[2]);
  assert.ok(used.length > 50);
  for (const key of used) {
    assert.equal(table[key]?.length, 3, key);
    assert.ok(table[key].every(Boolean), key);
  }
});

test('shared cases: this version and the Python version behave the same', () => {
  const cases = JSON.parse(fs.readFileSync(path.join(__dirname, 'cases.json'), 'utf8'));
  const snake = name => name.replace(/[A-Z]/g, ch => `_${ch.toLowerCase()}`);
  for (const c of cases) {
    try {
      const { output, exitCode } = runUsagi(c.code, c.stdin);
      assert.deepEqual([output, exitCode, undefined], [c.output, c.exitCode, c.error], c.name);
    } catch (err) {
      if (!(err instanceof UsagiError)) throw err;
      assert.deepEqual({ reason: snake(err.reason), line: err.line, message: err.message, hint: err.hint }, c.error, c.name);
    }
    for (const lang of ['ko', 'ja', 'en']) assert.equal(convertCode(c.code, lang), c.convert[lang], c.name);
    assert.equal(toOneLiner(c.code), c.oneLiner, c.name);
  }
});
