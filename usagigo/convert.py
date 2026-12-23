"""언어 바꾸기, 한 줄로 줄이기, 글자를 코드로 만들기."""

import math

from .expression import VARIABLE, variable_number
from .parser import read_statement
from .scanner import is_start_line, one_liner_index, scan_line, split_lines, split_one_liner, split_statements
from .words import DIALECTS, call_name, function_name, variable_name


def _join(*parts):
    return " ".join(part for part in parts if part)


def _convert_statement(text, to):
    words = DIALECTS[to]

    def expr(raw):
        return VARIABLE.sub(lambda m: variable_name(to, variable_number(m[0])), raw)

    if is_start_line(text):
        return words["start"]
    st = read_statement(text)
    if st is None:
        return text

    kind = st["type"]
    if kind == "if":
        return _join(_join(words["if_kw"], expr(st["cond"])) + "?", _convert_statement(st["rest"], to))
    if kind == "else":
        return _join(words["else_kw"], _convert_statement(st["rest"], to))
    if kind == "func":
        return function_name(to, st["id"])
    if kind == "call":
        return call_name(to, st["id"])
    if kind == "print_text":
        return _join(words["print_text_prefix"], st["rest"])
    if kind in ("loop_end", "break", "return"):
        return words[{"loop_end": "loop_end", "break": "break_kw", "return": "func_end"}[kind]]
    if kind in ("input", "assign"):
        name = f"{variable_name(to, 1)}[{expr(st['index'])}]" if st["index"] else variable_name(to, st["number"])
        return _join(name, words["input"] if kind == "input" else expr(st["expr"]))
    keyword = {
        "halt": "end", "while": "while_kw", "goto": "goto_kw",
        "print_char": "print_char_prefix", "print_num": "print_num_prefix",
    }[kind]
    return _join(words[keyword], expr(st["rest"]))


def _convert_line(line, to):
    text, comment, _ = scan_line(line)
    code = text if comment == -1 else text[:comment]
    if not code.strip():
        return line
    indent = code[:len(code) - len(code.lstrip())]
    note = "" if comment == -1 else " " + line[comment:].strip()
    return indent + _convert_statement(code.strip(), to) + note


def convert_code(source, to):
    """코드를 다른 언어(ko, ja, en)로 바꿉니다. 주석과 들여쓰기는 그대로 둡니다."""
    lines = split_lines(source)
    single = one_liner_index(lines)
    result = []
    for i, line in enumerate(lines):
        if i != single:
            result.append(_convert_line(line, to))
            continue
        code = "; ".join(_convert_line(statement, to) for statement in split_one_liner(line))
        comment = scan_line(line)[1]
        result.append(code if comment == -1 else f"{code} {line[comment:]}")
    return "\n".join(result)


def to_one_liner(source):
    """여러 줄 코드를 ; 로 이어서 한 줄로 만듭니다. 줄 번호는 바뀌지 않습니다."""
    statements = split_statements(source)
    while statements and not statements[-1]:
        statements.pop()
    return "; ".join(statements)


def _round(x):
    return math.floor(x + 0.5)


def _adjust(difference):
    return "!" * difference if difference > 0 else "~" * -difference


def _best_product(n, count):
    """n 에 가까운 곱셈을 찾습니다. (곱하는 수들, 모자란 값) 중 ! 를 가장 적게 쓰는 것."""
    options = []
    if count == 2:
        root = _round(math.sqrt(n))
        for a in range(max(2, root - 5), root + 6):
            options.append((a, max(1, _round(n / a))))
    else:
        root = max(2, _round(n ** (1 / 3)))
        for a in range(max(2, root - 5), root + 6):
            middle = max(2, _round(math.sqrt(n / a)))
            for b in range(max(2, middle - 4), middle + 5):
                options.append((a, b, max(1, _round(n / (a * b)))))
    best = min(options, key=lambda f: sum(f) + abs(n - math.prod(f)) * 2)
    return best, n - math.prod(best)


def generate_code(text, dialect="ko"):
    """글자를 하나씩 ! 의 곱셈으로 출력하는 코드를 만듭니다."""
    words = DIALECTS.get(dialect, DIALECTS["ko"])
    name = variable_name(dialect if dialect in DIALECTS else "ko", 1)
    show = words["print_char_prefix"]
    lines = [words["start"]]
    stored = None  # 1번 변수에 들어 있는 값
    for ch in text:
        n = ord(ch)
        if ch == "\n":
            lines.append(show)
        elif stored is not None and abs(n - stored) <= 10:
            lines.append(f"{show} {name}{_adjust(n - stored)}")
        elif n <= 14:
            lines.append(f"{show} {'!' * n}")
        else:
            factors, rest = _best_product(n, 2 if n <= 255 else 3)
            lines.append(" ".join([name] + ["!" * factor for factor in factors]))
            lines.append(f"{show} {name}{_adjust(rest)}")
            stored = n - rest
    lines.append(words["end"])
    return "\n".join(lines)
