<div align="center">

<img src="assets/usagi-banner.png" alt="UsagiGo Banner" width="760" />

# UsagiGo (우사기고)

**치이카와 우사기용 프로그래밍 언어입니다.**

[![Web Playground](https://img.shields.io/badge/Playground-Live-F59E0B?style=flat-square)](https://daexung.github.io/usagigo/)
[![License: MIT](https://img.shields.io/badge/License-MIT-F59E0B.svg?style=flat-square)](LICENSE)
[![Python](https://img.shields.io/badge/Python-3.8%2B-3776AB?style=flat-square&logo=python&logoColor=white)](pyproject.toml)
[![Zero Dependencies](https://img.shields.io/badge/Dependencies-0-F59E0B?style=flat-square)](pyproject.toml)
[![Dialects](https://img.shields.io/badge/Dialects-KR%20%7C%20JP%20%7C%20EN-F472B6?style=flat-square)](#한일영-지원-polyglot-chaos)
[![Turing Complete](https://img.shields.io/badge/Turing-Complete-6366F1?style=flat-square)](SPEC.md)

<h3>
  <a href="https://daexung.github.io/usagigo/">Web Playground</a> &nbsp;|&nbsp;
  <strong>한국어</strong> &nbsp;|&nbsp;
  <a href="README.ja.md">日本語</a> &nbsp;|&nbsp;
  <a href="README.en.md">English</a> &nbsp;|&nbsp;
  <a href="SPEC.md">공식 명세 (SPEC)</a>
</h3>

> **"`쯔쯔 우라우라`"**

</div>

---

## 간단한 예제

첫 줄은 `쯔쯔 우라우라`, 마지막 줄은 `뿌릿`입니다. 실행하면 `6`이 나옵니다.

```text
쯔쯔 우라우라
야하 !! !!!     # 2 × 3 = 6
뿌릿
```

<a href="https://daexung.github.io/usagigo/"><img src="assets/playground.png" alt="코드와 실행 결과, 변수 메모리를 나란히 보여주는 UsagiGo 플레이그라운드" width="760" /></a>

### 덧셈과 곱셈

`!`는 +1, `~`는 -1입니다. 붙여 쓰면 덧셈, 띄어 쓰면 곱셈이 됩니다. 아래는 `푸루`(1번 변수)가 5일 때입니다.

| 코드 | 계산 | 결과 |
| :--- | :--- | :--- |
| `푸루!!` | 5 + 1 + 1 | 7 |
| `푸루 !!` | 5 × 2 | 10 |
| `푸루~` | 5 - 1 | 4 |
| `푸루 ~` | 5 × (-1) | -5 |

`푸루~`와 `푸루 ~`는 결과가 다릅니다.

---

## 우나 야하 (예제: 별 피라미드)

울라 울라 울라야하
<table>
<tr>
<th>우사기고 코드 (<code>examples/pyramid.usagi</code>)</th>
<th>실행 결과</th>
</tr>
<tr>
<td>

```text
쯔쯔 우라우라
푸루 !
푸루루 !!!!!
푸루야 푸루루?
  푸루루루 푸루루~
  푸루야 푸루루루?
    우~라~ " "
    푸루루루 푸루루루~
  후운~
  푸루루루 푸루푸루~
  푸루야 푸루루루?
    우~라~ "*"
    푸루루루 푸루루루~
  후운~
  이~
  푸루 푸루!
  푸루루 푸루루~
후운~
뿌릿
```

</td>
<td valign="top">

```text
    *
   ***
  *****
 *******
*********
```



</td>
</tr>
</table>

---

## 한·일·영 지원 (Polyglot Chaos)


```text
쯔쯔 우라우라        # 한국어로 시작
푸루 !!!!!           # 1번 변수 = 5
ヤハ PURU            # 일본어 출력 + 영어 변수명!
II~                  # 영어 줄바꿈
PURU プル~           # 영어 대입 + 일본어 변수명 - 1
フゥン 푸루? PURIT    # 일본어 조건문 + 한국어 변수 + 영어 종료
UNA !!!              # 영어 점프 (3번째 줄로)
プリッ                # 일본어로 마무리!
```
```text
# 출력 결과:
5
4
3
2
1
```
---

## 설치 및 실행

별도 설치 없이 [Web Playground](https://daexung.github.io/usagigo/)에서 바로 실행할 수 있습니다.

### CLI 설치 (Python 3.8+)

```bash
pip install git+https://github.com/daexung/usagigo.git
```

또는 저장소를 직접 클론해서 실행할 수 있습니다. 설치하지 않고 `python -m usagigo` 로 실행해도 됩니다.

```bash
git clone https://github.com/daexung/usagigo.git
cd usagigo
pip install -e .
```

### 사용법

```bash
# 파일 실행
usagi examples/pyramid.usagi

# 한 줄 코드 실행
usagi -e "쯔쯔 우라우라; 야하 !!!; 뿌릿"

# 텍스트를 우사기고 코드로 변환
usagi gen "Hello, Usagi!"

# 언어(방언) 변환 (ko | ja | en)
usagi convert examples/pyramid.usagi --to ja

# 하아? 로 읽을 입력값 넘기기 (둘 다 가능)
echo 5 | usagi examples/factorial.usagi
usagi examples/factorial.usagi --stdin "5"

# 한 줄 코드로 압축해서 저장
usagi oneline examples/countdown.usagi > one.usagi

# 대화형 REPL
usagi repl
```

파이썬 코드에서 바로 쓸 수도 있습니다.

```python
from usagigo import run_usagi

print(run_usagi("쯔쯔 우라우라; 야하 !! !!!; 뿌릿").output)  # 6
```

---

## 문법 가이드

모든 프로그램은 **`쯔쯔 우라우라`** 로 시작해서 **`뿌릿`** 으로 끝나야 합니다. (확장자: `.usagi`)

### 1. 키워드 3개국어 대조표

| 기능 | 한국어 | 日本語 | English | 사용 예시 |
| :--- | :--- | :--- | :--- | :--- |
| **시작** | `쯔쯔 우라우라` | `ツツ ウラウラ` | `TSUTSU URAURA` | 첫 줄 필수 |
| **끝 / 종료** | `뿌릿` | `プリッ` | `PURIT` | 마지막 줄 필수 (중간 `뿌릿 [식]` 조기 종료) |
| **숫자 & 곱셈** | `!` (+1), `~` (-1), ` ` (×) | 동일 | 동일 | `!!!` = 3, `!! !!!` = 6, `~~` = -2 |
| **변수 참조** | `푸루`, `푸루루`... | `プル`, `プルル`... | `PURU`, `PURURU`... | `푸루` = 1번, `푸루루` = 2번 변수의 값 (기본값 `0`) |
| **변수 대입** | `푸루`, `푸루루`, `푸루루루`... | `プル`, `プルル`... | `PURU`, `PURURU`... | `루` 개수번째 변수에 저장 |
| **동적 배열** | `푸루[식] [값]` / `[식]` | `プル[식] [값]` / `[식]` | `PURU[expr] [val]` / `[expr]` | `푸루[푸루] !!!`, `야하 [!!!!!]` |
| **숫자 출력** | `야하 [식]` | `ヤハ [식]` | `YAHA [expr]` | 정수를 줄바꿈 없이 출력 |
| **글자 출력** | `이~ [식]` / `이~` | `イ〜 [식]` / `イ〜` | `II~ [expr]` / `II~` | 유니코드 문자 출력 (생략 또는 0이면 `\n`) |
| **문장 출력** | `우~라~ "글"` | `ウ〜ラ〜 "文"` | `U~RA~ "text"` | 큰따옴표 안의 글자를 그대로 출력 (`\n`은 줄바꿈) |
| **정수 입력** | `푸루 하아?` | `プル ハァ?` | `PURU HAA?` | 표준 입력 정수를 변수에 저장 |
| **조건문** | `후웅 [식]? [명령]` | `フゥン [식]? [명령]` | `FUUN [expr]? [stmt]` | 식이 `0`이면 `?` 뒤의 명령 실행 |
| **아니면 (`else`)** | `하아?하아? [명령]` | `ハァ?ハァ? [命令]` | `HAA?HAA? [stmt]` | 바로 위 `후웅`의 명령이 실행되지 않았을 때 실행 |
| **반복문** | `푸루야 [식]?` … `후운~` | `プルヤ [式]?` … `フーン〜` | `PURUYA [expr]?` … `HUUN~` | 식이 `0`이 될 때까지 사이의 줄을 반복 |
| **반복문 나가기** | `우깃!!` | `ウギッ!!` | `UGI!!` | 가장 안쪽 반복문을 바로 끝냄 |
| **함수 만들기** | `먀아` … `하!` | `ミャア` … `ハ!` | `MYAA` … `HA!` | `아` 개수 = 함수 번호. `후웅 [식]? 하!`로 중간에 끝낼 수 있음 |
| **함수 실행** | `우라!`, `우라우라!` | `ウラ!`, `ウラウラ!` | `URA!`, `URAURA!` | `우라` 개수 = 함수 번호 |
| **줄 이동 (`goto`)** | `우나 [식]` | `ウナ [식]` | `UNA [expr]` | 1-기반 줄 번호로 점프 |
| **주석 / 한 줄** | `#`, `//` / `;` | 동일 | 동일 | 줄 끝 주석 지원 / `;`로 한 줄 작성 |

정수는 크기 제한 없이 정확하게 계산합니다. `！` `～` `？` `［］` 같은 전각 기호도 그대로 쓸 수 있습니다.

코드가 틀리면 `뿌루루루!!`와 함께 줄 번호와 이유를 알려줍니다.

```console
$ usagi -e "쯔쯔 우라우라; 야하 3; 뿌릿"
뿌루루루!! (Line 2)
숫자 3 대신 ! 를 쓰세요. 3은 !!! 입니다.
```

### 2. 반복문, 조건문, 함수

`푸루야`와 `후운~` 사이의 줄은 식이 `0`이 될 때까지 반복됩니다. 줄 번호를 셀 필요가 없습니다.

```text
쯔쯔 우라우라
푸루 !!!!!
푸루야 푸루?      # 푸루가 0이 될 때까지 반복
  야하 푸루
  이~
  푸루 푸루~
후운~
우~라~ "끝!"
뿌릿
```

`먀아`와 `하!` 사이는 1번 함수이고, `우라!`로 실행합니다. 변수는 함수 안팎에서 같이 씁니다.

```text
쯔쯔 우라우라
먀아              # 1번 함수
  야하 푸루
  후웅 푸루? 우~라~ "은 0이다\n"
  하아?하아? 우~라~ "은 0이 아니다\n"
하!
푸루 !!!
우라!             # 3은 0이 아니다
푸루 푸루~~~
우라!             # 0은 0이다
뿌릿
```

반복문과 함수를 여닫는 말은 한 줄에 하나씩 써야 합니다. 들여쓰기는 자유입니다.

> v1.0에서는 변수를 `하`, `하하`로 읽었습니다. 예전 코드도 그대로 실행되고, `usagi convert 파일 --to ko`로 `푸루`로 바꿀 수 있습니다.

### 3. 우사기고 사칙연산 꿀팁
- **덧셈 (`A + B`)**: `푸루푸루루` = **`푸루 + 푸루루`**
- **부호 반전 (`-A`)**: `푸루 ~` → `푸루 × (-1)` = **`-푸루`**
- **뺄셈 (`A - B`)**: `푸루루루 푸루루 ~` 후 `푸루푸루루루` = **`푸루 - 푸루루`**

---

## 구현체 & 기여하기 (Contributing)

| 언어 | 상태 | 구현 위치 |
| :--- | :---: | :--- |
| **Python (기본)** | 공식 지원 | [`usagigo/`](usagigo) |
| **JavaScript (플레이그라운드용)** | 공식 지원 | [`src/index.js`](src/index.js), [`bin/usagi.js`](bin/usagi.js) |
| **Web Playground (Browser)** | 공식 지원 | [`web/index.html`](web/index.html) |
| **Rust / Go / C / C++** | 기여 환영 | PR 환영! |
| **VS Code 문법 하이라이팅 확장** | 기여 환영 | PR 환영! |

자세한 언어 스펙은 [`SPEC.md`](SPEC.md)를 참고해 주세요. 다른 언어 포팅, 버그 제보, Star 모두 환영합니다!

브라우저는 파이썬을 바로 실행하지 못해서 플레이그라운드는 자바스크립트 버전(`src/index.js`)을 씁니다. 두 버전은 `test/cases.json`의 같은 테스트를 통과해야 합니다. 문법을 바꿀 때는 양쪽을 함께 고쳐 주세요.

```bash
python -m unittest discover test/python
npm test
```

플레이그라운드를 내 컴퓨터에서 띄우려면 아래 명령을 실행하고 `http://localhost:8080`을 여세요. (Node.js 18+ 필요)

```bash
npm run web
```

---

> 이 프로젝트는 비공식·비상업 팬메이드입니다. 치이카와와 우사기 캐릭터의 권리는 나가노(ナガノ)와 치이카와 제작위원회에 있으며, MIT 라이선스는 캐릭터 그림에 적용되지 않습니다.

MIT License · Made with `야하!`
