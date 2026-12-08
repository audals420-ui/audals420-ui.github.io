/* 실제 측정 자료로 그리는 그림. <div class="dv" data-dv="이름" data-src="json 경로"> 안의 canvas에 그린다. */
(function () {
  "use strict";
  var TAU = Math.PI * 2;
  function colors() { var s = getComputedStyle(document.documentElement), g = function (n) { return s.getPropertyValue(n).trim(); }; return { ink: g("--ink"), red: g("--red"), muted: g("--muted"), rule: g("--rule"), panel: g("--panel"), paper: g("--paper") }; }
  function txt(c, s, x, y, col, size, align, weight) { c.fillStyle = col; c.font = (weight || "400") + " " + (size || 12) + "px 'IBM Plex Mono', monospace"; c.textAlign = align || "left"; c.fillText(s, x, y); }
  function line(c, x1, y1, x2, y2) { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); }
  function dot(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
  function setup(cv) { var d = window.devicePixelRatio || 1, w = cv.clientWidth, h = cv.clientHeight; if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); } var c = cv.getContext("2d"); c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h); c.globalAlpha = 1; c.setLineDash([]); return { c: c, w: w, h: h }; }
  function frame(c, x, y, w, h, C, xt, yt, xl, yl) {
    c.strokeStyle = C.rule; c.lineWidth = 1;
    (yt || []).forEach(function (t) { line(c, x, t[0], x + w, t[0]); txt(c, t[1], x - 8, t[0] + 4, C.muted, 11, "right"); });
    (xt || []).forEach(function (t) { line(c, t[0], y + h, t[0], y + h + 4); txt(c, t[1], t[0], y + h + 17, C.muted, 11, "center"); });
    c.strokeStyle = C.ink; line(c, x, y, x, y + h); line(c, x, y + h, x + w, y + h);
    if (xl) txt(c, xl, x + w, y + h + 34, C.muted, 11, "right"); if (yl) txt(c, yl, x, y - 10, C.muted, 11);
  }
  function pearson(a, b) { var n = a.length, sa = 0, sb = 0, i; for (i = 0; i < n; i++) { sa += a[i]; sb += b[i]; } var ma = sa / n, mb = sb / n, sab = 0, saa = 0, sbb = 0; for (i = 0; i < n; i++) { sab += (a[i] - ma) * (b[i] - mb); saa += (a[i] - ma) * (a[i] - ma); sbb += (b[i] - mb) * (b[i] - mb); } return { r: sab / Math.sqrt(saa * sbb), slope: sab / saa, ma: ma, mb: mb }; }
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var V = {};

  /* ---------- 시과: 본실험 41회 낙하의 실제 궤적 ---------- */
  V.samara = function (box, cv, D) {
    var st = { wind: 4, t0: performance.now(), play: !reduce };
    var JC = function (C) { return { "유지": C.ink, "회전": C.ink, "붕괴": C.red, "진입 실패": C.muted, "회전 안 함": C.muted }; };
    var xs = [], ys = [], tmax = 0; D.drops.forEach(function (d) { d.p.forEach(function (p) { xs.push(p[1]); ys.push(p[2]); tmax = Math.max(tmax, p[0]); }); });
    var xmin = Math.min.apply(null, xs), xmax = Math.max.apply(null, xs), ymax = Math.max.apply(null, ys);
    function draw(now) {
      var s = setup(cv), c = s.c, w = s.w, h = s.h, C = colors(), jc = JC(C);
      var sel = D.drops.filter(function (d) { return d.wind === st.wind; });
      var gx = 56, gy = 30, gh = h - 82, gw = w > 560 ? w * 0.5 : w - gx - 20;
      var X = function (v) { return gx + (v - xmin) / (xmax - xmin) * gw; }, Y = function (v) { return gy + v / ymax * gh; };
      var xt = [], yt = []; for (var a = Math.ceil(xmin * 10) / 10; a <= xmax; a += 0.1) xt.push([X(a), a.toFixed(1)]); for (var b = 0; b <= ymax; b += 0.2) yt.push([Y(b), b.toFixed(1)]);
      frame(c, gx, gy, gw, gh, C, xt, yt, "옆 이동 [m] (바람 방향 +)", "낙하 거리 [m]");
      var dur = (tmax + 0.25) * 9000, tt = st.play ? ((now - st.t0) % dur) / 9000 : tmax;
      sel.forEach(function (d) {
        var col = jc[d.j] || C.muted, last = null; c.strokeStyle = col; c.lineWidth = d.j === "유지" || d.j === "회전" ? 2 : 1.3; c.globalAlpha = d.j === "진입 실패" || d.j === "회전 안 함" ? 0.55 : 1;
        if (d.j === "붕괴") c.setLineDash([5, 3]);
        c.beginPath(); d.p.forEach(function (p, i) { if (p[0] > tt) return; if (i && last) c.lineTo(X(p[1]), Y(p[2])); else c.moveTo(X(p[1]), Y(p[2])); last = p; }); c.stroke(); c.setLineDash([]);
        if (last) { c.fillStyle = col; dot(c, X(last[1]), Y(last[2]), 4); txt(c, String(d.s), X(last[1]) + 7, Y(last[2]) + 4, col, 11); } c.globalAlpha = 1;
      });
      txt(c, "t = " + Math.round(Math.min(tt, tmax) * 1000) + " ms", gx + gw - 6, gy + gh - 10, C.ink, 12, "right");
      // 오른쪽: 판정 집계
      var px = gx + gw + 40, pw = w - px - 16; if (pw > 150) {
        txt(c, (st.wind === 0 ? "무풍" : "횡풍 " + st.wind + " m/s") + " · 낙하 " + sel.length + "회", px, gy + 4, C.ink, 13, "left", "600");
        var order = st.wind === 0 ? ["회전", "진입 실패"] : ["유지", "붕괴", "진입 실패", "회전 안 함"], y = gy + 34;
        order.forEach(function (j) { var n = sel.filter(function (d) { return d.j === j; }).length; c.fillStyle = jc[j]; c.globalAlpha = j === "진입 실패" || j === "회전 안 함" ? 0.55 : 1; c.fillRect(px, y, n / Math.max(1, sel.length) * pw, 16); c.globalAlpha = 1; txt(c, j + "  " + n, px, y + 32, C.muted, 12); y += 50; });
        txt(c, "선 끝의 숫자는 시편 번호", px, h - 40, C.muted, 11);
        txt(c, "화면 1초 ≈ 실제 0.11초 · 가로축은 확대", px, h - 24, C.muted, 11);
      }
    }
    box.querySelectorAll("[data-wind]").forEach(function (b) { b.addEventListener("click", function () { st.wind = +b.getAttribute("data-wind"); st.t0 = performance.now(); box.querySelectorAll("[data-wind]").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); }); }); });
    return { draw: draw, anim: true, st: st };
  };

  /* ---------- 봉지과자: 콘칩 녹음의 실제 스펙트럼 ---------- */
  V.snack = function (box, cv, D) {
    var on = { "0": true, "50": true, "100": true };
    function draw() {
      var s = setup(cv), c = s.c, w = s.w, h = s.h, C = colors(), col = { "0": C.muted, "50": C.red, "100": C.ink };
      var gx = 56, gy = 30, gw = w - gx - 20, gh = h * 0.56, lo = Math.log(60), hi = Math.log(20000);
      var X = function (f) { return gx + (Math.log(f) - lo) / (hi - lo) * gw; }, Y = function (db) { return gy + (-db) / 80 * gh; };
      frame(c, gx, gy, gw, gh, C, [100, 300, 1000, 3000, 10000].map(function (f) { return [X(f), f >= 1000 ? f / 1000 + "k" : String(f)]; }), [0, -20, -40, -60, -80].map(function (d) { return [Y(d), String(d)]; }), "주파수 [Hz]", "세기 [dB, 각 녹음의 최댓값 기준]");
      ["0", "50", "100"].forEach(function (k) { if (!on[k]) return; c.strokeStyle = col[k]; c.lineWidth = k === "50" ? 2 : 1.5; c.beginPath(); D[k].spec.forEach(function (p, i) { var y = Y(Math.max(-80, p[1])); if (i) c.lineTo(X(p[0]), y); else c.moveTo(X(p[0]), y); }); c.stroke(); });
      // 파형 포락선
      var ey = gy + gh + 56, eh = (h - ey - 10) / 3;
      ["0", "50", "100"].forEach(function (k, i) { var env = D[k].env, y0 = ey + i * eh + eh / 2, m = 0.12; c.strokeStyle = col[k]; c.globalAlpha = on[k] ? 1 : 0.2; c.lineWidth = 1; c.beginPath(); for (var j = 0; j < env.length; j++) { var x = gx + j / env.length * gw, a = Math.min(1, env[j] / m) * eh * 0.46; c.moveTo(x, y0 - a); c.lineTo(x, y0 + a); } c.stroke(); c.globalAlpha = 1; txt(c, k, gx - 8, y0 + 4, col[k], 11, "right"); });
    }
    box.querySelectorAll("[data-k]").forEach(function (b) { b.addEventListener("click", function () { var k = b.getAttribute("data-k"); on[k] = !on[k]; b.setAttribute("aria-pressed", on[k] ? "true" : "false"); draw(); }); });
    return { draw: draw };
  };

  /* ---------- 3D프린터: 실제 녹음 스펙트럼과 배경 소음 빼기 ---------- */
  V.printer = function (box, cv, D) {
    var st = { sub: false, on: { normal: true, spaghetti: true, line: true } };
    var NM = { normal: "정상 출력", spaghetti: "스파게티", line: "줄(층간 갈라짐)", noise: "배경 소음" };
    function val(k, i) { var L = D[k][i][1]; if (!st.sub) return L; var P = Math.pow(10, L / 10) - Math.pow(10, D.noise[i][1] / 10); return 10 * Math.log10(Math.max(P, 1e-10)); }
    function draw() {
      var s = setup(cv), c = s.c, w = s.w, h = s.h, C = colors(), col = { normal: C.ink, spaghetti: C.red, line: C.muted, noise: C.rule };
      var gx = 56, gy = 30, gw = w - gx - 20, gh = h - 92, lo = Math.log(40), hi = Math.log(20000), top = -20, bot = -100;
      var X = function (f) { return gx + (Math.log(f) - lo) / (hi - lo) * gw; }, Y = function (db) { return gy + (top - Math.max(bot, Math.min(top, db))) / (top - bot) * gh; };
      frame(c, gx, gy, gw, gh, C, [100, 300, 1000, 3000, 10000].map(function (f) { return [X(f), f >= 1000 ? f / 1000 + "k" : String(f)]; }), [-20, -40, -60, -80, -100].map(function (d) { return [Y(d), String(d)]; }), "주파수 [Hz]", st.sub ? "배경 소음을 뺀 세기 [dB]" : "세기 [dB]");
      var keys = ["noise", "line", "normal", "spaghetti"];
      keys.forEach(function (k) { if (k === "noise" ? st.sub : !st.on[k]) return; c.strokeStyle = col[k]; c.lineWidth = k === "noise" ? 1 : 1.6; if (k === "line") c.setLineDash([5, 3]); c.beginPath(); D[k].forEach(function (p, i) { var y = Y(k === "noise" ? p[1] : val(k, i)); if (i) c.lineTo(X(p[0]), y); else c.moveTo(X(p[0]), y); }); c.stroke(); c.setLineDash([]); });
      var lx = gx + 12, ly = gy + gh - 12; keys.slice().reverse().forEach(function (k, i) { if (k === "noise" && st.sub) return; c.strokeStyle = col[k]; c.lineWidth = 2; if (k === "line") c.setLineDash([5, 3]); line(c, lx, ly - i * 16 - 4, lx + 22, ly - i * 16 - 4); c.setLineDash([]); txt(c, NM[k], lx + 30, ly - i * 16, C.muted, 11); });
    }
    box.querySelectorAll("[data-k]").forEach(function (b) { b.addEventListener("click", function () { var k = b.getAttribute("data-k"); st.on[k] = !st.on[k]; b.setAttribute("aria-pressed", st.on[k] ? "true" : "false"); draw(); }); });
    var sb = box.querySelector("[data-sub]"); if (sb) sb.addEventListener("click", function () { st.sub = !st.sub; sb.setAttribute("aria-pressed", st.sub ? "true" : "false"); draw(); });
    return { draw: draw };
  };

  /* ---------- 엘니뇨: ONI와 청주 관측값, 달마다의 상관 ---------- */
  V.elnino = function (box, cv, D) {
    var st = { m: 11, v: 3, t0: performance.now(), auto: !reduce };
    var M = D.m.map(function (r) { return { y: +r[0].slice(0, 4), mo: +r[0].slice(5, 7), oni: r[1], p: r[3], t: r[4] }; }).filter(function (r) { return r.oni !== null && r.p !== null && r.t !== null; });
    function series(mo, key) {
      var rows = M.filter(function (r) { return r.mo === mo; }), vals = rows.map(function (r) { return r[key]; }), yrs = rows.map(function (r) { return r.y; });
      if (key === "t") { var tr = pearson(yrs, vals); vals = vals.map(function (v, i) { return v - (tr.mb + tr.slope * (yrs[i] - tr.ma)); }); }
      else { var mean = vals.reduce(function (a, b) { return a + b; }, 0) / vals.length; vals = vals.map(function (v) { return v - mean; }); }
      return { x: rows.map(function (r) { return r.oni; }), y: vals, yrs: yrs };
    }
    var rAll = { p: [], t: [] }; for (var mo = 1; mo <= 12; mo++) { ["p", "t"].forEach(function (k) { var s = series(mo, k); rAll[k].push(pearson(s.x, s.y).r); }); }
    function draw(now) {
      if (st.auto) { var mm = Math.floor((now - st.t0) / 2200) % 12 + 1; if (mm !== st.m) { st.m = mm; sync(); } }
      var s = setup(cv), c = s.c, w = s.w, h = s.h, C = colors(), key = st.v === 3 ? "p" : "t";
      // 위: ONI 시계열
      var gx = 56, gy = 26, gw = w - gx - 20, gh = h * 0.2, y0 = gy + gh / 2, X = function (i) { return gx + i / (M.length - 1) * gw; };
      c.strokeStyle = C.rule; line(c, gx, y0, gx + gw, y0);
      M.forEach(function (r, i) { c.fillStyle = r.oni >= 0.5 ? C.red : r.oni <= -0.5 ? C.ink : C.rule; c.fillRect(X(i), r.oni >= 0 ? y0 - r.oni / 2.8 * gh / 2 : y0, Math.max(1, gw / M.length), Math.abs(r.oni) / 2.8 * gh / 2); if (r.mo === st.m) { c.fillStyle = C.ink; c.globalAlpha = 0.5; c.fillRect(X(i), gy + gh + 2, 1.5, 4); c.globalAlpha = 1; } });
      for (var yr = 1970; yr <= 2020; yr += 10) { var idx = M.findIndex(function (r) { return r.y === yr && r.mo === 1; }); txt(c, String(yr), X(idx), gy + gh + 20, C.muted, 11, "center"); }
      txt(c, "ONI 지수 1967~2026 (빨강: 엘니뇨, 검정: 라니냐)", gx, gy - 8, C.muted, 11);
      // 아래 왼쪽: 산점도
      var sy = gy + gh + 56, sh = h - sy - 44, sw = gw < 520 ? gw : Math.min(gw * 0.52, 520), d = series(st.m, key), pr = pearson(d.x, d.y);
      var ymax = Math.max.apply(null, d.y.map(Math.abs)) * 1.1, SX = function (v) { return gx + (v + 2.8) / 5.6 * sw; }, SY = function (v) { return sy + sh / 2 - v / ymax * sh / 2; };
      frame(c, gx, sy, sw, sh, C, [-2, -1, 0, 1, 2].map(function (v) { return [SX(v), String(v)]; }), [-1, 0, 1].map(function (v) { return [SY(v * ymax / 1.1), (v * ymax / 1.1).toFixed(key === "p" ? 0 : 1)]; }), "ONI", st.m + "월 " + (key === "p" ? "강수량 편차 [mm]" : "기온 편차 [℃, 추세 제거]"));
      c.fillStyle = C.ink; c.globalAlpha = 0.75; d.x.forEach(function (x, i) { dot(c, SX(x), SY(d.y[i]), 3); }); c.globalAlpha = 1;
      c.strokeStyle = C.red; c.lineWidth = 2; line(c, SX(-2.6), SY(pr.mb + pr.slope * (-2.6 - pr.ma)), SX(2.6), SY(pr.mb + pr.slope * (2.6 - pr.ma)));
      txt(c, "r = " + pr.r.toFixed(2) + "  (n = " + d.x.length + ")", gx + sw - 8, sy + 16, C.red, 13, "right", "600");
      // 아래 오른쪽: 달별 r
      var bx = gx + sw + 56, bw = w - bx - 20; if (bw > 160) {
        var bh = sh, bw1 = bw / 12, BY = function (v) { return sy + bh / 2 - v / 0.5 * bh / 2; };
        c.strokeStyle = C.rule; [-0.4, -0.2, 0, 0.2, 0.4].forEach(function (v) { line(c, bx, BY(v), bx + bw, BY(v)); txt(c, v.toFixed(1), bx - 6, BY(v) + 4, C.muted, 10, "right"); });
        rAll[key].forEach(function (r, i) { c.fillStyle = i + 1 === st.m ? C.red : C.ink; c.globalAlpha = i + 1 === st.m ? 1 : 0.6; c.fillRect(bx + i * bw1 + 3, r >= 0 ? BY(r) : BY(0), bw1 - 6, Math.abs(BY(r) - BY(0))); c.globalAlpha = 1; txt(c, String(i + 1), bx + i * bw1 + bw1 / 2, sy + bh + 17, i + 1 === st.m ? C.red : C.muted, 11, "center"); });
        txt(c, "달마다의 상관계수 r", bx, sy - 10, C.muted, 11); txt(c, "월", bx + bw, sy + bh + 34, C.muted, 11, "right");
      }
    }
    function sync() { box.querySelectorAll("[data-m]").forEach(function (x) { x.setAttribute("aria-pressed", +x.getAttribute("data-m") === st.m ? "true" : "false"); }); }
    box.querySelectorAll("[data-m]").forEach(function (b) { b.addEventListener("click", function () { st.m = +b.getAttribute("data-m"); st.auto = false; sync(); }); });
    box.querySelectorAll("[data-v]").forEach(function (b) { b.addEventListener("click", function () { st.v = +b.getAttribute("data-v"); box.querySelectorAll("[data-v]").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); }); }); });
    sync(); return { draw: draw, anim: true };
  };

  /* ---------- 상지 통계: 통계청 자료의 집단별 비율 ---------- */
  V.upperlimb = function (box, cv, D) {
    var st = { cat: "연령별", t0: performance.now() };
    function draw(now) {
      var s = setup(cv), c = s.c, w = s.w, h = s.h, C = colors(), u = reduce ? 1 : Math.min(1, (now - st.t0) / 700); u = 1 - Math.pow(1 - u, 3);
      var rows = D.filter(function (r) { return r[0] === st.cat; }).slice(); if (st.cat !== "연령별" && st.cat !== "주당 근로시간별" && st.cat !== "사업장 규모별" && st.cat !== "교육수준별") rows.sort(function (a, b) { return b[3] - a[3]; });
      var all = D.filter(function (r) { return r[0] === "전체"; })[0][3], gx = Math.min(250, w * 0.36), gy = 18, gw = w - gx - 60, rh = Math.min(46, (h - gy - 30) / rows.length), mx = 60;
      rows.forEach(function (r, i) { var y = gy + i * rh; c.fillStyle = r[3] === Math.max.apply(null, rows.map(function (q) { return q[3]; })) ? C.red : C.ink; c.globalAlpha = c.fillStyle === C.red ? 1 : 0.8; c.fillRect(gx, y + 3, r[3] / mx * gw * u, rh - 7); c.globalAlpha = 1; var name = r[1].length > 20 ? r[1].slice(0, 19) + "…" : r[1]; txt(c, name, gx - 10, y + rh / 2 + 4, C.ink, 12, "right"); txt(c, (r[3] * u).toFixed(1) + "%", gx + r[3] / mx * gw * u + 6, y + rh / 2 + 4, C.muted, 11); });
      var ax = gx + all / mx * gw; c.strokeStyle = C.muted; c.setLineDash([4, 4]); line(c, ax, gy, ax, gy + rows.length * rh); c.setLineDash([]); txt(c, "전체 " + all + "%", ax + 4, gy + rows.length * rh + 14, C.muted, 11);
    }
    box.querySelectorAll("[data-cat]").forEach(function (b) { b.addEventListener("click", function () { st.cat = b.getAttribute("data-cat"); st.t0 = performance.now(); box.querySelectorAll("[data-cat]").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); }); }); });
    return { draw: draw, anim: true };
  };

  /* ---------- 학생 성적 요인: 공개 자료 6,607명의 두 변수 관계 ---------- */
  V.students = function (box, cv, D) {
    var NM = { Hours_Studied: "주당 공부 시간 [시간]", Sleep_Hours: "수면 시간 [시간]", Attendance: "출석률 [%]", Previous_Scores: "이전 성적 [점]", Exam_Score: "시험 점수 [점]" }, st = { x: "Hours_Studied", y: "Sleep_Hours" };
    function col(k) { return k === "Exam_Score" ? D.y : D.x[k]; }
    function draw() {
      var s = setup(cv), c = s.c, w = s.w, h = s.h, C = colors(), X = col(st.x), Y = col(st.y), n = X.length, i;
      var x0 = Math.min.apply(null, X), x1 = Math.max.apply(null, X), y0 = Math.min.apply(null, Y), y1 = Math.max.apply(null, Y), gx = 60, gy = 30, gw = w - gx - 24, gh = h - gy - 58;
      var SX = function (v) { return gx + 14 + (v - x0) / (x1 - x0) * (gw - 28); }, SY = function (v) { return gy + gh - 14 - (v - y0) / (y1 - y0) * (gh - 28); };
      var xt = [], yt = [], sx = Math.max(1, Math.round((x1 - x0) / 8)), sy = Math.max(1, Math.round((y1 - y0) / 6));
      for (i = Math.ceil(x0 / sx) * sx; i <= x1; i += sx) xt.push([SX(i), String(i)]); for (i = Math.ceil(y0 / sy) * sy; i <= y1; i += sy) yt.push([SY(i), String(i)]);
      frame(c, gx, gy, gw, gh, C, xt, yt, NM[st.x], NM[st.y]);
      var cnt = {}, mx = 0; for (i = 0; i < n; i++) { var k = X[i] + "," + Y[i]; cnt[k] = (cnt[k] || 0) + 1; if (cnt[k] > mx) mx = cnt[k]; }
      var rmax = Math.max(3, Math.min(13, Math.min((gw - 28) / (x1 - x0), (gh - 28) / (y1 - y0)) * 0.55));
      c.fillStyle = C.ink; Object.keys(cnt).forEach(function (k) { var p = k.split(","), f = cnt[k] / mx; c.globalAlpha = 0.18 + 0.6 * Math.sqrt(f); dot(c, SX(+p[0]), SY(+p[1]), Math.max(1.2, rmax * Math.sqrt(f))); }); c.globalAlpha = 1;
      var pr = pearson(X, Y); c.strokeStyle = C.red; c.lineWidth = 2; line(c, SX(x0), SY(pr.mb + pr.slope * (x0 - pr.ma)), SX(x1), SY(pr.mb + pr.slope * (x1 - pr.ma)));
      txt(c, "r = " + pr.r.toFixed(2) + "  (n = " + n.toLocaleString() + ") · 점이 클수록 학생이 많다", gx + gw, gy - 10, C.red, 12, "right", "600");
    }
    box.querySelectorAll("[data-x]").forEach(function (b) { b.addEventListener("click", function () { st.x = b.getAttribute("data-x"); box.querySelectorAll("[data-x]").forEach(function (q) { q.setAttribute("aria-pressed", q === b ? "true" : "false"); }); draw(); }); });
    box.querySelectorAll("[data-y]").forEach(function (b) { b.addEventListener("click", function () { st.y = b.getAttribute("data-y"); box.querySelectorAll("[data-y]").forEach(function (q) { q.setAttribute("aria-pressed", q === b ? "true" : "false"); }); draw(); }); });
    return { draw: draw };
  };

  Array.prototype.forEach.call(document.querySelectorAll(".dv[data-dv]"), function (box) {
    var cv = box.querySelector("canvas"), make = V[box.getAttribute("data-dv")]; if (!cv || !make) return;
    fetch(box.getAttribute("data-src")).then(function (r) { return r.json(); }).then(function (D) {
      var v = make(box, cv, D), vis = true, raf = 0;
      function loop(now) { v.draw(now); if (v.anim && vis && !reduce) raf = requestAnimationFrame(loop); }
      function kick() { cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); }
      if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { vis = es[0].isIntersecting; if (vis) kick(); }).observe(cv); else kick();
      window.addEventListener("resize", kick); box.addEventListener("click", function () { setTimeout(kick, 0); });
    }).catch(function () { box.querySelector(".dv-msg").textContent = "자료를 불러오지 못했습니다. 새로고침해 주세요."; });
  });
})();
