"""우사기 말 모음: 언어별 명령어와 에러 설명.

명령어를 바꾸려면 여기와 parser.py 의 SYNTAX 를 함께 고치세요.
플레이그라운드가 쓰는 src/index.js 에도 같은 내용이 있습니다.
"""

DIALECTS = {
    "ko": {
        "name": "한국어",
        "start": "쯔쯔 우라우라",  # 첫 줄
        "end": "뿌릿",  # 마지막 줄, 종료
        "print_text_prefix": "우~라~",  # 문장 출력
        "while_kw": "푸루야",  # 반복문 시작
        "loop_end": "후운~",  # 반복문 끝
        "break_kw": "우깃!!",  # 반복문 나가기
        "else_kw": "하아?하아?",  # 아니면
        "func_head": "먀",  # 함수 이름 앞부분
        "func_unit": "아",  # 함수 번호만큼 반복
        "func_end": "하!",  # 함수 끝
        "call_unit": "우라",  # 함수 실행 (번호만큼 반복)
        "assign_head": "푸",  # 변수 이름 앞부분
        "assign_unit": "루",  # 변수 번호만큼 반복
        "print_num_prefix": "야하",  # 숫자 출력
        "print_char_prefix": "이~",  # 글자 출력
        "input": "하아?",  # 입력
        "if_kw": "후웅",  # 조건문
        "goto_kw": "우나",  # 줄 이동
        "syntax_err": "뿌루루루!!",  # 문법 에러
        "loop_err": "뿌루루루루루루루루루루루루루!!",  # 무한 반복 에러
    },
    "ja": {
        "name": "日本語",
        "start": "ツツ ウラウラ",
        "end": "プリッ",
        "print_text_prefix": "ウ〜ラ〜",
        "while_kw": "プルヤ",
        "loop_end": "フーン〜",
        "break_kw": "ウギッ!!",
        "else_kw": "ハァ?ハァ?",
        "func_head": "ミャ",
        "func_unit": "ア",
        "func_end": "ハ!",
        "call_unit": "ウラ",
        "assign_head": "プ",
        "assign_unit": "ル",
        "print_num_prefix": "ヤハ",
        "print_char_prefix": "イ〜",
        "input": "ハァ?",
        "if_kw": "フゥン",
        "goto_kw": "ウナ",
        "syntax_err": "プルルル!!",
        "loop_err": "プルルルルルルルルルルルルル!!",
    },
    "en": {
        "name": "English",
        "start": "TSUTSU URAURA",
        "end": "PURIT",
        "print_text_prefix": "U~RA~",
        "while_kw": "PURUYA",
        "loop_end": "HUUN~",
        "break_kw": "UGI!!",
        "else_kw": "HAA?HAA?",
        "func_head": "MYA",
        "func_unit": "A",
        "func_end": "HA!",
        "call_unit": "URA",
        "assign_head": "PU",
        "assign_unit": "RU",
        "print_num_prefix": "YAHA",
        "print_char_prefix": "II~",
        "input": "HAA?",
        "if_kw": "FUUN",
        "goto_kw": "UNA",
        "syntax_err": "PURURURU!!",
        "loop_err": "PURURURURURURURURURURURURU!!",
    },
}

# 에러 이유. {x} 자리에는 문제가 된 글자나 숫자가 들어갑니다.
HINTS = {
    "ko": {
        "start": "첫 줄은 쯔쯔 우라우라 여야 합니다.",
        "end": "마지막 줄은 뿌릿 이어야 합니다.",
        "command": "모르는 명령어입니다: {x}",
        "symbol": "여기에 쓸 수 없는 글자입니다: {x}",
        "digit": "숫자 {x} 대신 ! 를 쓰세요. 3은 !!! 입니다.",
        "bracket": "대괄호 [ ] 의 짝이 맞지 않거나 안이 비어 있습니다.",
        "question": "후웅 조건 뒤에 ? 가 없습니다. 예: 후웅 푸루? 뿌릿",
        "then": "? 뒤에 실행할 명령이 없습니다. 예: 후웅 푸루? 뿌릿",
        "text": '출력할 말을 큰따옴표로 감싸 주세요. 예: 우~라~ "안녕"',
        "while": "푸루야 줄은 조건과 ? 로 끝나야 합니다. 예: 푸루야 푸루?",
        "no_loop": "우깃!! 은 푸루야 와 후운~ 사이에서만 쓸 수 있습니다.",
        "no_open": "{x} 와 짝이 되는 시작 줄이 없습니다. 푸루야 는 후운~ 으로, 먀아 는 하! 로 닫습니다.",
        "unclosed": "{x} 가 닫히지 않았습니다. 푸루야 는 후운~ 으로, 먀아 는 하! 로 닫습니다.",
        "no_if": "하아?하아? 는 후웅 줄 바로 다음에 와야 합니다.",
        "inline": "{x} 는 한 줄에 따로 써야 합니다.",
        "nested": "함수(먀아)는 다른 함수나 반복문 안에 만들 수 없습니다.",
        "defined": "{x} 함수가 이미 있습니다. 아 개수를 다르게 해 주세요.",
        "no_func": "{x} 로 부를 함수가 없습니다. 우라! 는 먀아, 우라우라! 는 먀아아 를 부릅니다.",
        "target": "우나 뒤에 이동할 줄 번호가 없습니다. 예: 우나 !!!",
        "loop": "{x}스텝을 넘겨서 멈췄습니다. 끝나지 않는 반복이 있는지 확인하세요.",
        "overflow": "숫자가 너무 커져서 멈췄습니다.",
    },
    "ja": {
        "start": "最初の行は ツツ ウラウラ にしてください。",
        "end": "最後の行は プリッ にしてください。",
        "command": "知らない命令です: {x}",
        "symbol": "ここでは使えない文字です: {x}",
        "digit": "数字 {x} の代わりに ! を使ってください。3 は !!! です。",
        "bracket": "角括弧 [ ] の対応が合っていないか、中が空です。",
        "question": "フゥン の条件の後に ? がありません。例: フゥン プル? プリッ",
        "then": "? の後に実行する命令がありません。例: フゥン プル? プリッ",
        "text": '出力する文を二重引用符で囲んでください。例: ウ〜ラ〜 "こんにちは"',
        "while": "プルヤ の行は条件と ? で終わる必要があります。例: プルヤ プル?",
        "no_loop": "ウギッ!! は プルヤ と フーン〜 の間でだけ使えます。",
        "no_open": "{x} に対応する始まりの行がありません。プルヤ は フーン〜 で、ミャア は ハ! で閉じます。",
        "unclosed": "{x} が閉じられていません。プルヤ は フーン〜 で、ミャア は ハ! で閉じます。",
        "no_if": "ハァ?ハァ? は フゥン の行のすぐ次に書いてください。",
        "inline": "{x} は単独の行に書いてください。",
        "nested": "関数(ミャア)は、他の関数や繰り返しの中には作れません。",
        "defined": "関数 {x} はすでにあります。ア の数を変えてください。",
        "no_func": "{x} で呼ぶ関数がありません。ウラ! は ミャア、ウラウラ! は ミャアア を呼びます。",
        "target": "ウナ の後に移動先の行番号がありません。例: ウナ !!!",
        "loop": "{x} ステップを超えたので止めました。終わらない繰り返しがないか確認してください。",
        "overflow": "数が大きくなりすぎたので止めました。",
    },
    "en": {
        "start": "The first line must be TSUTSU URAURA.",
        "end": "The last line must be PURIT.",
        "command": "Unknown command: {x}",
        "symbol": "This character can't be used here: {x}",
        "digit": "Use ! instead of the digit {x}. 3 is written !!!",
        "bracket": "The brackets [ ] are unbalanced or empty.",
        "question": "FUUN needs a ? after its condition, as in: FUUN PURU? PURIT",
        "then": "There is no command after the ?. Example: FUUN PURU? PURIT",
        "text": 'Put the text in double quotes, as in: U~RA~ "Hello"',
        "while": "A PURUYA line must end with a condition and ?, as in: PURUYA PURU?",
        "no_loop": "UGI!! only works between PURUYA and HUUN~.",
        "no_open": "Nothing above is closed by this {x}. HUUN~ closes PURUYA, and HA! closes MYAA.",
        "unclosed": "{x} is never closed. HUUN~ closes PURUYA, and HA! closes MYAA.",
        "no_if": "HAA?HAA? must come right after a FUUN line.",
        "inline": "{x} needs a line of its own.",
        "nested": "A function (MYAA) cannot be defined inside a loop or another function.",
        "defined": "Function {x} already exists. Use a different number of As.",
        "no_func": "There is no function for {x} to call. URA! calls MYAA, and URAURA! calls MYAAA.",
        "target": "UNA needs a line number to jump to, as in: UNA !!!",
        "loop": "Stopped after {x} steps. Check for a loop that never ends.",
        "overflow": "Stopped because a number grew too large.",
    },
}


def variable_name(dialect, number):
    """변수 이름. 1번은 푸루, 2번은 푸루루."""
    words = DIALECTS[dialect]
    return words["assign_head"] + words["assign_unit"] * number


def function_name(dialect, number):
    """함수 이름. 1번은 먀아, 2번은 먀아아."""
    words = DIALECTS[dialect]
    return words["func_head"] + words["func_unit"] * number


def call_name(dialect, number):
    """함수를 실행하는 말. 1번은 우라!, 2번은 우라우라!"""
    return DIALECTS[dialect]["call_unit"] * number + "!"


class UsagiError(Exception):
    """우사기고 코드에 문제가 있을 때 나는 에러."""

    def __init__(self, reason, dialect="ko", line=None, detail=""):
        self.reason = reason  # HINTS 의 이름
        self.kind = reason if reason in ("loop", "overflow") else "syntax"
        self.dialect = dialect
        self.line = line  # 1부터 세는 줄 번호
        self.hint = HINTS[dialect][reason].replace("{x}", detail)
        super().__init__(DIALECTS[dialect]["loop_err" if self.kind == "loop" else "syntax_err"])
