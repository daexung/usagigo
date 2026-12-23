"""UsagiGo: 치이카와 우사기 말로 코딩하는 언어.

    from usagigo import run_usagi
    print(run_usagi("쯔쯔 우라우라; 야하 !! !!!; 뿌릿").output)  # 6
"""

from .convert import convert_code, generate_code, to_one_liner
from .vm import UsagiVM, run_usagi
from .words import DIALECTS, UsagiError

__version__ = "1.1.0"
__all__ = ["DIALECTS", "UsagiError", "UsagiVM", "convert_code", "generate_code", "run_usagi", "to_one_liner"]
