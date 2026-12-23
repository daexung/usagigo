"""터미널에서 쓰는 usagi 명령어."""

import re
import sys
from pathlib import Path

from . import __version__
from .convert import convert_code, generate_code, to_one_liner
from .expression import evaluate
from .parser import parse_statement
from .scanner import detect_dialect, strip_comment
from .vm import UsagiVM, parse_integer
from .words import DIALECTS, UsagiError, variable_name

RESET, BOLD, DIM = "\x1b[0m", "\x1b[1m", "\x1b[2m"
YELLOW, GOLD, PINK, RED = "\x1b[38;5;221m", "\x1b[38;5;214m", "\x1b[38;5;211m", "\x1b[38;5;203m"

HELP = f"""{GOLD}{BOLD}UsagiGo (우사기고 · ウサギ語) v{__version__}{RESET}

{BOLD}Usage:{RESET}
  usagi <file.usagi> [--stdin "10 20"]     Run an UsagiGo program (reads stdin by default)
  usagi run <file.usagi> [--stdin "..."]   Run an UsagiGo program
  usagi -e "<one-liner code>"              Evaluate inline UsagiGo code
  usagi convert <file> --to <ko|ja|en>     Convert dialect (KR ↔ JP ↔ EN)
  usagi gen "<text>" [--lang <ko|ja|en>]   Generate UsagiGo code for text
  usagi oneline <file>                     Pack program into a semicolon one-liner
  usagi repl [--lang <ko|ja|en>]           Start interactive UsagiGo REPL
  usagi --help                             Show this help message
"""


def write(text):
    # 이~ 를 두 번 써서 만든 이모지도 한 글자로 합쳐서 출력합니다.
    sys.stdout.write(text.encode("utf-16", "surrogatepass").decode("utf-16", "replace"))
    sys.stdout.flush()


def fail(message):
    print(message, file=sys.stderr)
    sys.exit(1)


def read_file(path):
    if not path or not Path(path).is_file():
        fail(f"{RED}뿌루루루!! (파일을 찾을 수 없습니다: {path or ''}){RESET}")
    return Path(path).read_text(encoding="utf-8-sig")


def stdin_reader():
    """입력을 필요할 때마다 하나씩 읽는 함수를 만듭니다."""
    tokens = []

    def read():
        while not tokens:
            line = sys.stdin.readline()
            if not line:
                return ""
            tokens.extend(token for token in re.split(r"[\s,]+", line) if token)
        return tokens.pop(0)

    return read


def run_program(source, stdin=None, read_stdin=True):
    """실행하고 종료 코드를 돌려줍니다. 에러가 나도 그 전까지의 출력은 보여줍니다."""
    vm = None
    written = 0

    def flush():
        nonlocal written
        write(vm.output[written:])
        written = len(vm.output)

    read = stdin_reader()

    def on_input():
        flush()
        return read()

    try:
        vm = UsagiVM(source, stdin or "", on_input=on_input if stdin is None and read_stdin else None)
        vm.run()
        flush()
        return vm.exit_code & 255
    except UsagiError as err:
        if vm:
            flush()
            if vm.output and not vm.output.endswith("\n"):
                write("\n")
        where = f" {DIM}(Line {err.line}){RESET}" if err.line else ""
        print(f"{RED}{err}{RESET}{where}\n{err.hint}", file=sys.stderr)
        return 1


def repl(dialect):
    """한 줄씩 입력해서 실행하는 모드"""
    # 변수를 기억할 빈 프로그램
    vm = UsagiVM(f"{DIALECTS[dialect]['start']}\n{DIALECTS[dialect]['end']}", dialect=dialect)
    print(f"{GOLD}{BOLD}UsagiGo Interactive REPL ({DIALECTS[dialect]['name']}){RESET}")
    print(f"{DIM}명령어를 한 줄씩 입력해 보세요! (:lang ko|ja|en, :vars, :clear, :quit){RESET}")

    def execute(node):
        while node["type"] == "if":
            cond = evaluate(node["cond"], vm.variables, vm.dialect, 1)
            print(f"{DIM}(조건값 = {cond} → {'실행!' if cond == 0 else '건너뜀'}){RESET}")
            if cond != 0:
                return
            node = node["then"]
        kind = node["type"]
        if kind == "goto":
            print(f"{DIM}(REPL에서는 줄 이동을 할 수 없습니다){RESET}")
            return
        if kind in ("else", "while", "loop_end", "break", "func", "func_end", "return", "call"):
            print(f"{DIM}(반복문, 함수, 하아?하아? 는 REPL에서 쓸 수 없습니다. 파일로 저장해서 실행해 주세요){RESET}")
            return

        vm.output = ""
        vm.execute(node, 1)
        if vm.output:
            write(vm.output if vm.output.endswith("\n") else vm.output + "\n")
        elif kind in ("assign", "input"):
            number = evaluate(node["index"], vm.variables, vm.dialect, 1) if node["index"] else node["number"]
            name = f"{variable_name(vm.dialect, number)}(#{number})" if 1 <= number <= 6 else f"[{number}]"
            print(f"{DIM}{name} = {vm.variables.get(number, 0)}{RESET}")

    def ask():
        try:
            return input(f"{PINK}{DIALECTS[vm.dialect]['input']} {RESET}")
        except EOFError:
            return ""

    vm.on_input = ask
    vm.halted = False
    while not vm.halted:
        try:
            line = input(f"{YELLOW}usagi({vm.dialect})> {RESET}").strip()
        except (EOFError, KeyboardInterrupt):
            print()
            break
        if line in (":quit", ":q"):
            break
        if line == ":vars":
            print(vm.variables)
        elif line == ":clear":
            vm.variables.clear()
            print(f"{DIM}(변수 초기화 완료){RESET}")
        elif line.startswith(":lang "):
            if line.split()[1] in DIALECTS:
                vm.dialect = line.split()[1]
        else:
            try:
                execute(parse_statement(strip_comment(line), vm.dialect, 1))
            except UsagiError as err:
                print(f"{RED}{err}{RESET} {err.hint}", file=sys.stderr)
    print(f"{GOLD}{DIALECTS[vm.dialect]['end']}!{RESET}")
    return vm.exit_code & 255


def option(args, name, default=None):
    """--이름 다음에 오는 값"""
    if name in args and args.index(name) + 1 < len(args):
        return args[args.index(name) + 1]
    return default


def main(args=None):
    for stream in (sys.stdin, sys.stdout, sys.stderr):
        stream.reconfigure(encoding="utf-8", errors="replace")
    args = sys.argv[1:] if args is None else args
    command = args[0] if args else None
    second = args[1] if len(args) > 1 else None

    if command is None:
        if sys.stdin.isatty():
            sys.exit(repl("ko"))
        sys.exit(run_program(sys.stdin.read(), read_stdin=False))
    if command in ("--help", "-h", "help"):
        print(HELP)
    elif command == "repl":
        lang = option(args, "--lang", "ko")
        sys.exit(repl(lang if lang in DIALECTS else "ko"))
    elif command == "gen":
        print(generate_code(second or "야하!", option(args, "--lang", "ko")))
    elif command == "convert":
        to = option(args, "--to", "ja")
        if not second or to not in DIALECTS:
            fail("Usage: usagi convert <file.usagi> --to <ko|ja|en>")
        print(convert_code(read_file(second), to))
    elif command == "oneline":
        if not second:
            fail("Usage: usagi oneline <file.usagi>")
        print(to_one_liner(read_file(second)))
    else:
        if command in ("-e", "--eval"):
            source = second or ""
        else:
            source = read_file(second if command == "run" else command)
        sys.exit(run_program(source, option(args, "--stdin")))
