<div align="center">

<img src="assets/usagi-banner.png" alt="UsagiGo Banner" width="760" />

# UsagiGo (우사기고)

[![License: MIT](https://img.shields.io/badge/License-MIT-F59E0B.svg?style=flat-square)](LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?style=flat-square&logo=node.js&logoColor=white)](package.json)
[![Zero Dependencies](https://img.shields.io/badge/Dependencies-0-F59E0B?style=flat-square)](package.json)
[![Dialects](https://img.shields.io/badge/Dialects-KR%20%7C%20JP%20%7C%20EN-F472B6?style=flat-square)](#한일영-짬뽕-코딩-지원-polyglot-chaos)
[![Turing Complete](https://img.shields.io/badge/Turing-Complete-6366F1?style=flat-square)](SPEC.md)

<h3>
  <strong>🇰🇷 한국어</strong> &nbsp;|&nbsp;
  <a href="README.ja.md">🇯🇵 日本語</a> &nbsp;|&nbsp;
  <a href="README.en.md">🇺🇸 English</a> &nbsp;|&nbsp;
  <a href="SPEC.md">📐 공식 명세 (SPEC)</a>
</h3>

> **"어떻게 코드가 전부 `쯔쯔 우라우라`, `야하`, `푸루`, `뿌릿`인데 피보나치랑 별 피라미드가 돌아가냐 ㅋㅋ"**
>
> 치이카와(먼작귀) 우사기 화법에서 영감을 받아 탄생한 **한·일·영 3개국어 호환 튜링 완전 난해한 프로그래밍 언어(Esolang)**

</div>

---

## 👀 이게 진짜 실행됩니다

아래 코드는 **진짜로 별(`*`) 피라미드 5층을 출력하는 우사기고 코드**입니다.

<table>
<tr>
<th>우사기고 코드 (<code>examples/pyramid.usagi</code>)</th>
<th>🖥️ 실행 결과</th>
</tr>
<tr>
<td>

```text
쯔쯔 우라우라
푸루 !
푸루루 !!!!!
푸루루루 하 ~
푸루루루 하하!하하하~
후웅 하하하? 우나 !! !!!!!
이~ !!!!!!!! !!!!
푸루루루 하하하~
우나 !!!!!!
푸루루루루 하 !!
푸루루루루 하하하하~
이~ !!!!!! !!!!!!!
푸루루루루 하하하하~
후웅 하하하하? 우나 !!!! !!!!
우나 !!! !!!!
이~
푸루 하!
후웅 하~~~~~~? 뿌릿
우나 !!!!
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

- ⏱️ 실행 스텝: `181 steps`
- 🌐 일본어·영어로 1초 자동 번역 가능
- 👣 웹 플레이그라운드에서 **한 줄씩 추적 디버깅** 지원!

</td>
</tr>
</table>

---

## 🌍 한·일·영 짬뽕 코딩 지원 (Polyglot Chaos)

우사기고은 **한국어(`ko`), 일본어(`ja`), 영어(`en`)** 3개 방언을 하나의 인터프리터에서 완벽히 지원합니다.
심지어 **한 파일 안에서 3개국어를 마구 섞어 써도** 우사기가 찰떡같이 알아듣고 실행합니다! 😂

```text
쯔쯔 우라우라        # 🇰🇷 한국어로 시작
푸루 !!!!!           # 🇰🇷 1번 변수 = 5
ヤハ HA              # 🇯🇵 일본어 출력 + 🇺🇸 영어 변수명!
II~                  # 🇺🇸 영어 줄바꿈
PURU ハ~             # 🇺🇸 영어 대입 + 🇯🇵 일본어 변수명 - 1
フゥン 하? PURIT      # 🇯🇵 일본어 조건문 + 🇰🇷 한국어 변수 + 🇺🇸 영어 종료
UNA !!!              # 🇺🇸 영어 점프 (3번째 줄로)
プリッ                # 🇯🇵 일본어로 마무리!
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

## ✨ 주요 기능

- **100% 우사기 화법 튜링 완전 언어**: 변수(`푸루`, `하`), 동적 배열(`푸루[식]`, `[식]`), 조건문(`후웅`), 점프 반복문(`우나`), 유니코드 입출력(`야하`, `이~`, `하아?`)
- **3개국어 동시 실행 & 자동 번역**: `usagi convert` 한 줄로 한국어 ↔ 일본어 ↔ 영어 코드 상호 변환 (주석 유지!)
- **문장 → 우사기 코드 자동 생성기**: 한글·일본어·영어·이모지 어떤 문장이든 델타 최적화로 압축해 우사기 코드로 생성 (`usagi gen`)
- **순수 우사기 에러 메시지**:
  | 상황 | 🇰🇷 한국어 | 🇯🇵 日本語 | 🇺🇸 English |
  | :--- | :--- | :--- | :--- |
  | **문법 오류** | `뿌루루루!!` | `プルルル!!` | `PURURURU!!` |
  | **무한 루프 감지** | `뿌루루루루루루루루루루루루루!!` | `プルルルルルルルルルルルルル!!` | `PURURURURURURURURURURURURU!!` |
- **시각적 디버거 탑재 웹 플레이그라운드 (`web/index.html`)**: 줄 번호 거터, 한 줄 실행(`Step`), 자동 실행 추적(`Trace`), 원라이너(`;`) 압축, URL 공유, 8비트 Web Audio 효과음 내장
- **외부 의존성 ZERO**: 순수 Node.js 18+ 표준 모듈만 사용

---

## 🚀 빠른 시작 (CLI & REPL)

```bash
# 저장소 클론
git clone https://github.com/daexung/usagigo.git
cd usagigo

# 1. 피보나치 수열 10항 실행
node ./bin/usagi.js examples/fibonacci.usagi
# 출력: 1 1 2 3 5 8 13 21 34 55

# 2. 별(*) 피라미드 5층 실행
node ./bin/usagi.js examples/pyramid.usagi

# 3. 입력값(하아?)으로 팩토리얼(5! = 120) 계산
node ./bin/usagi.js examples/factorial.usagi --stdin "5"

# 4. 한국어 코드를 일본어 / 영어로 자동 번역!
node ./bin/usagi.js convert examples/countdown.usagi --to ja
node ./bin/usagi.js convert examples/countdown.usagi --to en

# 5. 아무 문장이나 우사기 코드로 자동 생성
node ./bin/usagi.js gen "야하! 우사기고 최고!" --lang ko

# 6. 한 줄짜리 원라이너(;)로 압축
node ./bin/usagi.js oneline examples/countdown.usagi

# 7. 대화형 REPL 실행
node ./bin/usagi.js repl

# 8. 전체 테스트 실행
npm test
```

> 💡 **웹 플레이그라운드 실행**: `web/index.html` 파일을 브라우저에서 열거나 GitHub Pages로 바로 배포해 체험할 수 있습니다!

---

## 📖 문법 가이드

모든 프로그램은 **`쯔쯔 우라우라`** 로 시작해서 **`뿌릿`** 으로 끝나야 합니다. (확장자: `.usagi`)

### 1. 키워드 3개국어 대조표

| 기능 | 🇰🇷 한국어 | 🇯🇵 日本語 | 🇺🇸 English | 사용 예시 |
| :--- | :--- | :--- | :--- | :--- |
| **시작** | `쯔쯔 우라우라` | `ツツ ウラウラ` | `TSUTSU URAURA` | 첫 줄 필수 |
| **끝 / 종료** | `뿌릿` | `プリッ` | `PURIT` | 마지막 줄 필수 (중간 `뿌릿 [식]` 조기 종료) |
| **숫자 & 곱셈** | `!` (+1), `~` (-1), ` ` (×) | 동일 | 동일 | `!!!` = 3, `!! !!!` = 6, `~~` = -2 |
| **변수 참조** | `하`, `하하`, `하하하`... | `ハ`, `ハハ`, `ハハハ`... | `HA`, `HAHA`, `HAHAHA`... | 반복 횟수 = 변수 번호 (기본값 `0`) |
| **변수 대입** | `푸루`, `푸루루`, `푸루루루`... | `プル`, `プルル`... | `PURU`, `PURURU`... | `루` 개수번째 변수에 저장 |
| **동적 배열** | `푸루[식] [값]` / `[식]` | `プル[식] [값]` / `[식]` | `PURU[expr] [val]` / `[expr]` | `푸루[하] !!!`, `야하 [!!!!!]` |
| **숫자 출력** | `야하 [식]` | `ヤハ [식]` | `YAHA [expr]` | 정수를 줄바꿈 없이 출력 |
| **글자 출력** | `이~ [식]` / `이~` | `イ〜 [식]` / `イ〜` | `II~ [expr]` / `II~` | 유니코드 문자 출력 (생략 또는 0이면 `\n`) |
| **정수 입력** | `푸루 하아?` | `プル ハァ?` | `PURU HAA?` | 표준 입력 정수를 변수에 저장 |
| **조건문** | `후웅 [식]? [명령]` | `フゥン [식]? [명령]` | `FUUN [expr]? [stmt]` | 식이 `0`이면 `?` 뒤의 명령 실행 |
| **줄 이동 (`goto`)** | `우나 [식]` | `ウナ [식]` | `UNA [expr]` | 1-기반 줄 번호로 점프 |
| **주석 / 한 줄** | `#`, `//` / `;` | 동일 | 동일 | 줄 끝 주석 지원 / `;`로 한 줄 작성 |

### 2. 우사기고 사칙연산 꿀팁 💡
- **덧셈 (`A + B`)**: `하!하하~` → `하 + 1 + 하하 - 1` = **`하 + 하하`**
- **부호 반전 (`-A`)**: `하 ~` → `하 × (-1)` = **`-하`**
- **뺄셈 (`A - B`)**: `푸루루루 하하 ~` 후 `하!하하하~` = **`하 - 하하`**

---

## 📂 예제 모음 (`examples/`)

| 파일 | 설명 |
| :--- | :--- |
| [`examples/countdown.usagi`](examples/countdown.usagi) | 5부터 1까지 카운트다운 (가장 짧은 반복문 입문) |
| [`examples/helloworld.usagi`](examples/helloworld.usagi) | `Hello, World!` 출력 |
| [`examples/fibonacci.usagi`](examples/fibonacci.usagi) | 피보나치 수열 10항 (`1 1 2 3 5 8 13 21 34 55`) |
| [`examples/pyramid.usagi`](examples/pyramid.usagi) | 5층 별(`*`) 피라미드 (이중 반복문) |
| [`examples/factorial.usagi`](examples/factorial.usagi) | 사용자 입력(`하아?`)을 받아 `N!` 계산 |
| [`examples/gugudan.usagi`](examples/gugudan.usagi) | 구구단 2단~9단 전체 출력 |

---

## 🛠️ 구현체 & 기여하기 (Contributing)

**엄랭(`umjunsik-lang`)처럼 다양한 언어의 우사기고 구현체 PR을 대환영합니다!** ✨

| 언어 | 상태 | 구현 위치 |
| :--- | :---: | :--- |
| **JavaScript (Node.js + CLI + REPL)** | ✅ 공식 지원 | [`src/index.js`](src/index.js), [`bin/usagi.js`](bin/usagi.js) |
| **Web Playground (Browser)** | ✅ 공식 지원 | [`web/index.html`](web/index.html) |
| **Python** | 🙋 기여 환영 | PR 환영! |
| **Rust / Go / C / C++** | 🙋 기여 환영 | PR 환영! |
| **VS Code 문법 하이라이팅 확장** | 🙋 기여 환영 | PR 환영! |

자세한 언어 스펙은 [`SPEC.md`](SPEC.md)를 참고해 주세요. 새로운 예제(`.usagi`), 다른 언어 포팅, 버그 제보, Star ⭐ 모두 큰 힘이 됩니다!

---

## ⚖️ 저작권 및 안내 (Disclaimer)

본 프로젝트는 **비공식·비영리 팬메이드 오픈소스 프로젝트**이며, 치이카와(ちいかわ) 원작자 나가노(Nagano) 작가님 및 공식 권리자와 무관합니다.

MIT License · Made with `야하!`
