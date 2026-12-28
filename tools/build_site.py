"""박명민 홈페이지 정적 페이지 생성기
공통 머리·바닥을 한 곳에서 관리하고, 각 페이지 본문만 아래에 정의한다."""
import shutil
import re
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from research_data import R, SUBJECTS

ROOT = Path(__file__).resolve().parent.parent  # 저장소 루트
NAME = "박명민"
GITHUB = "https://github.com/audals420-ui"
REV = "2026.11"

FONTS = ('<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">\n'
         '<link rel="preconnect" href="https://fonts.googleapis.com">\n'
         '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n'
         '<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&'
         'family=IBM+Plex+Sans+KR:wght@400;500;700&display=swap" rel="stylesheet">')

KATEX = """
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css">
<script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js" integrity="sha384-7zkQWkzuo3B5mTepMUcHkMB5jZaolc2xDwL6VFqjFALcbeS9Ggm/Yr2r3Dy4lfFg" crossorigin="anonymous"></script>
<script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/contrib/auto-render.min.js" integrity="sha384-43gviWU0YVjaDtb/GhzOouOXtZMP/7XUzwPTstBeZFe/+rCMvRwr4yROQP43s0Xk" crossorigin="anonymous" onload="renderMathInElement(document.body,{delimiters:[{left:'\\\\(',right:'\\\\)',display:false},{left:'\\\\[',right:'\\\\]',display:true}]})"></script>"""

ANIMJS = '\n<script src="{pre}assets/anim.js"></script>'
DVJS = '\n<script src="{pre}assets/dataviz.js"></script>'

NAV = [("about", "#about", "ABOUT"), ("work", "work/", "WORK"),
       ("research", "research/", "RESEARCH"), ("archive", "archive/", "ARCHIVE"),
       ("progress", "progress/", "PROGRESS"), ("contact", "#contact", "CONTACT")]
FOOT = [("research/", "RESEARCH · 탐구 전시"), ("work/", "WORK · 전체 작업"),
        ("archive/", "ARCHIVE · 자료실"), ("progress/", "PROGRESS · 한 일과 할 일"), ("rules/", "RULES · 게시 원칙"),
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
    desc = desc or f"기계공학을 꿈꾸는 {NAME}의 홈페이지. 직접 만든 도구와 과목별 탐구 기록을 모았습니다."
    return f"""<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{full}</title>
<meta name="description" content="{desc}">
<meta property="og:title" content="{full}">
<meta property="og:description" content="{desc}">
<meta property="og:type" content="website">
<meta name="theme-color" content="#f2f4f3" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#0e1317" media="(prefers-color-scheme: dark)">
<link rel="icon" href="{pre}assets/favicon.svg" type="image/svg+xml">
{FONTS}
<link rel="stylesheet" href="{pre}assets/style.css">{KATEX if "\\(" in body else ""}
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

<script src="{pre}assets/site.js"></script>{ANIMJS.format(pre=pre) if 'class="anim"' in body else ""}{DVJS.format(pre=pre) if 'class="dv"' in body else ""}{f'<script src="{pre}assets/progress.js"></script>' if 'id="pg-root"' in body else ""}
</body>
</html>
"""


# ===================== 작업 목록 (메인·WORK 페이지가 함께 씀) =====================
WORKS = [
    dict(no="01", title="충곽 블루프린트", area="ENGINEERING", page="engineering/blueprint/",
         app="apps/blueprint/", year="2026.11",
         summary="충곽 3년 나침반과 수행평가 플래너를 하나로 합친 계획 도구. 전공에 맞춘 3년 과목 · 탐구 로드맵부터 마감에서 거꾸로 계산한 오늘 할 일까지 한곳에서 봅니다.",
         role="개인 프로젝트", tools=["JavaScript", "역산 배분", "선택 정렬", "SVG 차트"],
         status=("doing", "운영 중"), thumb="assets/img/blueprint/today.webp", featured=True),
    dict(no="02", title="충곽 3년 나침반", area="ENGINEERING", page="engineering/compass/",
         app="apps/blueprint/#roadmap", year="2026.10",
         summary="세부 전공과 현재 수준을 넣으면 3년 동안의 수행평가 · 공부 로드맵과 마감 병목을 보여 주는 웹 도구. 지금은 블루프린트에 합쳐졌습니다.",
         role="개인 프로젝트", tools=["HTML · CSS · JS", "jsdom 테스트", "axe-core"],
         status=("done", "블루프린트로 통합"), thumb="assets/img/compass/01-week.webp", featured=False),
    dict(no="03", title="수행평가 플래너", area="ENGINEERING", page="engineering/planner/",
         app=None, year="2026.07",
         summary="3×3 아이젠하워 매트릭스와 최댓값 선택 정렬로 수행평가 우선순위를 정하는 정보 수행평가 프로젝트. 지금은 블루프린트에 합쳐졌습니다.",
         role="정보 수행평가", tools=["Python", "HTML", "선택 정렬"],
         status=("done", "블루프린트로 통합"), thumb="assets/img/blueprint/matrix.webp", featured=False),
]
import json
DOCS = json.load(open(Path(__file__).resolve().parent / "docs.json", encoding="utf-8"))
ANIM = {
    "perovskite-ccus-reading": ("solar", "빛을 받은 페로브스카이트 층에서 전자와 정공이 생기고, 서로 다른 층으로 갈라져 바깥 회로에 전류가 흐른다"),
    "neuron-robot-control": ("neuron", "LIF 모델: 막전위가 역치를 넘을 때만 스파이크를 내고 불응기 동안 쉰다"),
    "actn3-strength-variation": ("actn3", "유전자형에 따른 힘-속도 곡선. 빠르게 움직일수록 차이가 벌어진다"),
    "dengue-vaccine": ("dengue", "첫 감염 때 생긴 항체가 다른 혈청형에는 약하게만 붙어, 오히려 바이러스가 면역세포로 들어가도록 돕는다 (ADE)"),
    "mitochondria-reading": ("mito", "전자전달계가 수소 이온을 막 밖으로 퍼 올리고, 되돌아오는 흐름이 ATP 합성효소를 돌린다"),
    "geology-field-survey": ("geology", "학교 주변 지층의 단면 모식도"),
    "tardiness-probability-map": ("tardy", "쉬는 시간이 짧아질수록 지도가 붉어진다"),
    "tendon-capstan": ("tendon", "관절을 굽힐수록 손끝까지 전달되는 장력이 지수함수로 줄어든다"),
    "asset-optimization": ("weber", "베버-페히너 법칙: 만족은 로그로 늘어난다"),
    "worldcup-fuzzy-analytics": ("voronoi", "선수 위치로 나눈 보로노이 영역과 공간 지배율"),
    "ai-debate-orchestrator": ("debate", "세 모델이 차례로 의견을 내고 서로 고친다"),
    "cansat-reaction-sphere": ("cansat", "바깥 구를 돌린 반작용으로 안쪽 본체의 방향을 잡는다"),
    "stepper-gimbal": ("gimbal", "받침이 기울어도 카메라는 수평을 유지한다"),
    "gymball-antisway": ("sway", "매단 점을 움직여 진자의 흔들림을 줄인다"),
    "3d-pen-extrusion": ("pen", "손 속도가 바뀌어도 선의 굵기를 일정하게"),
    "diy-lidar": ("lidar", "거리 센서를 돌리며 각도와 거리를 점으로 찍는다"),
    "wearable-elbow-stf": ("impact", "충격 때 사람 팔에 전달되는 힘: 강체 관절과 유연 요소"),
    "wind-tunnel-ai": ("wind", "연기로 보는 흐름과 압력 탭 측정값을 함께 놓고 해석한다"),
    "niti-selective-oxidation": ("oxide", "같은 시간 가열해도 500 ℃에서는 산화막이 거의 자라지 않고 600 ℃에서는 빠르게 두꺼워진다"),
    "shape-memory-alloy": ("sma", "식히고, 변형하고, 데우는 동안 결정 구조와 와이어 모양이 바뀌는 과정"),
    "mosquito-hearing": ("mosquito", "모기 날갯짓의 기본음(350~500 Hz)과 배음, 그리고 사람 귀가 민감한 대역이 겹치는 모습"),
    "park-yeol-history": ("timeline", "박열의 생애 연표: 1923년에 붙잡혀 1945년에 풀려날 때까지 22년 2개월을 갇혀 있었다"),
    "ilseongjeongsiui": ("stardial", "북극 둘레를 도는 별의 각도로 밤 시각을 읽는 원리"),
    "feynman-pechakucha": ("feynman", "파인만 도형과 경로 적분: 두 전자가 광자를 주고받는 과정과, 가능한 모든 경로를 더한다는 생각"),
}


from notes import NOTES
import html as _html
FT = Path(__file__).resolve().parent / "fulltext"
RPAGES = json.load(open(Path(__file__).resolve().parent / "report_pages.json"))
BAD_EQ = set(json.load(open(FT / "bad_eq.json"))) if (FT / "bad_eq.json").exists() else set()
HEAD_RE = re.compile(r"^(Ⅰ|Ⅱ|Ⅲ|Ⅳ|Ⅴ|Ⅵ|[0-9]{1,2}[.)] |[0-9]-[0-9]|\[[^\]]{1,20}\]|[가-하]\. |■|□|◆|▶|<[^>]{1,24}>)")


def _note_box(items):
    return ('<aside class="fnbox">' + "".join(f'<p><b>{n}</b><span><em>{_html.escape(k)}</em> {txt}</span></p>' for n, k, txt in items) + "</aside>") if items else ""


_TEAM = "함께 연구한 사람들의 이름과 연락처, 제출 서식의 안내문은 빼고 실었습니다. 그 밖의 본문은 제출한 최종본 그대로이며, 각주 해설은 처음 읽는 사람을 위해 덧붙인 것입니다."
REPORT_NOTE = {
    "samara-autorotation": _TEAM + " 그림은 위의 '그림 · 자료'에 따로 실었습니다.",
    "snack-acoustic-ndt": _TEAM + " 목차와 그래프 27장은 싣지 않았습니다.",
    "printer-acoustic-anomaly": "전람회 보고서에 이어 쓴 추가 탐구 원문 그대로입니다. 그림은 위의 '그림 · 자료'에 실었습니다.",
    "wearable-elbow-stf": "1학기 물리 포트폴리오 원문 그대로입니다. 봉지과자 탐구와 이 시뮬레이션이 함께 들어 있습니다. 각주 해설은 처음 읽는 사람을 위해 덧붙인 것입니다.",
    "keratin-carbon-capture": "대회에 낸 결과보고서입니다. 팀원들의 이름과 학번은 빼고, 내 역할만 이름과 함께 실었습니다. 보고서의 그림은 위의 발표 자료(PDF)에서 볼 수 있습니다.",
    "upper-limb-statistics": "정보 포트폴리오 가운데 이 탐구에 해당하는 부분입니다. 담당 선생님 이름은 빼고 실었습니다.",
    "ev-battery-bimetal": "지도 선생님 이름과 제출 서식의 안내문, 목차, 개인 링크 한 줄은 빼고 실었습니다. 그 밖의 본문은 제출한 최종본 그대로이며, 다른 사람의 논문과 특허 그림은 싣지 않았습니다.",
    "rail-fence-cipher": "제출한 과제의 쪽 그림입니다. 각주 해설은 처음 읽는 사람을 위해 덧붙인 것입니다.",
    "student-performance-data": "제출한 데이터 포스터의 글입니다. 함께한 모둠원의 이름은 빼고 실었습니다. 포스터의 그래프는 아래 MATLAB 코드로 다시 그릴 수 있습니다.",
    "mosquito-hearing": "원문에서 개인적인 내용 한 문장만 빼고 그대로 실었습니다. 원문에 들어 있던 그림(등청감곡선, 모기 소리 스펙트럼)은 다른 사람의 자료라 싣지 않았습니다.",
}


def report_section(r):
    """보고서 전문(원문)과 각주 해설. 같은 본문에 각주를 켜고 끄는 두 보기."""
    rid = r["id"]
    if not (FT / f"{rid}.json").exists():
        return None
    notes = NOTES.get(rid, [])
    body = []; used = 0
    if rid in RPAGES:  # 쪽 그림으로 보여 주는 보고서
        n, (w, h) = RPAGES[rid]
        ptxt = json.load(open(FT / f"{rid}.pages.json", encoding="utf-8"))
        per = {}; num = 0; pending = []
        for cands, txt in notes:
            hit = next(((i, k) for i in range(n) for k in cands if re.sub(r"\s+", "", k) in ptxt[i]), None)
            pg = min(i for i in range(n) for k in cands if re.sub(r"\s+", "", k) in ptxt[i]) if hit else None
            if pg is not None:
                k = next(k for k in cands if re.sub(r"\s+", "", k) in ptxt[pg]); pending.append((pg, k, txt))
        for pg, k, txt in sorted(pending, key=lambda x: x[0]):
            num += 1; per.setdefault(pg, []).append((num, k, txt))
        used = num
        for i in range(n):
            body.append(f'<figure class="rpage"><img src="../../assets/img/report/{rid}/p{i + 1:02d}.webp" alt="보고서 {i + 1}쪽" loading="lazy" width="{w}" height="{h}"><figcaption>{i + 1} / {n}쪽</figcaption></figure>' + _note_box(per.get(i, [])))
        kind = f"{n}쪽"
    else:
        paras = json.load(open(FT / f"{rid}.json", encoding="utf-8"))
        todo = [(c, t) for c, t in notes]; num = 0; chars = 0
        for ps in paras:
            if isinstance(ps, dict):
                rows = ps["table"]
                body.append('<div class="tbl-wrap"><table class="tbl">' + (f'<caption>{_html.escape(ps["cap"])}</caption>' if ps.get("cap") else "")
                            + "<thead><tr>" + "".join(f"<th>{_html.escape(c)}</th>" for c in rows[0]) + "</tr></thead><tbody>"
                            + "".join("<tr>" + "".join(f"<td>{_html.escape(c)}</td>" for c in row) + "</tr>" for row in rows[1:]) + "</tbody></table></div>")
                chars += sum(len(c) for row in rows for c in row); continue
            out = ""; here = []
            for x in ps:
                if isinstance(x, dict):
                    tex = x.get("eq")
                    out += (f"\\({tex}\\)" if tex and tex not in BAD_EQ else f'<code>{_html.escape(tex or x.get("raw", ""))}</code>')
                    continue
                e = _html.escape(x); chars += len(x)
                for item in list(todo):
                    k = next((k for k in item[0] if _html.escape(k) in e), None)
                    if k:
                        num += 1; ek = _html.escape(k)
                        e = e.replace(ek, f'<mark class="fnm">{ek}</mark><sup class="fn">{num}</sup>', 1)
                        here.append((num, k, item[1])); todo.remove(item)
                out += e
            plain = "".join(x for x in ps if isinstance(x, str)).strip()
            cls = ' class="h"' if len(plain) < 46 and HEAD_RE.match(plain) else ""
            body.append(f"<p{cls}>{out}</p>" + _note_box(here))
        used = num
        kind = f"약 {round(chars, -2):,}자"
    return (f'<div class="report" data-report><div class="report-bar"><div class="seg" role="group" aria-label="보기 방식">'
            f'<button type="button" data-rmode="plain" aria-pressed="true">원문</button>'
            f'<button type="button" data-rmode="notes" aria-pressed="false">각주 해설 <span>{used}</span></button></div>'
            f'<span class="report-meta">{kind}</span><button type="button" class="small" data-rexpand>전체 펼치기</button></div>'
            f'<div class="report-body">{"".join(body)}</div>'
            f'<p class="note">{REPORT_NOTE.get(rid, "원문은 제출한 최종본 그대로이며, 각주 해설은 처음 읽는 사람을 위해 용어 설명을 덧붙인 것입니다. 표와 그림 배치는 내려받은 파일에서 정확히 볼 수 있습니다.")}</p></div>')


def fsize(n):
    return f"{n / 1048576:.1f} MB" if n >= 1048576 else f"{max(1, round(n / 1024))} KB"


DV_REAL = {"samara-autorotation", "snack-acoustic-ndt", "printer-acoustic-anomaly", "elnino-cheongju-rain", "upper-limb-statistics", "student-performance-data", "keratin-carbon-capture"}
SUBJ = dict(SUBJECTS)
FEATURED_R = ["samara-autorotation", "cansat-reaction-sphere", "snack-acoustic-ndt", "tendon-capstan"]
R_THUMB = {"samara-autorotation": "samara.webp", "cansat-reaction-sphere": "cansat.webp", "snack-acoustic-ndt": "snack.webp", "tendon-capstan": "tendon.webp"}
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
    if only_featured:
        byid = {r["id"]: r for r in R}
        for j, rid in enumerate(FEATURED_R, len(items) + 1):
            r = byid[rid]; s, st = r["status"]
            out.append(f"""    <article class="card">
      <span class="no">{j:02d}</span>
      {f'<a class="thumb" href="{pre}research/{r["id"]}/" tabindex="-1" aria-hidden="true"><img src="{pre}assets/img/thumb/{R_THUMB[rid]}" alt="" loading="lazy" width="440" height="275"></a>' if rid in R_THUMB else f'<a class="thumb tile" href="{pre}research/{r["id"]}/" tabindex="-1" aria-hidden="true"><span>{SUBJ[r["subject"]]}</span><i>{r["kind"]}</i></a>'}
      <div>
        <span class="label red">RESEARCH · {SUBJ[r["subject"]]}</span>
        <h3><a href="{pre}research/{r["id"]}/">{r["title"]}</a></h3>
        <p class="sum">{r["summary"]}</p>
        <div class="links"><a href="{pre}research/{r["id"]}/">탐구 보기 →</a></div>
      </div>
      <p class="meta"><span class="label">TYPE</span>{r["kind"]}<span class="label" style="margin-top:8px">YEAR</span>{r["when"]}</p>
      <span class="status"><span class="dot {s}"></span>{st}</span>
    </article>""")
    return "\n".join(out)


def r_tags(r):
    rid = r["id"]; t = []
    if r.get("video") or r.get("audio") or (rid in DV_REAL): t.append(("real", "실제 자료"))
    if (FT / f"{rid}.json").exists(): t.append(("", "보고서 전문"))
    if r.get("app") or r.get("apps") or 'class="tryit"' in (r.get("extra") or ""): t.append(("", "직접 해 보기"))
    if rid in DOCS: t.append(("", "파일"))
    return ('<span class="r-tags">' + "".join(f'<i class="{c}">{x}</i>' for c, x in t) + "</span>") if t else ""


def r_rows(pre, items):
    out = []
    for r in items:
        s, st = r["status"]
        out.append(f"""      <a class="r-row" href="{pre}research/{r["id"]}/" data-st="{s}" data-real="{1 if (r.get("video") or r.get("audio") or r["id"] in DV_REAL) else 0}">
        <span class="r-title"><b>{r["title"]}</b><span>{r["summary"]}</span>{r_tags(r)}</span>
        <span class="r-kind">{r["kind"]}</span>
        <span class="r-when">{r["when"]}</span>
        <span class="status"><span class="dot {s}"></span>{st}</span>
      </a>""")
    return "\n".join(out)


def work_gallery(pre):
    out = []
    for w in WORKS:
        s, st = w["status"]
        thumb = (f'<img src="{pre}{w["thumb"]}" alt="" loading="lazy" width="800" height="500">'
                 if w["thumb"] else '<span class="ph-fill">화면 캡처 자리</span>')
        tags = "".join(f"<span>{t}</span>" for t in w["tools"])
        app = f'<a class="w-app" href="{pre}{w["app"]}">앱 열기 ↗</a>' if w["app"] else ""
        out.append(f"""      <article class="w-card">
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
        <div class="row wide"><div class="k">REV</div><div class="v rev">{REV} · 작업 {len(WORKS)}건 · 탐구 {len(R)}건</div></div>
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
      <a href="research/"><span class="label red">RESEARCH</span><h3>탐구</h3><p>대회와 수업에서 한 탐구 {len(R)}건을 과목별로 나눠 전시합니다.</p><span class="go">탐구 전시 →</span></a>
      <a href="work/"><span class="label red">ENGINEERING</span><h3>개발 · 제작</h3><p>직접 만든 웹 도구와 장치, 설계 과정을 정리합니다.</p><span class="go">전체 작업 →</span></a>
      <a href="archive/"><span class="label red">ARCHIVE</span><h3>자료</h3><p>발표 자료, 보고서, 코드를 내려받을 수 있게 모아 둡니다.</p><span class="go">자료실 →</span></a>
    </div>
  </section>

  <section class="sec" aria-labelledby="h-career">
    <div class="sec-head"><span class="label">03 · CAREER &amp; EXPERIENCE</span><h2 id="h-career">경력과 경험</h2><a class="more" href="progress/">한 일과 할 일 →</a></div>
    <div class="sec-body timeline">
      <div><span class="when">NOW</span><span class="kind">지금</span><span class="what"><a href="research/cansat-reaction-sphere/">이중 구형 캔위성</a> 제작, <a href="research/diy-lidar/">자작 라이다 v0</a>, 새 과학전람회 주제 선정</span></div>
      <div><span class="when">2026</span><span class="kind">대회</span><span class="what">제72회 충북과학전람회 학생부 물리 부문 출품 · <a href="research/snack-acoustic-ndt/">봉지과자 음향 비파괴 검사</a></span></div>
      <div><span class="when">2026</span><span class="kind">대회</span><span class="what">제3회 융합탐구 321체 대회 발표 · <a href="research/keratin-carbon-capture/">셔틀콕 깃털 케라틴 탄소 포집</a></span></div>
      <div><span class="when">2026</span><span class="kind">대회</span><span class="what">제47회 충북학생과학발명품경진대회 출품 · <a href="research/ev-battery-bimetal/">무전원 전기차 배터리 화재 대응 장치</a></span></div>
      <div><span class="when">2026</span><span class="kind">R&amp;E</span><span class="what"><a href="research/samara-autorotation/">단풍 시과 자동회전</a>, <a href="research/worldcup-fuzzy-analytics/">월드컵 경기 퍼지 분석</a></span></div>
      <div><span class="when">2026</span><span class="kind">개발</span><span class="what"><a href="engineering/compass/">충곽 3년 나침반</a>, <a href="engineering/blueprint/">충곽 블루프린트</a> 제작</span></div>
      <div><span class="when">2026~</span><span class="kind">동아리</span><span class="what">Mechanix · Fusion 360 CAD 설계</span></div>
    </div>
  </section>

  <section class="sec" aria-labelledby="h-work">
    <div class="sec-head"><span class="label">04 · MY WORK</span><h2 id="h-work">작업</h2><a class="more" href="work/">전체 보기 →</a></div>
    <div class="sec-body">
  <div class="cards">
{work_cards("", only_featured=True)}
  </div>
  <div class="more-row"><span>탐구 {len(R)}건은 과목별 탐구 전시에서, 만든 도구는 전체 작업에서 볼 수 있습니다.</span><span class="cta" style="margin:0"><a class="btn" href="research/">탐구 전시 →</a><a class="btn" href="work/">전체 작업 →</a></span></div>
    </div>
  </section>

  <section class="sec" id="plan" aria-labelledby="h-plan">
    <div class="sec-head"><span class="label">05 · FUTURE PLAN</span><h2 id="h-plan">미래 계획</h2><a class="more" href="apps/blueprint/">앱 전체 화면 ↗</a></div>
    <div class="sec-body plan">
      <div class="plan-text">
        <span class="label red">CHUNGKWAK BLUEPRINT</span>
        <h3>충곽 블루프린트</h3>
        <p class="plan-lede">3년 설계도와 이번 주 작업 지시서를 한 화면에. 충곽 3년 나침반과 수행평가 플래너를 하나로 합쳤고, 전공 맞춤 3년 로드맵도 여기서 엽니다.</p>
        <ol class="plan-list">
          <li><b>3년 설계도</b><span>학기마다 탐구 · 대회 · 공부 · 진로 목표를 세워 둡니다.</span></li>
          <li><b>겨울방학 12주</b><span>12/7부터 2/28까지 과목별 주차 진도를 체크하며 따라갑니다.</span></li>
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
work = f"""  <section class="page-head">
    <span class="label red">ALL WORK</span>
    <h1>전체 작업</h1>
    <p class="lede">직접 만든 도구 {len(WORKS)}건과 탐구 {len(R)}건을 한곳에 모았습니다.</p>
  </section>
  <section class="sec" aria-labelledby="h-all">
    <div class="w-toolbar">
      <div class="seg" role="group" aria-label="분야 거르기">
        <button type="button" data-filter="ALL" aria-pressed="true">전체 <span>{len(WORKS) + len(R)}</span></button>
        <button type="button" data-filter="ENGINEERING" aria-pressed="false">개발 · 제작 <span>{len(WORKS)}</span></button>
        <button type="button" data-filter="RESEARCH" aria-pressed="false">탐구 <span>{len(R)}</span></button>
      </div>
      <div class="seg" role="group" aria-label="보기 방식">
        <button type="button" data-view="grid" aria-pressed="true">카드</button>
        <button type="button" data-view="list" aria-pressed="false">목록</button>
      </div>
    </div>
    <h2 id="h-all" class="sr-only">작업 목록</h2>
    <div data-cat="ENGINEERING">
      <div class="group-head"><span class="label red">ENGINEERING</span><h3>개발 · 제작</h3></div>
      <div class="w-grid" id="works">
{work_gallery("../")}
      </div>
    </div>
    <div data-cat="RESEARCH" class="group">
      <div class="group-head"><span class="label red">RESEARCH</span><h3>탐구</h3><a class="more" href="../research/">과목별로 보기 →</a></div>
      <div class="r-list">
{r_rows("../", R)}
      </div>
    </div>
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

COMPASS["intro"] = '<div class="banner-note">이 프로그램은 지금 <a href="../blueprint/">충곽 블루프린트</a>에 합쳐져 있습니다. 과목 · 탐구 로드맵은 블루프린트의 3년 설계도 탭에, 내 정보 · 진단, 수준 점검, 외부 대회는 07~09번 탭에 있고, 과제와 자습 시간은 블루프린트와 같은 자료를 씁니다. , 전에 넣어 둔 정보도 남아 있습니다.</div>\n        ' + COMPASS.get("intro", "")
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
            <tr><td>01 오늘</td><td>오늘 배정된 일, 시간 부족 경고, 우선순위 상위 8개. 오늘 몫을 끝내면 다음 날 일을 바로 당겨 보여 줌</td><td>둘 다</td></tr>
            <tr><td>02 겨울방학</td><td>12주 진도 계획(12/7~2/28), 주차별 과목 체크, KSEF · 방학 D-day</td><td>새로 추가 (2026.12)</td></tr>
            <tr><td>03 이번 주 · 병목</td><td>7일 배정표, 앞으로 8주 부하와 가용시간 비교</td><td>나침반</td></tr>
            <tr><td>04 3×3 매트릭스</td><td>중요도 3단계 × 긴급도 3단계에 과제 배치</td><td>플래너</td></tr>
            <tr><td>05 3년 설계도</td><td>6학기 목표(탐구 · 대회 · 공부 · 진로) 추가 · 삭제, 겨울방학 칸. 바로 아래에 전공 맞춤 과목 · 탐구 로드맵</td><td>나침반</td></tr>
            <tr><td>06 과제 관리</td><td>추가 · 고치기 · 지우기, 한꺼번에 붙여넣기, 자습 시간 · 시험 기간 설정</td><td>둘 다</td></tr>
          <tr><td>07 내 정보 · 진단</td><td>세부 전공, 키워드, 자습 시간, 현재 수준 진단</td><td>나침반 (화면 그대로)</td></tr>
            <tr><td>08 수준 점검</td><td>학기별 점검 문항과 보충 계획</td><td>나침반 (화면 그대로)</td></tr>
            <tr><td>09 외부 대회</td><td>대회 일정과 준비 시기</td><td>나침반 (화면 그대로)</td></tr>
            <tr><td>자료 공유</td><td>과제(마감 · 시간 · 진행)와 평일 · 주말 자습 시간은 모든 화면이 같은 값을 쓰고, 어느 쪽에서 고쳐도 바로 반영</td><td>2026.12 통합</td></tr>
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
          {bshot("winter.webp", "겨울방학: 12주 흐름과 이번 주 과목별 할 일")}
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
    "challenges": """<blockquote class="own"><p>아이젠하워 매트릭스를 사용하려고 하였지만 2×2로는 세밀한 분류가 어려웠다. 그래서 3×3으로 바꾸어 더욱 정확도가 올라갔다. 그러나 아무리 긴급도가 낮아도 마감 전날에는 해야 하는데 만든 캘린더에서는 순위가 낮을 수도 있다는 문제가 생겼다. 따라서 마감일 전날에는 가중치를 둬서 무조건 1순위가 되도록 수정하여 문제를 해결하였다.</p></blockquote>
        <p class="note">정보 포트폴리오의 '난관 극복 및 성찰'에 직접 쓴 글입니다.</p>""",
    "lessons": """<blockquote class="own"><p>우리 학교는 수행평가, 전람회, R&amp;E, 시험공부 등 해야 할 일들이 매우 많다. 시간 관리를 잘해도 과제들이 너무 많아서 선택과 집중이 중요하다. 일반적인 캘린더는 선택과 집중까지는 불가능하다는 문제가 있다.</p>
        <p>이 활동을 통해 더욱 효율적인 시간 관리 방법을 알게 되었다. 그러나 아직도 그 사람의 성향에 따른 맞춤 설정이 불가능하여, 후속적으로는 개개인의 신체 패턴과 생활 패턴을 인식하는 웨어러블 기기를 만들고 내부에 직접 계획을 세워 주는 AI를 탑재시켜 나보다도 더욱 최적화된 계획을 짜 주는 장치를 만들어 볼 계획이다.</p></blockquote>
        <p class="note">정보 포트폴리오의 '참여 동기'와 '심화 학습 및 확장'에 직접 쓴 글을 줄여 옮겼습니다.</p>""",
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

# ===================== 탐구 전시 (선생님 사이트 형식, 과목별) =====================
by_subj = {k: [r for r in R if r["subject"] == k] for k, _ in SUBJECTS}
subj_nav = "\n      ".join(f'<a href="#{k}">{ko}<span>{len(by_subj[k])}</span></a>' for k, ko in SUBJECTS if by_subj[k])
subj_secs = "\n".join(f"""  <section class="sec subj" id="{k}" aria-labelledby="h-{k}">
    <div class="sec-head"><span class="label">{k.upper()} · {len(by_subj[k])}건</span><h2 id="h-{k}">{ko}</h2></div>
    <div class="r-list">
{r_rows("../", by_subj[k])}
    </div>
  </section>""" for k, ko in SUBJECTS if by_subj[k])
n_done = sum(1 for r in R if r["status"][0] == "done")
n_doing = sum(1 for r in R if r["status"][0] == "doing")
research = f"""  <section class="page-head">
    <span class="label red">RESEARCH</span>
    <h1>탐구 전시</h1>
    <p class="lede">대회 출품작부터 수행평가, 아직 구상 중인 주제까지 탐구 {len(R)}건을 과목별로 나눴습니다. 한 작품씩 질문, 방법, 결과, 한계를 정리합니다.</p>
    <div class="chips rfilter" role="group" aria-label="탐구 걸러 보기"><button type="button" class="chip on" data-rf="all" aria-pressed="true">전체 {len(R)}</button><button type="button" class="chip" data-rf="done" aria-pressed="false"><span class="status"><span class="dot done"></span>완료 {n_done}</span></button><button type="button" class="chip" data-rf="doing" aria-pressed="false"><span class="status"><span class="dot doing"></span>진행 중 {n_doing}</span></button><button type="button" class="chip" data-rf="plan" aria-pressed="false"><span class="status"><span class="dot plan"></span>구상 · 계획 {len(R) - n_done - n_doing}</span></button><button type="button" class="chip" data-rf="real" aria-pressed="false">실제 자료 {sum(1 for r in R if r.get("video") or r.get("audio") or r["id"] in DV_REAL)}</button>
      <label class="rsearch"><span class="sr-only">탐구 검색</span><input type="search" id="rsearch" placeholder="제목 · 내용으로 찾기" autocomplete="off"></label></div>
    <p class="rcount note" id="rcount" aria-live="polite"></p>
  </section>
  <nav class="subj-nav" aria-label="과목">
      {subj_nav}
  </nav>
{subj_secs}"""


def ul(items):
    return "<ul>" + "".join(f"<li>{x}</li>" for x in items) + "</ul>"


def _seg(attr, items, on):
    return '<div class="seg" role="group">' + "".join(f'<button type="button" data-{attr}="{v}" aria-pressed="{"true" if v == on else "false"}">{lb}</button>' for v, lb in items) + "</div>"


# 실제 측정 자료로 그리는 그림: id → (그리기 이름, 자료 파일, 제목, 조작 버튼, 설명)
DV = {
    "samara-autorotation": ("samara", "samara.json", "본실험 41회 낙하의 실제 궤적",
        _seg("wind", [(0, "무풍"), (2, "2 m/s"), (3, "3 m/s"), (4, "4 m/s")], 4),
        "초고속 카메라 영상에서 프레임마다 추적한 시편의 위치입니다. 굵은 실선은 자동회전을 한 낙하(회전 · 유지), 빨간 점선은 붕괴, 흐린 선은 진입 실패입니다. 거리 환산 오차는 약 ±10 %입니다."),
    "snack-acoustic-ndt": ("snack", "snack.json", "콘칩 녹음 3개의 실제 스펙트럼과 파형",
        '<div class="seg" role="group">' + "".join(f'<button type="button" data-k="{k}" aria-pressed="true">콘칩 {k}</button>' for k in ("0", "50", "100")) + "</div>",
        "탐구 때 녹음한 콘칩 소리 파일 3개(파일 이름의 0 · 50 · 100)를 이 사이트에서 다시 푸리에 변환한 것입니다. 위는 평균 스펙트럼, 아래는 시간에 따른 소리 크기입니다. 조건마다 녹음 1개씩이고 보고서의 SPEAR 분석과는 방법이 달라, 값을 그대로 비교할 수는 없습니다."),
    "printer-acoustic-anomaly": ("printer", "printer.json", "정상 · 스파게티 · 줄 출력의 실제 소리 스펙트럼",
        '<div class="seg" role="group">' + "".join(f'<button type="button" data-k="{k}" aria-pressed="true">{lb}</button>' for k, lb in (("normal", "정상"), ("spaghetti", "스파게티"), ("line", "줄"))) + '</div><button type="button" class="small" data-sub aria-pressed="false">배경 소음 빼기</button>',
        "Audacity로 뽑은 스펙트럼 측정 파일 4개(정상, 스파게티, 줄, 배경 소음)를 그대로 그렸습니다. '배경 소음 빼기'는 보고서의 식대로 데시벨을 에너지로 바꾸어 뺀 뒤 다시 데시벨로 바꾼 값입니다."),
    "elnino-cheongju-rain": ("elnino", "elnino.json", "ONI와 청주 관측값: 달마다의 관계",
        _seg("v", [(3, "강수량"), (4, "기온")], 3) + _seg("m", [(m, f"{m}월") for m in range(1, 13)], 11),
        "기상청 청주 관측값(1967~2026)과 NOAA의 ONI 지수입니다. 달을 고르면 그 달의 값만 모아 ONI와 비교합니다. 기온은 온난화 추세를 직선으로 빼고 그렸습니다. 사이트에서 다시 계산한 값이라 보고서의 수치와 조금 다를 수 있습니다."),
    "upper-limb-statistics": ("upperlimb", "upperlimb.json", "상지 근육통이 있다고 답한 비율",
        _seg("cat", [(c, c.replace("별", "")) for c in ("연령별", "성별", "직업별", "산업별", "종사상 지위별", "주당 근로시간별")], "연령별"),
        "통계청에서 내려받은 2023년 조사 자료 그대로입니다. 막대는 '상지(어깨 · 팔 · 손) 근육통이 있다'고 답한 비율이고, 점선은 전체 평균입니다."),
    "student-performance-data": ("students", "students.json", "학생 6,607명의 자료에서 두 변수의 관계 보기",
        '<span class="label">가로</span>' + _seg("x", [("Hours_Studied", "공부 시간"), ("Sleep_Hours", "수면 시간"), ("Attendance", "출석률"), ("Previous_Scores", "이전 성적")], "Hours_Studied")
        + '<span class="label">세로</span>' + _seg("y", [("Sleep_Hours", "수면 시간"), ("Exam_Score", "시험 점수"), ("Hours_Studied", "공부 시간")], "Sleep_Hours"),
        "탐구에 쓴 공개 자료(StudentPerformanceFactors)를 그대로 그렸습니다. 실제 학생을 조사한 것이 아니라 연습용으로 공개된 자료라는 점에 주의해야 합니다. 빨간 선은 최소제곱 직선, r은 상관계수입니다."),
}


DV_TAG = {"student-performance-data": "공개 자료 그대로", "upper-limb-statistics": "통계청 자료 그대로", "elnino-cheongju-rain": "실제 관측 자료"}


def dv_box(rid):
    nm, src, title, ctl, desc = DV[rid]
    return (f'<figure class="dv" data-dv="{nm}" data-src="../../assets/data/{src}"><div class="dv-head"><b>{title}</b><span class="tag-real">{DV_TAG.get(rid, "실제 측정 자료")}</span></div>'
            f'<div class="dv-ctl">{ctl}</div><canvas role="img" aria-label="{title}"></canvas><p class="dv-msg note">{desc}</p></figure>')


def _alt(c):
    return re.sub(r"<[^>]+>", "", c.replace("\\(", "").replace("\\)", "").replace("^2", "²"))


ANIM_NOTE = {"ilseongjeongsiui": "원리를 보여 주려고 만든 애니메이션입니다. 별자리의 모양과 눈금의 위치는 실제 유물을 그대로 옮긴 것이 아닙니다.", "niti-selective-oxidation": "점은 보고서가 인용한 문헌의 두께 값(600 ℃에서 10분 0.08, 30분 0.53, 300분 2.65 µm, 500 ℃에서 300분 약 0.07 µm)이고, 그 사이를 이은 선과 단면 그림은 이해를 돕기 위한 것입니다. 직접 측정한 자료가 아닙니다.", "mosquito-hearing": "조사한 수치(기본음 350~500 Hz, 외이도 공명 약 2.5~3.2 kHz)로 원리를 보여 주는 애니메이션입니다. 막대의 높이와 민감도 곡선은 모양만 나타낸 것이며 실제 측정 자료가 아닙니다.", "park-yeol-history": "널리 알려진 연보를 따라 만든 연표입니다. 발표 자료의 그림은 다른 사람의 사진이 많아 싣지 않았습니다."}


def exhibit_page(r):
    lst = by_subj[r["subject"]]; i = lst.index(r)
    prev_r = lst[i - 1] if i > 0 else None
    next_r = lst[i + 1] if i < len(lst) - 1 else None
    s, st = r["status"]
    secs = [
        ("question", "탐구 질문", f'<p class="question">{r["question"]}</p>'),
        ("method", "방법", '<ol class="steps">' + "".join(f"<li><div>{x}</div></li>" for x in r["method"]) + "</ol>"),
        ("results", "결과", (ul(r["results"]) if r["results"] else ph("결과를 적을 자리: 측정값, 그래프, 관찰한 것")) + r.get("extra", "")),
        ("limits", "한계와 피드백", ul(r["limits"]) if r["limits"] else ph("한계와 받은 피드백을 적을 자리")),
        ("next", "다음 단계", ul(r["next"]) if r["next"] else ph("이어서 할 일을 적을 자리")),
    ]
    media = ""
    if r["id"] in DV:
        media += dv_box(r["id"])
    elif r["id"] in ANIM:
        nm, cap = ANIM[r["id"]]
        media += (f'<figure class="anim-box"><canvas class="anim" data-anim="{nm}" role="img" aria-label="{cap}"></canvas>'
                  f'<figcaption><span>{cap}</span><button type="button" class="small" data-anim-toggle>멈춤</button></figcaption>'
                  f'<p class="note">{ANIM_NOTE.get(r["id"], "원리를 보여 주려고 만든 애니메이션입니다. 실제 측정 자료가 아닙니다.")}</p></figure>')
    if r.get("video"):
        vf, vcap, vnote = r["video"]
        media += (f'<figure class="clip"><video controls loop muted playsinline preload="none" poster="../../assets/video/{vf}.webp" aria-label="{vcap}"><source src="../../assets/video/{vf}.mp4" type="video/mp4"></video>'
                  f'<figcaption><span>{vcap}</span><span class="tag-real">실제 촬영 영상</span></figcaption><p class="note">{vnote}</p></figure>')
    if r.get("audio"):
        media += ('<figure class="sounds"><div class="dv-head"><b>실제 녹음 들어 보기</b><span class="tag-real">실제 측정 자료</span></div><div class="sound-grid">'
                  + "".join(f'<div><span>{lb}</span><audio controls preload="none" src="../../assets/audio/{f}"></audio></div>' for f, lb in r["audio"][0])
                  + f'</div><p class="note">{r["audio"][1]}</p></figure>')
    if r.get("figs"):
        media += '<div class="fig-grid">' + "".join(f'<figure class="shot"><a href="../../assets/img/research/{r["id"]}/{f}"><img src="../../assets/img/research/{r["id"]}/{f}" alt="{_alt(c)}" loading="lazy"></a><figcaption>{c}</figcaption></figure>' for f, c in r["figs"]) + "</div>"
    if media:
        secs.append(("media", "그림 · 자료" if r["id"] in DV or r["id"] not in ANIM else "그림 · 애니메이션", media))
    if r["id"] in DOCS:
        rows = "".join(f'<a class="doc" href="../../files/{r["id"]}/{fn}" download><span class="ext">{fn.rsplit(".", 1)[-1].upper()}</span><span class="dn"><b>{lb}</b><span>{fn.split("/")[-1]}</span></span><span class="sz">{fsize(sz)}</span><span class="go">내려받기 ↓</span></a>' for fn, lb, sz in DOCS[r["id"]])
        secs.append(("docs", "문서", f'<div class="docs">{rows}</div>'))
    rs = report_section(r)
    if rs:
        secs.append(("report", "보고서 전문 · 각주 해설", rs))
    toc = "\n        ".join(f'<li><a href="#{k}">{t}</a></li>' for k, t, _ in secs)
    body = "\n".join(f"""      <section class="sec" id="{k}" aria-labelledby="h-{k}">
        <div class="sec-head"><span class="label">{n:02d}</span><h2 id="h-{k}">{t}</h2></div>
        <div class="sec-body prose">{h}</div>
      </section>""" for n, (k, t, h) in enumerate(secs, 1))
    specs = "".join(f"<div><dt>{k}</dt><dd>{v}</dd></div>" for k, v in r["meta"])
    also = "".join(f'<span class="chip">{a}</span>' for a in r["also"])
    pn = '<nav class="pn" aria-label="같은 과목의 다른 탐구">'
    pn += (f'<a href="../{prev_r["id"]}/"><span class="label">← 이전</span><b>{prev_r["title"]}</b></a>' if prev_r else "<span></span>")
    pn += (f'<a class="nx" href="../{next_r["id"]}/"><span class="label">다음 →</span><b>{next_r["title"]}</b></a>' if next_r else "<span></span>")
    pn += "</nav>"
    return f"""  <a class="back" href="../#{r["subject"]}">← RESEARCH · {SUBJ[r["subject"]]}</a>
  <section class="page-head">
    <div class="chips"><span class="label red">{SUBJ[r["subject"]]} · {r["kind"]}</span><span class="chip on"><span class="status"><span class="dot {s}"></span>{st}</span></span><span class="chip">{r["when"]}</span>{also}</div>
    <h1>{r["title"]}</h1>
    <p class="lede">{r["summary"]}</p>
    <dl class="specs">{specs}</dl>
    {('<div class="actions">' + "".join(f'<a class="btn{" primary" if k == 0 else ""}" href="../../{h}">{lb} ↗</a>' for k, (h, lb) in enumerate(([(r["app"], r.get("app_label", "시뮬레이션 열기"))] if r.get("app") else []) + r.get("apps", []))) + "</div>") if r.get("app") or r.get("apps") else ""}
  </section>
  <div class="detail">
    <nav class="toc" aria-label="이 페이지 목차">
      <span class="label">ON THIS PAGE</span>
      <ol>
        {toc}
      </ol>
    </nav>
    <div>
{body}
      {pn}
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
{ARCHIVE_ROWS}
    </div>
  </section>"""


def archive_rows():
    out = ['      <div class="row head" id="example"><span>형식</span><span>자료</span><span>분류</span><span>시기</span></div>']
    n = 0
    for sid, sname in SUBJECTS:
        for r in by_subj[sid]:
            for fn, lb, sz in DOCS.get(r["id"], []):
                n += 1
                out.append(f'      <div class="row"><span class="code">{fn.rsplit(".", 1)[-1].upper()}</span><span><a href="../files/{r["id"]}/{fn}" download><b>{lb}</b></a><br><a class="sub" href="../research/{r["id"]}/">{r["title"]}</a> <span class="date">· {fsize(sz)}</span></span><span>{sname}</span><span class="date">{r["when"]}</span></div>')
    return "\n".join(out), n


_rows, _nfiles = archive_rows()
archive = archive.replace("{ARCHIVE_ROWS}", _rows).replace("발표나 수업에서 링크 · QR로 안내한 자료를 여기서 내려받을 수 있습니다. 자료 코드를 알면 바로 이동합니다.", f"탐구 전시에 실은 보고서, 발표 자료, 코드, 원자료 {_nfiles}개를 한곳에서 내려받을 수 있습니다. 함께한 사람들의 이름이 든 파일은 이름을 빼고 올렸습니다.")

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
    ("개인정보는 올리지 않음", "반, 전화번호, 팀원과 선생님 이름 같은 정보는 싣지 않고 공개용 이메일 하나로만 연락을 받습니다."),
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

# ===================== 한 일과 할 일 =====================
# 화면에 보이는 자료는 live 브랜치의 progress.json (주인이 사이트에서 직접 고침, assets/progress.js).
# 여기서는 그 파일을 못 읽을 때 보일 기본 내용(tools/progress.json)과, status가 'done'인 탐구 목록을 페이지에 넣는다.
PGD = json.load(open(Path(__file__).resolve().parent / "progress.json", encoding="utf-8"))
_byid = {r["id"]: r for r in R}
_plain = lambda t: _html.unescape(re.sub(r"<[^>]+>", "", t))
_have = {x.get("id") for x in PGD["done"] + PGD["now"]} | set(PGD["removed"])
PGD["done"] += [{"when": r["when"], "t": _plain(r["title"]), "id": r["id"], "kind": _plain(f'{r["kind"]} · {r["status"][1]}')}
                for r in R if r["status"][0] == "done" and r["id"] not in _have]
_pgbase = json.dumps({"data": PGD, "research": [[r["id"], _plain(r["title"])] for r in R]}, ensure_ascii=False).replace("<", "\\u003c")
_e = _html.escape


def pg_a(x):
    return f'<a href="../research/{x["id"]}/">{_e(x["t"])}</a>' if x.get("id") in _byid else _e(x["t"])


def pg_ul(items):
    return "<ul>" + "".join(f"<li>{pg_a(x)}</li>" for x in items) + "</ul>"


progress = f"""  <div id="pg-root">
  <section class="page-head">
    <span class="label red">PROGRESS</span>
    <h1>한 일과 할 일</h1>
    <p class="lede">지금까지 끝낸 일 <span id="pg-n-done">{len(PGD["done"])}</span>건과 진행 중인 <span id="pg-n-now">{len(PGD["now"])}</span>건, 앞으로 할 일을 한 장에 정리했습니다. <span id="pg-asof">{PGD["updated"]}</span>에 마지막으로 고쳤습니다.</p>
    <nav class="pg-jump" aria-label="이 페이지 목차"><a href="#now">지금 하는 일</a><a href="#todo">할 일</a><a href="#done">한 일</a><button type="button" id="pg-edit" hidden>수정</button></nav>
  </section>

  <section class="sec" id="now" aria-labelledby="h-now">
    <div class="sec-head"><h2 id="h-now">지금 하는 일</h2></div>
    <div class="sec-body pg-now" id="pg-now">
""" + "\n".join(f"""      <article>
        <h3>{pg_a(x)}</h3>
        <span class="status"><span class="dot doing"></span>{_e(x["state"])}</span>
        <dl><div><dt>지금까지</dt><dd>{_e(x["sofar"])}</dd></div><div><dt>다음</dt><dd>{_e(x["next"])}</dd></div></dl>
      </article>""" for x in PGD["now"]) + """
    </div>
  </section>

  <section class="sec" id="todo" aria-labelledby="h-todo">
    <div class="sec-head"><h2 id="h-todo">할 일</h2><a class="more" href="../apps/blueprint/#winter">주차별 체크는 블루프린트에서 ↗</a></div>
    <div class="sec-body timeline pg-todo" id="pg-todo">
""" + "\n".join(f'      <div><span class="when">{_e(g["when"])}</span><span class="kind">{_e(g["kind"])}</span><div class="what">{pg_ul(g["items"])}</div></div>' for g in PGD["todo"]) + """
    </div>
    <h3 class="pg-sub">날짜를 정하지 않은 것</h3>
    <div class="pg-later" id="pg-later">
""" + "\n".join(f'      <div><h4>{_e(g["h"])}</h4>{pg_ul(g["items"])}</div>' for g in PGD["later"]) + """
    </div>
  </section>

  <section class="sec" id="done" aria-labelledby="h-done">
    <div class="sec-head"><h2 id="h-done">한 일</h2><a class="more" href="../research/">탐구를 과목별로 보기 →</a></div>
    <div class="sec-body">
      <p class="pg-note">끝난 달을 기준으로 최근 것부터 놓았습니다. 도구는 <a href="../engineering/blueprint/">충곽 블루프린트</a>를 만들어 <a href="../engineering/compass/">3년 나침반</a>과 <a href="../engineering/planner/">수행평가 플래너</a>를 합쳤습니다.</p>
      <div id="pg-done"><ul class="pg-done">
""" + "\n".join(f'        <li><span class="mono">{_e(x["when"])}</span><span>{pg_a(x)}</span><span class="k">{_e(x["kind"])}</span></li>' for x in PGD["done"]) + f"""
      </ul></div>
    </div>
  </section>
  </div>
  <div class="pg-bar" id="pg-bar" hidden></div>
  <dialog class="pg-dlg" id="pg-dlg" aria-labelledby="pg-dlg-h">
    <form method="dialog" autocomplete="off">
      <h2 id="pg-dlg-h">수정하려면 GitHub를 연결하세요</h2>
      <p>이 사이트의 주인만 고칠 수 있습니다. 처음 한 번만 키를 만들어 붙이면 됩니다.</p>
      <ol>
        <li><a href="https://github.com/settings/personal-access-tokens/new?name=progress-edit&amp;description=PROGRESS+tab+editing&amp;target_name=audals420-ui&amp;expires_in=90&amp;contents=write" target="_blank" rel="noopener">GitHub 키 만들기 ↗</a>를 엽니다.</li>
        <li>Repository access에서 <b>Only select repositories</b>를 고르고 <b>audals420-ui.github.io</b> 하나만 선택합니다.</li>
        <li>Permissions에 <b>Contents: Read and write</b>가 있는지 보고, Generate token을 누른 뒤 나온 키를 복사합니다.</li>
      </ol>
      <label for="pg-key">키 붙여 넣기</label>
      <input id="pg-key" type="password" autocomplete="off" spellcheck="false" placeholder="github_pat_…">
      <label class="pg-chk"><input id="pg-keep" type="checkbox"> 이 기기에서 기억하기 (내 기기에서만 켜세요)</label>
      <p class="pg-msg" id="pg-msg" role="status"></p>
      <div class="pg-act"><button type="button" class="btn pg-x">닫기</button><button type="submit" class="btn primary">연결하고 수정하기</button></div>
    </form>
  </dialog>
  <script type="application/json" id="pg-base">{_pgbase}</script>"""

# ===================== 쓰기 =====================
for old in ["about", "projects"]:
    shutil.rmtree(ROOT / old, ignore_errors=True)

files = {
    "index.html": page(None, 0, None, home),
    "work/index.html": page("전체 작업", 1, "work", work, desc=f"{NAME}이 만든 도구와 탐구를 한곳에 모은 전체 작업 목록"),
    "engineering/compass/index.html": page("충곽 3년 나침반", 2, "work", compass, desc=WORKS[1]["summary"]),
    "engineering/planner/index.html": page("수행평가 플래너", 2, "work", planner, desc=WORKS[2]["summary"]),
    "engineering/blueprint/index.html": page("충곽 블루프린트 만든 과정", 2, "work", blueprint, desc=WORKS[0]["summary"]),
    "research/index.html": page("탐구 전시", 1, "research", research, desc=f"{NAME}의 탐구 {len(R)}건을 물리, 화학, 생명과학, 지구과학, 수학, 정보, 공학으로 나눠 정리한 전시"),
    "archive/index.html": page("자료실", 1, "archive", archive, desc="발표와 수업에서 안내한 자료를 자료 코드로 찾아 내려받는 곳"),
    "progress/index.html": page("한 일과 할 일", 1, "progress", progress, desc=f"{NAME}이 끝낸 일, 지금 하는 일과 앞으로 할 일"),
    "rules/index.html": page("게시 원칙", 1, None, rules, desc="이 사이트에 탐구 자료를 올릴 때 지키는 기준: 팀원 동의, 저작권, 개인정보"),
    "404.html": page("페이지 없음", -1, None, notfound),
}
import re
for r in R:
    files[f"research/{r['id']}/index.html"] = page(re.sub(r"&amp;", "&", r["title"]).replace("&", "&amp;"), 2, "research", exhibit_page(r), desc=re.sub(r"<[^>]+>", "", r["summary"]))
shutil.rmtree(ROOT / "research/example", ignore_errors=True)
for rel, html in files.items():
    p = ROOT / rel
    p.parent.mkdir(parents=True, exist_ok=True)
    _m = re.match(r"research/([^/]+)/index\.html", rel)
    _r = next((x for x in R if _m and x["id"] == _m.group(1)), None)
    _og = (f"assets/img/research/{_r['id']}/{_r['figs'][0][0]}" if _r and _r.get("figs") else "assets/og.png")
    html = html.replace('<meta property="og:type" content="website">', f'<meta property="og:type" content="website">\n<meta property="og:image" content="https://audals420-ui.github.io/{_og}">\n<meta name="twitter:card" content="summary_large_image">', 1)
    p.write_text(html, encoding="utf-8")
(ROOT / "t/example").mkdir(parents=True, exist_ok=True)
(ROOT / "t/example/index.html").write_text(t_example, encoding="utf-8")
(ROOT / "files").mkdir(exist_ok=True)
(ROOT / "files/.gitkeep").write_text("", encoding="utf-8")
(ROOT / "apps/compass").mkdir(parents=True, exist_ok=True)
(ROOT / "apps/planner/index.html").write_text(planner_app, encoding="utf-8")
urls = ["", "work/", "research/", "archive/", "progress/", "rules/", "apps/blueprint/", "apps/stairs-sim/", "apps/elbow-impact/"] + [k[:-10] for k in files if k.count("/") == 2]
(ROOT / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "".join(f"  <url><loc>https://audals420-ui.github.io/{u}</loc></url>\n" for u in urls) + "</urlset>\n", encoding="utf-8")
(ROOT / "robots.txt").write_text("User-agent: *\nAllow: /\nSitemap: https://audals420-ui.github.io/sitemap.xml\n", encoding="utf-8")
print("built", len(files) + 2, "pages")
