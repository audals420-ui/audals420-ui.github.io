"""박명민 홈페이지 정적 페이지 생성기
공통 머리·바닥을 한 곳에서 관리하고, 각 페이지 본문만 아래에 정의한다."""
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent  # 저장소 루트
NAME = "박명민"
GITHUB = "https://github.com/audals420-ui"
REV = "2026.11"

FONTS = ('<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">\n'
         '<link rel="preconnect" href="https://fonts.googleapis.com">\n'
         '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n'
         '<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&'
         'family=IBM+Plex+Sans+KR:wght@400;500;700&display=swap" rel="stylesheet">')

NAV = [("about", "#about", "ABOUT"), ("work", "work/", "WORK"),
       ("research", "research/", "RESEARCH"), ("archive", "archive/", "ARCHIVE"),
       ("contact", "#contact", "CONTACT")]
FOOT = [("research/", "RESEARCH · 탐구 전시"), ("work/", "WORK · 전체 작업"),
        ("archive/", "ARCHIVE · 자료실"), ("rules/", "RULES · 게시 원칙"),
        ("#about", "ABOUT · 소개"), ("#contact", "CONTACT · 연락")]


def ph(text):
    return f'<div class="ph">{text}</div>'


def page(title, depth, current, body, desc=None):
    # 404는 어느 주소에서든 열리므로 루트 기준(/) 경로를 씀
    pre = "/" if depth < 0 else ("../" * depth or "./")
    home = pre if pre != "./" else ""

    def href(h):
        return (home + h) if h.startswith("#") else pre + h

    nav = "\n      ".join(
        f'<a href="{href(h)}"{" aria-current=\"page\"" if k == current else ""}>{label}</a>'
        for k, h, label in NAV)
    overlay = "\n    ".join(f'<li><a href="{href(h)}"><span>{i:02d}</span>{label}</a></li>'
                          for i, (k, h, label) in enumerate(NAV, 1))
    foot = "\n      ".join(f'<a href="{href(h)}">{label}</a>' for h, label in FOOT)
    full = NAME if title is None else f"{title} · {NAME}"
    desc = desc or f"{NAME}의 탐구와 제작 기록"
    return f"""<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{full}</title>
<meta name="description" content="{desc}">
{FONTS}
<link rel="stylesheet" href="{pre}assets/style.css">
</head>
<body>
<a class="skip" href="#main">본문으로 건너뛰기</a>

<header class="top">
  <div class="wrap">
    <a class="logo" href="{pre}">myeongmin<b>.</b></a>
    <nav aria-label="주요 메뉴">
      {nav}
    </nav>
    <button class="menu-btn" type="button" aria-expanded="false" aria-controls="overlay">MENU ＋</button>
  </div>
</header>
<div class="overlay" id="overlay" hidden>
  <div class="o-top"><a class="logo" href="{pre}">myeongmin<b>.</b></a><button class="o-close" type="button" aria-label="메뉴 닫기">×</button></div>
  <span class="label">EXPLORE THE INDEX</span>
  <ol>
    {overlay}
  </ol>
</div>

<main id="main" class="wrap">
{body}
</main>

<footer>
  <div class="wrap">
    <div>
      <p class="sign">{NAME}의 탐구와 제작 기록</p>
      <p class="copy">© 2026 {NAME}. 팀 연구 자료의 저작권은 함께 연구한 팀에 있습니다.</p>
    </div>
    <nav aria-label="바닥 메뉴">
      {foot}
    </nav>
  </div>
</footer>

<script src="{pre}assets/site.js"></script>
</body>
</html>
"""


# ===================== 작업 목록 (메인·WORK 페이지가 함께 씀) =====================
WORKS = [
    dict(no="01", title="충곽 블루프린트", area="ENGINEERING", page="engineering/blueprint/",
         app="apps/blueprint/", year="2026.11",
         summary="충곽 3년 나침반의 3년 설계도와 수행평가 플래너의 우선순위 정렬을 합친 계획 도구. 마감에서 거꾸로 계산해 오늘 할 일을 정해 줍니다.",
         role="개인 프로젝트", tools=["JavaScript", "역산 배분", "선택 정렬", "SVG 차트"],
         status=("doing", "운영 중"), thumb="assets/img/blueprint/today.webp", featured=True),
    dict(no="02", title="충곽 3년 나침반", area="ENGINEERING", page="engineering/compass/",
         app="apps/compass/", year="2026.10",
         summary="세부 전공과 현재 수준을 넣으면 3년 동안의 수행평가 · 공부 로드맵과 마감 병목을 보여 주는 웹 도구",
         role="개인 프로젝트", tools=["HTML · CSS · JS", "jsdom 테스트", "axe-core"],
         status=("done", "완료"), thumb="assets/img/compass/01-week.webp", featured=True),
    dict(no="03", title="수행평가 플래너", area="ENGINEERING", page="engineering/planner/",
         app=None, year="2026.07",
         summary="3×3 아이젠하워 매트릭스와 최댓값 선택 정렬로 수행평가 우선순위를 정하는 정보 수행평가 프로젝트. 지금은 블루프린트에 합쳐졌습니다.",
         role="정보 수행평가", tools=["Python", "HTML", "선택 정렬"],
         status=("done", "블루프린트로 통합"), thumb="assets/img/blueprint/matrix.webp", featured=False),
    dict(no="04", title="탐구 전시 예시", area="RESEARCH", page="research/example/", app=None, year="—",
         summary="대회 출품작을 영상 · 문서와 함께 보여 주는 전시 페이지 틀",
         role="예시", tools=["전시 페이지 틀"], status=("plan", "자리"), thumb=None, featured=True),
]
AREA_KO = {"ENGINEERING": "개발 · 제작", "RESEARCH": "탐구"}


def work_cards(pre, only_featured=False):
    out = []
    items = [w for w in WORKS if w["featured"]] if only_featured else WORKS
    for i, w in enumerate(items, 1):
        links = f'<a href="{pre}{w["page"]}">프로젝트 보기 →</a>'
        if w["app"]:
            links += f'<a href="{pre}{w["app"]}">앱 열기 ↗</a>'
        s, st = w["status"]
        thumb = (f'<a class="thumb" href="{pre}{w["page"]}" tabindex="-1" aria-hidden="true"><img src="{pre}{w["thumb"]}" alt="" loading="lazy" width="440" height="275"></a>'
                 if w["thumb"] else '<div class="thumb ph" aria-hidden="true">화면 캡처 자리</div>')
        out.append(f"""    <article class="card">
      <span class="no">{i:02d}</span>
      {thumb}
      <div>
        <span class="label red">{w["area"]}</span>
        <h3><a href="{pre}{w["page"]}">{w["title"]}</a></h3>
        <p class="sum">{w["summary"]}</p>
        <div class="links">{links}</div>
      </div>
      <p class="meta"><span class="label">ROLE</span>{w["role"]}<span class="label" style="margin-top:8px">YEAR</span>{w["year"]}</p>
      <span class="status"><span class="dot {s}"></span>{st}</span>
    </article>""")
    return "\n".join(out)


def work_gallery(pre):
    out = []
    for w in WORKS:
        s, st = w["status"]
        thumb = (f'<img src="{pre}{w["thumb"]}" alt="" loading="lazy" width="800" height="500">'
                 if w["thumb"] else '<span class="ph-fill">화면 캡처 자리</span>')
        tags = "".join(f"<span>{t}</span>" for t in w["tools"])
        app = f'<a class="w-app" href="{pre}{w["app"]}">앱 열기 ↗</a>' if w["app"] else ""
        out.append(f"""      <article class="w-card" data-cat="{w["area"]}">
        <a class="w-thumb" href="{pre}{w["page"]}" tabindex="-1" aria-hidden="true">{thumb}<span class="w-no">{w["no"]}</span></a>
        <div class="w-body">
          <div class="w-meta"><span class="label red">{w["area"]}</span><span class="label">{w["year"]}</span></div>
          <h3><a href="{pre}{w["page"]}">{w["title"]}</a></h3>
          <p>{w["summary"]}</p>
          <div class="w-tags">{tags}</div>
          <div class="w-foot"><span class="status"><span class="dot {s}"></span>{st}</span><span class="w-role">{w["role"]}</span>{app}</div>
        </div>
      </article>""")
    return "\n".join(out)


# ===================== 메인 =====================
home = f"""  <section class="hero">
    <div>
      <span class="label red rise">HELLO! I'M</span>
      <h1 class="rise d1">{NAME}</h1>
      <p class="roles rise d2"><span class="bar" aria-hidden="true"></span><span class="role" data-roles="기계공학을 꿈꾸는 학생|만들어 보며 배우는 메이커|측정하고 분석하는 탐구자">기계공학을 꿈꾸는 학생</span></p>
      <p class="intro rise d3">궁금한 현상은 직접 재 보고, 필요한 도구는 직접 만듭니다. 탐구와 제작 과정을 이곳에 한 장씩 기록합니다.</p>
      <div class="cta rise d3"><a class="btn primary" href="work/">작업 보기 →</a><a class="btn" href="#contact">연락하기</a></div>
    </div>
    <figure class="sheet rise d2" aria-label="도면 시트: 돌아가는 스퍼 기어">
      <div class="view">
        <canvas id="gear" aria-hidden="true"></canvas>
        <span class="corner tl">VIEW A · ISOMETRIC</span>
        <span class="corner tr">SPUR GEAR · Z = 16</span>
        <span class="corner bl">SCALE 1 : 1</span>
      </div>
      <div class="titleblock">
        <div class="row"><div class="k">NAME</div><div class="v">{NAME}</div></div>
        <div class="row"><div class="k">MAJOR</div><div class="v">기계공학 지망</div></div>
        <div class="row"><div class="k">CLUB</div><div class="v">Mechanix · CAD</div></div>
        <div class="row"><div class="k">GITHUB</div><div class="v"><a href="{GITHUB}">audals420-ui</a></div></div>
        <div class="row wide"><div class="k">REV</div><div class="v rev">{REV} · 작업 {len(WORKS)}건</div></div>
      </div>
    </figure>
  </section>

  <section class="sec" id="about" aria-labelledby="h-about">
    <div class="sec-head"><span class="label">01 · ABOUT ME</span><h2 id="h-about">소개</h2></div>
    <div class="sec-body about-grid">
      <div class="prose">
        {ph("자기소개 문단 자리. 어떤 계기로 공학에 관심을 갖게 됐는지, 지금 무엇에 집중하는지.")}
        {ph("전공 로드맵 자리. 지금까지의 탐구가 기계공학과 어떻게 이어지는지, 앞으로 무엇을 배우고 만들지.")}
      </div>
      <dl class="facts">
        <div><dt>FOCUS</dt><dd><span class="ph-inline">관심 분야</span></dd></div>
        <div><dt>NOW</dt><dd><span class="ph-inline">지금 하는 일</span></dd></div>
        <div><dt>NEXT</dt><dd><span class="ph-inline">다음 목표</span></dd></div>
      </dl>
    </div>
  </section>

  <section class="sec" aria-labelledby="h-do">
    <div class="sec-head"><span class="label">02 · WHAT I DO</span><h2 id="h-do">하는 일</h2></div>
    <div class="sec-body areas">
      <a href="research/"><span class="label red">RESEARCH</span><h3>탐구</h3><p>대회와 수업에서 한 탐구를 영상 · 문서와 함께 전시합니다.</p><span class="go">탐구 전시 →</span></a>
      <a href="work/"><span class="label red">ENGINEERING</span><h3>개발 · 제작</h3><p>직접 만든 웹 도구와 장치, 설계 과정을 정리합니다.</p><span class="go">전체 작업 →</span></a>
      <a href="archive/"><span class="label red">ARCHIVE</span><h3>자료</h3><p>발표 자료, 보고서, 코드를 내려받을 수 있게 모아 둡니다.</p><span class="go">자료실 →</span></a>
    </div>
  </section>

  <section class="sec" aria-labelledby="h-career">
    <div class="sec-head"><span class="label">03 · CAREER &amp; EXPERIENCE</span><h2 id="h-career">경력과 경험</h2></div>
    <div class="sec-body timeline">
      <div><span class="when">NOW</span><span class="kind">지금</span><span class="what"><span class="ph-inline">지금 진행 중인 활동</span></span></div>
      <div><span class="when">YYYY.MM</span><span class="kind">대회 · 수상</span><span class="what"><span class="ph-inline">대회 이름과 결과</span></span></div>
      <div><span class="when">YYYY.MM</span><span class="kind">탐구</span><span class="what"><span class="ph-inline">R&amp;E · 주제탐구</span></span></div>
      <div><span class="when">YYYY.MM</span><span class="kind">동아리</span><span class="what"><span class="ph-inline">동아리 활동</span></span></div>
    </div>
  </section>

  <section class="sec" aria-labelledby="h-work">
    <div class="sec-head"><span class="label">04 · MY WORK</span><h2 id="h-work">작업</h2><a class="more" href="work/">전체 보기 →</a></div>
    <div class="sec-body">
  <div class="cards">
{work_cards("", only_featured=True)}
  </div>
  <div class="more-row"><span>더 많은 작업은 전체 목록에서 볼 수 있습니다.</span><a class="btn" href="work/">전체 작업 보기 →</a></div>
    </div>
  </section>

  <section class="sec" id="plan" aria-labelledby="h-plan">
    <div class="sec-head"><span class="label">05 · FUTURE PLAN</span><h2 id="h-plan">미래 계획</h2><a class="more" href="apps/blueprint/">앱 전체 화면 ↗</a></div>
    <div class="sec-body plan">
      <div class="plan-text">
        <span class="label red">CHUNGKWAK BLUEPRINT</span>
        <h3>충곽 블루프린트</h3>
        <p class="plan-lede">3년 설계도와 이번 주 작업 지시서를 한 화면에. 충곽 3년 나침반과 수행평가 플래너를 하나로 합쳤습니다.</p>
        <ol class="plan-list">
          <li><b>3년 설계도</b><span>학기마다 탐구 · 대회 · 공부 · 진로 목표를 세워 둡니다.</span></li>
          <li><b>역산 배분</b><span>마감 전날부터 거꾸로 하루 최대 2.5시간씩 채워 오늘 할 일을 정합니다.</span></li>
          <li><b>병목 차트</b><span>마감 주에 몰아서 할 때와 나눠서 할 때의 주별 부하를 비교합니다.</span></li>
          <li><b>우선순위 정렬</b><span>연속 긴급도와 3×3 매트릭스로 점수를 매기고, D-1이면 비상으로 올립니다.</span></li>
        </ol>
        <div class="cta"><a class="btn primary" href="apps/blueprint/">앱 열기 ↗</a><a class="btn" href="engineering/blueprint/">만든 과정 보기</a></div>
      </div>
      <figure class="device">
        <div class="device-bar"><i></i><i></i><i></i><span>audals420-ui.github.io/apps/blueprint</span></div>
        <iframe src="apps/blueprint/?embed=1" title="충곽 블루프린트 미리보기" loading="lazy"></iframe>
        <img class="device-fallback" src="assets/img/blueprint/today.webp" alt="충곽 블루프린트 오늘 화면" loading="lazy" width="1280" height="800">
      </figure>
    </div>
  </section>

  <section class="sec" id="contact" aria-labelledby="h-contact">
    <div class="sec-head"><span class="label">06 · CONTACT</span><h2 id="h-contact">연락</h2></div>
    <div class="sec-body">
      <div class="contact">
        <div>
          <h3>함께 만들거나 이야기하고 싶다면</h3>
          <p>탐구 협업, 자료 요청, 게시물 수정 요청 모두 아래로 연락해 주세요.</p>
        </div>
        <dl>
          <div><dt>EMAIL</dt><dd><span class="ph-inline">공개용 이메일</span></dd></div>
          <div><dt>GITHUB</dt><dd><a href="{GITHUB}">github.com/audals420-ui</a></dd></div>
        </dl>
      </div>
    </div>
  </section>"""

# ===================== WORK =====================
n_eng = sum(1 for w in WORKS if w["area"] == "ENGINEERING")
n_res = sum(1 for w in WORKS if w["area"] == "RESEARCH")
work = f"""  <section class="page-head">
    <span class="label red">ALL WORK</span>
    <h1>전체 작업</h1>
    <p class="lede">직접 만든 도구와 탐구를 한곳에 모았습니다. 분야로 거르거나 목록으로 바꿔 볼 수 있어요.</p>
  </section>
  <section class="sec" aria-labelledby="h-all">
    <div class="w-toolbar">
      <div class="seg" role="group" aria-label="분야 거르기">
        <button type="button" data-filter="ALL" aria-pressed="true">전체 <span>{len(WORKS)}</span></button>
        <button type="button" data-filter="ENGINEERING" aria-pressed="false">개발 · 제작 <span>{n_eng}</span></button>
        <button type="button" data-filter="RESEARCH" aria-pressed="false">탐구 <span>{n_res}</span></button>
      </div>
      <div class="seg" role="group" aria-label="보기 방식">
        <button type="button" data-view="grid" aria-pressed="true">카드</button>
        <button type="button" data-view="list" aria-pressed="false">목록</button>
      </div>
    </div>
    <h2 id="h-all" class="sr-only">작업 목록</h2>
    <div class="w-grid" id="works">
{work_gallery("../")}
    </div>
    <p class="w-empty" id="w-empty" hidden>이 분야의 작업은 아직 없어요.</p>
  </section>"""

# ===================== 개발 상세 (선배 사이트 형식) =====================
ENG_SECTIONS = [
    ("intro", "프로젝트 소개", "무엇을 만들었고 누가 쓰는지"),
    ("problem", "문제", "어떤 불편함이나 질문에서 시작했는지"),
    ("requirements", "요구사항", "꼭 되어야 했던 기능과 조건"),
    ("architecture", "구조", "화면 · 데이터 · 계산이 어떻게 나뉘는지 (그림 자리)"),
    ("stack", "사용 기술", "언어, 라이브러리, 도구"),
    ("implementation", "구현", "핵심 알고리즘과 코드 설명"),
    ("challenges", "어려웠던 점", "막혔던 문제와 해결 방법"),
    ("testing", "테스트", "어떻게 확인했는지, 수치"),
    ("results", "결과", "실제로 써 본 결과, 화면 캡처"),
    ("lessons", "배운 점", "다음에 다르게 할 것"),
]


def eng_detail(w, extra_note="", content=None):
    content = content or {}
    toc = "\n        ".join(f'<li><a href="#{k}">{t}</a></li>' for k, t, _ in ENG_SECTIONS)
    secs = "\n".join(f"""      <section class="sec" id="{k}" aria-labelledby="h-{k}">
        <div class="sec-head"><span class="label">{i:02d}</span><h2 id="h-{k}">{t}</h2></div>
        <div class="sec-body prose">{content.get(k) or ph(h)}</div>
      </section>""" for i, (k, t, h) in enumerate(ENG_SECTIONS, 1))
    s, st = w["status"]
    return f"""  <a class="back" href="../../work/">← ALL WORK</a>
  <section class="page-head">
    <div class="chips"><span class="label red">{w["area"]}</span><span class="chip on"><span class="status"><span class="dot {s}"></span>{st}</span></span></div>
    <h1>{w["title"]}</h1>
    <p class="lede">{w["summary"]}</p>
    <div class="chips"><span class="chip">{w["role"]}</span><span class="chip">{w["year"]}</span>{"".join(f'<span class="chip">{t}</span>' for t in w["tools"])}</div>
    <div class="actions">{f'<a class="btn primary" href="../../{w["app"]}">앱 열기 ↗</a>' if w["app"] else ""}{extra_note}</div>
  </section>
  <div class="detail">
    <nav class="toc" aria-label="이 페이지 목차">
      <span class="label">ON THIS PAGE</span>
      <ol>
        {toc}
      </ol>
    </nav>
    <div>
{secs}
      <section class="sec" aria-labelledby="h-res">
        <div class="sec-head"><span class="label">RESOURCES</span><h2 id="h-res">관련 자료</h2></div>
        <div class="resources">
          {f'<a href="../../{w["app"]}">앱 열기 ↗</a>' if w["app"] else ""}
          {content.get("_resources") or '<span class="ph-inline">GitHub 저장소 · 보고서 · 발표 자료</span>'}
        </div>
      </section>
    </div>
  </div>"""



IMG = "../../assets/img/compass/"


def shot(f, cap, w=1600, h=1000):
    return (f'<figure class="shot"><img src="{IMG}{f}" alt="{cap}" loading="lazy" width="{w}" height="{h}">'
            f'<figcaption>{cap}</figcaption></figure>')


COMPASS = {
    "intro": f"""<p>충북과학고 1학년이 <strong>세부 전공과 현재 수준</strong>을 넣으면, 3년(6학기) 동안 과목별로 언제 어떤 주제로 수행평가를 하고 어떻게 공부할지 로드맵을 만들어 주는 웹 도구입니다. 실제 공지된 마감을 거꾸로 계산해 <strong>마감이 몰리는 병목</strong>을 미리 보여 줍니다.</p>
        <p>설치 없이 <code>index.html</code> 파일 하나로 동작하고, 입력한 내용은 브라우저에만 저장됩니다.</p>
        {shot("01-week.webp", "이번 주 화면: 오늘부터 7일 동안의 할 일과 시간 부족 경고")}""",
    "problem": """<p>할 일이 많아 마감이 한꺼번에 몰리고, 진도가 빨라 뒤처지기 쉽습니다. 2026학년도 1학년 2학기 과제 목록을 넣어 보면 <strong>10/14~11/20 사이 6주에 마감 12건</strong>이 몰려 있었습니다.</p>
        <div class="tbl-wrap"><table class="tbl">
          <thead><tr><th>같은 과제 16건을</th><th>결과</th></tr></thead>
          <tbody>
            <tr><td>마감 주에 몰아서 하면</td><td>가용시간을 넘는 주 2주</td></tr>
            <tr><td>오늘(10/18)부터 나눠 하면</td><td>시간 부족 과제 1건</td></tr>
            <tr><td>개학 날부터 나눴다면</td><td>시간 부족 과제 0건</td></tr>
          </tbody>
        </table></div>
        <p>문제는 할 일의 양보다, <strong>언제 시작해야 하는지 모른 채 마감 주에 몰아서 한다</strong>는 데 있었습니다.</p>""",
    "requirements": """<div class="tbl-wrap"><table class="tbl">
          <thead><tr><th>탭</th><th>해야 하는 일</th></tr></thead>
          <tbody>
            <tr><td>이번 주</td><td>오늘부터 7일 동안의 날짜별 할 일, 시험 · 점검 D-day, 과제별 진행 기록, 시간 부족 경고</td></tr>
            <tr><td>내 정보 · 진단</td><td>희망 계열, 세부 전공, 관심 키워드, 자습 가능 시간, 과목별 출발점 진단</td></tr>
            <tr><td>3년 로드맵</td><td>학기마다 과목이 이어받는 3년 탐구 스토리라인, 부하 지도, 학기별 과목 카드</td></tr>
            <tr><td>병목 분석</td><td>실제 마감으로 주별 부하 차트, 과제별 권장 시작일, '만약에' 비교, 캘린더용 CSV</td></tr>
            <tr><td>수준 점검</td><td>학기마다 CP1~CP3 점검 결과로 난이도 · 복습 시간 · 대회 계획 자동 수정</td></tr>
            <tr><td>외부 대회</td><td>13개 대회를 전공 적합도 · 학년 · 수준 · 시기 · 연계로 점수화해 추천</td></tr>
          </tbody>
        </table></div>""",
    "architecture": """<div class="flow">
          <div><span class="label red">INPUT</span><h3>입력</h3><ul><li>세부 전공 · 관심 키워드</li><li>자습 가능 시간</li><li>노션 과제 표 붙여넣기</li></ul></div>
          <div><span class="label red">COMPUTE</span><h3>계산</h3><ul><li>주별 가용시간</li><li>마감 역산 배분</li><li>로드맵 배치 · 주제 생성</li></ul></div>
          <div><span class="label red">VIEW</span><h3>화면</h3><ul><li>이번 주 · 병목 차트</li><li>3년 로드맵</li><li>수준 점검 · 대회 추천</li></ul></div>
        </div>
        <p class="note">학사일정과 교육과정 편성표를 데이터로 넣고, 모든 계산은 브라우저 안에서 합니다. 저장은 localStorage만 씁니다.</p>""",
    "stack": """<div class="tags"><span>HTML</span><span>CSS</span><span>JavaScript</span><span>localStorage</span><span>jsdom (테스트)</span><span>axe-core (접근성)</span></div>
        <p class="note">외부 라이브러리 없이 HTML · CSS · JS를 파일 하나에 담았습니다.</p>""",
    "implementation": """<ol class="algo">
          <li><div><h3>주별 가용시간</h3><p>학사일정을 하루 단위로 보고 평일 자습에서 고정 활동을 빼고, 귀가 · 잔류 주말을 구분합니다. 수행에는 가용시간의 60%만 쓰고, 시험 1주 전에는 30%, 시험 기간에는 0%를 씁니다.</p></div></li>
          <li><div><h3>역산 배분</h3><p>마감 전날부터 거꾸로 하루 최대 2.5시간씩 채웁니다. 0.3시간 미만 자투리는 앞 배정에 합치고, 다 못 채우면 '시간 부족'으로 표시합니다.</p></div></li>
          <li><div><h3>로드맵 배치</h3><p>실제 마감은 그 주에 고정하고, 나머지 과제는 부하/가용시간이 가장 작은 주에 놓되 시험 주 근처에는 벌점을 줍니다. 그다음 한 과제씩 옮겨 보는 개선을 4번 돌립니다.</p></div></li>
          <li><div><h3>주제 생성</h3><p>세부 전공의 탐구 대상을 장치 · 현상 · 데이터 · 생명 · 순수수학 · 물질 6가지 유형으로 나누고, 과목별 주제 틀 중 맞는 것만 골라 채웁니다.</p></div></li>
          <li><div><h3>대회 우선순위</h3><p>점수 = 적합도 40 + 학년 15 + 수준 15 + 시기 15 + 연계 15. 같은 유형 대회가 겹치면 감점합니다.</p></div></li>
        </ol>""",
    "testing": """<div class="stats">
          <div><b>2,787</b><span>회 버튼 클릭 (6개 전공 × 6탭 × 6학기), 오류 0건</span></div>
          <div><b>0</b><span>건 접근성 위반 (axe-core, WCAG A/AA, 라이트 · 다크)</span></div>
          <div><b>5</b><span>개 화면 폭 (320~1280px)에서 가로 넘침 0건</span></div>
        </div>
        <ul class="checks">
          <li>입력 264회 변경 회귀 테스트 (jsdom)</li>
          <li>가짜 날짜 10개(개학 전 · 방학 · 졸업 후 등), 깨진 저장본 5종, 붙여넣기 형식 8종</li>
          <li>HTML 주입 문자열 입력 시험</li>
        </ul>""",
    "results": f"""<div class="shots">
          {shot("06-bottleneck.webp", "병목 분석: 주별 부하와 가용시간 비교")}
          {shot("04-roadmap-semester.webp", "3년 로드맵: 학기별 과목 카드")}
          {shot("08-checkpoint.webp", "수준 점검: 기준 미달이면 계획 자동 수정")}
          {shot("09-contest.webp", "외부 대회: 전공 적합도로 점수화한 추천")}
        </div>
        <p class="note">데이터 근거: 2026학년도 충북과학고 학사일정과 교육과정 편성표, 1학년 2학기 과제 목록 16건(예시). 2027 · 2028학년도 일정은 2026년 패턴으로 만든 가정입니다.</p>""",
    "lessons": f"""<h3 style="font-size:15px">한계와 다음 계획</h3>
        <ul>
          <li>예상 소요시간은 과목 학점으로 추정한 값이라 학생이 고쳐야 정확해집니다.</li>
          <li>2027년 이후 학사일정은 학교 공지가 나오면 바꿔야 합니다.</li>
          <li>반 공유 마감판은 Claude 공유 기능이 필요합니다. 학교 서버가 생기면 일반 DB로 옮길 수 있습니다.</li>
        </ul>
        {ph("직접 써야 하는 칸: 만들면서 배운 점, 다음에 다르게 할 것")}""",
    "challenges": ph("직접 써야 하는 칸: 만들면서 막혔던 문제와 어떻게 풀었는지"),
    "_resources": '<a href="https://github.com/audals420-ui/chungkwak-compass-">GitHub 저장소 ↗</a>',
}

compass = eng_detail(WORKS[1], '<a class="btn" href="https://github.com/audals420-ui/chungkwak-compass-">GitHub 저장소</a>', COMPASS)

BIMG = "../../assets/img/blueprint/"


def bshot(f, cap, w=1280, h=800):
    return (f'<figure class="shot"><img src="{BIMG}{f}" alt="{cap}" loading="lazy" width="{w}" height="{h}">'
            f'<figcaption>{cap}</figcaption></figure>')


BLUEPRINT = {
    "intro": f"""<p><strong>충곽 블루프린트</strong>는 3년 동안의 큰 목표(설계도)와 이번 주에 할 일(작업 지시서)을 한 화면에서 보는 계획 도구입니다. 먼저 만든 두 프로그램, <a href="../compass/">충곽 3년 나침반</a>과 <a href="../planner/">수행평가 플래너</a>의 핵심 기능을 하나로 합쳤습니다.</p>
        {bshot("today.webp", "오늘 화면: 오늘 할 시간, 시간 부족 경고, 우선순위 목록")}""",
    "problem": """<p>나침반은 <strong>언제 시작해야 하는지</strong>를, 플래너는 <strong>무엇을 먼저 해야 하는지</strong>를 알려 줬지만 둘이 따로 있어서 매일 두 프로그램을 오가야 했습니다. 3년 계획을 세워 두어도 이번 주 할 일과 연결되지 않았습니다.</p>
        <div class="tbl-wrap"><table class="tbl">
          <thead><tr><th>프로그램</th><th>잘하는 것</th><th>모자란 것</th></tr></thead>
          <tbody>
            <tr><td>충곽 3년 나침반</td><td>3년 로드맵, 마감 역산, 병목 분석</td><td>오늘 무엇부터 할지 순서</td></tr>
            <tr><td>수행평가 플래너</td><td>3×3 매트릭스, 우선순위 정렬, D-1 비상 승격</td><td>시간이 모자라는지 미리 알기</td></tr>
          </tbody>
        </table></div>""",
    "requirements": """<div class="tbl-wrap"><table class="tbl">
          <thead><tr><th>화면</th><th>해야 하는 일</th><th>가져온 곳</th></tr></thead>
          <tbody>
            <tr><td>01 오늘</td><td>오늘 배정된 일, 시간 부족 경고, 우선순위 상위 8개</td><td>둘 다</td></tr>
            <tr><td>02 이번 주 · 병목</td><td>7일 배정표, 앞으로 8주 부하와 가용시간 비교</td><td>나침반</td></tr>
            <tr><td>03 3×3 매트릭스</td><td>중요도 3단계 × 긴급도 3단계에 과제 배치</td><td>플래너</td></tr>
            <tr><td>04 3년 설계도</td><td>6학기 목표(탐구 · 대회 · 공부 · 진로) 추가 · 삭제</td><td>나침반</td></tr>
            <tr><td>05 과제 관리</td><td>추가 · 고치기 · 지우기, 한꺼번에 붙여넣기, 자습 시간 · 시험 기간 설정</td><td>둘 다</td></tr>
          </tbody>
        </table></div>""",
    "architecture": """<div class="flow">
          <div><span class="label red">INPUT</span><h3>입력</h3><ul><li>과제: 마감 · 예상 시간 · 중요도</li><li>자습 시간 · 시험 기간</li><li>학기별 목표</li></ul></div>
          <div><span class="label red">COMPUTE</span><h3>계산</h3><ul><li>하루 가용시간</li><li>역산 배분 → 시간 부족</li><li>긴급도 → 점수 → 선택 정렬</li></ul></div>
          <div><span class="label red">VIEW</span><h3>화면</h3><ul><li>오늘 · 이번 주</li><li>병목 차트 · 매트릭스</li><li>3년 설계도</li></ul></div>
        </div>
        <p class="note">계산은 모두 브라우저에서 하고, 입력은 이 브라우저의 localStorage에만 저장합니다. 메인 페이지에는 같은 앱을 작게 띄워 미리보기로 씁니다.</p>""",
    "stack": """<div class="tags"><span>HTML</span><span>CSS</span><span>JavaScript</span><span>SVG 차트</span><span>localStorage</span></div>
        <p class="note">외부 라이브러리 없이 파일 하나로 동작합니다.</p>""",
    "implementation": """<ol class="algo">
          <li><div><h3>하루 가용시간</h3><p>평일 · 주말 자습 시간의 60%를 수행에 씁니다. 시험 1주 전에는 30%, 시험 기간에는 0%로 줄입니다. (나침반 규칙)</p></div></li>
          <li><div><h3>역산 배분</h3><p>마감이 빠른 과제부터, 마감 전날에서 오늘 쪽으로 거꾸로 하루 최대 2.5시간씩 채웁니다. 0.3시간 미만 자투리는 배정하지 않고, 다 못 채우면 '시간 부족'으로 표시합니다.</p></div></li>
          <li><div><h3>연속 긴급도</h3><p>긴급도 = e<sup>−남은 날/7</sup>. 0.5 이상(약 5일 이내)은 긴급, 0.2 이상(약 11일 이내)은 곧, 나머지는 여유로 나눠 3×3 매트릭스에 놓습니다.</p></div></li>
          <li><div><h3>우선순위 점수 · D-1 비상 승격</h3><p>점수 = 중요도 × (1 + 2·긴급도) + 0.1 × 남은 시간. 마감이 하루 이하로 남으면 +100점을 더해 맨 위로 올립니다. (플래너 규칙)</p></div></li>
          <li><div><h3>최댓값 선택 정렬</h3><p>남은 과제 중 점수가 가장 큰 것을 골라 앞으로 보내는 일을 반복합니다. 매트릭스 칸 안의 순서도 같은 정렬을 씁니다.</p></div></li>
        </ol>""",
    "testing": """<ul class="checks">
          <li>브라우저 자동 테스트로 과제 추가 · 붙여넣기(잘못된 줄 건너뛰기) · 지우기 확인창 · 학기 목표 추가 확인</li>
          <li>새로고침 후에도 입력이 남는지(localStorage) 확인</li>
          <li>390px 휴대폰 폭에서 가로로 넘치는 곳 0건</li>
          <li>예시 데이터는 오늘 날짜를 기준으로 만들어 언제 열어도 D-day가 맞게 나옴</li>
        </ul>""",
    "results": f"""<div class="shots">
          {bshot("week.webp", "이번 주 · 병목: 7일 배정표와 8주 부하 차트")}
          {bshot("matrix.webp", "3×3 매트릭스: 중요도 × 긴급도")}
          {bshot("road.webp", "3년 설계도: 학기별 목표")}
          {bshot("tasks.webp", "과제 관리: 추가 · 붙여넣기 · 설정")}
        </div>""",
    "challenges": ph("직접 써야 하는 칸: 두 프로그램을 합치면서 어떤 기능을 남기고 뺐는지, 막혔던 점"),
    "lessons": ph("직접 써야 하는 칸: 만들면서 배운 점, 다음에 넣고 싶은 기능 (예: 컴시간 시간표 · 급식 연동, 휴대폰 알림)"),
    "_resources": '<a href="https://github.com/audals420-ui/audals420-ui.github.io/tree/main/apps/blueprint">소스 코드 (GitHub) ↗</a>',
}
blueprint = eng_detail(WORKS[0], "", BLUEPRINT)

PLANNER = {
    "intro": """<p>정보 수행평가로 만든 <strong>시간 관리 프로그램</strong>입니다. 수행평가를 중요도와 긴급도로 나누고, 최댓값 선택 정렬로 무엇부터 할지 순서를 정합니다. 학교 선배 팀이 만든 cbgpu를 참고했습니다.</p>
        <div class="banner-note">이 프로그램의 기능은 지금 <a href="../blueprint/">충곽 블루프린트</a>에 합쳐져 있습니다. 매트릭스와 우선순위 정렬은 블루프린트에서 써 볼 수 있어요.</div>""",
    "requirements": """<ul class="checks">
          <li>다차원 데이터와 중첩 제어구조, 알고리즘 하나 사용 (과제 조건)</li>
          <li>아이젠하워 매트릭스를 2×2에서 3×3으로 확장</li>
          <li>남은 기간에 따른 연속 가중치, D-1 비상 승격</li>
          <li>투두 리스트와 일정 플래너 중심</li>
        </ul>""",
    "implementation": """<p>처음에는 BFS를 생각했지만, 과제 사이에 선후 관계가 있을 수도 없을 수도 있어 <strong>최댓값 선택 정렬</strong>로 바꿨습니다.</p>""",
    "_resources": '<a href="../blueprint/">충곽 블루프린트에서 써 보기 →</a>',
}
planner = eng_detail(WORKS[2], '<a class="btn primary" href="../../apps/blueprint/">블루프린트에서 써 보기 ↗</a>', PLANNER)

planner_app = """<!DOCTYPE html>
<html lang="ko"><head><meta charset="utf-8">
<title>충곽 블루프린트로 이동 · 박명민</title>
<meta http-equiv="refresh" content="0; url=../blueprint/">
<link rel="canonical" href="../blueprint/">
</head><body><p>수행평가 플래너는 충곽 블루프린트로 합쳐졌습니다. <a href="../blueprint/">이동하기 →</a></p></body></html>
"""

# ===================== 탐구 전시 (선생님 사이트 형식) =====================
research = f"""  <section class="page-head">
    <span class="label red">RESEARCH</span>
    <h1>탐구 전시</h1>
    <p class="lede">대회 출품작과 탐구를 장치 영상, 전시 부스, 문서와 함께 한 작품씩 보여 줍니다.</p>
  </section>
  <section class="sec" aria-labelledby="h-ex">
    <div class="sec-head"><span class="label">EXHIBITS</span><h2 id="h-ex">전시 작품</h2></div>
    <div class="sec-body exhibits">
      <a class="exhibit" href="example/">
        <div class="media ph">대표 사진 · 영상 썸네일</div>
        <div class="body"><span class="label red">예시 · 대회명 · 부문</span><h3>탐구 제목</h3><p>한 줄 요약</p></div>
      </a>
      <div class="exhibit">
        <div class="media ph">다음 작품 자리</div>
        <div class="body"><span class="label">NEXT</span><h3 class="ph-inline" style="width:max-content">새 전시 작품</h3><p>research/example/ 폴더를 복사해 만듭니다.</p></div>
      </div>
    </div>
  </section>"""

EX_SECTIONS = [
    ("summary", "요약", "무엇을 만들고 무엇을 측정했는지, 결과 한 문단"),
    ("booth", "전시 부스", "부스 사진, 전시 차트(포스터)"),
    ("device", "장치 작동", "장치 구성 사진과 작동 설명"),
    ("videos", "영상", "실험 · 작동 영상"),
    ("docs", "문서", "작품설명서 PDF, 요약본 내려받기"),
]
ex_toc = "\n        ".join(f'<li><a href="#{k}">{t}</a></li>' for k, t, _ in EX_SECTIONS)
ex_body = []
for i, (k, t, h) in enumerate(EX_SECTIONS, 1):
    if k in ("booth", "videos"):
        inner = ('<div class="media-grid">'
                 f'<figure><div class="media ph">{"부스 사진" if k == "booth" else "영상 1"}</div><figcaption>설명</figcaption></figure>'
                 f'<figure><div class="media ph">{"전시 차트" if k == "booth" else "영상 2"}</div><figcaption>설명</figcaption></figure>'
                 '</div>')
    else:
        inner = ph(h)
    ex_body.append(f"""      <section class="sec" id="{k}" aria-labelledby="h-{k}">
        <div class="sec-head"><span class="label">{i:02d}</span><h2 id="h-{k}">{t}</h2></div>
        <div class="sec-body">{inner}</div>
      </section>""")
exhibit = f"""  <a class="back" href="../">← RESEARCH</a>
  <section class="page-head">
    <span class="label red">예시 · 대회명 · 부문 · 수상</span>
    <h1>탐구 제목</h1>
    <p class="lede">한 줄 요약. 이 작품이 무엇을 하는지.</p>
    <div class="chips"><span class="chip">팀 · 지도교원</span><span class="chip">전시 일정</span></div>
  </section>
  <div class="detail">
    <nav class="toc" aria-label="이 페이지 목차">
      <span class="label">ON THIS PAGE</span>
      <ol>
        {ex_toc}
      </ol>
    </nav>
    <div>
{chr(10).join(ex_body)}
    </div>
  </div>"""

# ===================== 자료실 (선생님 사이트 형식) =====================
archive = """  <section class="page-head">
    <span class="label red">ARCHIVE</span>
    <h1>자료실</h1>
    <p class="lede">발표나 수업에서 링크 · QR로 안내한 자료를 여기서 내려받을 수 있습니다. 자료 코드를 알면 바로 이동합니다.</p>
  </section>
  <section class="sec" aria-labelledby="h-code">
    <div class="sec-head"><span class="label">SHORT LINK</span><h2 id="h-code">자료 코드로 찾기</h2></div>
    <div class="sec-body">
      <form class="lookup" id="lookup">
        <label for="code">/t/</label>
        <input id="code" name="code" type="text" placeholder="자료 코드 (예: example)" autocomplete="off" spellcheck="false">
        <button type="submit">이동</button>
      </form>
      <p class="lookup-msg" id="lookup-msg">자료마다 짧은 주소 <span class="mono">/t/코드</span>가 있어 QR로 바로 열 수 있습니다.</p>
    </div>
  </section>
  <section class="sec" aria-labelledby="h-files">
    <div class="sec-head"><span class="label">FILES</span><h2 id="h-files">자료 목록</h2></div>
    <div class="sec-body files">
      <div class="row head"><span>CODE</span><span>자료</span><span>분류</span><span>날짜</span></div>
      <div class="row" id="example"><span class="code">example</span><span><span class="ph-inline">자료 이름 · 파일 형식</span></span><span>발표 자료</span><span class="date">YYYY.MM.DD</span></div>
      <div class="row"><span class="code">—</span><span class="ph">새 자료 자리. 파일을 files/ 폴더에 넣고 한 줄 추가합니다.</span><span></span><span></span></div>
    </div>
  </section>"""

t_example = """<!DOCTYPE html>
<html lang="ko"><head><meta charset="utf-8">
<title>자료로 이동 · 박명민</title>
<meta http-equiv="refresh" content="0; url=../../archive/#example">
<link rel="canonical" href="../../archive/#example">
</head><body><p><a href="../../archive/#example">자료실로 이동합니다 →</a></p></body></html>
"""

# ===================== 게시 원칙 =====================
RULES = [
    ("팀 연구는 동의를 받고", "함께한 연구는 팀원 모두가 동의한 내용만 올리고, 팀원 이름은 본인이 원할 때만 적습니다."),
    ("저작권은 만든 사람에게", "보고서, 사진, 영상의 저작권은 함께 연구한 팀에 있습니다. 대회 주최 측 자료와 참고한 서비스는 출처를 밝힙니다."),
    ("개인정보는 올리지 않음", "학교, 반, 전화번호 같은 정보는 싣지 않고 공개용 이메일 하나로만 연락을 받습니다."),
    ("내려 달라는 요청은 먼저 처리", "사진이나 이름, 자료에 문제가 있다고 알려 주시면 먼저 내리고 그다음 확인합니다."),
]
rules = """  <section class="page-head">
    <span class="label red">RULES</span>
    <h1>게시 원칙</h1>
    <p class="lede">이 사이트에 탐구 자료를 올릴 때 지키는 기준입니다.</p>
  </section>
  <section class="sec"><div class="rules">
""" + "\n".join(f'    <div><span class="mono">{i:02d}</span><div><h3>{h}</h3><p>{p}</p></div></div>'
                for i, (h, p) in enumerate(RULES, 1)) + """
  </div></section>"""

notfound = """  <section class="notfound">
    <span class="label red">404 · NOT FOUND</span>
    <h1>찾는 페이지가 없습니다</h1>
    <p>주소가 바뀌었거나 아직 만들지 않은 페이지입니다. 자료 코드를 입력했다면 자료실에서 목록을 확인해 주세요.</p>
    <p><a class="btn" href="/">홈으로</a> <a class="btn" href="/archive/">자료실</a></p>
  </section>"""

# ===================== 쓰기 =====================
for old in ["about", "projects"]:
    shutil.rmtree(ROOT / old, ignore_errors=True)

files = {
    "index.html": page(None, 0, None, home),
    "work/index.html": page("전체 작업", 1, "work", work),
    "engineering/compass/index.html": page("충곽 3년 나침반", 2, "work", compass),
    "engineering/planner/index.html": page("수행평가 플래너", 2, "work", planner),
    "engineering/blueprint/index.html": page("충곽 블루프린트", 2, "work", blueprint),
    "research/index.html": page("탐구 전시", 1, "research", research),
    "research/example/index.html": page("탐구 제목 (예시)", 2, "research", exhibit),
    "archive/index.html": page("자료실", 1, "archive", archive),
    "rules/index.html": page("게시 원칙", 1, None, rules),
    "404.html": page("페이지 없음", -1, None, notfound),
}
for rel, html in files.items():
    p = ROOT / rel
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(html, encoding="utf-8")
(ROOT / "t/example").mkdir(parents=True, exist_ok=True)
(ROOT / "t/example/index.html").write_text(t_example, encoding="utf-8")
(ROOT / "files").mkdir(exist_ok=True)
(ROOT / "files/.gitkeep").write_text("", encoding="utf-8")
(ROOT / "apps/compass").mkdir(parents=True, exist_ok=True)
(ROOT / "apps/planner/index.html").write_text(planner_app, encoding="utf-8")
print("built", len(files) + 2, "pages")
