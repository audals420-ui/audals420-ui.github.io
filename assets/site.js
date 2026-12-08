/* 박명민 홈페이지 공통 스크립트 */
(function () {
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function token(n) { return getComputedStyle(document.documentElement).getPropertyValue(n).trim(); }

  /* ---------- 모바일 메뉴 ---------- */
  var btn = document.querySelector(".menu-btn");
  var overlay = document.getElementById("overlay");
  if (btn && overlay) {
    var closeBtn = overlay.querySelector(".o-close");
    function open() { overlay.hidden = false; btn.setAttribute("aria-expanded", "true"); document.body.style.overflow = "hidden"; closeBtn.focus(); }
    function close() { overlay.hidden = true; btn.setAttribute("aria-expanded", "false"); document.body.style.overflow = ""; btn.focus(); }
    btn.addEventListener("click", open);
    closeBtn.addEventListener("click", close);
    overlay.addEventListener("click", function (e) { if (e.target.closest("a")) { overlay.hidden = true; document.body.style.overflow = ""; } });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !overlay.hidden) close(); });
  }

  /* ---------- 히어로 역할 문구 ---------- */
  var role = document.querySelector("[data-roles]");
  if (role && !reduce) {
    var list = role.getAttribute("data-roles").split("|"), i = 0;
    role.style.transition = "opacity 0.2s";
    setInterval(function () {
      i = (i + 1) % list.length;
      role.style.opacity = "0";
      setTimeout(function () { role.textContent = list[i]; role.style.opacity = "1"; }, 200);
    }, 2600);
  }

  /* ---------- 히어로 도면: 돌아가는 스퍼 기어 (등각 투상) ---------- */
  var cv = document.getElementById("gear");
  if (cv) {
    var ctx = cv.getContext("2d");
    var N = 16, RO = 1, RR = 0.8, RH = 0.26, T = 0.3;
    // 기어 윤곽 (2D)
    var prof = [];
    for (var k = 0; k < N; k++) {
      var a = (2 * Math.PI * k) / N, p = (2 * Math.PI) / N;
      [[0, RR], [0.18, RR], [0.32, RO], [0.58, RO], [0.72, RR]].forEach(function (q) {
        prof.push([Math.cos(a + q[0] * p) * q[1], Math.sin(a + q[0] * p) * q[1], q[1] === RO]);
      });
    }
    var hub = [];
    for (var h = 0; h <= 48; h++) { var b = (2 * Math.PI * h) / 48; hub.push([Math.cos(b) * RH, Math.sin(b) * RH]); }

    var tilt = 1.0, yaw = -0.55;
    function proj(x, y, z, rot) {
      var c = Math.cos(rot), s = Math.sin(rot);
      var X = x * c - y * s, Y = x * s + y * c, Z = z;
      // x축 기울이기
      var y1 = Y * Math.cos(tilt) - Z * Math.sin(tilt), z1 = Y * Math.sin(tilt) + Z * Math.cos(tilt);
      // y축 돌리기
      var x2 = X * Math.cos(yaw) + z1 * Math.sin(yaw);
      return [x2, y1];
    }
    function size() {
      var d = window.devicePixelRatio || 1;
      cv.width = Math.round(cv.clientWidth * d); cv.height = Math.round(cv.clientHeight * d);
      ctx.setTransform(d, 0, 0, d, 0, 0);
    }
    var t0 = performance.now();
    function draw(now) {
      var w = cv.clientWidth, H = cv.clientHeight;
      if (!w) return;
      var rot = reduce ? 0.3 : (now - t0) / 1000 * 0.35;
      var ink = token("--ink"), red = token("--red"), rule = token("--rule");
      var sc = Math.min(w, H) * 0.36, cx = w / 2, cy = H / 2 + 6;
      ctx.clearRect(0, 0, w, H);
      function P(x, y, z) { var q = proj(x, y, z, rot); return [cx + q[0] * sc, cy + q[1] * sc]; }
      function poly(pts, z, close) {
        ctx.beginPath();
        pts.forEach(function (q, j) { var r = P(q[0], q[1], z); if (j) ctx.lineTo(r[0], r[1]); else ctx.moveTo(r[0], r[1]); });
        if (close) ctx.closePath();
        ctx.stroke();
      }
      // 중심선 (일점쇄선)
      ctx.save();
      ctx.strokeStyle = red; ctx.lineWidth = 1; ctx.setLineDash([14, 4, 2, 4]);
      var e = 1.25;
      [[[-e, 0], [e, 0]], [[0, -e], [0, e]]].forEach(function (ln) {
        var a1 = P(ln[0][0], ln[0][1], T / 2), a2 = P(ln[1][0], ln[1][1], T / 2);
        ctx.beginPath(); ctx.moveTo(a1[0], a1[1]); ctx.lineTo(a2[0], a2[1]); ctx.stroke();
      });
      var ax1 = P(0, 0, -T * 2.2), ax2 = P(0, 0, T * 2.2);
      ctx.beginPath(); ctx.moveTo(ax1[0], ax1[1]); ctx.lineTo(ax2[0], ax2[1]); ctx.stroke();
      ctx.restore();
      // 뒷면 · 옆선
      ctx.strokeStyle = rule; ctx.lineWidth = 1;
      poly(prof, -T / 2, true); poly(hub, -T / 2, true);
      ctx.beginPath();
      prof.forEach(function (q) { var a1 = P(q[0], q[1], T / 2), a2 = P(q[0], q[1], -T / 2); ctx.moveTo(a1[0], a1[1]); ctx.lineTo(a2[0], a2[1]); });
      ctx.stroke();
      // 앞면
      ctx.strokeStyle = ink; ctx.lineWidth = 1.5;
      poly(prof, T / 2, true); poly(hub, T / 2, true);
      // 피치원 (가는 선)
      ctx.strokeStyle = rule; ctx.lineWidth = 1; ctx.setLineDash([3, 4]);
      var pc = []; for (var m = 0; m <= 64; m++) { var g = (2 * Math.PI * m) / 64; pc.push([Math.cos(g) * 0.9, Math.sin(g) * 0.9]); }
      poly(pc, T / 2, true); ctx.setLineDash([]);
      // 표시 이(빨강)
      ctx.strokeStyle = red; ctx.lineWidth = 2;
      poly(prof.slice(1, 5), T / 2, false);
    }
    function loop(now) { draw(now); if (!reduce) requestAnimationFrame(loop); }
    size();
    window.addEventListener("resize", function () { size(); draw(performance.now()); });
    if (reduce) draw(performance.now()); else requestAnimationFrame(loop);
  }


  /* ---------- 전체 작업: 분야 거르기 · 보기 전환 ---------- */
  var grid = document.getElementById("works");
  if (grid) {
    var cards = Array.prototype.slice.call(document.querySelectorAll("[data-cat]"));
    var empty = document.getElementById("w-empty");
    function setPressed(sel, btn) { document.querySelectorAll(sel).forEach(function (b) { b.setAttribute("aria-pressed", b === btn ? "true" : "false"); }); }
    document.querySelectorAll("[data-filter]").forEach(function (b) {
      b.addEventListener("click", function () {
        var f = b.getAttribute("data-filter"), shown = 0;
        cards.forEach(function (c) { var on = f === "ALL" || c.getAttribute("data-cat") === f; c.hidden = !on; if (on) shown++; });
        setPressed("[data-filter]", b);
      });
    });
    function setView(v) {
      grid.classList.toggle("list", v === "list");
      setPressed("[data-view]", document.querySelector('[data-view="' + v + '"]'));
      try { localStorage.setItem("works-view", v); } catch (e) {}
    }
    document.querySelectorAll("[data-view]").forEach(function (b) { b.addEventListener("click", function () { setView(b.getAttribute("data-view")); }); });
    try { var v = localStorage.getItem("works-view"); if (v === "list") setView("list"); } catch (e) {}
  }


  /* ---------- 상세 페이지: 지금 읽는 섹션을 목차에 표시 ---------- */
  var tocLinks = Array.prototype.slice.call(document.querySelectorAll(".toc a[href^='#']"));
  if (tocLinks.length && "IntersectionObserver" in window) {
    var map = {};
    tocLinks.forEach(function (a) { map[a.getAttribute("href").slice(1)] = a; });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { tocLinks.forEach(function (a) { a.classList.remove("on"); }); if (map[e.target.id]) map[e.target.id].classList.add("on"); }
      });
    }, { rootMargin: "-20% 0px -70% 0px" });
    Object.keys(map).forEach(function (id) { var el = document.getElementById(id); if (el) io.observe(el); });
  }


  /* ---------- 보고서 전문: 원문 / 각주 해설 전환, 펼치기 ---------- */
  document.querySelectorAll("[data-report]").forEach(function (box) {
    box.querySelectorAll("[data-rmode]").forEach(function (b) {
      b.addEventListener("click", function () {
        var on = b.getAttribute("data-rmode") === "notes";
        box.classList.toggle("notes", on);
        box.querySelectorAll("[data-rmode]").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      });
    });
    var ex = box.querySelector("[data-rexpand]");
    ex.addEventListener("click", function () { var o = box.classList.toggle("open"); ex.textContent = o ? "접기" : "전체 펼치기"; if (!o) box.scrollIntoView(); });
  });

  /* ---------- 자료실: 자료 코드로 이동 (/t/코드/) ---------- */
  var form = document.getElementById("lookup");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var input = document.getElementById("code");
      var msg = document.getElementById("lookup-msg");
      var code = input.value.trim().toLowerCase();
      if (!/^[a-z0-9-]+$/.test(code)) {
        msg.textContent = "자료 코드는 영문 소문자, 숫자, 하이픈(-)으로만 이루어져 있습니다.";
        input.focus();
        return;
      }
      location.href = "../t/" + code + "/";
    });
  }
})();

/* 탐구 목록: 상태 · 실제 자료 · 검색어로 걸러 보기 */
(function () {
  var box = document.querySelector(".rfilter"); if (!box) return;
  var rows = Array.prototype.slice.call(document.querySelectorAll(".subj .r-row")), q = document.getElementById("rsearch"), cnt = document.getElementById("rcount"), mode = "all";
  function apply() {
    var term = (q && q.value || "").trim().toLowerCase(), n = 0;
    rows.forEach(function (r) { var ok = (mode === "all" || (mode === "real" ? r.getAttribute("data-real") === "1" : r.getAttribute("data-st") === mode)) && (!term || r.textContent.toLowerCase().indexOf(term) >= 0); r.hidden = !ok; if (ok) n++; });
    Array.prototype.forEach.call(document.querySelectorAll("section.subj"), function (s) { s.hidden = !s.querySelector(".r-row:not([hidden])"); });
    if (cnt) cnt.textContent = (mode === "all" && !term) ? "" : n + "건을 보여 주고 있습니다.";
  }
  box.addEventListener("click", function (e) { var b = e.target.closest("[data-rf]"); if (!b) return; mode = b.getAttribute("data-rf"); Array.prototype.forEach.call(box.querySelectorAll("[data-rf]"), function (x) { var on = x === b; x.classList.toggle("on", on); x.setAttribute("aria-pressed", on ? "true" : "false"); }); apply(); });
  if (q) q.addEventListener("input", apply);
})();
