# 참살이 ERP 퍼블 사본

퍼블 서버(clab-publish.ajashop.co.kr/csi_erp)의 화면을 2026-12-28에 그대로 받아 온 사본입니다.
수정 요청을 이 사본에서 먼저 반영하고, 바뀐 부분을 커밋으로 남겨 원본(PHP)에 옮길 수 있게 합니다.

## 바로 보기

- 화면: https://doolam2.github.io/chamsali-erp-pub/
- 수정 이력: https://github.com/doolam2/chamsali-erp-pub/commits/main

`main`에 올리면 몇 분 안에 화면 주소에 반영됩니다.

## 받아 온 방식

- 시작 화면에서 메뉴·버튼으로 연결된 화면을 따라가며 받았습니다. 화면 372개, CSS·JS·이미지·글꼴 95개.
- 받은 것은 서버가 그려 준 HTML입니다. PHP 원본(include 구조)은 들어 있지 않습니다.
- 로컬에서 열리도록 `.php` 링크를 `.html`로 바꿨습니다. 그 밖의 내용은 손대지 않았습니다.
- 왼쪽 메뉴는 원본과 같이 `outline/lnb_*.html`을 불러와 끼워 넣습니다. 그래서 파일을 직접 열면 메뉴가 안 나오고, 아래처럼 서버로 열어야 합니다.

## 여는 방법

```bash
python3 -m http.server 8953 --bind 127.0.0.1
```

브라우저에서 http://localhost:8953/base_memberID_list.html

## 수정 내역 보는 방법

- 첫 커밋이 "받은 그대로"입니다. 그 뒤 커밋이 수정 내역입니다.
- 화면 파일 이름은 원본과 같고 확장자만 다릅니다(`makePlan_make_list.html` ↔ `makePlan_make_list.php`).
- 공통 머리·메뉴가 바뀐 경우에는 커밋 설명에 따로 적습니다(원본에서는 include 파일 한 곳만 고치면 됩니다).

## 받을 때 확인된 것

- 서버에 없는 화면으로 가는 링크 36개(404). 주로 `makePlan_process_*`, `order_*`, `stock_*` 계열입니다. 링크는 `.php` 그대로 두었습니다.
- `static/imgicon/loading.gif` 없음(404). `metroStyle.css`가 참조합니다.
- `ai_chat_api.php`는 서버에서 도는 기능이라 사본에서는 동작하지 않습니다(AI 어시스턴트 답변).
