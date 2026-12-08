/* 탐구 전시용 원리 애니메이션. <canvas class="anim" data-anim="이름">에 그린다.
   각 함수는 (c, w, h, t, C) = (2D 컨텍스트, 너비, 높이, 시간(초), 색) 을 받는다.
   실제 측정 자료가 아니라 원리를 보여 주는 그림이다. */
(function () {
  "use strict";
  var TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, exp = Math.exp;
  function rnd(i) { var x = sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
  function line(c, x1, y1, x2, y2) { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); }
  function dot(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
  function ring(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); }
  function txt(c, s, x, y, col, size, align) { c.fillStyle = col; c.font = (size || 12) + "px 'IBM Plex Mono', monospace"; c.textAlign = align || "left"; c.fillText(s, x, y); }
  function axes(c, x, y, w, h, C) { c.strokeStyle = C.rule; c.lineWidth = 1; line(c, x, y, x, y + h); line(c, x, y + h, x + w, y + h); }
  function plot(c, f, x, y, w, h, n) { c.beginPath(); for (var i = 0; i <= n; i++) { var u = i / n, v = f(u); if (i) c.lineTo(x + u * w, y + h - v * h); else c.moveTo(x + u * w, y + h - v * h); } c.stroke(); }

  var A = {};

  /* 봉지과자: 흔들리는 조각과 스펙트럼 */
  A.snack = function (c, w, h, t, C) {
    var bx = w * 0.06, bw = w * 0.42, by = h * 0.18, bh = h * 0.64, sh = sin(t * TAU) * w * 0.02;
    c.strokeStyle = C.ink; c.lineWidth = 1.5; c.strokeRect(bx + sh, by, bw, bh);
    for (var i = 0; i < 46; i++) {
      var big = i < 12, r = big ? 9 : 3.5, px = bx + sh + r + rnd(i) * (bw - 2 * r) + sin(t * TAU + i) * (big ? 8 : 16);
      var py = by + bh - r - Math.abs(sin(t * TAU * (big ? 1 : 1.7) + i * 2.1)) * bh * (big ? 0.25 : 0.55) * rnd(i + 9);
      c.fillStyle = big ? C.ink : C.muted; dot(c, Math.max(bx + sh + r, Math.min(bx + sh + bw - r, px)), py, r);
    }
    var gx = w * 0.56, gw = w * 0.38, gy = h * 0.2, gh = h * 0.6; axes(c, gx, gy, gw, gh, C);
    for (var k = 0; k < 28; k++) {
      var amp = (0.25 + 0.75 * rnd(k + 3)) * (0.55 + 0.45 * Math.abs(sin(t * 3 + k * 0.9))) * exp(-k / 26);
      c.fillStyle = k % 7 === 2 ? C.red : C.ink; c.fillRect(gx + 4 + k * (gw - 8) / 28, gy + gh - amp * gh, (gw - 8) / 28 - 2, amp * gh);
    }
    txt(c, "흔들기 · 약 1초 주기", bx, by - 10, C.muted); txt(c, "주파수 성분", gx, gy - 10, C.muted);
  };

  /* 시과: 돌면서 떨어지는 씨앗 */
  A.samara = function (c, w, h, t, C) {
    var T = 6, u = (t % T) / T, x = w * 0.5 + sin(u * TAU) * w * 0.05 + u * w * 0.12, y = h * 0.08 + u * h * 0.8, a = t * 9;
    c.strokeStyle = C.rule; c.lineWidth = 1; c.beginPath();
    for (var i = 0; i < 60; i++) { var uu = u - i * 0.006; if (uu < 0) break; var yy = h * 0.08 + uu * h * 0.8, xx = w * 0.5 + sin(uu * TAU) * w * 0.05 + uu * w * 0.12 + cos(a - i * 0.5) * 46; if (i) c.lineTo(xx, yy); else c.moveTo(xx, yy); } c.stroke();
    var wx = cos(a) * 52, wy = sin(a) * 9;
    c.strokeStyle = C.ink; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + wx * 0.5, y + wy - 12, x + wx, y + wy); c.quadraticCurveTo(x + wx * 0.6, y + wy + 8, x, y); c.stroke();
    c.fillStyle = C.red; dot(c, x - cos(a) * 4, y, 5);
    c.strokeStyle = C.muted; c.lineWidth = 1;
    for (var k = 0; k < 5; k++) { var ay = h * (0.2 + k * 0.15), ax = w * 0.08 + ((t * 60 + k * 37) % (w * 0.2)); line(c, ax, ay, ax + 26, ay); line(c, ax + 26, ay, ax + 20, ay - 4); line(c, ax + 26, ay, ax + 20, ay + 4); }
    txt(c, "옆바람", w * 0.08, h * 0.12, C.muted); txt(c, "자동회전하며 낙하", w * 0.66, h * 0.5, C.muted);
  };

  /* 케라틴: CO2가 표면에 붙으며 농도가 떨어짐 (5000 → 약 2100 ppm) */
  A.keratin = function (c, w, h, t, C) {
    var T = 9, u = Math.min(1, (t % T) / 6), ppm = 2100 + 2900 * exp(-u * 4.2);
    var sy = h * 0.74; c.fillStyle = C.ink; c.fillRect(w * 0.05, sy, w * 0.52, h * 0.16);
    c.fillStyle = C.paper; for (var p = 0; p < 9; p++) dot(c, w * (0.09 + p * 0.057), sy + 4, 7);
    c.strokeStyle = C.red; c.lineWidth = 2; for (var q = 0; q < 9; q++) line(c, w * (0.118 + q * 0.057), sy, w * (0.118 + q * 0.057), sy - 12);
    for (var i = 0; i < 40; i++) {
      var stuck = rnd(i) < u * 0.6, x0 = w * (0.07 + rnd(i + 1) * 0.48), y0 = h * (0.1 + rnd(i + 2) * 0.5);
      var x = stuck ? w * (0.118 + (i % 9) * 0.057) : x0 + sin(t * 1.3 + i) * 14, y = stuck ? sy - 16 - (Math.floor(i / 9) % 2) * 9 : y0 + cos(t * 1.1 + i * 2) * 12;
      c.fillStyle = stuck ? C.red : C.muted; dot(c, x, y, 3.5);
    }
    var gx = w * 0.64, gw = w * 0.3, gy = h * 0.18, gh = h * 0.6; axes(c, gx, gy, gw, gh, C);
    c.strokeStyle = C.red; c.lineWidth = 2; c.beginPath(); for (var k = 0; k <= 50; k++) { var uu = k / 50 * u, v = (2100 + 2900 * exp(-uu * 4.2)) / 5500; if (k) c.lineTo(gx + uu * gw, gy + gh - v * gh); else c.moveTo(gx + uu * gw, gy + gh - v * gh); } c.stroke();
    txt(c, Math.round(ppm) + " ppm", gx + gw, gy - 10, C.ink, 16, "right"); txt(c, "챔버 CO₂ 농도", gx, gy - 10, C.muted); txt(c, "아민기 –NH₂", w * 0.05, sy - 34, C.red);
  };

  /* 태양전지: 광자가 들어와 전자가 흐름 */
  A.solar = function (c, w, h, t, C) {
    var L = ["투명 전극", "전자 수송층", "페로브스카이트", "정공 수송층", "전극"], x = w * 0.22, lw = w * 0.56, y = h * 0.2, lh = h * 0.12;
    for (var i = 0; i < 5; i++) { c.fillStyle = i === 2 ? C.ink : C.panel; c.strokeStyle = C.ink; c.lineWidth = 1; c.fillRect(x, y + i * lh, lw, lh); c.strokeRect(x, y + i * lh, lw, lh); txt(c, L[i], x + lw + 10, y + i * lh + lh * 0.62, C.muted); }
    for (var k = 0; k < 6; k++) {
      var u = ((t * 0.5 + k / 6) % 1), px = x + lw * (0.12 + k * 0.15);
      if (u < 0.5) { c.strokeStyle = C.red; c.lineWidth = 1.5; c.beginPath(); for (var s = 0; s < 14; s++) { var yy = y - 50 + u * 2 * (50 + lh * 2.5) - s * 3; c.lineTo(px + sin(s) * 4, yy); } c.stroke(); }
      else { var v = (u - 0.5) * 2; c.fillStyle = C.red; dot(c, px, y + lh * 2.5 - v * lh * 2.2, 4); c.strokeStyle = C.ink; ring(c, px + 10, y + lh * 2.5 + v * lh * 2.2, 4); }
    }
    txt(c, "빛", x, y - 56, C.red); txt(c, "● 전자   ○ 정공", x, y + lh * 5 + 26, C.muted);
  };

  /* 뉴런: LIF 모델의 막전위와 스파이크 */
  A.neuron = function (c, w, h, t, C) {
    var gx = w * 0.08, gw = w * 0.84, gy = h * 0.14, gh = h * 0.52; axes(c, gx, gy, gw, gh, C);
    var th = 0.72, v = 0, ref = 0, N = 400, t0 = t * 60, spikes = [];
    c.strokeStyle = C.rule; c.setLineDash([4, 4]); line(c, gx, gy + gh - th * gh, gx + gw, gy + gh - th * gh); c.setLineDash([]);
    c.strokeStyle = C.ink; c.lineWidth = 1.6; c.beginPath();
    for (var i = 0; i < N; i++) {
      var k = i + Math.floor(t0), I = 0.035 + 0.03 * sin(k * 0.013) + 0.012 * sin(k * 0.21), y;
      if (ref > 0) { ref--; v = 0; y = 0.05; } else { v += I - v * 0.03; y = v; if (v >= th) { y = 1; v = 0; ref = 9; spikes.push(i); } }
      var px = gx + i / N * gw, py = gy + gh - y * gh; if (i) c.lineTo(px, py); else c.moveTo(px, py);
    } c.stroke();
    c.strokeStyle = C.red; c.lineWidth = 2; spikes.forEach(function (s) { var px = gx + s / N * gw; line(c, px, h * 0.76, px, h * 0.88); });
    txt(c, "역치", gx + gw - 4, gy + gh - th * gh - 6, C.muted, 12, "right"); txt(c, "막전위", gx, gy - 8, C.muted); txt(c, "스파이크 (역치를 넘을 때만 신호)", gx, h * 0.95, C.red);
  };

  /* ACTN3: 유전자형별 힘-속도 곡선 */
  A.actn3 = function (c, w, h, t, C) {
    var gx = w * 0.12, gw = w * 0.62, gy = h * 0.14, gh = h * 0.66; axes(c, gx, gy, gw, gh, C);
    var v = 0.5 + 0.5 * sin(t * 0.7), cur = [[0.6, C.ink, "RR"], [0.42, C.muted, "RX"], [0.26, C.red, "XX"]];
    cur.forEach(function (q, i) {
      var f = function (u) { return (1 - u) / (1 + u / q[0]) * 0.95; };
      c.strokeStyle = q[1]; c.lineWidth = 2; plot(c, f, gx, gy, gw, gh, 60);
      c.fillStyle = q[1]; dot(c, gx + v * gw, gy + gh - f(v) * gh, 5); txt(c, q[2] + "형", gx + gw + 14, gy + 30 + i * 22, q[1], 13);
    });
    c.strokeStyle = C.rule; c.setLineDash([3, 4]); line(c, gx + v * gw, gy, gx + v * gw, gy + gh); c.setLineDash([]);
    txt(c, "힘", gx - 8, gy + 8, C.muted, 12, "right"); txt(c, "수축 속도 →", gx + gw, gy + gh + 20, C.muted, 12, "right"); txt(c, "빠를수록 유전자형 사이의 차이가 커진다", gx, gy - 8, C.muted);
  };

  /* 뎅기: 네 혈청형과 항체 */
  A.dengue = function (c, w, h, t, C) {
    var cx = w * 0.5, cy = h * 0.5, R = Math.min(w, h) * 0.3;
    for (var i = 0; i < 4; i++) {
      var a = i * TAU / 4 + t * 0.25, x = cx + cos(a) * R * 1.35, y = cy + sin(a) * R * 0.75, match = i === 0;
      c.strokeStyle = C.ink; c.lineWidth = 1.5; c.fillStyle = C.panel; c.beginPath(); c.arc(x, y, 26, 0, TAU); c.fill(); c.stroke();
      for (var s = 0; s < 10; s++) { var b = s * TAU / 10 + t; line(c, x + cos(b) * 26, y + sin(b) * 26, x + cos(b) * 33, y + sin(b) * 33); }
      txt(c, "DENV-" + (i + 1), x, y + 4, C.ink, 11, "center");
      var k = 0.5 + 0.5 * sin(t * 1.5 + i), ax = cx + (x - cx) * (0.25 + 0.45 * k), ay = cy + (y - cy) * (0.25 + 0.45 * k);
      c.strokeStyle = match ? C.ink : C.red; c.lineWidth = 2; line(c, ax, ay, ax - 7, ay - 9); line(c, ax, ay, ax + 7, ay - 9); line(c, ax, ay, ax, ay + 10);
    }
    txt(c, "DENV-1 항체", cx, cy + 4, C.muted, 12, "center"); txt(c, "검정: 맞는 혈청형   빨강: 다른 혈청형에는 오히려 감염을 도움 (ADE)", cx, h * 0.95, C.muted, 12, "center");
  };

  /* 미토콘드리아: 양성자 펌프와 ATP 합성 */
  A.mito = function (c, w, h, t, C) {
    var y = h * 0.5; c.fillStyle = C.ink; c.fillRect(w * 0.05, y - 8, w * 0.9, 16);
    txt(c, "막 사이 공간 (H⁺ 많음)", w * 0.05, y - 70, C.muted); txt(c, "기질", w * 0.05, y + 86, C.muted);
    for (var p = 0; p < 3; p++) { var px = w * (0.2 + p * 0.16); c.fillStyle = C.panel; c.strokeStyle = C.ink; c.lineWidth = 1.5; c.fillRect(px - 16, y - 22, 32, 44); c.strokeRect(px - 16, y - 22, 32, 44);
      for (var k = 0; k < 3; k++) { var u = (t * 0.6 + k / 3 + p * 0.2) % 1; c.fillStyle = C.red; dot(c, px, y + 50 - u * 100, 3.5); } }
    var ax = w * 0.76; c.strokeStyle = C.ink; c.fillStyle = C.panel; c.beginPath(); c.arc(ax, y + 34, 22, 0, TAU); c.fill(); c.stroke(); c.fillRect(ax - 9, y - 26, 18, 44); c.strokeRect(ax - 9, y - 26, 18, 44);
    for (var s = 0; s < 4; s++) { var a = t * 4 + s * TAU / 4; line(c, ax, y + 34, ax + cos(a) * 22, y + 34 + sin(a) * 22); }
    for (var j = 0; j < 3; j++) { var uu = (t * 0.8 + j / 3) % 1; c.fillStyle = C.red; dot(c, ax, y - 50 + uu * 70, 3.5); }
    var f = (t * 0.8) % 1; txt(c, "ATP", ax + 34 + f * 40, y + 40 + f * 20, C.red, 13); txt(c, "전자 전달계", w * 0.2, y + 50 + 30, C.muted); txt(c, "ATP 합성 효소", ax - 40, y - 40, C.muted);
  };

  /* 지질: 지층 단면과 망치 */
  A.geology = function (c, w, h, t, C) {
    var L = [["충적층", C.panel], ["청주 화강암", C.muted], ["문주리층 · 천매암", C.ink]], y0 = h * 0.3;
    c.fillStyle = L[2][1]; c.beginPath(); c.moveTo(w * 0.45, h * 0.9); c.lineTo(w * 0.62, y0 + 10); c.lineTo(w * 0.95, y0 - 40 + sin(t) * 2); c.lineTo(w * 0.95, h * 0.9); c.fill();
    c.fillStyle = L[1][1]; c.beginPath(); c.moveTo(w * 0.05, h * 0.9); c.lineTo(w * 0.05, y0 + 30); c.quadraticCurveTo(w * 0.3, y0 - 50, w * 0.62, y0 + 10); c.lineTo(w * 0.45, h * 0.9); c.fill();
    c.fillStyle = L[0][1]; c.strokeStyle = C.ink; c.lineWidth = 1; c.beginPath(); c.moveTo(w * 0.28, y0 + 4); c.quadraticCurveTo(w * 0.45, y0 + 50, w * 0.62, y0 + 10); c.quadraticCurveTo(w * 0.45, y0 + 4, w * 0.28, y0 + 4); c.fill(); c.stroke();
    c.strokeStyle = C.paper; for (var i = 0; i < 9; i++) line(c, w * (0.66 + i * 0.035), h * 0.9, w * (0.72 + i * 0.035), y0 - 10);
    txt(c, "청주 화강암", w * 0.12, h * 0.7, C.paper, 13); txt(c, "문주리층 · 천매암", w * 0.7, h * 0.8, C.paper, 13); txt(c, "충적층 (평야)", w * 0.36, y0 - 6, C.ink, 12);
    var sx = w * (0.1 + 0.8 * ((t * 0.08) % 1)); c.strokeStyle = C.red; c.lineWidth = 2; line(c, sx, y0 - 70, sx, y0 - 40); line(c, sx - 8, y0 - 70, sx + 8, y0 - 70); txt(c, "조사 지점", sx + 12, y0 - 60, C.red);
  };

  /* 엘니뇨: 태평양의 따뜻한 물이 동쪽으로 이동 */
  A.elnino = function (c, w, h, t, C) {
    var u = 0.5 + 0.5 * sin(t * 0.5), y = h * 0.42, x0 = w * 0.08, x1 = w * 0.92;
    c.fillStyle = C.ink; c.fillRect(x0, y, x1 - x0, h * 0.4);
    var wx = x0 + (x1 - x0) * (0.12 + 0.5 * u); c.fillStyle = C.red; c.beginPath(); c.ellipse(wx, y + 14, (x1 - x0) * 0.2, 26, 0, 0, TAU); c.fill();
    c.strokeStyle = C.muted; c.lineWidth = 1.5; var dir = u > 0.5 ? 1 : -1, len = 30 + 40 * Math.abs(u - 0.5) * 2;
    for (var i = 0; i < 4; i++) { var ax = w * (0.25 + i * 0.16), ay = y - 40; line(c, ax, ay, ax + dir * len, ay); line(c, ax + dir * len, ay, ax + dir * (len - 7), ay - 5); line(c, ax + dir * len, ay, ax + dir * (len - 7), ay + 5); }
    txt(c, "서태평양", x0, y - 70, C.muted); txt(c, "동태평양", x1, y - 70, C.muted, 12, "right"); txt(c, u > 0.5 ? "엘니뇨: 무역풍이 약해져 따뜻한 물이 동쪽으로" : "라니냐: 무역풍이 강해져 따뜻한 물이 서쪽으로", w * 0.5, h * 0.94, C.ink, 13, "center");
    txt(c, "ONI " + ((u - 0.5) * 4).toFixed(1), wx, y + 18, C.paper, 13, "center");
  };

  /* 지각확률지도: 격자 위 확률과 최단 경로 */
  A.tardy = function (c, w, h, t, C) {
    var nx = 24, ny = 10, cw = w * 0.88 / nx, ch = h * 0.6 / ny, ox = w * 0.06, oy = h * 0.14, br = 3 + 4 * (0.5 + 0.5 * sin(t * 0.4));
    for (var i = 0; i < nx; i++) for (var j = 0; j < ny; j++) {
      if ((j > 1 && j < 5 || j > 5 && j < 9) && i % 6 !== 5) continue;
      var d = (i + Math.abs(j - 5)) / (nx + 5), p = Math.max(0, Math.min(1, (d * 3.4 - (br - 2.6) / 4.4) * 1.2));
      c.globalAlpha = 0.12 + 0.88 * p; c.fillStyle = C.red; c.fillRect(ox + i * cw, oy + j * ch, cw - 1, ch - 1); c.globalAlpha = 1;
      c.strokeStyle = C.rule; c.lineWidth = 0.5; c.strokeRect(ox + i * cw, oy + j * ch, cw - 1, ch - 1);
    }
    var u = (t * 0.12) % 1, px = ox + u * (nx - 1) * cw + cw / 2, py = oy + 5 * ch + ch / 2;
    c.strokeStyle = C.ink; c.lineWidth = 2; line(c, ox + cw / 2, py, px, py); c.fillStyle = C.ink; dot(c, px, py, 5);
    txt(c, "쉬는 시간 " + br.toFixed(1) + "분", ox, oy - 10, C.ink, 14); txt(c, "칸이 진할수록 그 칸까지 가서 늦을 확률이 큼", ox, oy + ny * ch + 22, C.muted);
  };

  /* 텐던: 관절을 지날 때마다 줄어드는 장력 */
  A.tendon = function (c, w, h, t, C) {
    var th = (0.5 + 0.5 * sin(t * 0.8)) * Math.PI / 2, mu = 0.25, x = w * 0.1, y = h * 0.62, a = 0, L = w * 0.13, T = 1;
    c.lineCap = "round";
    for (var i = 0; i < 4; i++) {
      var nx = x + cos(a) * L, ny = y - sin(a) * L;
      c.strokeStyle = C.ink; c.lineWidth = 16; line(c, x, y, nx, ny);
      c.strokeStyle = C.red; c.lineWidth = 1 + 5 * T; line(c, x, y - 0, nx, ny);
      if (i < 3) { c.fillStyle = C.panel; c.strokeStyle = C.ink; c.lineWidth = 1.5; c.beginPath(); c.arc(nx, ny, 9, 0, TAU); c.fill(); c.stroke(); a += th; T *= exp(-mu * th); }
      x = nx; y = ny;
    }
    c.lineCap = "butt";
    var gx = w * 0.64, gy = h * 0.2, gh = h * 0.56, bw = w * 0.06; axes(c, gx, gy, w * 0.3, gh, C); T = 1;
    for (var k = 0; k < 4; k++) { c.fillStyle = k === 3 ? C.red : C.ink; c.fillRect(gx + 10 + k * (bw + 8), gy + gh - T * gh, bw, T * gh); txt(c, Math.round(T * 100) + "%", gx + 10 + k * (bw + 8) + bw / 2, gy + gh - T * gh - 6, C.ink, 11, "center"); T *= exp(-mu * th); }
    txt(c, "관절 꺾임각 " + Math.round(th * 180 / Math.PI) + "° · μ = 0.25", w * 0.08, h * 0.14, C.ink, 13); txt(c, "모터 쪽 → 손끝", gx, gy + gh + 20, C.muted);
  };

  /* 베버-페히너: 로그 곡선 */
  A.weber = function (c, w, h, t, C) {
    var gx = w * 0.12, gw = w * 0.76, gy = h * 0.14, gh = h * 0.64; axes(c, gx, gy, gw, gh, C);
    var f = function (u) { return Math.log(1 + u * 9) / Math.log(10); }, u = 0.5 + 0.5 * sin(t * 0.6);
    c.strokeStyle = C.ink; c.lineWidth = 2; plot(c, f, gx, gy, gw, gh, 80);
    var px = gx + u * gw, py = gy + gh - f(u) * gh, du = 0.1, dy = (f(Math.min(1, u + du)) - f(u)) * gh;
    c.fillStyle = C.red; dot(c, px, py, 6); c.strokeStyle = C.red; c.lineWidth = 1.5; line(c, px, py, px + du * gw, py); line(c, px + du * gw, py, px + du * gw, py - dy);
    txt(c, "+" + (dy / gh * 100).toFixed(1), px + du * gw + 6, py - dy / 2 + 4, C.red); txt(c, "만족 S", gx - 8, gy + 8, C.muted, 12, "right"); txt(c, "쓴 돈 I →", gx + gw, gy + gh + 20, C.muted, 12, "right");
    txt(c, "같은 만큼 더 써도 늘어나는 만족은 점점 줄어든다", gx, gy - 8, C.muted);
  };

  /* 월드컵: 움직이는 선수들의 보로노이 영역 */
  A.voronoi = function (c, w, h, t, C) {
    var ox = w * 0.08, oy = h * 0.1, fw = w * 0.84, fh = h * 0.74, P = [], s = 12;
    for (var i = 0; i < 14; i++) P.push([ox + fw * (0.5 + 0.42 * sin(t * (0.15 + rnd(i) * 0.25) + i * 1.9)), oy + fh * (0.5 + 0.42 * cos(t * (0.12 + rnd(i + 5) * 0.2) + i * 2.3)), i % 2]);
    var cnt = 0, tot = 0;
    for (var x = ox; x < ox + fw; x += s) for (var y = oy; y < oy + fh; y += s) {
      var b = 0, bd = 1e9; for (var k = 0; k < P.length; k++) { var d = (P[k][0] - x) * (P[k][0] - x) + (P[k][1] - y) * (P[k][1] - y); if (d < bd) { bd = d; b = k; } }
      tot++; if (P[b][2]) { cnt++; c.globalAlpha = 0.22; c.fillStyle = C.red; c.fillRect(x, y, s, s); c.globalAlpha = 1; }
    }
    c.strokeStyle = C.ink; c.lineWidth = 1.5; c.strokeRect(ox, oy, fw, fh); line(c, ox + fw / 2, oy, ox + fw / 2, oy + fh); ring(c, ox + fw / 2, oy + fh / 2, fh * 0.16);
    P.forEach(function (p) { c.fillStyle = p[2] ? C.red : C.ink; dot(c, p[0], p[1], 5); });
    txt(c, "공간 지배율  빨강 " + Math.round(cnt / tot * 100) + "% · 검정 " + (100 - Math.round(cnt / tot * 100)) + "%", ox, oy + fh + 22, C.ink, 13);
  };

  /* 데이터: 산점도와 추세선 */
  A.scatter = function (c, w, h, t, C) {
    var gx = w * 0.12, gw = w * 0.76, gy = h * 0.14, gh = h * 0.64; axes(c, gx, gy, gw, gh, C);
    var n = Math.floor(((t * 14) % 110)), sx = 0, sy = 0, sxx = 0, sxy = 0, m = Math.min(n, 80);
    for (var i = 0; i < m; i++) { var x = rnd(i), y = 0.5 - 0.08 * (x - 0.5) + (rnd(i + 50) - 0.5) * 0.6; c.fillStyle = C.ink; c.globalAlpha = 0.7; dot(c, gx + x * gw, gy + gh - y * gh, 3.5); c.globalAlpha = 1; sx += x; sy += y; sxx += x * x; sxy += x * y; }
    if (m > 3) { var b = (m * sxy - sx * sy) / (m * sxx - sx * sx), a = (sy - b * sx) / m; c.strokeStyle = C.red; c.lineWidth = 2; line(c, gx, gy + gh - a * gh, gx + gw, gy + gh - (a + b) * gh); txt(c, "n = " + m, gx + gw, gy - 8, C.muted, 12, "right"); }
    txt(c, "수면 시간", gx - 8, gy + 8, C.muted, 12, "right"); txt(c, "공부 시간 →", gx + gw, gy + gh + 20, C.muted, 12, "right"); txt(c, "점을 찍고 추세선을 긋는 과정 (예시 점)", gx, gy - 8, C.muted);
  };

  /* 통계: 막대가 자라고 순위가 정해짐 */
  A.bars = function (c, w, h, t, C) {
    var gx = w * 0.2, gw = w * 0.7, gy = h * 0.14, n = 7, bh = h * 0.08, u = Math.min(1, (t % 7) / 3);
    for (var i = 0; i < n; i++) { var v = (0.95 - i * 0.12) * u, y = gy + i * (bh + 6); c.fillStyle = i === 0 ? C.red : C.ink; c.globalAlpha = i === 0 ? 1 : 0.85 - i * 0.09; c.fillRect(gx, y, v * gw, bh); c.globalAlpha = 1; txt(c, "집단 " + String.fromCharCode(65 + i), gx - 10, y + bh * 0.65, C.muted, 12, "right"); }
    c.strokeStyle = C.rule; line(c, gx, gy - 6, gx, gy + n * (bh + 6));
    txt(c, "불편을 겪는 사람이 많은 집단부터 정렬 (예시 막대)", gx, gy + n * (bh + 6) + 20, C.muted);
  };

  /* 세 AI 토론 */
  A.debate = function (c, w, h, t, C) {
    var cx = w * 0.5, cy = h * 0.5, R = Math.min(w, h) * 0.3, N = ["모델 A", "모델 B", "모델 C"], P = [];
    for (var i = 0; i < 3; i++) P.push([cx + cos(-Math.PI / 2 + i * TAU / 3) * R * 1.5, cy + sin(-Math.PI / 2 + i * TAU / 3) * R]);
    c.strokeStyle = C.rule; c.lineWidth = 1; for (var k = 0; k < 3; k++) line(c, P[k][0], P[k][1], P[(k + 1) % 3][0], P[(k + 1) % 3][1]);
    var step = Math.floor(t * 0.7) % 3, u = (t * 0.7) % 1, a = P[step], b = P[(step + 1) % 3];
    c.fillStyle = C.red; dot(c, a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, 6);
    P.forEach(function (p, i) { c.fillStyle = C.panel; c.strokeStyle = i === step ? C.red : C.ink; c.lineWidth = 2; c.beginPath(); c.arc(p[0], p[1], 30, 0, TAU); c.fill(); c.stroke(); txt(c, N[i], p[0], p[1] + 4, C.ink, 11, "center"); });
    txt(c, "과제", cx, cy + 4, C.muted, 13, "center"); txt(c, ["의견 제시", "반박과 수정", "종합"][step], cx, h * 0.94, C.ink, 13, "center");
  };

  /* 3D프린터: 층을 쌓으며 소리를 감시 */
  A.printer = function (c, w, h, t, C) {
    var T = 10, u = (t % T) / T, bx = w * 0.08, bw = w * 0.36, by = h * 0.78, layers = Math.floor(u * 14), bad = u > 0.62;
    c.strokeStyle = C.ink; c.lineWidth = 1.5; line(c, bx - 10, by, bx + bw + 10, by);
    for (var i = 0; i < layers; i++) { c.fillStyle = C.ink; c.fillRect(bx + bw * 0.2, by - (i + 1) * 9, bw * 0.6, 7); }
    var nx = bad ? bx + bw * 0.5 : bx + bw * (0.2 + 0.6 * ((t * 1.3) % 1)), nyy = by - (layers + 1) * 9 - 12; c.fillStyle = C.muted; c.fillRect(nx - 7, nyy - 22, 14, 22); c.beginPath(); c.moveTo(nx - 7, nyy); c.lineTo(nx + 7, nyy); c.lineTo(nx, nyy + 10); c.fill();
    if (bad) { c.strokeStyle = C.red; c.lineWidth = 1.5; for (var s = 0; s < 5; s++) { c.beginPath(); c.moveTo(nx, nyy + 10); c.bezierCurveTo(nx + 30 * sin(s * 2.1), nyy + 20, nx - 40 * cos(s * 1.7), nyy - 10 - s * 6, nx + 50 * sin(s * 3 + 1), nyy + 6 - s * 4); c.stroke(); } }
    var gx = w * 0.54, gw = w * 0.4, gy = h * 0.18, gh = h * 0.5; axes(c, gx, gy, gw, gh, C);
    c.strokeStyle = C.rule; c.setLineDash([4, 4]); line(c, gx, gy + gh * 0.3, gx + gw, gy + gh * 0.3); c.setLineDash([]);
    c.strokeStyle = bad ? C.red : C.ink; c.lineWidth = 1.5; c.beginPath();
    for (var k = 0; k <= 80; k++) { var uu = k / 80 * u, e = 0.25 + 0.07 * sin(uu * 90) + (uu > 0.55 ? Math.min(0.5, (uu - 0.55) * 6) : 0); if (k) c.lineTo(gx + uu * gw, gy + gh - e * gh); else c.moveTo(gx + uu * gw, gy + gh - e * gh); } c.stroke();
    txt(c, "정상 소리와의 차이", gx, gy - 8, C.muted); txt(c, "기준", gx + gw, gy + gh * 0.3 - 6, C.muted, 12, "right"); txt(c, bad ? "이상 감지 → 출력 정지" : "정상 출력", gx, gy + gh + 26, bad ? C.red : C.ink, 14);
  };

  /* 캔위성: 바깥 구와 안쪽 본체가 반대로 회전 */
  A.cansat = function (c, w, h, t, C) {
    var cx = w * 0.3, cy = h * 0.52, R = Math.min(w * 0.22, h * 0.36), on = (t % 12) > 4, wo = on ? t * 2.2 : t * 0.6, err = on ? 60 * exp(-((t % 12) - 4) * 0.9) : 60 * sin(t * 0.6);
    c.strokeStyle = C.muted; c.lineWidth = 1; line(c, cx, cy - R - 40, cx, cy - R); line(c, cx, cy - R - 40, cx - 30, cy - R - 70); line(c, cx, cy - R - 40, cx + 30, cy - R - 70);
    c.strokeStyle = C.ink; c.lineWidth = 2; ring(c, cx, cy, R); c.lineWidth = 1;
    for (var i = 0; i < 12; i++) { var a = wo + i * TAU / 12; line(c, cx + cos(a) * R * 0.9, cy + sin(a) * R * 0.9, cx + cos(a) * R, cy + sin(a) * R); }
    var ai = err * Math.PI / 180; c.fillStyle = C.panel; c.strokeStyle = C.ink; c.lineWidth = 2; c.beginPath(); c.arc(cx, cy, R * 0.58, 0, TAU); c.fill(); c.stroke();
    c.strokeStyle = C.red; c.lineWidth = 3; line(c, cx, cy, cx + sin(ai) * R * 0.5, cy - cos(ai) * R * 0.5); c.strokeStyle = C.rule; c.lineWidth = 1; c.setLineDash([4, 4]); line(c, cx, cy, cx, cy - R * 0.56); c.setLineDash([]);
    var gx = w * 0.6, gw = w * 0.34, gy = h * 0.2, gh = h * 0.5; axes(c, gx, gy, gw, gh, C); c.strokeStyle = C.rule; line(c, gx, gy + gh / 2, gx + gw, gy + gh / 2);
    var tt = t % 12; c.strokeStyle = C.red; c.lineWidth = 2; c.beginPath(); for (var k = 0; k <= 90; k++) { var s = k / 90 * tt, e = s > 4 ? 60 * exp(-(s - 4) * 0.9) : 60 * sin((t - tt + s) * 0.6); var px = gx + s / 12 * gw, py = gy + gh / 2 - e / 90 * gh / 2; if (k) c.lineTo(px, py); else c.moveTo(px, py); } c.stroke();
    txt(c, on ? "PID 제어 켬" : "제어 없음", gx, gy - 10, on ? C.red : C.muted, 14); txt(c, "본체 방위 오차", gx, gy + gh + 20, C.muted); txt(c, "바깥 구(회전체)", cx, cy + R + 22, C.muted, 12, "center");
  };

  /* 짐벌: 받침이 기울어도 카메라는 수평 */
  A.gimbal = function (c, w, h, t, C) {
    var cx = w * 0.5, cy = h * 0.6, a = 0.35 * sin(t * 1.4) + 0.12 * sin(t * 3.7), e = 0.03 * sin(t * 9);
    c.save(); c.translate(cx, cy); c.rotate(a); c.fillStyle = C.ink; c.fillRect(-w * 0.2, 0, w * 0.4, 14); c.fillRect(-6, -70, 12, 70); c.restore();
    var px = cx + sin(a) * 70, py = cy - cos(a) * 70; c.save(); c.translate(px, py); c.rotate(e);
    c.fillStyle = C.panel; c.strokeStyle = C.red; c.lineWidth = 2; c.fillRect(-34, -22, 68, 44); c.strokeRect(-34, -22, 68, 44); ring(c, 0, 0, 12); c.restore();
    c.strokeStyle = C.rule; c.setLineDash([4, 4]); line(c, w * 0.15, py, w * 0.85, py); c.setLineDash([]);
    txt(c, "받침 기울기 " + (a * 57.3).toFixed(0) + "°", w * 0.12, h * 0.16, C.ink, 14); txt(c, "카메라 오차 " + (e * 57.3).toFixed(1) + "°", w * 0.12, h * 0.16 + 22, C.red, 14);
  };

  /* 짐볼: 매단 점을 움직여 흔들림을 줄임 */
  A.sway = function (c, w, h, t, C) {
    var T = 10, tt = t % T, on = tt > 4, L = h * 0.5, th = on ? 0.5 * cos(2.2 * 4) * exp(-(tt - 4) * 0.9) * cos((tt - 4) * 2.2) : 0.5 * cos(2.2 * tt), cart = on ? -th * 90 : 0;
    var x0 = w * 0.5 + cart, y0 = h * 0.14, bx = x0 + sin(th) * L, by = y0 + cos(th) * L;
    c.strokeStyle = C.ink; c.lineWidth = 2; line(c, w * 0.15, y0, w * 0.85, y0); c.fillStyle = C.ink; c.fillRect(x0 - 22, y0 - 10, 44, 16);
    c.lineWidth = 1.5; line(c, x0, y0, bx, by); c.fillStyle = C.panel; c.strokeStyle = C.red; c.lineWidth = 2; c.beginPath(); c.arc(bx, by, 28, 0, TAU); c.fill(); c.stroke();
    c.strokeStyle = C.muted; c.lineWidth = 1; c.setLineDash([3, 5]); line(c, w * 0.12, h * 0.9, bx, by); c.setLineDash([]); c.fillStyle = C.muted; c.fillRect(w * 0.08, h * 0.87, 22, 14);
    txt(c, on ? "PD 제어 켬: 매단 점이 움직여 흔들림을 줄임" : "제어 없음", w * 0.5, h * 0.96, on ? C.red : C.muted, 13, "center"); txt(c, "카메라", w * 0.08, h * 0.85, C.muted);
  };

  /* 3D펜: 속도가 바뀌어도 굵기를 일정하게 */
  A.pen = function (c, w, h, t, C) {
    var y1 = h * 0.32, y2 = h * 0.68, x0 = w * 0.08, x1 = w * 0.92, u = (t * 0.12) % 1, n = 160;
    function sp(x) { return Math.max(0.55, 1 + 0.45 * sin(x * 14) + 0.2 * sin(x * 37)); }
    for (var i = 0; i < n * u; i++) { var x = i / n, th = 5 / sp(x); c.fillStyle = C.muted; c.fillRect(x0 + x * (x1 - x0), y1 - th, (x1 - x0) / n + 1, th * 2); c.fillStyle = C.ink; c.fillRect(x0 + x * (x1 - x0), y2 - 5 - 0.5 * sin(x * 60), (x1 - x0) / n + 1, 10); }
    var px = x0 + u * (x1 - x0); c.fillStyle = C.red; [y1, y2].forEach(function (y) { c.beginPath(); c.moveTo(px, y - 8); c.lineTo(px - 8, y - 34); c.lineTo(px + 8, y - 34); c.fill(); });
    txt(c, "제어 없음: 빨리 움직이면 가늘어짐", x0, y1 - 44, C.muted); txt(c, "굵기 제어: 압출량을 속도에 맞춤", x0, y2 - 44, C.ink); txt(c, "손 속도 " + sp(u).toFixed(1) + "×", x1, h * 0.94, C.red, 13, "right");
  };

  /* 라이다: 돌면서 주변을 점으로 */
  A.lidar = function (c, w, h, t, C) {
    var cx = w * 0.5, cy = h * 0.52, S = Math.min(w * 0.4, h * 0.42), a = t * 2.4;
    function wall(b) { var cb = Math.abs(cos(b)), sb = Math.abs(sin(b)), r = Math.min(1.5 / (cb + 1e-6), 1 / (sb + 1e-6)); var bx = cos(b) * 0.9 - 0.6, by = sin(b) * 0.9 + 0.3; return r; }
    c.strokeStyle = C.rule; c.lineWidth = 1; c.strokeRect(cx - 1.5 * S, cy - S, 3 * S, 2 * S);
    for (var i = 0; i < 120; i++) { var b = a - i * 0.045, age = i / 120, r = wall(b) * S; c.globalAlpha = 1 - age; c.fillStyle = C.ink; dot(c, cx + cos(b) * r, cy + sin(b) * r, 2.5); } c.globalAlpha = 1;
    var r0 = wall(a) * S; c.strokeStyle = C.red; c.lineWidth = 1.5; line(c, cx, cy, cx + cos(a) * r0, cy + sin(a) * r0); c.fillStyle = C.red; dot(c, cx + cos(a) * r0, cy + sin(a) * r0, 4);
    c.fillStyle = C.ink; dot(c, cx, cy, 8); txt(c, "각도 " + Math.round((((a % TAU) + TAU) % TAU) * 57.3) + "° · 거리 " + (wall(a) * 2).toFixed(2) + " m", w * 0.06, h * 0.1, C.ink, 13);
  };

  /* 팔꿈치: 충격 때 전달되는 힘 (강체와 유연 관절) */
  A.impact = function (c, w, h, t, C) {
    var gx = w * 0.12, gw = w * 0.78, gy = h * 0.14, gh = h * 0.64, u = Math.min(1, (t % 6) / 3.5); axes(c, gx, gy, gw, gh, C);
    var f1 = function (x) { return x < 0.08 ? 0 : 0.95 * exp(-Math.pow((x - 0.14) / 0.035, 2)) + 0.25 * exp(-(x - 0.14) * 9) * Math.abs(sin((x - 0.14) * 60)) * (x > 0.14); };
    var f2 = function (x) { return x < 0.08 ? 0 : 0.3 * exp(-Math.pow((x - 0.3) / 0.14, 2)); };
    [[f1, C.red, "강체 관절"], [f2, C.ink, "유연 요소(SMA · STF)"]].forEach(function (q, i) { c.strokeStyle = q[1]; c.lineWidth = 2; c.beginPath(); for (var k = 0; k <= 200 * u; k++) { var x = k / 200, y = q[0](x); if (k) c.lineTo(gx + x * gw, gy + gh - y * gh); else c.moveTo(gx + x * gw, gy + gh - y * gh); } c.stroke(); txt(c, q[2], gx + gw * 0.62, gy + 24 + i * 22, q[1], 13); });
    txt(c, "사람 팔에 전달되는 힘", gx, gy - 8, C.muted); txt(c, "시간 →", gx + gw, gy + gh + 20, C.muted, 12, "right");
  };

  /* 풍동: 날개 주위 흐름 */
  A.wind = function (c, w, h, t, C) {
    var cx = w * 0.45, cy = h * 0.5, ch = w * 0.3;
    c.strokeStyle = C.muted; c.lineWidth = 1;
    for (var i = 0; i < 11; i++) { var y0 = h * (0.14 + i * 0.072); c.beginPath(); for (var x = w * 0.04; x < w * 0.96; x += 6) { var dx = (x - cx) / ch, dy = (y0 - cy) / ch, g = exp(-dx * dx * 2.2) , y = y0 + (dy >= -0.02 ? -1 : 1) * g * 26 * exp(-Math.abs(dy) * 3.5) - g * 8; var ph = ((x - t * 90 - i * 23) % 40 + 40) % 40; if (ph < 26) c.lineTo(x, y); else c.moveTo(x, y); } c.stroke(); }
    c.fillStyle = C.ink; c.beginPath(); c.moveTo(cx - ch / 2, cy); c.bezierCurveTo(cx - ch / 2, cy - 34, cx + ch * 0.1, cy - 30, cx + ch / 2, cy + 6); c.bezierCurveTo(cx + ch * 0.1, cy + 10, cx - ch / 2, cy + 14, cx - ch / 2, cy); c.fill();
    c.strokeStyle = C.red; c.lineWidth = 2; line(c, w * 0.86, cy - 50, w * 0.86, cy + 50); line(c, w * 0.86, cy, w * 0.94, cy);
    txt(c, "피토관", w * 0.86, cy - 58, C.red, 12, "center"); txt(c, "연기 흐름 + 압력 자료 → AI가 해석", w * 0.06, h * 0.94, C.muted);
  };

  /* NiTi: 온도에 따른 산화막 성장 (포물선 법칙) */
  A.oxide = function (c, w, h, t, C) {
    var gx = w * 0.12, gw = w * 0.5, gy = h * 0.14, gh = h * 0.64, u = Math.min(1, (t % 8) / 5); axes(c, gx, gy, gw, gh, C);
    [[0.06, C.ink, "500 ℃"], [0.9, C.red, "600 ℃"]].forEach(function (q, i) { c.strokeStyle = q[1]; c.lineWidth = 2; c.beginPath(); for (var k = 0; k <= 100 * u; k++) { var x = k / 100, y = Math.min(1, Math.sqrt(q[0] * x)); if (k) c.lineTo(gx + x * gw, gy + gh - y * gh); else c.moveTo(gx + x * gw, gy + gh - y * gh); } c.stroke(); txt(c, q[2], gx + gw + 8, gy + gh - Math.min(1, Math.sqrt(q[0] * u)) * gh + 4, q[1], 13); });
    var sx = w * 0.74, sw = w * 0.2, sy = h * 0.3, th = Math.sqrt(0.9 * u) * 40;
    c.fillStyle = C.muted; c.fillRect(sx, sy + 40, sw, h * 0.3); c.fillStyle = C.red; c.fillRect(sx, sy + 40 - th, sw, th);
    txt(c, "TiO₂ 막", sx, sy + 30 - th, C.red); txt(c, "NiTi", sx + sw / 2, sy + 40 + h * 0.16, C.paper, 13, "center"); txt(c, "산화막 두께", gx, gy - 8, C.muted); txt(c, "가열 시간 →", gx + gw, gy + gh + 20, C.muted, 12, "right");
  };

  /* 형상기억합금: 구부렸다가 가열하면 돌아옴 */
  A.sma = function (c, w, h, t, C) {
    var T = 9, tt = t % T, bend = tt < 3 ? tt / 3 : tt < 5 ? 1 : tt < 7.5 ? 1 - (tt - 5) / 2.5 : 0, hot = tt >= 5 && tt < 8, x0 = w * 0.15, x1 = w * 0.85, y = h * 0.5;
    c.strokeStyle = hot ? C.red : C.ink; c.lineWidth = 5; c.lineCap = "round"; c.beginPath(); for (var i = 0; i <= 60; i++) { var u = i / 60, yy = y + bend * sin(u * TAU * 2) * h * 0.2 * u; if (i) c.lineTo(x0 + u * (x1 - x0), yy); else c.moveTo(x0 + u * (x1 - x0), yy); } c.stroke(); c.lineCap = "butt";
    if (hot) { c.strokeStyle = C.red; c.lineWidth = 1.5; for (var k = 0; k < 6; k++) { var fx = w * (0.22 + k * 0.11), fy = h * 0.86 - ((t * 60 + k * 17) % 40); line(c, fx, fy, fx + 4 * sin(t * 6 + k), fy - 14); } }
    txt(c, tt < 3 ? "낮은 온도: 구부림 (마르텐사이트)" : tt < 5 ? "구부러진 채 유지" : tt < 8 ? "가열: 원래 모양으로 (오스테나이트)" : "모양 회복", w * 0.5, h * 0.14, hot ? C.red : C.ink, 14, "center");
  };

  /* 일성정시의: 북극성 둘레를 도는 별로 시각 재기 */
  A.stardial = function (c, w, h, t, C) {
    var cx = w * 0.5, cy = h * 0.52, R = Math.min(w, h) * 0.36, a = t * 0.25;
    c.strokeStyle = C.ink; c.lineWidth = 2; ring(c, cx, cy, R); c.lineWidth = 1; ring(c, cx, cy, R * 0.82);
    for (var i = 0; i < 12; i++) { var b = i * TAU / 12 - Math.PI / 2; line(c, cx + cos(b) * R * 0.82, cy + sin(b) * R * 0.82, cx + cos(b) * R, cy + sin(b) * R); txt(c, "자축인묘진사오미신유술해"[i], cx + cos(b + TAU / 24) * R * 0.91, cy + sin(b + TAU / 24) * R * 0.91 + 4, C.muted, 12, "center"); }
    c.fillStyle = C.red; dot(c, cx, cy, 4); txt(c, "북극", cx + 8, cy - 8, C.red);
    for (var s = 0; s < 7; s++) { var r = R * (0.3 + rnd(s) * 0.4), d = a + rnd(s + 3) * 1.2; c.fillStyle = C.ink; dot(c, cx + cos(d) * r, cy + sin(d) * r, 2.5); }
    c.strokeStyle = C.red; c.lineWidth = 1.5; line(c, cx, cy, cx + cos(a + 0.6) * R, cy + sin(a + 0.6) * R);
    txt(c, "별이 북극 둘레를 도는 각도로 밤 시각을 읽는다", cx, h * 0.97, C.muted, 12, "center");
  };

  /* 파인만 도형 */
  A.feynman = function (c, w, h, t, C) {
    var u = Math.min(1, (t % 7) / 4), x1 = w * 0.36, x2 = w * 0.64, y = h * 0.5, d = h * 0.28;
    function seg(ax, ay, bx, by, p) { if (p <= 0) return; p = Math.min(1, p); c.strokeStyle = C.ink; c.lineWidth = 2; line(c, ax, ay, ax + (bx - ax) * p, ay + (by - ay) * p); }
    seg(x1 - d, y - d, x1, y, u * 4); seg(x1, y, x1 - d, y + d, u * 4 - 1); seg(x2, y, x2 + d, y - d, u * 4 - 2); seg(x2 + d, y + d, x2, y, u * 4 - 2);
    var p = Math.max(0, Math.min(1, u * 4 - 3)); c.strokeStyle = C.red; c.lineWidth = 2; c.beginPath(); for (var i = 0; i <= 80 * p; i++) { var x = x1 + (x2 - x1) * i / 80, yy = y + sin(i / 80 * TAU * 5 + t * 4) * 9; if (i) c.lineTo(x, yy); else c.moveTo(x, yy); } c.stroke();
    c.fillStyle = C.ink; dot(c, x1, y, 4); if (u > 0.5) dot(c, x2, y, 4);
    txt(c, "e⁻", x1 - d - 18, y - d, C.ink, 14); txt(c, "e⁻", x1 - d - 18, y + d + 6, C.ink, 14); txt(c, "γ", (x1 + x2) / 2, y - 18, C.red, 16, "center"); txt(c, "파인만 도형: 두 전자가 광자를 주고받는다", w * 0.5, h * 0.94, C.muted, 12, "center");
  };

  /* ---------- 실행 ---------- */

  /* ================= 문헌 조사 탐구용: 단계가 보이는 애니메이션 (v2) ================= */
  function ease(u) { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); }
  function seg(u, a, b) { return Math.max(0, Math.min(1, (u - a) / (b - a))); }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function btxt(c, s, x, y, col, size, align) { c.fillStyle = col; c.font = "600 " + (size || 12) + "px Pretendard, 'IBM Plex Mono', sans-serif"; c.textAlign = align || "left"; c.fillText(s, x, y); }
  function rrect(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function steps(c, w, h, C, list, idx) {
    var y = h - 16, narrow = w < 560;
    if (narrow) { btxt(c, (idx + 1) + "/" + list.length + "  " + list[idx], 14, y, C.ink, 12); return; }
    var x = 16; list.forEach(function (s, k) { var on = k === idx, label = (k + 1) + " " + s; c.font = "600 12px Pretendard, 'IBM Plex Mono', sans-serif"; var tw = c.measureText(label).width + 20;
      c.fillStyle = on ? C.ink : C.panel; c.strokeStyle = on ? C.ink : C.rule; rrect(c, x, y - 15, tw, 22, 11); c.fill(); c.stroke(); btxt(c, label, x + 9, y, on ? C.paper : C.muted, 12); x += tw + 6; });
  }
  function wavy(c, x1, y1, x2, y2, n, a, ph) { var dx = x2 - x1, dy = y2 - y1, L = Math.sqrt(dx * dx + dy * dy), nx = -dy / L, ny = dx / L; c.beginPath(); for (var k = 0; k <= 40; k++) { var u = k / 40, o = sin(u * n * TAU + (ph || 0)) * a * sin(u * Math.PI); var px = x1 + dx * u + nx * o, py = y1 + dy * u + ny * o; if (k) c.lineTo(px, py); else c.moveTo(px, py); } c.stroke(); }

  /* 페로브스카이트 태양전지: 빛 → 전자·정공 쌍 → 서로 다른 층으로 분리 → 바깥 회로 */
  A.solar = function (c, w, h, t, C) {
    var x0 = w * 0.08, sw = w * 0.46, y0 = h * 0.16, lh = (h * 0.62) / 5, names = w < 560 ? ["투명 전극", "전자 수송", "빛 흡수층", "정공 수송", "금속 전극"] : ["투명 전극 (FTO)", "전자 수송층", "페로브스카이트 (빛 흡수)", "정공 수송층", "금속 전극"];
    for (var k = 0; k < 5; k++) { c.fillStyle = k === 2 ? C.ink : C.panel; c.globalAlpha = k === 2 ? 0.9 : 1; c.fillRect(x0, y0 + k * lh, sw, lh); c.globalAlpha = 1; c.strokeStyle = C.ink; c.lineWidth = 1; c.strokeRect(x0, y0 + k * lh, sw, lh); txt(c, names[k], x0 + sw + 12, y0 + k * lh + lh / 2 + 4, k === 2 ? C.ink : C.muted, 11); }
    var T = 4.2, N = 4, stage = 0, cur = 0;
    for (var i = 0; i < N; i++) {
      var u = ((t + i * T / N) % T) / T, px = x0 + sw * (0.16 + 0.22 * i), ym = y0 + 2.5 * lh;
      if (u < 0.3) { var v = u / 0.3; c.strokeStyle = C.red; c.lineWidth = 1.6; wavy(c, px + 26 * (1 - v) - 26, y0 - h * 0.14 + (ym - y0 + h * 0.14) * v - 26, px, y0 - h * 0.14 + (ym - y0 + h * 0.14) * v, 2.5, 4, -t * 12); if (i === 0) stage = 0; }
      else if (u < 0.42) { var f = (u - 0.3) / 0.12; c.strokeStyle = C.red; c.lineWidth = 2; c.globalAlpha = 1 - f; ring(c, px, ym, 4 + f * 16); c.globalAlpha = 1; c.fillStyle = C.red; dot(c, px - 5, ym, 4); c.strokeStyle = C.paper; c.lineWidth = 1.6; ring(c, px + 5, ym, 4); if (i === 0) stage = 1; }
      else { var g = ease((u - 0.42) / 0.5), ey = lerp(ym, y0 + lh * 0.5, g), hy = lerp(ym, y0 + lh * 4.5, g); c.fillStyle = C.red; dot(c, px - 5, ey, 4); c.strokeStyle = ey > y0 + 2 * lh && hy < y0 + 3 * lh ? C.paper : C.ink; c.lineWidth = 1.6; ring(c, px + 5, hy, 4); if (i === 0) stage = g < 1 ? 2 : 3; if (g > 0.9) cur += 1; }
    }
    // 바깥 회로
    var rx = w < 560 ? w * 0.93 : Math.min(w * 0.93, x0 + sw + w * 0.36), ty = y0 + lh * 0.5, by = y0 + lh * 4.5, lx = x0 - w * 0.04;
    c.strokeStyle = C.ink; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x0, ty); c.lineTo(lx, ty); c.lineTo(lx, y0 - h * 0.07); c.lineTo(rx, y0 - h * 0.07); c.lineTo(rx, y0 + 5 * lh + h * 0.07); c.lineTo(lx, y0 + 5 * lh + h * 0.07); c.lineTo(lx, by); c.lineTo(x0, by); c.stroke();
    var path = [[x0, ty], [lx, ty], [lx, y0 - h * 0.07], [rx, y0 - h * 0.07], [rx, y0 + 5 * lh + h * 0.07], [lx, y0 + 5 * lh + h * 0.07], [lx, by], [x0, by]], len = [0], tot = 0, q;
    for (q = 1; q < path.length; q++) { tot += Math.abs(path[q][0] - path[q - 1][0]) + Math.abs(path[q][1] - path[q - 1][1]); len.push(tot); }
    for (var e = 0; e < 9; e++) { var d = ((t * 0.12 + e / 9) % 1) * tot; for (q = 1; q < path.length; q++) if (d <= len[q]) { var uu = (d - len[q - 1]) / (len[q] - len[q - 1]); c.fillStyle = C.red; dot(c, lerp(path[q - 1][0], path[q][0], uu), lerp(path[q - 1][1], path[q][1], uu), 2.6); break; } }
    var my = y0 + 2.5 * lh, glow = 0.55 + 0.45 * sin(t * 5); c.fillStyle = C.panel; c.strokeStyle = C.ink; rrect(c, rx - 17, my - 17, 34, 34, 17); c.fill(); c.stroke(); c.strokeStyle = C.red; c.globalAlpha = glow; c.lineWidth = 2; line(c, rx - 7, my + 6, rx - 2, my - 7); line(c, rx - 2, my - 7, rx + 3, my + 6); line(c, rx + 3, my + 6, rx + 8, my - 7); c.globalAlpha = 1;
    txt(c, "빛", x0, y0 - h * 0.1, C.red, 12); txt(c, "부하", rx, my + 34, C.muted, 11, "center");
    c.fillStyle = C.red; dot(c, x0 + 6, h - 44, 4); txt(c, "전자", x0 + 16, h - 40, C.muted, 11); c.strokeStyle = C.ink; c.lineWidth = 1.6; ring(c, x0 + 64, h - 44, 4); txt(c, "정공", x0 + 74, h - 40, C.muted, 11);
    steps(c, w, h, C, ["빛 흡수", "전자·정공 쌍 생성", "층마다 갈라져 이동", "바깥 회로로 전류"], stage);
  };

  /* 뎅기: 첫 감염의 항체가 다른 혈청형의 두 번째 감염을 돕는 현상(ADE) */
  A.dengue = function (c, w, h, t, C) {
    function virus(x, y, r, n, col) { c.strokeStyle = col; c.fillStyle = C.panel; c.lineWidth = 1.5; for (var k = 0; k < 12; k++) { var a = k / 12 * TAU + t * 0.5; line(c, x + cos(a) * r, y + sin(a) * r, x + cos(a) * (r + 5), y + sin(a) * (r + 5)); } c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.stroke(); txt(c, String(n), x, y + 4, col, 12, "center"); }
    function ab(x, y, a, col, s) { s = s || 1; c.save(); c.translate(x, y); c.rotate(a); c.strokeStyle = col; c.lineWidth = 2.2; line(c, 0, 0, 0, 11 * s); line(c, 0, 0, -6 * s, -8 * s); line(c, 0, 0, 6 * s, -8 * s); c.restore(); }
    var T = 14, u = (t % T) / T, mid = w / 2, cy = h * 0.46, narrow = w < 560, stage;
    c.strokeStyle = C.rule; c.setLineDash([4, 4]); line(c, mid, h * 0.08, mid, h * 0.82); c.setLineDash([]);
    btxt(c, "첫 감염 · 1형", 16, h * 0.1, C.ink, 13); btxt(c, "두 번째 감염 · 2형", mid + 16, h * 0.1, C.ink, 13);
    // 왼쪽: 꼭 맞는 항체가 바이러스를 둘러싸 무력화
    var a1 = ease(seg(u, 0.03, 0.22)), vx = mid * 0.5, n1 = 6;
    virus(vx, cy, 20, 1, a1 >= 1 ? C.muted : C.ink);
    for (var k = 0; k < n1; k++) { var an = k / n1 * TAU, far = Math.min(mid * 0.42, h * 0.34), d = lerp(far, 31, a1); ab(vx + cos(an) * d, cy + sin(an) * d, an - Math.PI / 2, C.ink); }
    if (a1 >= 1) txt(c, "꼭 맞는 항체 → 중화", vx, cy + Math.min(h * 0.3, 78), C.muted, 11, "center");
    // 오른쪽: 약하게 붙은 항체 → 면역세포가 삼킴 → 세포 안에서 증식
    var cx2 = mid + (w - mid) * (narrow ? 0.68 : 0.7), R = Math.min(h * 0.24, (w - mid) * 0.26), b = seg(u, 0.26, 0.5), mv = ease(seg(u, 0.5, 0.68)), gr = seg(u, 0.7, 0.86), out = ease(seg(u, 0.86, 0.99));
    c.fillStyle = C.panel; c.strokeStyle = C.ink; c.lineWidth = 1.5; c.beginPath(); c.arc(cx2, cy, R, 0, TAU); c.fill(); c.stroke();
    for (var q = -1; q <= 1; q++) { var ra = Math.PI + q * 0.32; c.strokeStyle = C.ink; c.lineWidth = 2; line(c, cx2 + cos(ra) * R, cy + sin(ra) * R, cx2 + cos(ra) * (R + 8), cy + sin(ra) * (R + 8)); }
    txt(c, "면역세포", cx2, cy + R + 18, C.muted, 11, "center");
    stage = u < 0.26 ? 0 : u < 0.5 ? 1 : u < 0.7 ? 2 : 3;
    if (u >= 0.24) {
      var sx = mid + (w - mid) * 0.2, x = lerp(sx, cx2, mv), col = C.red;
      if (gr <= 0) { virus(x, cy, 16, 2, col); for (var m = 0; m < 3; m++) { var am = [-0.5, 0.5, 0][m] + (m === 2 ? 0 : 0), aa = [-0.9, 0.9, 0][m]; if (b > m / 3) ab(x + cos(aa) * 30, cy + sin(aa) * 30 * (m === 2 ? 0 : 1) + (m === 2 ? -30 : 0), m === 2 ? Math.PI : aa * -1 + Math.PI / 2 * (m ? -1 : 1), C.muted, 0.9); } }
      else { var cnt = 1 + Math.floor(gr * 5.99); for (var z = 0; z < cnt; z++) { var az = z / 6 * TAU + 0.4, rr = z === 0 ? 0 : R * 0.52, ox = cos(az) * rr * (1 + out * 1.9), oy = sin(az) * rr * (1 + out * 1.9); virus(cx2 + (z ? ox : 0), cy + (z ? oy : 0), 9, 2, col); } }
      if (b > 0 && gr <= 0) txt(c, mv > 0 ? "항체를 손잡이 삼아 세포 안으로" : "예전 항체가 약하게만 붙음", mid + (w - mid) * 0.36, cy - R - 14, C.muted, 11, "center");
      if (gr > 0) txt(c, "세포 안에서 오히려 더 증식", cx2, cy - R - 14, C.red, 11, "center");
    }
    steps(c, w, h, C, ["첫 감염: 항체 생성", "다른 형에 다시 감염", "항체가 침입을 도움", "바이러스 증가 (ADE)"], stage);
  };

  /* 미토콘드리아: 전자전달계가 H+를 퍼 올리고, 그 기울기로 ATP 합성효소가 돈다 */
  A.mito = function (c, w, h, t, C) {
    var x0 = w * 0.05, mw = w * 0.9, my = h * 0.43, mh = h * 0.13, names = w < 560 ? ["I", "III", "IV"] : ["복합체 I", "III", "IV"], xs = [0.16, 0.38, 0.58], sx = x0 + mw * 0.83;
    c.fillStyle = C.ink; c.globalAlpha = 0.12; c.fillRect(x0, my, mw, mh); c.globalAlpha = 1; c.strokeStyle = C.ink; c.lineWidth = 1; line(c, x0, my, x0 + mw, my); line(c, x0, my + mh, x0 + mw, my + mh);
    txt(c, "막 사이 공간 (H⁺ 많음)", x0, h * 0.1, C.muted, 11); txt(c, "기질 (H⁺ 적음)", x0, my + mh + h * 0.2, C.muted, 11); txt(c, "내막", x0 + mw, my + mh / 2 + 4, C.muted, 10, "right");
    // 쌓인 H+
    for (var k = 0; k < 34; k++) { var hx = x0 + rnd(k) * mw * 0.94, hy = h * 0.15 + rnd(k + 50) * (my - h * 0.2) + sin(t * 1.3 + k) * 3; c.fillStyle = C.red; c.globalAlpha = 0.55; dot(c, hx, hy, 2.4); } c.globalAlpha = 1;
    for (k = 0; k < 7; k++) { c.fillStyle = C.red; c.globalAlpha = 0.4; dot(c, x0 + rnd(k + 90) * mw * 0.9, my + mh + h * 0.06 + rnd(k + 70) * h * 0.1, 2.4); } c.globalAlpha = 1;
    // 복합체와 양성자 펌프
    xs.forEach(function (f, i) { var cx = x0 + mw * f; c.fillStyle = C.panel; c.strokeStyle = C.ink; c.lineWidth = 1.5; rrect(c, cx - 22, my - 10, 44, mh + 20, 9); c.fill(); c.stroke(); txt(c, names[i], cx, my + mh + 26, C.muted, 10, "center");
      for (var p = 0; p < 2; p++) { var u = ((t * 0.5 + i * 0.3 + p * 0.5) % 1); c.fillStyle = C.red; dot(c, cx - 8 + p * 16, lerp(my + mh + 14, my - 22, u), 3); } c.strokeStyle = C.red; c.lineWidth = 1; line(c, cx, my - 26, cx, my - 36); line(c, cx - 4, my - 32, cx, my - 37); line(c, cx + 4, my - 32, cx, my - 37); });
    // 전자가 복합체를 따라 이동
    var eu = (t * 0.22) % 1, ex = lerp(x0 + mw * 0.08, x0 + mw * 0.6, ease(eu)), ey = my + mh / 2 + sin(eu * Math.PI * 3) * mh * 0.25; c.fillStyle = C.ink; dot(c, ex, ey, 4.5); txt(c, "e⁻", ex, ey - 9, C.ink, 10, "center");
    if (w >= 560) { txt(c, "NADH", x0 + mw * 0.06, my + mh + 26, C.ink, 10, "center"); txt(c, "O₂ → H₂O", x0 + mw * 0.6, my + mh + 42, C.ink, 10, "center"); }
    // ATP 합성효소
    c.fillStyle = C.panel; c.strokeStyle = C.ink; c.lineWidth = 1.5; rrect(c, sx - 13, my - 8, 26, mh + 16, 6); c.fill(); c.stroke(); line(c, sx, my + mh + 8, sx, my + mh + 20);
    var hr = Math.min(22, h * 0.08), hy2 = my + mh + 20 + hr; c.beginPath(); c.arc(sx, hy2, hr, 0, TAU); c.fill(); c.stroke(); for (k = 0; k < 3; k++) { var a = t * 2.6 + k * TAU / 3; line(c, sx, hy2, sx + cos(a) * hr, hy2 + sin(a) * hr); }
    for (k = 0; k < 3; k++) { var du = (t * 0.7 + k / 3) % 1; c.fillStyle = C.red; dot(c, sx, lerp(my - 26, my + mh + 12, du), 3); }
    var au = (t * 0.5) % 1; c.globalAlpha = 1 - au; btxt(c, "ATP", sx + hr + 8 + au * 26, hy2 + 4 - au * 6, C.red, 13); c.globalAlpha = 1; if (w >= 560) { txt(c, "ADP + Pᵢ", sx - hr - 8, hy2 + 4, C.muted, 10, "right"); txt(c, "ATP 합성효소", sx, my - 16, C.muted, 10, "center"); }
    steps(c, w, h, C, ["전자가 복합체를 지남", "H⁺를 막 밖으로 퍼 올림", "H⁺가 되돌아오며 효소가 돎", "ATP 생성"], Math.floor((t / 2.6) % 4));
  };

  /* 파인만: 파인만 도형과 '가능한 모든 경로의 합' */
  A.feynman = function (c, w, h, t, C) {
    var narrow = w < 560, lw = narrow ? w : w * 0.52, cx = lw * 0.5, cy = h * 0.44, s = Math.min(lw * 0.3, h * 0.26), T = 5, u = (t % T) / T;
    var v1 = [cx - s * 0.42, cy], v2 = [cx + s * 0.42, cy], P = [[cx - s * 1.25, cy + s], [cx - s * 1.25, cy - s], [cx + s * 1.25, cy + s], [cx + s * 1.25, cy - s]];
    c.strokeStyle = C.rule; c.lineWidth = 1; line(c, cx - s * 1.5, cy + s * 1.25, cx + s * 1.5, cy + s * 1.25); txt(c, "공간 →", cx + s * 1.5, cy + s * 1.25 + 14, C.muted, 10, "right"); line(c, cx - s * 1.5, cy + s * 1.25, cx - s * 1.5, cy - s * 1.2); txt(c, "시간 ↑", cx - s * 1.5 + 6, cy - s * 1.2 + 4, C.muted, 10);
    var a = ease(seg(u, 0, 0.3)), b = ease(seg(u, 0.3, 0.6)), d = ease(seg(u, 0.6, 0.9));
    c.strokeStyle = C.ink; c.lineWidth = 2; line(c, P[0][0], P[0][1], lerp(P[0][0], v1[0], a), lerp(P[0][1], v1[1], a)); line(c, P[2][0], P[2][1], lerp(P[2][0], v2[0], a), lerp(P[2][1], v2[1], a));
    if (b > 0) { c.strokeStyle = C.red; c.lineWidth = 2; wavy(c, v1[0], v1[1], lerp(v1[0], v2[0], b), v2[1], 4 * b + 0.01, 6, -t * 6); txt(c, "γ (가상 광자)", cx, cy - 14, C.red, 11, "center"); }
    if (d > 0) { c.strokeStyle = C.ink; c.lineWidth = 2; line(c, v1[0], v1[1], lerp(v1[0], P[1][0], d), lerp(v1[1], P[1][1], d)); line(c, v2[0], v2[1], lerp(v2[0], P[3][0], d), lerp(v2[1], P[3][1], d)); }
    c.fillStyle = C.ink; if (a >= 1) { dot(c, v1[0], v1[1], 4); dot(c, v2[0], v2[1], 4); }
    var mvx = function (p, v, q, f) { return f < 0.5 ? [lerp(p[0], v[0], f * 2), lerp(p[1], v[1], f * 2)] : [lerp(v[0], q[0], f * 2 - 1), lerp(v[1], q[1], f * 2 - 1)]; }, f = seg(u, 0, 0.9), m1 = mvx(P[0], v1, P[1], f), m2 = mvx(P[2], v2, P[3], f);
    c.fillStyle = C.red; dot(c, m1[0], m1[1], 5); dot(c, m2[0], m2[1], 5); txt(c, "e⁻", P[0][0] - 4, P[0][1] + 16, C.ink, 12, "center"); txt(c, "e⁻", P[2][0] + 4, P[2][1] + 16, C.ink, 12, "center");
    btxt(c, "파인만 도형: 두 전자가 광자를 주고받으며 밀어낸다", 16, h * 0.09, C.ink, narrow ? 12 : 13);
    if (!narrow) {
      var px = lw + (w - lw) * 0.12, pw = (w - lw) * 0.76, py = cy, A0 = [px, py + s * 0.7], B0 = [px + pw, py - s * 0.7], n = 13;
      btxt(c, "경로 적분: 가능한 모든 경로를 더한다", lw + 8, h * 0.09, C.ink, 13);
      for (var k = 0; k < n; k++) { var off = (k - (n - 1) / 2) / ((n - 1) / 2), amp = off * s * 1.15, ph = t * (1.2 + Math.abs(off) * 5); c.strokeStyle = k === (n - 1) / 2 ? C.red : C.ink; c.globalAlpha = k === (n - 1) / 2 ? 1 : 0.16 + 0.22 * (0.5 + 0.5 * cos(ph)); c.lineWidth = k === (n - 1) / 2 ? 2.4 : 1.2; c.beginPath(); for (var q = 0; q <= 30; q++) { var uu = q / 30, xx = lerp(A0[0], B0[0], uu), yy = lerp(A0[1], B0[1], uu) + sin(uu * Math.PI) * amp; if (q) c.lineTo(xx, yy); else c.moveTo(xx, yy); } c.stroke(); }
      c.globalAlpha = 1; c.fillStyle = C.ink; dot(c, A0[0], A0[1], 5); dot(c, B0[0], B0[1], 5); txt(c, "A", A0[0] - 4, A0[1] + 18, C.ink, 12, "center"); txt(c, "B", B0[0] + 4, B0[1] - 10, C.ink, 12, "center");
      txt(c, "멀리 돌아가는 경로끼리는 서로 지워지고", lw + (w - lw) / 2, cy + s * 1.25, C.muted, 11, "center"); txt(c, "고전 경로 근처만 남는다", lw + (w - lw) / 2, cy + s * 1.25 + 16, C.red, 11, "center");
    }
    steps(c, w, h, C, ["전자 두 개가 다가옴", "광자를 주고받음", "방향이 바뀌어 멀어짐"], u < 0.3 ? 0 : u < 0.6 ? 1 : 2);
  };

  /* 형상기억합금: 식히면 쌍정, 힘을 주면 한쪽으로 정렬, 데우면 오스테나이트로 돌아가며 원래 모양 */
  A.sma = function (c, w, h, t, C) {
    var T = 12, u = (t % T) / T, st = u < 0.25 ? 0 : u < 0.5 ? 1 : u < 0.75 ? 2 : 3, f = ease(seg(u % 0.25, 0.04, 0.2));
    // 격자: shear(행)의 부호와 크기로 세 상태를 나타낸다
    var gx = w * 0.07, gw = Math.min(w * 0.4, h * 0.9), cols = 7, rows = 6, cs = gw / (cols + 1.5), gy = h * 0.2, k = 0.36;
    function shear(r) { var tw = (r % 2 ? 1 : -1) * k, one = k; if (st === 0) return lerp(0, tw, f); if (st === 1) return lerp(tw, one, f); if (st === 2) return lerp(one, 0, f); return 0; }
    var hot = st === 2 ? f : st === 3 ? 1 - f : 0, xoff = [0], r, q;
    for (r = 0; r < rows; r++) xoff.push(xoff[r] + shear(r) * cs);
    for (r = 0; r < rows; r++) for (q = 0; q < cols; q++) { var xa = gx + cs + q * cs + xoff[r], xb = gx + cs + q * cs + xoff[r + 1], ya = gy + r * cs, yb = gy + (r + 1) * cs; c.strokeStyle = C.ink; c.lineWidth = 1.2; c.fillStyle = C.red; c.globalAlpha = 0.07 + 0.3 * hot; c.beginPath(); c.moveTo(xa, ya); c.lineTo(xa + cs, ya); c.lineTo(xb + cs, yb); c.lineTo(xb, yb); c.closePath(); c.fill(); c.globalAlpha = 1; c.stroke(); c.fillStyle = C.ink; dot(c, xa, ya, 2.4); }
    txt(c, ["마르텐사이트 (쌍정)", "마르텐사이트 (한쪽으로 정렬)", "오스테나이트", "오스테나이트 → 식는 중"][st], gx + cs, gy + rows * cs + 22, C.muted, 11);
    // 온도계
    var tx = gx + gw + w * 0.05, th = rows * cs; c.strokeStyle = C.ink; c.lineWidth = 1.2; rrect(c, tx - 5, gy, 10, th, 5); c.stroke(); c.fillStyle = C.red; var lv = 0.18 + 0.7 * hot; c.fillRect(tx - 3, gy + th * (1 - lv), 6, th * lv - 2); txt(c, "온도", tx, gy - 8, C.muted, 10, "center");
    // 와이어 모양
    var wx = w < 560 ? w * 0.58 : w * 0.62, ww = w < 560 ? w * 0.36 : w * 0.3, wy = h * 0.42, bend = st === 0 ? 0 : st === 1 ? f : st === 2 ? 1 - f : 0;
    c.strokeStyle = C.ink; c.lineWidth = 4; c.lineCap = "round"; c.beginPath(); for (q = 0; q <= 40; q++) { var uu = q / 40, yy = wy + sin(uu * Math.PI * 2) * h * 0.13 * bend + uu * uu * h * 0.12 * bend; if (q) c.lineTo(wx + uu * ww, yy); else c.moveTo(wx, yy); } c.stroke(); c.lineCap = "butt";
    btxt(c, (w < 560 ? ["모양 그대로", "휘어진 채 유지", "원래 모양으로", "모양 유지"] : ["식힘: 모양은 그대로", "힘을 줌: 휘어진 채 유지", "데움: 원래 모양으로 복귀", "다시 식힘: 모양 유지"])[st], wx, h * 0.2, st === 2 ? C.red : C.ink, w < 560 ? 11 : 13);
    txt(c, "와이어", wx, wy + h * 0.3, C.muted, 11);
    if (st === 1) { c.strokeStyle = C.muted; c.lineWidth = 1.5; var ax = wx + ww * 0.75; line(c, ax, wy - h * 0.16, ax, wy - h * 0.04); line(c, ax - 5, wy - h * 0.08, ax, wy - h * 0.04); line(c, ax + 5, wy - h * 0.08, ax, wy - h * 0.04); }
    if (st === 2) for (q = 0; q < 5; q++) { c.strokeStyle = C.red; c.lineWidth = 1.5; wavy(c, wx + ww * (0.1 + q * 0.2), wy + h * 0.26, wx + ww * (0.1 + q * 0.2), wy + h * 0.14, 2, 3, -t * 8); }
    steps(c, w, h, C, ["식힘", "변형", "가열", "복귀"], st);
  };

  /* 풍동: 날개 주위의 유선과 연기, 윗면의 낮은 압력 */
  A.wind = function (c, w, h, t, C) {
    var cx = w * 0.4, cy = h * 0.4, ch = Math.min(w * 0.34, h * 0.8), th = ch * 0.085, aoa = -0.1;
    function dy(x, y) { var u = (x - (cx - ch * 0.5)) / ch, base = y - cy, s = base >= 0 ? 1 : -1, near = exp(-Math.abs(base) / (ch * 0.26)), bump = u > -0.5 && u < 1.6 ? Math.pow(Math.max(0, sin(Math.PI * Math.min(1, Math.max(0, (u + 0.25) / 1.5)))), 1.4) : 0; return s * near * bump * th * (base >= 0 ? 0.9 : 2.3) - 0.16 * (x - cx) * near * 0.5 * 0; }
    var n = 11, k, q;
    for (k = 0; k < n; k++) { var y0 = h * 0.1 + k * (h * 0.62) / (n - 1); c.strokeStyle = C.rule; c.lineWidth = 1; c.beginPath(); for (q = 0; q <= 60; q++) { var x = w * 0.03 + q / 60 * w * 0.74, y = y0 + dy(x, y0) * (y0 < cy ? -1 : 1) * (y0 < cy ? 1 : 1); if (y0 < cy) y = y0 - Math.abs(dy(x, y0)); else y = y0 + Math.abs(dy(x, y0)); if (q) c.lineTo(x, y); else c.moveTo(x, y); } c.stroke();
      for (var p = 0; p < 4; p++) { var sp = y0 < cy ? 1.35 - Math.abs(y0 - cy) / h : 0.95, uu = ((t * 0.16 * sp + p / 4 + rnd(k) * 0.3) % 1), px = w * 0.03 + uu * w * 0.74, py = y0 < cy ? y0 - Math.abs(dy(px, y0)) : y0 + Math.abs(dy(px, y0)); c.fillStyle = C.muted; c.globalAlpha = 0.55; c.fillRect(px - 9, py - 1, 18, 2); c.globalAlpha = 1; } }
    c.save(); c.translate(cx, cy); c.rotate(aoa); c.fillStyle = C.ink; c.beginPath(); c.moveTo(-ch * 0.5, 0); c.bezierCurveTo(-ch * 0.45, -th * 2.4, ch * 0.1, -th * 1.9, ch * 0.5, 0); c.bezierCurveTo(ch * 0.1, th * 0.55, -ch * 0.4, th * 0.9, -ch * 0.5, 0); c.fill();
    for (k = 0; k < 6; k++) { var ux = -ch * 0.4 + k * ch * 0.15, len = th * (2.6 - k * 0.36) * (0.85 + 0.15 * sin(t * 3 + k)); c.strokeStyle = C.red; c.lineWidth = 1.5; line(c, ux, -th * (1.75 - k * 0.2), ux, -th * (1.75 - k * 0.2) - len); line(c, ux - 3, -th * (1.75 - k * 0.2) - len + 5, ux, -th * (1.75 - k * 0.2) - len); line(c, ux + 3, -th * (1.75 - k * 0.2) - len + 5, ux, -th * (1.75 - k * 0.2) - len); } c.restore();
    txt(c, "윗면: 흐름이 빨라지고 압력이 낮아짐", cx - ch * 0.5, cy - th * 6.2, C.red, 11); txt(c, "연기 유선", w * 0.03, h * 0.07, C.muted, 11);
    // 압력 탭 → 막대
    var bx = w * 0.82, bw = w * 0.14, by = h * 0.16, bh = h * 0.52; txt(c, "압력 탭 측정값", bx, by - 10, C.muted, 11); c.strokeStyle = C.rule; line(c, bx, by + bh, bx + bw, by + bh);
    for (k = 0; k < 6; k++) { var v = (0.9 - k * 0.13) * (0.9 + 0.1 * sin(t * 3 + k)); c.fillStyle = k < 2 ? C.red : C.ink; c.globalAlpha = k < 2 ? 1 : 0.7; c.fillRect(bx + k * bw / 6 + 2, by + bh - v * bh, bw / 6 - 4, v * bh); c.globalAlpha = 1; }
    txt(c, "앞 ← 날개 위치 → 뒤", bx + bw / 2, by + bh + 16, C.muted, 10, "center");
    steps(c, w, h, C, ["연기로 흐름을 본다", "압력 탭으로 수치를 잰다", "둘을 함께 해석한다"], Math.floor((t / 3) % 3));
  };


  /* 박열 연표: 생애의 주요 사건을 시간 순서로 */
  A.timeline = function (c, w, h, t, C) {
    var E = [[1902, "경북 문경 출생"], [1919, "3·1 운동 참여, 일본으로"], [1922, "흑우회 결성"], [1923, "관동 대지진 직후 체포"], [1926, "사형 선고 → 무기 징역"], [1945, "22년 2개월 만에 석방"], [1949, "귀국"], [1950, "6·25 전쟁 중 납북"], [1974, "서거"]];
    var x0 = w * 0.07, x1 = w * 0.93, y = h * 0.5, a = 1900, b = 1976, X = function (yr) { return x0 + (yr - a) / (b - a) * (x1 - x0); }, T = 18, u = (t % T) / T, cur = Math.min(E.length - 1, Math.floor(u * E.length)), narrow = w < 560;
    c.strokeStyle = C.rule; c.lineWidth = 2; line(c, x0, y, x1, y);
    c.strokeStyle = C.red; c.lineWidth = 6; c.globalAlpha = 0.35; line(c, X(1923.7), y, X(1945.8), y); c.globalAlpha = 1; txt(c, "수감 22년 2개월", (X(1923.7) + X(1945.8)) / 2, y + 26, C.red, 11, "center");
    for (var d = 1900; d <= 1970; d += 10) { c.strokeStyle = C.rule; c.lineWidth = 1; line(c, X(d), y - 4, X(d), y + 4); txt(c, String(d), X(d), y + 44, C.muted, 10, "center"); }
    c.strokeStyle = C.ink; c.lineWidth = 2; line(c, x0, y, lerp(x0, X(E[cur][0]), 1), y);
    E.forEach(function (e, k) { var on = k === cur, past = k <= cur; c.fillStyle = on ? C.red : past ? C.ink : C.panel; c.strokeStyle = past ? C.ink : C.rule; c.lineWidth = 1.5; c.beginPath(); c.arc(X(e[0]), y, on ? 7 : 4.5, 0, TAU); c.fill(); c.stroke();
      if (!narrow && !on) { var up = k % 2 === 0; c.strokeStyle = C.rule; c.lineWidth = 1; line(c, X(e[0]), y + (up ? -8 : 8), X(e[0]), y + (up ? -h * 0.12 : h * 0.2)); txt(c, String(e[0]), X(e[0]), y + (up ? -h * 0.14 : h * 0.24), past ? C.muted : C.rule, 10, "center"); } });
    var e = E[cur], ex = Math.max(x0 + 90, Math.min(x1 - 90, X(e[0])));
    c.strokeStyle = C.red; c.lineWidth = 1.5; line(c, X(e[0]), y - 10, X(e[0]), h * 0.27);
    btxt(c, String(e[0]), ex, h * 0.16, C.red, narrow ? 20 : 26, "center"); btxt(c, e[1], ex, h * 0.24, C.ink, narrow ? 13 : 15, "center");
    txt(c, (cur + 1) + " / " + E.length, x1, h - 16, C.muted, 11, "right"); txt(c, "박열 (1902~1974) 연표", x0, h - 16, C.muted, 11);
  };


  /* 모기 소리: 날갯짓의 배음이 외이도 공명 대역에 들어오면 크게 들린다 */
  A.mosquito = function (c, w, h, t, C) {
    var gx = w * 0.09, gw = w * 0.84, gy = h * 0.16, gh = h * 0.56, lo = Math.log(200), hi = Math.log(8000), X = function (f) { return gx + (Math.log(f) - lo) / (hi - lo) * gw; };
    var f0 = 420 + 60 * sin(t * 0.5), stage = Math.floor((t / 4) % 3);
    // 외이도 공명 대역
    c.fillStyle = C.red; c.globalAlpha = 0.1 + (stage === 1 ? 0.08 * (0.5 + 0.5 * sin(t * 4)) : 0); c.fillRect(X(2500), gy, X(3200) - X(2500), gh); c.globalAlpha = 1;
    txt(c, "외이도 공명", (X(2500) + X(3200)) / 2, gy - 8, C.red, 11, "center");
    // 귀의 민감도 (모양만 나타낸 곡선: 2~4 kHz에서 가장 민감)
    c.strokeStyle = C.muted; c.lineWidth = 1.5; c.setLineDash([5, 4]); c.beginPath();
    for (var k = 0; k <= 80; k++) { var f = Math.exp(lo + (hi - lo) * k / 80), lf = Math.log(f / 3200), s = 0.22 + 0.62 * exp(-lf * lf / 0.9), y = gy + gh - s * gh; if (k) c.lineTo(X(f), y); else c.moveTo(X(f), y); } c.stroke(); c.setLineDash([]);
    txt(c, "귀의 민감도 (모양만)", gx + 6, gy + gh * 0.72, C.muted, 11);
    c.strokeStyle = C.ink; c.lineWidth = 1; line(c, gx, gy + gh, gx + gw, gy + gh);
    [250, 500, 1000, 2000, 4000, 8000].forEach(function (f) { line(c, X(f), gy + gh, X(f), gy + gh + 4); txt(c, f >= 1000 ? f / 1000 + "k" : String(f), X(f), gy + gh + 17, C.muted, 10, "center"); }); txt(c, "주파수 [Hz]", gx + gw, gy + gh + 34, C.muted, 10, "right");
    // 기본음과 배음
    for (var n = 1; n <= 9; n++) { var fn = f0 * n; if (fn > 7800) break; var amp = (0.78 / Math.pow(n, 0.75)) * (0.92 + 0.08 * sin(t * 9 + n)), inband = fn >= 2500 && fn <= 3200, bw = Math.max(5, gw * 0.012);
      c.fillStyle = inband ? C.red : C.ink; c.globalAlpha = inband ? 1 : 0.75; c.fillRect(X(fn) - bw / 2, gy + gh - amp * gh, bw, amp * gh); c.globalAlpha = 1;
      txt(c, n === 1 ? "기본음" : n + "배", X(fn), gy + gh - amp * gh - 6, inband ? C.red : C.muted, 10, "center");
      if (inband && stage === 2) { c.strokeStyle = C.red; c.lineWidth = 1.5; for (var r = 0; r < 3; r++) { c.globalAlpha = 0.6 - r * 0.18; ring(c, X(fn), gy + gh - amp * gh, 8 + r * 7 + (t * 18 % 7)); } c.globalAlpha = 1; } }
    // 날갯짓하는 모기
    var mx = w * 0.86, my = h * 0.2, fl = sin(t * 40) * 0.9; c.strokeStyle = C.ink; c.lineWidth = 1.5; c.beginPath(); c.ellipse(mx, my, 10, 4, 0.2, 0, TAU); c.stroke(); line(c, mx - 10, my - 1, mx - 20, my + 2);
    c.beginPath(); c.ellipse(mx - 2, my - 9 - fl * 3, 11, 3.5, -0.5 + fl * 0.5, 0, TAU); c.stroke(); c.beginPath(); c.ellipse(mx + 4, my - 8 + fl * 3, 11, 3.5, 0.5 - fl * 0.5, 0, TAU); c.stroke();
    txt(c, "날갯짓 약 " + Math.round(f0) + " Hz", mx, my + 22, C.muted, 10, "center");
    steps(c, w, h, C, ["날갯짓이 기본음과 배음을 만든다", "배음이 공명 대역에 들어온다", "그 성분이 유난히 크게 들린다"], stage);
  };


  /* NiTi 산화: 500 ℃와 600 ℃에서 산화막이 자라는 속도의 차이 (보고서가 인용한 문헌 값) */
  A.oxide = function (c, w, h, t, C) {
    var T = 9, u = (t % T) / T, tm = Math.pow(10, lerp(Math.log(3) / Math.LN10, Math.log(300) / Math.LN10, ease(seg(u, 0.05, 0.85)))), narrow = w < 560;
    function thick(temp, m) { if (temp === 500) return 0.07 * Math.min(1, Math.pow(m / 300, 0.3)); var P = [[10, 0.08], [30, 0.53], [300, 2.65]], k; if (m <= 10) return 0.08 * m / 10; for (k = 1; k < 3; k++) if (m <= P[k][0]) { var f = (Math.log(m) - Math.log(P[k - 1][0])) / (Math.log(P[k][0]) - Math.log(P[k - 1][0])); return P[k - 1][1] + (P[k][1] - P[k - 1][1]) * f; } return 2.65; }
    var bw = narrow ? w * 0.36 : w * 0.19, by = h * 0.2, bh = h * 0.5, sc = bh * 0.42 / 2.65;
    [500, 600].forEach(function (temp, i) { var x = w * 0.06 + i * (bw + w * 0.04), th = thick(temp, tm), ox = Math.max(1.5, th * sc);
      c.fillStyle = C.muted; c.globalAlpha = 0.5; c.fillRect(x, by + bh * 0.42, bw, bh * 0.58); c.globalAlpha = 1; c.strokeStyle = C.ink; c.lineWidth = 1; c.strokeRect(x, by + bh * 0.42, bw, bh * 0.58); txt(c, "NiTi", x + bw / 2, by + bh * 0.76, C.ink, 12, "center");
      c.fillStyle = temp === 600 ? C.red : C.ink; c.fillRect(x, by + bh * 0.42 - ox, bw, ox);
      for (var k = 0; k < 6; k++) { var px = x + bw * (0.1 + 0.16 * k), py = by + ((t * (temp === 600 ? 40 : 14) + k * 23) % (bh * 0.4 - ox)); c.fillStyle = C.muted; dot(c, px, py, 2); }
      btxt(c, temp + " ℃", x + bw / 2, by - 12, temp === 600 ? C.red : C.ink, 14, "center"); txt(c, "TiO₂ " + th.toFixed(2) + " µm", x + bw / 2, by + bh + 18, temp === 600 ? C.red : C.ink, 11, "center"); });
    txt(c, "O₂", w * 0.06 + 4, by + 12, C.muted, 10); btxt(c, "가열 " + Math.round(tm) + "분", w * 0.06, h * 0.1 - 2, C.ink, 12);
    if (!narrow) { var gx = w * 0.58, gw = w * 0.36, gy = by, gh = bh, X = function (m) { return gx + (Math.log(m) - Math.log(3)) / (Math.log(300) - Math.log(3)) * gw; }, Y = function (v) { return gy + gh - v / 2.8 * gh; };
      c.strokeStyle = C.rule; c.lineWidth = 1; [0, 1, 2].forEach(function (v) { line(c, gx, Y(v), gx + gw, Y(v)); txt(c, String(v), gx - 6, Y(v) + 4, C.muted, 10, "right"); }); [3, 10, 30, 100, 300].forEach(function (m) { txt(c, String(m), X(m), gy + gh + 16, C.muted, 10, "center"); });
      c.strokeStyle = C.red; c.setLineDash([4, 4]); line(c, gx, Y(0.1), gx + gw, Y(0.1)); c.setLineDash([]); txt(c, "목표: 0.1 µm 이하", gx + gw, Y(0.1) - 6, C.red, 10, "right");
      [500, 600].forEach(function (temp) { c.strokeStyle = temp === 600 ? C.red : C.ink; c.lineWidth = 2; c.beginPath(); for (var k = 0; k <= 60; k++) { var m = Math.exp(lerp(Math.log(3), Math.log(tm), k / 60)); if (k) c.lineTo(X(m), Y(thick(temp, m))); else c.moveTo(X(m), Y(thick(temp, m))); } c.stroke(); });
      c.fillStyle = C.red; [[10, 0.08], [30, 0.53], [300, 2.65]].forEach(function (p) { if (p[0] <= tm + 0.5) dot(c, X(p[0]), Y(p[1]), 4); }); c.fillStyle = C.ink; if (tm >= 299) dot(c, X(300), Y(0.07), 4);
      txt(c, "산화막 두께 [µm]", gx, gy - 10, C.muted, 10); txt(c, "가열 시간 [분]", gx + gw, gy + gh + 32, C.muted, 10, "right"); }
    steps(c, w, h, C, ["500 ℃: 거의 자라지 않는다", "600 ℃: 빠르게 두꺼워진다", "그래서 500 ℃ 이하 · 30분 이내"], u < 0.33 ? 0 : u < 0.72 ? 1 : 2);
  };


  /* 일성정시의: 밤에는 북극 둘레를 도는 별의 방향으로 시각을 읽는다 */
  A.stardial = function (c, w, h, t, C) {
    var narrow = w < 560, cx = narrow ? w * 0.5 : w * 0.36, cy = h * 0.47, R = Math.min(narrow ? w * 0.4 : w * 0.3, h * 0.38), T = 24, u = (t % T) / T, hours = u * 12, a = -Math.PI / 2 - hours / 24 * TAU;   // 별은 한 시간에 15°씩 시계 반대 방향으로 돈다
    var Z = "유술해자축인묘", names = ["유시", "술시", "해시", "자시", "축시", "인시", "묘시"];
    c.fillStyle = C.ink; c.globalAlpha = 0.06; c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.fill(); c.globalAlpha = 1;
    c.strokeStyle = C.ink; c.lineWidth = 2; ring(c, cx, cy, R); c.lineWidth = 1; ring(c, cx, cy, R * 0.84);
    for (var i = 0; i < 12; i++) { var b = -Math.PI / 2 - i / 12 * TAU - TAU / 24; line(c, cx + cos(b) * R * 0.84, cy + sin(b) * R * 0.84, cx + cos(b) * R, cy + sin(b) * R); var m = -Math.PI / 2 - i / 12 * TAU; if (i < 7) txt(c, Z[i], cx + cos(m) * R * 0.92, cy + sin(m) * R * 0.92 + 4, C.muted, 11, "center"); }
    for (var k = 0; k < 40; k++) { var rr = R * (0.12 + rnd(k) * 0.68), d = a + rnd(k + 20) * TAU; c.fillStyle = C.ink; c.globalAlpha = 0.25 + 0.3 * rnd(k + 5); dot(c, cx + cos(d) * rr, cy + sin(d) * rr, 1.1 + rnd(k + 9)); } c.globalAlpha = 1;
    // 북두칠성 (북극 기준의 대략적인 모양)
    var D = [[0.62, 0.0], [0.60, 0.22], [0.47, 0.30], [0.40, 0.18], [0.30, 0.10], [0.20, 0.13], [0.10, 0.02]].map(function (p) { var ang = a + p[1] * 1.2 - 0.12, r = R * (0.28 + p[0] * 0.62); return [cx + cos(ang) * r, cy + sin(ang) * r]; });
    c.strokeStyle = C.ink; c.lineWidth = 1.2; c.beginPath(); D.forEach(function (p, q) { if (q) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); }); c.stroke(); c.fillStyle = C.ink; D.forEach(function (p) { dot(c, p[0], p[1], 3); });
    c.strokeStyle = C.red; c.lineWidth = 1.5; line(c, cx, cy, cx + cos(a) * R, cy + sin(a) * R); c.fillStyle = C.red; dot(c, cx, cy, 4.5); txt(c, "북극성", cx + 8, cy + 16, C.red, 11); dot(c, cx + cos(a) * R, cy + sin(a) * R, 4);
    var idx = Math.min(6, Math.floor((hours + 1) / 2)), tx = narrow ? w * 0.5 : w * 0.72, al = narrow ? "center" : "left", ty = narrow ? h * 0.08 : h * 0.3;
    btxt(c, "지금은 " + names[idx], narrow ? tx : tx - 40, ty, C.red, narrow ? 15 : 22, al);
    if (!narrow) { txt(c, "해가 진 뒤 " + hours.toFixed(1) + "시간", tx - 40, ty + 26, C.muted, 12); txt(c, "별은 북극 둘레를", tx - 40, ty + 70, C.ink, 12); txt(c, "한 시간에 15°씩 돈다.", tx - 40, ty + 88, C.ink, 12); txt(c, "기준 별이 가리키는 눈금이", tx - 40, ty + 116, C.ink, 12); txt(c, "곧 밤의 시각이다.", tx - 40, ty + 134, C.ink, 12); txt(c, "낮에는 해 그림자로 읽는다.", tx - 40, ty + 168, C.muted, 12); }
    steps(c, w, h, C, ["북극을 중심에 맞춘다", "기준 별의 방향을 본다", "눈금에서 시각을 읽는다"], Math.floor((t / 4) % 3));
  };

  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function colors() { var s = getComputedStyle(document.documentElement), g = function (n) { return s.getPropertyValue(n).trim(); }; return { ink: g("--ink"), red: g("--red"), muted: g("--muted"), rule: g("--rule"), panel: g("--panel"), paper: g("--paper") }; }
  Array.prototype.forEach.call(document.querySelectorAll("canvas.anim"), function (cv) {
    var fn = A[cv.getAttribute("data-anim")]; if (!fn) return;
    var c = cv.getContext("2d"), vis = true, t0 = performance.now(), run = !reduce, raf = 0;
    function frame(now) {
      var d = window.devicePixelRatio || 1, w = cv.clientWidth, h = cv.clientHeight;
      if (cv.width !== Math.round(w * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
      c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h); c.globalAlpha = 1; c.setLineDash([]); c.lineCap = "butt";
      if (w > 0) fn(c, w, h, reduce ? 2.4 : (now - t0) / 1000, colors());
      if (run && vis) raf = requestAnimationFrame(frame);
    }
    function start() { cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); }
    if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { vis = es[0].isIntersecting; if (vis) start(); }).observe(cv); else start();
    window.addEventListener("resize", start);
    var btn = cv.parentNode.querySelector("[data-anim-toggle]");
    if (btn) { if (reduce) btn.textContent = "재생"; btn.addEventListener("click", function () { run = !run; btn.textContent = run ? "멈춤" : "재생"; if (run) { reduce = false; start(); } }); }
  });
})();
