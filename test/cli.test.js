import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const factorial = path.join(root, 'examples', 'factorial.usagi');

function usagi(args, input = '') {
  const res = spawnSync(process.execPath, [path.join(root, 'bin', 'usagi.js'), ...args], {
    input, encoding: 'utf8', timeout: 20000
  });
  return { ...res, stdout: res.stdout.replace(/\x1b\[[\d;]*m/g, ''), stderr: res.stderr.replace(/\x1b\[[\d;]*m/g, '') };
}

test('programs read piped stdin, and --stdin takes priority', () => {
  assert.equal(usagi([factorial], '5\n').stdout, '120');
  assert.equal(usagi([factorial, '--stdin', '4'], '5\n').stdout, '24');
  assert.equal(usagi([factorial]).stdout, '1');
  assert.equal(usagi(['-e', '쯔쯔 우라우라; 푸루 하아?; 푸루루 하아?; 야하 하 하하; 뿌릿'], '6, 7').stdout, '42');
});

test('output printed before an error is kept', () => {
  const res = usagi(['-e', '쯔쯔 우라우라; 야하 !!!; 우나 !!!; 뿌릿']);
  assert.equal(res.stdout, '3\n');
  assert.match(res.stderr, /뿌루.*Line 3/);
  assert.equal(res.status, 1);
});

test('a program piped through stdin reports errors without a stack trace', () => {
  const res = usagi([], '안녕\n');
  assert.equal(res.stderr, '뿌루루루!! (Line 1)\n첫 줄은 쯔쯔 우라우라 여야 합니다.\n');
  assert.equal(res.status, 1);
});

test('saved oneline output runs, and exit codes are passed on', () => {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'usagi-')), 'one.usagi');
  fs.writeFileSync(file, usagi(['oneline', factorial]).stdout);
  assert.equal(usagi([file], '5').stdout, '120');
  assert.equal(usagi(['-e', '쯔쯔 우라우라; 뿌릿 !!!; 뿌릿']).status, 3);
});

test('the REPL runs conditional statements and reads input', () => {
  const out = usagi(['repl'], '푸루 하아?\n7\n야하 하!\n후웅 하하? 야하 하 하\n후웅 하? 야하 !\n푸루[abc] 하아?\n1\n뿌릿\n').stdout;
  assert.match(out, /푸루\(#1\) = 7/);
  assert.match(out, /^.*8$/m);
  assert.match(out, /실행!\)\n49\n/);
  assert.match(out, /건너뜀/);
  assert.match(out, /뿌릿!/);
});
