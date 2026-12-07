# 박명민 홈페이지

탐구와 제작 기록을 정리하는 개인 홈페이지입니다. GitHub Pages(`audals420-ui.github.io`)로 배포합니다.

## 구조

```
index.html                     메인 (소개 · 하는 일 · 경력 · 작업 · 도구 · 연락)
work/                          전체 작업 목록
engineering/blueprint/         충곽 블루프린트 프로젝트 페이지
engineering/compass/           충곽 3년 나침반 프로젝트 페이지
engineering/planner/           수행평가 플래너 프로젝트 페이지 (블루프린트로 통합)
apps/blueprint/                충곽 블루프린트 앱 (나침반 + 플래너)
apps/compass/                  충곽 3년 나침반 앱
apps/planner/                  → apps/blueprint/로 이동
research/                      탐구 전시 목록
research/<id>/                 탐구 전시 페이지 (tools/research_data.py에서 생성)
archive/                       자료실 (자료 코드로 찾기)
t/<코드>/                      자료 짧은 주소 (QR용) → 자료실로 이동
files/                         자료 파일 보관
rules/                         게시 원칙
404.html                       없는 주소
assets/style.css, site.js      공통 스타일 · 스크립트
tools/build_site.py            페이지 생성기 (python3 tools/build_site.py)
```

공통 머리 · 바닥과 작업 목록은 `tools/build_site.py`에서 고친 뒤 다시 실행하면 모든 페이지에 반영됩니다. 앱(`apps/`) 파일은 생성기가 건드리지 않습니다.

## 추가하는 법

- 탐구 전시: `tools/research_data.py`의 목록에 항목을 하나 추가하고 `python3 tools/build_site.py` 실행 (과목별 목록과 상세 페이지가 함께 생김)
- 개발 작업: `engineering/compass/`를 복사해 같은 방식으로 추가, 메인과 `work/` 목록에 카드 추가
- 자료: 파일을 `files/`에 넣고 `archive/` 목록에 한 줄, `t/<코드>/index.html` 이동 페이지 추가
