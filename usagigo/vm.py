"""우사기고 코드를 한 줄씩 실행합니다."""

import re
import sys

from .expression import evaluate
from .parser import link_blocks, parse_statement
from .scanner import detect_dialect, is_end_line, is_start_line, split_statements
from .words import UsagiError


def _any_size(convert, value):
    """파이썬은 4300자리가 넘는 숫자를 글자로 바꾸지 않아서 잠깐 제한을 풉니다."""
    try:
        return convert(value)
    except ValueError:
        limit = sys.get_int_max_str_digits()
        sys.set_int_max_str_digits(0)
        try:
            return convert(value)
        finally:
            sys.set_int_max_str_digits(limit)


def parse_integer(token):
    """글자 맨 앞의 정수. 숫자가 아니면 0."""
    m = re.match(r"[+-]?[0-9]+", str(token).strip())
    return _any_size(int, m[0]) if m else 0


class UsagiVM:
    """프로그램 하나를 실행하는 기계.

    run() 은 끝까지, step() 은 한 줄만 실행합니다.
    on_input 은 stdin 을 다 쓴 뒤 하아? 를 만났을 때 부르는 함수입니다.
    """

    def __init__(self, source, stdin="", dialect=None, max_steps=100000, on_input=None):
        self.dialect = dialect or detect_dialect(source)
        self.max_steps = max_steps
        self.on_input = on_input
        self.inputs = [parse_integer(token) for token in re.split(r"[\s,]+", stdin.strip()) if token]

        self.variables = {}  # 변수 번호 → 값
        self.call_stack = []  # 함수가 끝나면 돌아갈 위치
        self.output = ""
        self.steps = 0
        self.exit_code = 0
        self.halted = False
        self.ran = False  # 방금 후웅 뒤의 명령이 실행됐는지

        self.program = self._parse(split_statements(source))
        self.pc = self._skip_blank(self.first + 1)  # 다음에 실행할 위치 (0부터)

    def _parse(self, lines):
        used = [i for i, line in enumerate(lines) if line]
        if not used:
            raise UsagiError("start", self.dialect, 1)
        self.first, self.last = used[0], used[-1]
        if not is_start_line(lines[self.first]):
            raise UsagiError("start", self.dialect, self.first + 1)
        if not is_end_line(lines[self.last]):
            raise UsagiError("end", self.dialect, self.last + 1)

        program = [{"type": "noop"} for _ in lines]
        program[self.first] = {"type": "start"}
        program[self.last] = {"type": "halt", "expr": ""}
        for i in range(self.first + 1, self.last):
            program[i] = parse_statement(lines[i], self.dialect, i + 1)
            self._check_expressions(program[i], i + 1)
        link_blocks(program, self.dialect)
        return program

    def _check_expressions(self, node, line):
        """실행되지 않을 줄의 오타도 시작하기 전에 찾습니다."""
        for key in ("expr", "cond", "target", "index"):
            if node["type"] != "input" or key == "index":
                evaluate(node.get(key) or "", {}, self.dialect, line)
        if "then" in node:
            self._check_expressions(node["then"], line)

    def _skip_blank(self, position):
        while position <= self.last and self.program[position]["type"] == "noop":
            position += 1
        return position

    def _following(self, ran):
        """다음 명령의 위치. 위 조건의 명령이 실행됐으면(ran) 하아?하아? 줄은 건너뜁니다."""
        position = self.pc + 1
        while position < self.last:
            kind = self.program[position]["type"]
            if kind != "noop" and not (ran and kind == "else"):
                break
            position += 1
        return position

    def _read_input(self):
        if self.inputs:
            return self.inputs.pop(0)
        return parse_integer(self.on_input() or "") if self.on_input else 0

    def step(self):
        """한 줄을 실행하고 그 줄 번호를 돌려줍니다. 이미 끝났으면 None."""
        if self.halted:
            return None
        line = self.pc + 1
        self.steps += 1
        if self.steps > self.max_steps:
            raise UsagiError("loop", self.dialect, line, f"{self.max_steps:,}")

        # execute 는 이동할 위치를 돌려줍니다. 그냥 다음 줄이면 None 입니다.
        self.ran = False
        target = self.execute(self.program[self.pc], line)
        if not self.halted:
            self.pc = self._following(self.ran) if target is None else target
            if 0 <= self.pc <= self.last:
                self.pc = self._skip_blank(self.pc)
            else:
                self.halted = True
        return line

    def run(self):
        while not self.halted:
            self.step()
        return self

    def execute(self, node, line=None):
        kind = node["type"]

        def value(expr):
            return evaluate(expr, self.variables, self.dialect, line)

        if kind == "print_num":
            self.output += _any_size(str, value(node["expr"]))
        elif kind == "print_text":
            self.output += node["text"]
        elif kind == "print_char":
            code = value(node["expr"])
            if code == 0:
                self.output += "\n"
            else:
                self.output += chr(code) if 0 < code <= 0x10FFFF else "?"
        elif kind in ("assign", "input"):
            number = value(node["index"]) if node["index"] else node["number"]
            self.variables[number] = self._read_input() if kind == "input" else value(node["expr"])
        elif kind == "if":
            if value(node["cond"]) == 0:
                self.ran = True
                return self.execute(node["then"], line)
            self.ran = False
        elif kind == "else":
            return self.execute(node["then"], line)
        elif kind == "while":
            if value(node["cond"]) == 0:
                return node["exit"] - 1
        elif kind == "loop_end":
            return node["start"] - 1
        elif kind in ("break", "func"):  # 함수는 실행하라고 할 때만 들어갑니다
            return node["exit"] - 1
        elif kind == "call":
            self.call_stack.append(self._following(self.ran))
            return node["target"] - 1
        elif kind in ("return", "func_end"):
            if self.call_stack:
                return self.call_stack.pop()
        elif kind == "goto":
            return value(node["target"]) - 1
        elif kind == "halt":
            self.exit_code = value(node["expr"])
            self.halted = True
        return None


def run_usagi(source, stdin="", **options):
    """코드를 끝까지 실행합니다. 결과는 .output, .variables, .exit_code 에 있습니다."""
    return UsagiVM(source, stdin, **options).run()
