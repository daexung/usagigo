import json
import re
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))

from usagigo import DIALECTS, UsagiError, UsagiVM, convert_code, generate_code, run_usagi, to_one_liner  # noqa: E402

FACTORIAL = str(ROOT / "examples" / "factorial.usagi")


def usagi(*args, stdin=""):
    result = subprocess.run([sys.executable, "-m", "usagigo", *args], input=stdin.encode(), capture_output=True, cwd=ROOT, timeout=20)
    plain = [re.sub(r"\x1b\[[\d;]*m", "", raw.decode()).replace("\r\n", "\n") for raw in (result.stdout, result.stderr)]
    return plain[0], plain[1], result.returncode


class Language(unittest.TestCase):
    def test_shared_cases(self):
        """플레이그라운드가 쓰는 자바스크립트 버전과 결과가 같아야 합니다."""
        for case in json.loads((ROOT / "test" / "cases.json").read_text(encoding="utf-8")):
            with self.subTest(case["name"]):
                try:
                    vm = run_usagi(case["code"], case["stdin"])
                    self.assertEqual((vm.output, vm.exit_code), (case.get("output"), case.get("exitCode")))
                except UsagiError as err:
                    actual = {"reason": err.reason, "line": err.line, "message": str(err), "hint": err.hint}
                    self.assertEqual(actual, case.get("error"))
                for lang in DIALECTS:
                    self.assertEqual(convert_code(case["code"], lang), case["convert"][lang])
                self.assertEqual(to_one_liner(case["code"]), case["oneLiner"])

    def test_step_returns_line_numbers(self):
        vm = UsagiVM("쯔쯔 우라우라\n먀아\n푸루 푸루~\n하!\n푸루 !\n푸루야 푸루?\n우라!\n후운~\n뿌릿")
        visited = []
        while not vm.halted:
            visited.append(vm.step())
        self.assertEqual(visited, [2, 5, 6, 7, 3, 4, 8, 6, 9])

    def test_generated_code_prints_the_text(self):
        for lang in DIALECTS:
            self.assertEqual(run_usagi(generate_code("✨ 야하!\nUsagi 123", lang)).output, "✨ 야하!\nUsagi 123")

    def test_very_long_numbers(self):
        nines = "9" * 6000
        self.assertEqual(run_usagi("쯔쯔 우라우라; 푸루 하아?; 야하 푸루!; 뿌릿", nines).output, "1" + "0" * 6000)


class CommandLine(unittest.TestCase):
    def test_input(self):
        self.assertEqual(usagi(FACTORIAL, stdin="5\n")[0], "120")
        self.assertEqual(usagi(FACTORIAL, "--stdin", "4", stdin="5\n")[0], "24")
        self.assertEqual(usagi(FACTORIAL)[0], "1")

    def test_errors_keep_earlier_output(self):
        out, err, code = usagi("-e", "쯔쯔 우라우라; 야하 !!!; 우나 !!!; 뿌릿")
        self.assertEqual((out, code), ("3\n", 1))
        self.assertRegex(err, r"^뿌루.*\(Line 3\)\n.+")
        self.assertEqual(usagi(stdin="안녕\n")[1], "뿌루루루!! (Line 1)\n첫 줄은 쯔쯔 우라우라 여야 합니다.\n")
        self.assertEqual(usagi("없는파일.usagi")[2], 1)

    def test_convert_oneline_gen(self):
        with tempfile.TemporaryDirectory() as folder:
            file = Path(folder) / "one.usagi"
            for command in (("oneline", FACTORIAL), ("convert", FACTORIAL, "--to", "en")):
                file.write_text(usagi(*command)[0], encoding="utf-8")
                self.assertEqual(usagi("run", str(file), "--stdin", "5")[0], "120")
            file.write_text(usagi("gen", "야하 ✨", "--lang", "ja")[0], encoding="utf-8")
            self.assertEqual(usagi(str(file))[0], "야하 ✨")

    def test_exit_code(self):
        self.assertEqual(usagi("-e", "쯔쯔 우라우라; 뿌릿 !!!; 뿌릿")[2], 3)

    def test_repl(self):
        out, err, _ = usagi("repl", stdin="푸루 하아?\n7\n야하 푸루!\n후웅 푸루? 야하 !\n후웅 푸루루? 야하 !!\n몰라\n푸루야 !?\n:vars\n뿌릿\n")
        for expected in ("푸루(#1) = 7", "8\n", "건너뜀", "실행!)\n2\n", "파일로", "{1: 7}", "뿌릿!"):
            self.assertIn(expected, out)
        self.assertIn("모르는 명령어입니다: 몰라", err)


if __name__ == "__main__":
    unittest.main()
