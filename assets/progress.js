/* PROGRESS 탭: 보기 + 주인만 쓰는 바로 고치기
   자료는 저장소 live 브랜치의 progress.json. 고치면 GitHub API로 그 파일을 저장한다. */
(function () {
  "use strict";
  var REPO = "audals420-ui/audals420-ui.github.io", BRANCH = "live", FILE = "progress.json";
  var API = "https://api.github.com/repos/" + REPO + "/contents/" + FILE;
  var RAW = "https://raw.githubusercontent.com/" + REPO + "/" + BRANCH + "/" + FILE;
  var TK = "pg-token", DK = "pg-draft";
  var root = document.getElementById("pg-root"), bar = document.getElementById("pg-bar");
  if (!root || !window.fetch) return;
  var base = JSON.parse(document.getElementById("pg-base").textContent);
  var RES = base.research, data = base.data, sha = null, key = null;
  var editing = false, ver = 0, savedVer = 0, saving = false, inflight = null, blocked = false, timer = null, undo = [], lastText = null;

  /* ---------- 작은 도구 ---------- */
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function clone(x) { return JSON.parse(JSON.stringify(x)); }
  function get(store, k) { try { return store.getItem(k); } catch (e) { return null; } }
  function put(store, k, v) { try { if (v == null) store.removeItem(k); else store.setItem(k, v); } catch (e) { /* 저장이 막힌 브라우저 */ } }
  function p2(n) { return (n < 10 ? "0" : "") + n; }
  function today() { var d = new Date(); return d.getFullYear() + "." + p2(d.getMonth() + 1) + "." + p2(d.getDate()); }
  function month() { return today().slice(0, 7); }
  function dec(b64) { var s = atob(b64.replace(/\s/g, "")), u = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return new TextDecoder().decode(u); }
  function enc(t) { var u = new TextEncoder().encode(t), s = ""; for (var i = 0; i < u.length; i++) s += String.fromCharCode(u[i]); return btoa(s); }
  function title(id) { for (var i = 0; i < RES.length; i++) if (RES[i][0] === id) return RES[i][1]; return null; }
  function arr(x) { return Array.isArray(x) ? x : []; }

  /* 파일이 비었거나 손으로 고치다 빠진 칸이 있어도 화면이 깨지지 않게 */
  function norm(d) {
    if (!d || typeof d !== "object" || !Array.isArray(d.todo)) throw new Error("format");
    function items(l) { return arr(l).map(function (x) { return typeof x === "string" ? { t: x } : x; }); }
    d.now = arr(d.now); d.done = arr(d.done); d.removed = arr(d.removed); d.later = arr(d.later);
    d.todo.forEach(function (g) { g.items = items(g.items); });
    d.later.forEach(function (g) { g.items = items(g.items); });
    return d;
  }
  /* 사이트에 새로 올린 '완료' 탐구는 한 일에 저절로 더한다 */
  function merge(d) {
    var have = {};
    d.done.concat(d.now).forEach(function (x) { if (x.id) have[x.id] = 1; });
    d.removed.forEach(function (i) { have[i] = 1; });
    base.data.done.forEach(function (x) { if (x.id && !have[x.id]) d.done.push(clone(x)); });
    return d;
  }

  /* ---------- 읽기 ---------- */
  function headers(k) { var h = { Accept: "application/vnd.github+json" }; if (k) h.Authorization = "Bearer " + k; return h; }
  function fromApi(k) {
    return fetch(API + "?ref=" + BRANCH, { headers: headers(k), cache: "no-store" }).then(function (r) {
      if (!r.ok) { var e = new Error("http"); e.status = r.status; throw e; }
      return r.json();
    }).then(function (j) { var t = dec(j.content); return { sha: j.sha, text: t, data: norm(JSON.parse(t)) }; });
  }
  function pull() {
    return fromApi(key).catch(function () {
      return fetch(RAW, { cache: "no-cache" }).then(function (r) { if (!r.ok) throw new Error("raw"); return r.text(); })
        .then(function (t) { return { sha: null, text: t, data: norm(JSON.parse(t)) }; });
    });
  }
  var lastPull = 0;
  function refresh() {
    if (editing) return Promise.resolve();
    lastPull = Date.now();
    return pull().then(function (r) {
      if (editing || r.text === lastText) return;
      lastText = r.text; sha = r.sha; data = merge(r.data); draw();
    }).catch(function () { /* 못 읽으면 페이지에 들어 있는 내용을 그대로 둔다 */ });
  }

  /* ---------- 저장 ---------- */
  function say(t, bad) { var s = bar.querySelector(".pg-say"); if (s) { s.textContent = t; s.classList.toggle("bad", !!bad); } }
  function changed() {
    ver++; put(localStorage, DK, JSON.stringify(data));
    if (blocked) return;
    say("고치는 중…"); clearTimeout(timer); timer = setTimeout(save, 1500);
  }
  function save(force) {
    clearTimeout(timer);
    if (saving || (blocked && !force) || !key || savedVer === ver) return Promise.resolve();
    saving = true; say("저장 중…");
    var v = ver; data.updated = today();
    var text = JSON.stringify(data, null, 1) + "\n";
    return inflight = fetch(API, {
      method: "PUT", headers: headers(key),
      body: JSON.stringify({ message: "한 일과 할 일 고침", branch: BRANCH, sha: sha, content: enc(text) })
    }).then(function (r) {
      if (!r.ok) { var e = new Error("http"); e.status = r.status; throw e; }
      return r.json();
    }).then(function (j) {
      sha = j.content.sha; lastText = text; savedVer = v; saving = false; blocked = false;
      if (ver === v) {
        put(localStorage, DK, null);
        var d = new Date(); say("저장됨 " + p2(d.getHours()) + ":" + p2(d.getMinutes())); stamp();
      } else timer = setTimeout(save, 800);
    }).catch(function (e) {
      saving = false;
      if (e.status === 409 || e.status === 422) { blocked = true; conflict(); }
      else if (e.status === 401) { say("연결이 만료됐습니다. 다시 연결해 주세요. 고친 내용은 이 브라우저에 있습니다.", true); }
      else if (e.status === 403 || e.status === 404) { say("이 키로는 저장할 수 없습니다. 키의 Contents 권한이 Read and write인지 확인해 주세요.", true); }
      else { say("저장하지 못했습니다. 10초 뒤 다시 해 봅니다.", true); timer = setTimeout(save, 10000); }
    });
  }
  function conflict() {
    say("다른 기기에서 먼저 고쳤습니다. 어느 쪽을 남길까요?", true);
    var box = bar.querySelector(".pg-ask"); box.textContent = "";
    box.appendChild(btn("다른 기기 내용 불러오기", function () {
      fromApi(key).then(function (r) {
        sha = r.sha; lastText = r.text; data = merge(r.data); undo = []; blocked = false; savedVer = ver;
        put(localStorage, DK, null); box.textContent = ""; draw(); say("다른 기기 내용을 불러왔습니다");
      }).catch(function () { say("불러오지 못했습니다. 다시 눌러 주세요.", true); });
    }));
    box.appendChild(btn("지금 내용으로 덮어쓰기", function () {
      fromApi(key).then(function (r) { sha = r.sha; box.textContent = ""; return save(true); })
        .catch(function () { say("저장하지 못했습니다. 다시 눌러 주세요.", true); });
    }));
  }

  /* ---------- 고치기 부품 ---------- */
  function btn(label, fn, cls, name) {
    var b = el("button", "pg-b" + (cls ? " " + cls : ""), label); b.type = "button";
    if (name) { b.setAttribute("aria-label", name); b.title = name; }
    b.addEventListener("click", fn); return b;
  }
  function act(fn, focus) {
    undo.push(JSON.stringify(data)); if (undo.length > 50) undo.shift();
    fn(); draw(); changed();
    if (focus) { var f = root.querySelector('[data-f="' + focus + '"]'); if (f) f.focus(); }
  }
  function fit(t) { t.style.height = "auto"; t.style.height = t.scrollHeight + 2 + "px"; }
  function field(o, k, label, path, onEnter) {
    var t = el("textarea", "pg-in"); t.rows = 1; t.value = o[k] || ""; t.placeholder = label; t.setAttribute("aria-label", label);
    if (path) t.setAttribute("data-f", path);
    var before = null;
    t.addEventListener("focus", function () { before = JSON.stringify(data); });
    t.addEventListener("input", function () {
      if (before) { undo.push(before); before = null; }
      o[k] = t.value.replace(/\n/g, " "); fit(t); changed();
    });
    t.addEventListener("keydown", function (e) {
      if (e.key !== "Enter" || e.isComposing || e.keyCode === 229) return;   // 한글 조합 중 Enter는 무시
      e.preventDefault(); if (onEnter) onEnter(); else t.blur();
    });
    return t;
  }
  function pick(o) {
    var s = el("select", "pg-sel"); s.setAttribute("aria-label", "연결할 탐구 페이지");
    s.appendChild(new Option("연결한 탐구 없음", ""));
    RES.forEach(function (r) { s.appendChild(new Option(r[1], r[0])); });
    s.value = o.id || "";
    s.addEventListener("change", function () { act(function () { if (s.value) o.id = s.value; else delete o.id; }); });
    return s;
  }
  function tools(list, i, what, more) {
    var d = el("div", "pg-tools");
    (more || []).forEach(function (b) { d.appendChild(b); });
    function mv(j) { return function () { act(function () { var x = list.splice(i, 1)[0]; list.splice(j, 0, x); }); }; }
    var u = btn("↑", mv(i - 1), "", what + " 위로"), w = btn("↓", mv(i + 1), "", what + " 아래로");
    u.disabled = i === 0; w.disabled = i === list.length - 1;
    d.appendChild(u); d.appendChild(w);
    d.appendChild(btn(what === "이 시기" ? "시기 지우기" : what === "이 묶음" ? "묶음 지우기" : "×", function () { act(function () { list.splice(i, 1); }); }, "", what + " 지우기"));
    return d;
  }
  function finish(list, i, t, id, kind) {
    act(function () { list.splice(i, 1); var x = { when: month(), t: t, kind: kind }; if (id) x.id = id; data.done.unshift(x); });
    say("한 일로 옮겼습니다");
  }
  function name(t, id) {
    if (!id || title(id) == null) return document.createTextNode(t || "");
    var a = el("a", "", t || title(id)); a.href = "../research/" + id + "/"; return a;
  }

  /* ---------- 그리기 ---------- */
  function items(list, path, kind) {
    var ul = el("ul");
    list.forEach(function (x, i) {
      var li = el("li"); if (x.done) li.className = "off";
      if (!editing) { li.appendChild(name(x.t, x.id)); if (x.done) li.appendChild(el("span", "sr-only", " (끝냄)")); }
      else {
        var c = el("input"); c.type = "checkbox"; c.checked = !!x.done; c.setAttribute("aria-label", "끝냄: " + (x.t || "할 일"));
        c.addEventListener("change", function () { act(function () { if (c.checked) x.done = true; else delete x.done; }); });
        li.appendChild(c);
        li.appendChild(field(x, "t", "할 일", path + "." + i, function () { act(function () { list.splice(i + 1, 0, { t: "" }); }, path + "." + (i + 1)); }));
        li.appendChild(tools(list, i, "이 줄", [btn("한 일로", function () { finish(list, i, x.t, x.id, kind || "할 일"); })]));
      }
      ul.appendChild(li);
    });
    return ul;
  }
  function addItem(g, path) { return btn("＋ 할 일", function () { act(function () { g.items.push({ t: "" }); }, path + "." + g.items.length); }, "add"); }

  function drawNow() {
    var box = root.querySelector("#pg-now"); box.textContent = "";
    data.now.forEach(function (x, i) {
      var a = el("article"), h = el("h3"), s = el("span", "status"), dl = el("dl");
      if (editing) {
        h.appendChild(field(x, "t", "제목", "now." + i)); s.appendChild(field(x, "state", "상태 (예: 제작 중)"));
      } else {
        h.appendChild(name(x.t, x.id));
        if (x.state) { s.appendChild(el("span", "dot doing")); s.appendChild(document.createTextNode(x.state)); }
      }
      [["지금까지", "sofar"], ["다음", "next"]].forEach(function (p) {
        if (!editing && !x[p[1]]) return;
        var d = el("div"), dd = el("dd"); d.appendChild(el("dt", "", p[0]));
        if (editing) dd.appendChild(field(x, p[1], p[0])); else dd.textContent = x[p[1]];
        d.appendChild(dd); dl.appendChild(d);
      });
      a.appendChild(h); a.appendChild(s); a.appendChild(dl);
      if (editing) {
        var row = el("div", "pg-row"); row.appendChild(pick(x));
        row.appendChild(tools(data.now, i, "이 일", [btn("한 일로", function () { finish(data.now, i, x.t, x.id, "완료"); })])); a.appendChild(row);
      }
      box.appendChild(a);
    });
    if (editing) box.appendChild(btn("＋ 지금 하는 일", function () { act(function () { data.now.push({ t: "", state: "", sofar: "", next: "" }); }, "now." + data.now.length); }, "add"));
  }
  function drawTodo() {
    var box = root.querySelector("#pg-todo"); box.textContent = "";
    data.todo.forEach(function (g, i) {
      var d = el("div"), w = el("span", "when"), k = el("span", "kind"), c = el("div", "what");
      if (editing) { w.appendChild(field(g, "when", "시기", "todo." + i)); k.appendChild(field(g, "kind", "분류")); }
      else { w.textContent = g.when; k.textContent = g.kind; }
      c.appendChild(items(g.items, "todo." + i, g.kind));
      if (editing) { var r = el("div", "pg-row"); r.appendChild(addItem(g, "todo." + i)); r.appendChild(tools(data.todo, i, "이 시기")); c.appendChild(r); }
      d.appendChild(w); d.appendChild(k); d.appendChild(c); box.appendChild(d);
    });
    if (editing) box.appendChild(btn("＋ 시기", function () { act(function () { data.todo.push({ when: "", kind: "", items: [{ t: "" }] }); }, "todo." + data.todo.length); }, "add"));
  }
  function drawLater() {
    var box = root.querySelector("#pg-later"); box.textContent = "";
    data.later.forEach(function (g, i) {
      var d = el("div"), h = el("h4");
      if (editing) h.appendChild(field(g, "h", "묶음 이름", "later." + i)); else h.textContent = g.h;
      d.appendChild(h); d.appendChild(items(g.items, "later." + i));
      if (editing) { var r = el("div", "pg-row"); r.appendChild(addItem(g, "later." + i)); r.appendChild(tools(data.later, i, "이 묶음")); d.appendChild(r); }
      box.appendChild(d);
    });
    if (editing) box.appendChild(btn("＋ 묶음", function () { act(function () { data.later.push({ h: "", items: [{ t: "" }] }); }, "later." + data.later.length); }, "add"));
  }
  /* '2026.03~11' → 202611, 달이 없으면 202600 */
  function end(w) {
    var m = /^(\d{4})(?:.*?(?:(\d{4})\.)?(\d{2}))?$/.exec(String(w || "").replace(/\s|~$/g, ""));
    return m ? +(m[2] || m[1]) * 100 + (+m[3] || 0) : 0;
  }
  function term(n) {
    var y = Math.floor(n / 100), m = n % 100;
    if (!n) return [0, "시기를 적지 않은 것", ""];
    if (!m) return [y * 100, "달을 적지 않은 것", y + "년"];
    if (m >= 9) return [y * 100 + 9, "2학기", y + "년 9~12월"];
    if (m === 8) return [y * 100 + 8, "여름", y + "년 8월"];
    if (m >= 3) return [y * 100 + 3, "1학기", y + "년 3~7월"];
    return [y * 100 + 1, "겨울", y + "년 1~2월"];
  }
  function drawDone() {
    var box = root.querySelector("#pg-done"), groups = {}; box.textContent = "";
    data.done.forEach(function (x, i) { var n = end(x.when), t = term(n), g = groups[t[0]] || (groups[t[0]] = { t: t, l: [] }); g.l.push([x, i, n]); });
    if (editing) box.appendChild(btn("＋ 한 일", function () { act(function () { data.done.unshift({ when: month(), t: "", kind: "" }); }, "done.0"); }, "add"));
    Object.keys(groups).map(Number).sort(function (a, b) { return b - a; }).forEach(function (k) {
      var g = groups[k], h = el("div", "pg-term"), ul = el("ul", "pg-done");
      g.l.sort(function (a, b) { return b[2] - a[2] || a[1] - b[1]; });
      h.appendChild(el("h3", "", g.t[1])); h.appendChild(el("span", "label", (g.t[2] ? g.t[2] + " · " : "") + g.l.length + "건"));
      g.l.forEach(function (q) {
        var x = q[0], i = q[1], li = el("li");
        if (!editing) {
          li.appendChild(el("span", "mono", x.when)); var s = el("span"); s.appendChild(name(x.t, x.id)); li.appendChild(s); li.appendChild(el("span", "k", x.kind));
        } else {
          li.appendChild(field(x, "when", "시기 (예: 2026.11)")); li.appendChild(field(x, "t", "한 일", "done." + i)); li.appendChild(field(x, "kind", "분류 · 상태"));
          var r = el("div", "pg-row"), t = el("div", "pg-tools"); r.appendChild(pick(x));
          t.appendChild(btn("×", function () { act(function () { data.done.splice(i, 1); if (x.id) data.removed.push(x.id); }); }, "", "이 줄 지우기"));
          r.appendChild(t); li.appendChild(r);
        }
        ul.appendChild(li);
      });
      box.appendChild(h); box.appendChild(ul);
    });
  }
  function stamp() {
    document.getElementById("pg-n-done").textContent = data.done.length;
    document.getElementById("pg-n-now").textContent = data.now.length;
    document.getElementById("pg-asof").textContent = data.updated || "";
  }
  function draw() {
    root.classList.toggle("editing", editing);
    drawNow(); drawTodo(); drawLater(); drawDone(); stamp();
    if (editing) root.querySelectorAll("textarea.pg-in").forEach(fit);
    var u = bar.querySelector(".pg-undo"); if (u) u.disabled = !undo.length;
  }

  /* ---------- 고치기 시작 · 끝 ---------- */
  var openBtn = document.getElementById("pg-edit"), dlg = document.getElementById("pg-dlg"), form = dlg.querySelector("form"), msg = document.getElementById("pg-msg");
  function start() {
    openBtn.disabled = true;
    return fromApi(key).then(function (r) {
      sha = r.sha; lastText = r.text; data = merge(r.data); undo = []; ver = savedVer = 0; blocked = false; editing = true;
      var draft = get(localStorage, DK), restored = false;
      if (draft && confirm("지난번에 저장되지 못한 내용이 이 브라우저에 있습니다. 불러올까요?\n취소하면 그 내용은 지워집니다.")) {
        try { undo.push(JSON.stringify(data)); data = norm(JSON.parse(draft)); restored = true; } catch (e) { undo = []; }
      } else put(localStorage, DK, null);
      bar.textContent = ""; bar.hidden = false;
      bar.appendChild(el("span", "pg-say", "고치면 바로 저장됩니다")).setAttribute("role", "status");
      bar.appendChild(el("span", "pg-ask"));
      bar.appendChild(btn("되돌리기", function () {
        if (!undo.length) return; data = norm(JSON.parse(undo.pop())); draw(); changed();
      }, "pg-undo"));
      bar.appendChild(btn("연결 해제", function () {
        if (ver !== savedVer && !confirm("아직 저장되지 않은 내용이 있습니다. 그래도 연결을 끊을까요?")) return;
        put(localStorage, TK, null); put(sessionStorage, TK, null); key = null; stop(true);
      }));
      bar.appendChild(btn("수정 끝내기", function () {
        (saving ? inflight : Promise.resolve()).then(function () { return save(); }).then(function () {
          if ((ver !== savedVer || saving) && !confirm("아직 저장되지 않은 내용이 있습니다. 그래도 끝낼까요?\n내용은 이 브라우저에 남아 있습니다.")) return;
          stop();
        });
      }, "main"));
      openBtn.hidden = true; draw(); if (restored) changed();
    }).then(function () { openBtn.disabled = false; }, function (e) { openBtn.disabled = false; throw e; });
  }
  function stop() {
    clearTimeout(timer); editing = false; bar.hidden = true; openBtn.hidden = false; openBtn.focus();
    if (ver !== savedVer) { lastText = null; draw(); refresh(); } else draw();
  }
  function ask(t) { msg.textContent = t || ""; if (!dlg.open) dlg.showModal(); }
  function why(e) {
    if (e.status === 401) return "키가 맞지 않거나 만료됐습니다. 새로 만들어 붙여 주세요.";
    if (e.status === 403 || e.status === 404) return "이 키로는 저장소를 읽을 수 없습니다. 저장소 선택과 권한을 확인해 주세요.";
    return "GitHub에 연결하지 못했습니다. 잠시 뒤 다시 해 주세요.";
  }
  openBtn.hidden = false;
  openBtn.addEventListener("click", function () {
    key = get(sessionStorage, TK) || get(localStorage, TK);
    if (!key) return ask();
    start().catch(function (e) { ask(why(e)); });
  });
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var i = form.querySelector("#pg-key"), keep = form.querySelector("#pg-keep").checked, v = i.value.trim();
    if (!/^[\x21-\x7e]+$/.test(v)) { msg.textContent = "키를 붙여 넣어 주세요."; return; }
    key = v; msg.textContent = "연결하는 중…";
    start().then(function () {
      put(localStorage, TK, keep ? v : null); put(sessionStorage, TK, keep ? null : v); i.value = ""; dlg.close();
    }).catch(function (err) { key = null; msg.textContent = why(err); });
  });
  dlg.querySelector(".pg-x").addEventListener("click", function () { form.querySelector("#pg-key").value = ""; dlg.close(); });
  window.addEventListener("beforeunload", function (e) { if (editing && ver !== savedVer) { e.preventDefault(); e.returnValue = ""; } });
  window.addEventListener("resize", function () { if (editing) root.querySelectorAll("textarea.pg-in").forEach(fit); });
  document.addEventListener("visibilitychange", function () { if (!document.hidden && Date.now() - lastPull > 60000) refresh(); });
  key = get(sessionStorage, TK) || get(localStorage, TK);
  refresh();
})();
