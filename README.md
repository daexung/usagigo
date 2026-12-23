<div align="center">

<img src="assets/usagi-banner.png" alt="UsagiGo Banner" width="760" />

# UsagiGo (우사기고)

**치이카와 우사기용 프로그래밍 언어입니다.**

[![Web Playground](https://img.shields.io/badge/Playground-Live-F59E0B?style=flat-square)](https://daexung.github.io/usagigo/)
[![License: MIT](https://img.shields.io/badge/License-MIT-F59E0B.svg?style=flat-square)](LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?style=flat-square&logo=node.js&logoColor=white)](package.json)
[![Zero Dependencies](https://img.shields.io/badge/Dependencies-0-F59E0B?style=flat-square)](package.json)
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

`!`는 +1, `~`는 -1입니다. 붙여 쓰면 덧셈, 띄어 쓰면 곱셈이 됩니다. 아래는 `하`(1번 변수)가 5일 때입니다.

| 코드 | 계산 | 결과 |
| :--- | :--- | :--- |
| `하!!` | 5 + 1 + 1 | 7 |
| `하 !!` | 5 × 2 | 10 |
| `하~` | 5 - 1 | 4 |
| `하 ~` | 5 × (-1) | -5 |

`하~`와 `하 ~`는 결과가 다릅니다.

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



</td>
</tr>
</table>

---

## 한·일·영 지원 (Polyglot Chaos)


```text
쯔쯔 우라우라        # 한국어로 시작
푸루 !!!!!           # 1번 변수 = 5
ヤハ HA              # 일본어 출력 + 영어 변수명!
II~                  # 영어 줄바꿈
PURU ハ~             # 영어 대입 + 일본어 변수명 - 1
フゥン 하? PURIT      # 일본어 조건문 + 한국어 변수 + 영어 종료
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

### CLI 설치 (Node.js 18+)

```bash
npm install -g github:daexung/usagigo
```

또는 저장소를 직접 클론해서 실행할 수 있습니다.

```bash
git clone https://github.com/daexung/usagigo.git
cd usagigo
npm link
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

---

## 문법 가이드

모든 프로그램은 **`쯔쯔 우라우라`** 로 시작해서 **`뿌릿`** 으로 끝나야 합니다. (확장자: `.usagi`)

### 1. 키워드 3개국어 대조표

| 기능 | 한국어 | 日本語 | English | 사용 예시 |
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

정수는 크기 제한 없이 정확하게 계산합니다. `！` `～` `？` `［］` 같은 전각 기호도 그대로 쓸 수 있습니다.

코드가 틀리면 `뿌루루루!!`와 함께 줄 번호와 이유를 알려줍니다.

```console
$ usagi -e "쯔쯔 우라우라; 야하 3; 뿌릿"
뿌루루루!! (Line 2)
숫자 3 대신 ! 를 쓰세요. 3은 !!! 입니다.
```

### 2. 우사기고 사칙연산 꿀팁
- **덧셈 (`A + B`)**: `하!하하~` → `하 + 1 + 하하 - 1` = **`하 + 하하`**
- **부호 반전 (`-A`)**: `하 ~` → `하 × (-1)` = **`-하`**
- **뺄셈 (`A - B`)**: `푸루루루 하하 ~` 후 `하!하하하~` = **`하 - 하하`**

---

## 구현체 & 기여하기 (Contributing)

| 언어 | 상태 | 구현 위치 |
| :--- | :---: | :--- |
| **JavaScript (Node.js + CLI + REPL)** | 공식 지원 | [`src/index.js`](src/index.js), [`bin/usagi.js`](bin/usagi.js) |
| **Web Playground (Browser)** | 공식 지원 | [`web/index.html`](web/index.html) |
| **Python** | 기여 환영 | PR 환영! |
| **Rust / Go / C / C++** | 기여 환영 | PR 환영! |
| **VS Code 문법 하이라이팅 확장** | 기여 환영 | PR 환영! |

자세한 언어 스펙은 [`SPEC.md`](SPEC.md)를 참고해 주세요. 다른 언어 포팅, 버그 제보, Star 모두 환영합니다!

플레이그라운드는 CLI와 같은 `src/index.js`를 불러옵니다. 저장소를 클론한 뒤 아래 명령으로 띄우고 `http://localhost:8080`을 여세요.

```bash
npm run web
```

---

> 이 프로젝트는 비공식·비상업 팬메이드입니다. 치이카와와 우사기 캐릭터의 권리는 나가노(ナガノ)와 치이카와 제작위원회에 있으며, MIT 라이선스는 캐릭터 그림에 적용되지 않습니다.

MIT License · Made with `야하!`
