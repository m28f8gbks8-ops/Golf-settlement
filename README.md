# ⛳ 라운딩 내기·정산 계산기

라운딩 후 **타수 내기 · 배판(2배) · 버디 축하금 · 공동경비 1/N**을 한 번에 정산하는 모바일 우선 웹 계산기입니다. `index.html` 파일 하나로 동작하며, 서버나 인터넷 연결 없이 오프라인에서도 쓸 수 있습니다.

## 주요 기능

- 2~4명 이름·타수 입력, 타당 금액(1천 / 2천 / 5천 / 1만 원 또는 직접 입력)
- 추가 룰(접힌 섹션, 선택):
  - **배판(전체 2배)** — 타수 내기 손익을 2배로 계산하고, 적용 중인 실효 타당 금액을 표시
  - **버디 축하금** — 버디 1개당 5천 / 1만 / 2만 원 또는 직접 입력, 플레이어별 버디 수 스텝퍼
- 공동경비 1/N 정산(결제자 선택, 1/N 반올림 오차 1원 등은 결제자에게 보정)
- 플레이어별 내역(타수 내기 / 버디 축하금 / 공동경비 → 최종 합계)과 최소 송금 가이드
- 카톡 단톡방에 붙여넣을 정산표 텍스트 자동 생성(배판·버디 내역·계산기 주소 포함)
- 입력값 자동 저장(`localStorage`, 기존 저장값과 호환)
- 모든 정산은 제로섬(전원 순손익 합계 = 0)으로 계산됩니다.
- **홈 화면 앱(PWA)**: manifest·서비스 워커·앱 아이콘을 넣어 휴대폰 홈 화면에 앱처럼 설치해 오프라인에서도 열 수 있습니다.

## 홈 화면 앱(PWA)으로 설치하기

GitHub Pages 주소(`https://m28f8gbks8-ops.github.io/Golf-settlement/`)를 휴대폰에서 연 뒤:

- **iPhone (Safari)**: 공유 버튼 → **홈 화면에 추가**
- **Android (Chrome)**: 메뉴(⋮) → **앱 설치** / **홈 화면에 추가**

설치하면 주소창 없는 전체 화면(`standalone`)으로 열리고, 홈 화면 아이콘 이름은 `골프정산`입니다.

| 파일 | 역할 |
| --- | --- |
| `manifest.webmanifest` | 앱 이름·아이콘·테마 색(`#14422c`)·standalone 표시 설정 |
| `sw.js` | 최소 서비스 워커. HTML은 network-first(업데이트 빨리 반영, 오프라인 시 캐시 폴백), 아이콘·매니페스트는 cache-first, activate 때 이전 캐시 정리 |
| `icons/icon-192.png`, `icons/icon-512.png` | 홈 화면·스플래시용 아이콘 (512는 maskable 안전 여백 포함) |
| `icons/apple-touch-icon.png` | iOS 홈 화면 아이콘 (180×180, 투명도 없는 RGB) |

서비스 워커 등록은 `https:`·`http:`에서만 실행되고, Pickle 미니앱 샌드박스(`pickle://`·`about:`)나 `file://`에서는 조용히 건너뜁니다. `index.html` 한 파일만 복사해 쓰는 경우에도 나머지 기능은 그대로 동작합니다.

## GitHub Pages 배포

1. 이 `golf-settlement` 폴더를 GitHub 저장소에 올립니다.
2. 저장소 **Settings → Pages**에서 배포 브랜치(`gh-pages`)와 폴더(`/ (root)`)를 선택합니다.
3. 잠시 후 `https://<아이디>.github.io/<저장소>/` 주소로 열립니다.

이 저장소는 `main`과 `gh-pages` 두 브랜치를 같은 내용으로 유지합니다(배포는 `gh-pages` 루트에서, `tests/`는 올리지 않음).

## 배포 후 수정할 곳: `SITE_CONFIG`

`index.html` 상단 `<script>` 맨 처음에 있는 `SITE_CONFIG` 객체의 따옴표 안에 주소만 붙여넣으면 됩니다. **비워 둔 항목은 화면에 아예 나타나지 않습니다.**

| 항목 | 설명 |
| --- | --- |
| `publicUrl` | GitHub Pages 등에 올린 계산기 주소. 비워 두면 http/https로 열렸을 때 현재 주소가 카톡 정산표 끝에 자동으로 붙고, Pickle(`pickle://`)·`file://`·`about:`에서는 생략됩니다. |
| `coupangUrl` | 쿠팡 파트너스 링크. 값이 있으면 푸터에 버튼과 `coupangNotice` 고지 문구가 표시됩니다. |
| `inquiryUrl` | 맞춤 제작 문의 링크(구글폼·카카오채널 등 https 권장). 값이 있으면 푸터에 문의 버튼이 표시됩니다. |

버튼 문구는 `coupangLabel`, `inquiryLabel`로 바꿀 수 있습니다. 쿠팡 파트너스 활동 시 `coupangNotice` 문구는 그대로 두는 것이 좋습니다.

## 테스트

`tests/sanity_test.py`가 계산 로직(2~4명, 배판 OFF/ON, 버디 ON/OFF·복수 버디, 공동경비 결제자·홀수 반올림, 제로섬·최소 송금, `SITE_CONFIG` 빈 값/채운 값 렌더링, 구버전 저장값 호환)과 PWA 설정(manifest 내용, 서비스 워커 캐시 목록, 아이콘 크기·형식, `https:`/`http:`에서만 서비스 워커를 등록하는지)을 검사합니다. Python 3와 `quickjs` 패키지(`pip install quickjs`)로 실행합니다.

```bash
python3 tests/sanity_test.py
```

아이콘은 4배 슈퍼샘플링으로 그린 뒤 LANCZOS로 줄인 PNG(192·512·180)이며, iOS 검은 테두리를 막기 위해 알파 채널 없는 RGB로 저장했습니다.
