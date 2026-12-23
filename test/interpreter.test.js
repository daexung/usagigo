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

test('all examples run and produce identical output across KO, JA, EN, and one-liner mode', () => {
  const countdown = fs.readFileSync(path.join(examplesDir, 'countdown.usagi'), 'utf8');
  assert.equal(runUsagi(countdown).output, '5\n4\n3\n2\n1\n');
  assert.equal(runUsagi(convertCode(countdown, 'ja')).output, '5\n4\n3\n2\n1\n');
  assert.equal(runUsagi(convertCode(countdown, 'en')).output, '5\n4\n3\n2\n1\n');
  assert.equal(runUsagi(toOneLiner(countdown)).output, '5\n4\n3\n2\n1\n');

  const fib = fs.readFileSync(path.join(examplesDir, 'fibonacci.usagi'), 'utf8');
  assert.equal(runUsagi(fib).output, '1 1 2 3 5 8 13 21 34 55\n');
  assert.equal(runUsagi(convertCode(fib, 'ja')).output, '1 1 2 3 5 8 13 21 34 55\n');
  assert.equal(runUsagi(convertCode(fib, 'en')).output, '1 1 2 3 5 8 13 21 34 55\n');

  const pyramid = fs.readFileSync(path.join(examplesDir, 'pyramid.usagi'), 'utf8');
  const expectedPyramid = [
    '    *',
    '   ***',
    '  *****',
    ' *******',
    '*********',
    ''
  ].join('\n');
  assert.equal(runUsagi(pyramid).output, expectedPyramid);
  assert.equal(runUsagi(convertCode(pyramid, 'ja')).output, expectedPyramid);
  assert.equal(runUsagi(convertCode(pyramid, 'en')).output, expectedPyramid);

  const fact = fs.readFileSync(path.join(examplesDir, 'factorial.usagi'), 'utf8');
  assert.equal(runUsagi(fact, '5').output, '120');
  assert.equal(runUsagi(fact, '0').output, '1');
  assert.equal(runUsagi(convertCode(fact, 'en'), '6').output, '720');

  const gugudan = fs.readFileSync(path.join(examplesDir, 'gugudan.usagi'), 'utf8');
  const guguOut = runUsagi(gugudan).output;
  assert.ok(guguOut.startsWith('2 * 1 = 2\n2 * 2 = 4\n'));
  assert.ok(guguOut.trimEnd().endsWith('9 * 9 = 81'));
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
  const src = fs.readFileSync(path.join(examplesDir, 'countdown.usagi'), 'utf8');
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
