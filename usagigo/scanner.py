"""코드를 줄과 명령으로 나누고, 주석과 따옴표를 처리합니다."""

import re

# 일본어 키보드로 치는 전각 기호는 보통 기호와 똑같이 취급합니다.
FULLWIDTH = {
    "！": "!", "～": "~", "〜": "~", "？": "?", "；": ";",
    "＃": "#", "［": "[", "］": "]", "\u3000": " ",
}
# 여는 따옴표와 같은 종류의 따옴표로 닫아야 합니다.
QUOTES = ['"＂', "“”"]


def is_quote(ch):
    return any(ch in pair for pair in QUOTES)


def closing_quote(text, start):
    """start 자리의 따옴표를 닫는 따옴표 위치. 없으면 -1. 역슬래시 다음 글자는 건너뜁니다."""
    pair = next(pair for pair in QUOTES if text[start] in pair)
    i = start + 1
    while i < len(text):
        if text[i] == "\\":
            i += 1
        elif text[i] in pair:
            return i
        i += 1
    return -1


def scan_line(line):
    """한 줄을 훑어서 (기호를 통일한 글, 주석 시작 위치, ; 위치들)을 돌려줍니다.

    주석이 없으면 위치는 -1 입니다. 따옴표 안의 글자는 손대지 않습니다.
    """
    text = ""
    separators = []
    i = 0
    while i < len(line):
        ch = FULLWIDTH.get(line[i], line[i])
        if is_quote(ch):
            close = closing_quote(line, i)
            end = len(line) if close == -1 else close + 1
            text += line[i:end]
            i = end
            continue
        if ch == "#" or line.startswith("//", i):
            return text + line[i:], i, separators
        if ch == ";":
            separators.append(i)
        text += ch
        i += 1
    return text, -1, separators


def normalize_symbols(text):
    return scan_line(text)[0]


def strip_comment(line):
    text, comment, _ = scan_line(line)
    return (text if comment == -1 else text[:comment]).strip()


def split_lines(source):
    return source.replace("\r\n", "\n").split("\n")


def split_one_liner(line):
    """; 로 이어 쓴 한 줄을 명령 목록으로 나눕니다."""
    text, comment, separators = scan_line(line)
    ends = separators + [len(text) if comment == -1 else comment]
    starts = [0] + [end + 1 for end in separators]
    return [text[start:end].strip() for start, end in zip(starts, ends)]


def one_liner_index(lines):
    """코드가 있는 줄이 하나뿐이고 ; 로 나뉘어 있으면 그 줄의 위치, 아니면 -1."""
    used = [i for i, line in enumerate(lines) if strip_comment(line)]
    return used[0] if len(used) == 1 and scan_line(lines[used[0]])[2] else -1


def split_statements(source):
    """주석을 뺀 명령 목록. 목록에서의 위치 + 1 이 줄 번호입니다."""
    lines = split_lines(source)
    single = one_liner_index(lines)
    if single == -1:
        return [strip_comment(line) for line in lines]
    return split_one_liner(lines[single])


def is_start_line(line):
    return re.sub(r"\s+", " ", line).strip().upper() in ("쯔쯔 우라우라", "ツツ ウラウラ", "TSUTSU URAURA")


def is_end_line(line):
    return line.strip().upper() in ("뿌릿", "プリッ", "PURIT")


def detect_dialect(source):
    """첫 줄로 언어를 정합니다. 첫 줄이 잘못됐으면 쓰인 명령어를 보고 짐작합니다."""
    statements = split_statements(source)
    first = next((s for s in statements if s), "")
    if is_start_line(first):
        return {"쯔": "ko", "ツ": "ja"}.get(first[0], "en")
    code = "\n".join(statements)
    if re.search(r"ツツ|プリッ|ヤハ|ウナ|フゥン|プル|ウ~ラ~", code):
        return "ja"
    if re.search(r"\b(TSUTSU|PURIT|YAHA|UNA|FUUN|PU(?:RU)+|PURUYA)\b", code, re.I | re.A):
        return "en"
    return "ko"
