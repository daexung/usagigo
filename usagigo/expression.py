"""식 계산: 붙여 쓰면 더하고, 띄어 쓴 것끼리 곱합니다."""

import re

from .words import UsagiError

# 푸루, 푸루루 ... (v1.0 의 하, 하하 도 됩니다)
VARIABLE = re.compile(r"푸루+|プル+|PU(?:RU)+|하+|ハ+|(?:HA)+", re.I)

# 제곱을 계속 반복하면 컴퓨터가 멈출 수 있어서 이보다 커지면 에러를 냅니다.
MAX_MAGNITUDE = 1 << 1000000


def variable_number(name):
    """변수 이름을 번호로. 푸루 → 1, 푸루루 → 2"""
    units = re.sub(r"^(?:푸|プ|PU)", "", name, flags=re.I)
    return len(units) // 2 if re.match(r"[A-Z]", units, re.I) else len(units)


def split_factors(expr, dialect, line):
    """띄어쓰기로 나눕니다. [ ] 안의 띄어쓰기는 나누지 않습니다."""
    factors = []
    current = ""
    depth = 0
    for ch in expr:
        if ch.isspace() and depth == 0:
            if current:
                factors.append(current)
            current = ""
            continue
        if ch == "[":
            depth += 1
        elif ch == "]":
            depth -= 1
            if depth < 0:
                raise UsagiError("bracket", dialect, line)
        current += ch
    if depth != 0:
        raise UsagiError("bracket", dialect, line)
    if current:
        factors.append(current)
    return factors


def matching_bracket(text, start):
    """start 자리의 [ 를 닫는 ] 위치. 없으면 -1."""
    depth = 0
    for i in range(start, len(text)):
        if text[i] == "[":
            depth += 1
        elif text[i] == "]":
            depth -= 1
            if depth == 0:
                return i
    return -1


def add_up(factor, variables, dialect, line):
    """붙여 쓴 것들을 모두 더합니다."""
    total = 0
    i = 0
    while i < len(factor):
        variable = VARIABLE.match(factor, i)
        if variable:
            total += variables.get(variable_number(variable[0]), 0)
            i = variable.end()
        elif factor[i] == "!":
            total += 1
            i += 1
        elif factor[i] == "~":
            total -= 1
            i += 1
        elif factor[i] == "[":
            close = matching_bracket(factor, i)
            inner = factor[i + 1:close]
            if not inner.strip():
                raise UsagiError("bracket", dialect, line)
            total += variables.get(evaluate(inner, variables, dialect, line), 0)
            i = close + 1
        else:
            number = re.match(r"[0-9]+", factor[i:])
            if number:
                raise UsagiError("digit", dialect, line, number[0])
            raise UsagiError("symbol", dialect, line, factor[i])
    return total


def evaluate(expr, variables, dialect="ko", line=None):
    """식을 계산해서 정수로 돌려줍니다. 빈 식은 0 입니다."""
    if not expr.strip():
        return 0
    product = 1
    for factor in split_factors(expr, dialect, line):
        product *= add_up(factor, variables, dialect, line)
        if abs(product) > MAX_MAGNITUDE:
            raise UsagiError("overflow", dialect, line)
    return product
