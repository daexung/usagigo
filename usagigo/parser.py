"""한 줄을 읽어서 어떤 명령인지 알아냅니다."""

import re

from .expression import matching_bracket
from .scanner import closing_quote, is_quote, normalize_symbols
from .words import DIALECTS, UsagiError, call_name, function_name

# 명령어 바로 뒤에 식을 붙여 써도 되는 글자들. 예: 야하푸루
EXPR = r"(?=$|[\s!~하ハ푸プ\[])(.*)"

# 위에서부터 차례로 맞춰 봅니다.
SYNTAX = {
    name: re.compile(pattern, re.I | re.S)
    for name, pattern in {
        "halt": rf"(?:뿌릿|プリッ|PURIT){EXPR}",
        "else": r"(?:하아\?\s*하아\?|ハァ\?\s*ハァ\?|HAA\?\s*HAA\?)(.*)",
        "if": r"(?:후웅|フゥン|FUUN)(.*?)\?(.*)",
        "while": r"(?:푸루야|プルヤ|PURUYA)(.*)",
        "loop_end": r"(?:후운|フーン|HUUN)~*",
        "break": r"(?:우깃|ウギッ|UGI)!*",
        "func": r"(?:먀(아+)|ミャ(ア+)|MYA(A+))",
        "return": r"(?:하|ハ|HA)!",
        "call": r"((?:우라)+|(?:ウラ)+|(?:URA)+)!+",
        "goto": rf"(?:우나|ウナ|UNA){EXPR}",
        "print_text": r"(?:우~라~|ウ~ラ~|U~RA~)(.*)",
        "print_char": r"(?:이~|イ~|II~)(.*)",
        "print_num": rf"(?:야하|ヤハ|YAHA){EXPR}",
    }.items()
}

# 변수에 저장하기: 푸루 [식], 푸루[번호] [식]
ASSIGN_INDEXED = re.compile(r"(?:푸루|プル|PURU)\[", re.I)
ASSIGN = [
    re.compile(r"푸(루+)(?=$|[\s!~하ハ\[])(.*)", re.S),
    re.compile(r"プ(ル+)(?=$|[\s!~하ハ\[])(.*)", re.S),
    re.compile(r"PU((?:RU)+)(?=$|[\s!~\[])(.*)", re.I | re.S),
    re.compile(r"푸(루+)(하아\?)"),
    re.compile(r"プ(ル+)(ハァ\?)"),
    re.compile(r"PU((?:RU)+)(HAA\?)", re.I),
]
INPUT = ("하아?", "ハァ?", "HAA?")


def read_assign(text):
    if ASSIGN_INDEXED.match(text):
        start = text.index("[")
        close = matching_bracket(text, start)
        index = text[start + 1:close].strip() if close != -1 else ""
        return {"index": index, "number": None, "expr": text[close + 1:].strip()} if index else None
    for pattern in ASSIGN:
        m = pattern.fullmatch(text)
        if m:
            units = len(m[1]) // 2 if m[1][0] in "Rr" else len(m[1])
            return {"index": None, "number": units, "expr": m[2].strip()}
    return None


def read_statement(text):
    """명령의 종류와 내용을 글자 그대로 돌려줍니다. 모르는 명령이면 None."""
    for kind, pattern in SYNTAX.items():
        m = pattern.fullmatch(text)
        if not m:
            continue
        if kind == "if":
            return {"type": kind, "cond": m[1].strip(), "rest": m[2].strip()}
        if kind == "func":
            return {"type": kind, "id": len(m[1] or m[2] or m[3])}
        if kind == "call":
            return {"type": kind, "id": len(m[1]) // (3 if m[1][0] in "Uu" else 2)}
        return {"type": kind, "rest": (m[1] if pattern.groups else "").strip()}
    assigned = read_assign(text)
    if assigned:
        is_input = re.sub(r"\s+", "", assigned["expr"]).upper() in INPUT
        return {"type": "input" if is_input else "assign", **assigned}
    return None


def read_text(raw):
    r"""따옴표를 벗기고 \n, \", \\ 를 바꿉니다. 따옴표가 잘못됐으면 None."""
    if not raw or not is_quote(raw[0]) or closing_quote(raw, 0) != len(raw) - 1:
        return None
    return re.sub(r'\\([n\\"＂“”])', lambda m: "\n" if m[1] == "n" else m[1], raw[1:-1])


def parse_statement(text, dialect="ko", line=None, inline=False):
    """명령 하나를 실행할 수 있는 형태로 바꿉니다. 틀렸으면 이유를 담아 에러를 냅니다.

    inline 은 후웅 이나 하아?하아? 뒤에 붙은 명령이라는 뜻입니다.
    """
    text = normalize_symbols(text).strip()
    if not text:
        return {"type": "noop"}

    def fail(reason, detail=""):
        raise UsagiError(reason, dialect, line, detail)

    def body():
        if not st["rest"]:
            fail("then")
        return parse_statement(st["rest"], dialect, line, inline=True)

    st = read_statement(text)
    kind = st["type"] if st else None

    if kind in ("halt", "print_char", "print_num"):
        return {"type": kind, "expr": st["rest"]}
    if kind == "if":
        return {"type": "if", "cond": st["cond"], "then": body()}
    if kind == "else":
        if inline:
            fail("no_if")
        return {"type": "else", "then": body()}
    if kind == "while":
        cond = re.fullmatch(r"([^?]*\S)\s*\?", st["rest"])
        if not cond:
            fail("while")
        if inline:
            fail("inline", DIALECTS[dialect]["while_kw"])
        return {"type": "while", "cond": cond[1].strip()}
    if kind == "loop_end":
        if inline:
            fail("inline", DIALECTS[dialect]["loop_end"])
        return {"type": "loop_end"}
    if kind == "func":
        if inline:
            fail("inline", function_name(dialect, st["id"]))
        return {"type": "func", "id": st["id"]}
    if kind == "return":
        return {"type": "return" if inline else "func_end"}
    if kind == "break":
        return {"type": "break"}
    if kind == "call":
        return {"type": "call", "id": st["id"]}
    if kind == "goto":
        if not st["rest"]:
            fail("target")
        return {"type": "goto", "target": st["rest"]}
    if kind == "print_text":
        content = read_text(st["rest"])
        if content is None:
            fail("text")
        return {"type": "print_text", "text": content}
    if kind in ("input", "assign"):
        return st

    # 여기까지 왔으면 틀린 코드입니다. 가장 그럴듯한 이유를 찾습니다.
    if re.match(r"(?:후웅|フゥン|FUUN)(?=$|[\s!~하ハ푸プ\[])", text, re.I):
        fail("question")
    if ASSIGN_INDEXED.match(text):
        fail("bracket")
    attached = re.match(r"(?:푸루+|プル+|PU(?:RU)+|야하|ヤハ|YAHA|우나|ウナ|UNA|뿌릿|プリッ|PURIT)([0-9]+)", text, re.I)
    if attached:
        fail("digit", attached[1])
    fail("command", text.split()[0])


def innermost(node):
    """조건 뒤에 있는 실제 명령"""
    while "then" in node:
        node = node["then"]
    return node


def link_blocks(program, dialect):
    """반복문과 함수의 짝을 맞추고, 어느 줄로 가야 하는지 미리 적어 둡니다."""
    opened = []  # 아직 닫히지 않은 (푸루야 또는 먀아, 줄 번호)
    breaks = []
    calls = []
    functions = {}  # 함수 번호 → 첫 줄
    previous = {"type": "start"}

    def fail(reason, line, detail=""):
        raise UsagiError(reason, dialect, line, detail)

    for line, node in enumerate(program, 1):
        kind = node["type"]
        if kind == "noop":
            continue
        inner = innermost(node)

        if kind == "else":
            after_if = previous["type"] == "if" or (previous["type"] == "else" and previous["then"]["type"] == "if")
            if not after_if:
                fail("no_if", line)
        elif kind == "while":
            opened.append((node, line))
        elif kind == "func":
            if opened:
                fail("nested", line)
            if node["id"] in functions:
                fail("defined", line, function_name(dialect, node["id"]))
            functions[node["id"]] = line + 1
            opened.append((node, line))
        elif kind in ("loop_end", "func_end"):
            block, start = opened.pop() if opened else ({"type": None}, None)
            if block["type"] != ("while" if kind == "loop_end" else "func"):
                fail("no_open", line, DIALECTS[dialect][kind])
            block["exit"] = line + 1
            node["start"] = start

        if inner["type"] == "break":
            if not opened or opened[-1][0]["type"] != "while":
                fail("no_loop", line)
            breaks.append((inner, opened[-1][0]))
        elif inner["type"] == "return" and (not opened or opened[0][0]["type"] != "func"):
            fail("no_open", line, DIALECTS[dialect]["func_end"])
        elif inner["type"] == "call":
            calls.append((inner, line))
        previous = node

    if opened:
        node, line = opened[-1]
        name = DIALECTS[dialect]["while_kw"] if node["type"] == "while" else function_name(dialect, node["id"])
        fail("unclosed", line, name)
    for node, loop in breaks:
        node["exit"] = loop["exit"]
    for node, line in calls:
        if node["id"] not in functions:
            fail("no_func", line, call_name(dialect, node["id"]))
        node["target"] = functions[node["id"]]
