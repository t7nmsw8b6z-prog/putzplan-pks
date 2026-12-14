(function () {
  "use strict";
  var PLAN = window.PLAN;
  var SYNC_URL = "https://jsonblob.com/api/jsonBlob";
  var K_STATE = "putz_state", K_BLOB = "putz_blob", K_VIEW = "putz_sehen";
  var app = document.getElementById("app");

  // ---------- Hilfen ----------
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function dayKey(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  // Woche beginnt Montag. Schlüssel = Datum des Montags dieser Woche.
  function weekKey(d) {
    d = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    var wd = (d.getDay() + 6) % 7; // Mo=0
    d.setDate(d.getDate() - wd);
    return dayKey(d);
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  var DAYS = ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"];
  function niceDate(d) { return DAYS[d.getDay()] + ", " + d.getDate() + "." + (d.getMonth() + 1) + "."; }
  function weekLabel(k) { var p = k.split("-"); return "Woche ab Montag, " + (+p[2]) + "." + (+p[1]) + "."; }
  function ago(ts) {
    if (!ts) return "noch nie";
    var m = Math.round((Date.now() - ts) / 60000);
    if (m < 1) return "gerade eben";
    if (m < 60) return "vor " + m + " Min.";
    var h = Math.floor(m / 60);
    if (h < 24) return "vor " + h + " Std.";
    var d = new Date(ts);
    return "am " + d.getDate() + "." + (d.getMonth() + 1) + ". um " + d.getHours() + ":" + pad(d.getMinutes());
  }
  function toast(msg) {
    var t = document.createElement("div"); t.className = "toast"; t.textContent = msg;
    document.body.appendChild(t); setTimeout(function () { t.remove(); }, 2600);
  }

  // ---------- Modus ----------
  var params = new URLSearchParams(location.search);
  var viewId = params.get("sehen") || null;
  if (viewId) { try { localStorage.setItem(K_VIEW, viewId); } catch (e) {} }
  else if (params.has("mama")) { try { localStorage.removeItem(K_VIEW); } catch (e) {} }
  else { try { viewId = localStorage.getItem(K_VIEW); } catch (e) {} }
  var VIEWER = !!viewId;

  // ---------- Zustand ----------
  var state;
  function emptyState() { return { week: weekKey(new Date()), done: {}, updated: 0 }; }
  function load() {
    try { state = JSON.parse(localStorage.getItem(K_STATE)); } catch (e) { state = null; }
    if (!state || !state.done) state = emptyState();
    checkWeek();
  }
  function checkWeek() {
    var wk = weekKey(new Date());
    if (!VIEWER && state.week !== wk) { state = emptyState(); save(); }
  }
  function save() {
    state.updated = Date.now();
    try { localStorage.setItem(K_STATE, JSON.stringify(state)); } catch (e) {}
    if (!VIEWER) queuePush();
  }
  function isDone(id) { return !!state.done[id]; }
  function toggle(id) {
    if (VIEWER) return;
    checkWeek();
    if (state.done[id]) delete state.done[id]; else state.done[id] = Date.now();
    save();
  }

  // ---------- Räume ----------
  function allRooms() {
    var r = [];
    PLAN.floors.forEach(function (f) { f.rooms.forEach(function (x) { r.push(x); }); });
    return r;
  }
  function findRoom(id) {
    if (id === "start") return { id: "start", name: PLAN.start.title, tasks: PLAN.start.tasks, hint: PLAN.start.hint };
    if (id === "ende") return { id: "ende", name: PLAN.ende.title, tasks: PLAN.ende.tasks };
    var r = allRooms().filter(function (x) { return x.id === id; });
    return r[0] || null;
  }
  function count(room) {
    var n = 0; room.tasks.forEach(function (t) { if (isDone(t.id)) n++; });
    return { done: n, total: room.tasks.length, all: room.tasks.length > 0 && n === room.tasks.length };
  }
  function openPrio(room) {
    var p = 0;
    room.tasks.forEach(function (t) { if (t.prio && !isDone(t.id) && (!p || t.prio < p)) p = t.prio; });
    return p;
  }
  function badge(p) { return p ? '<span class="badge p' + p + '">Prio ' + p + "</span>" : ""; }

  // ---------- Ansichten ----------
  function render() {
    var h = location.hash.replace(/^#\/?/, "");
    if (h.indexOf("raum/") === 0) return renderRoom(decodeURIComponent(h.slice(5)));
    if (h === "einstellungen") return renderSettings();
    renderHome();
  }

  function viewerBox() {
    if (!VIEWER) return "";
    var wk = weekKey(new Date());
    var s = '<div class="viewer"><b>Mitsehen-Ansicht</b> (nur anschauen). Zuletzt geändert: ' + ago(state.updated) + ".";
    if (state.week && state.week !== wk) s += "<br>Diese Woche wurde noch nichts abgehakt. Angezeigt: " + esc(weekLabel(state.week)) + ".";
    if (syncError) s += "<br>⚠️ Verbindung klappt gerade nicht.";
    return s + "</div>";
  }

  function tileHtml(r, nowId) {
    if (r.skip) return '<div class="tile skip"><span class="n">' + esc(r.name) + '</span><span class="c">Nicht reinigen</span></div>';
    var c = count(r), p = openPrio(r), now = r.id === nowId;
    var cls = "tile" + (c.all ? " done" : c.done ? " started" : "") + (now ? " now" : "");
    var top = now ? '<span class="nowtag">' + SIGN + 'Jetzt dran</span>' : (!c.all && p ? badge(p) : "");
    return '<button class="' + cls + '" data-room="' + r.id + '">' + (top ? '<span class="top">' + top + "</span>" : "") +
      '<span class="n">' + esc(r.name) + "</span>" +
      '<span class="c">' + (c.all ? CHECK_S + " Fertig" : c.done + " von " + c.total) + "</span>" +
      (!c.all && c.done ? '<span class="mini"><i style="transform:scaleX(' + (c.done / c.total) + ')"></i></span>' : "") + "</button>";
  }

  function renderHome() {
    var rooms = allRooms().filter(function (r) { return !r.skip; });
    var fin = rooms.filter(function (r) { return count(r).all; }).length;
    var st = count(findRoom("start")), en = count(findRoom("ende"));
    var nowId = nextUp();
    var html = '<div class="wrap">';
    html += '<header class="head"><h1>Putzplan</h1><p class="date">' + niceDate(new Date()) + "</p></header>";
    html += viewerBox();
    html += '<div class="progress"><p class="txt"><b>' + fin + "</b> von " + rooms.length + " Räumen sauber</p>" +
      '<div class="bar"><i style="transform:scaleX(' + (fin / rooms.length) + ')"></i></div></div>';

    html += '<p class="hint">' + esc(PLAN.start.hint) + "</p>";
    html += '<div class="banners">';
    html += bannerBtn("start", PLAN.start.title, st, nowId);
    html += bannerBtn("ende", PLAN.ende.title, en, nowId);
    html += "</div>";

    html += '<div class="house"><div class="roof" aria-hidden="true"></div>';
    PLAN.floors.forEach(function (f, i) {
      var stairs = f.rooms.filter(function (r) { return r.id === "treppe"; });
      html += '<section class="storey"><h2 class="floor">' + esc(f.name) + '</h2><div class="grid">';
      f.rooms.forEach(function (r) { if (r.id !== "treppe") html += tileHtml(r, nowId); });
      html += "</div></section>";
      stairs.forEach(function (r) { html += '<div class="stairs">' + tileHtml(r, nowId) + "</div>"; });
    });
    html += "</div>";

    html += '<p class="legend">' + badge(1) + " zuerst &nbsp; " + badge(2) + " danach &nbsp; " + badge(3) + " zum Schluss</p>";
    html += footer();
    html += "</div>";
    app.innerHTML = html;
  }

  function bannerBtn(id, title, c, nowId) {
    var now = id === nowId;
    return '<button class="banner ' + id + (c.all ? " done" : "") + (now ? " now" : "") + '" data-room="' + id + '">' +
      (now ? '<span class="nowtag">' + SIGN + "Jetzt dran</span>" : "") +
      '<span class="n">' + esc(title) + "</span>" +
      '<span class="c">' + (c.all ? CHECK_S + " Fertig" : c.done + " von " + c.total) + "</span></button>";
  }
  // Was ist als Nächstes dran? Start, dann Räume mit offenen Prio-1-Aufgaben, dann der Rest in Reihenfolge, dann Abschluss.
  function nextUp() {
    if (VIEWER) return null;
    if (!count(findRoom("start")).all) return "start";
    var rooms = allRooms().filter(function (r) { return !r.skip; });
    var r1 = rooms.filter(function (r) { return openPrio(r) === 1; })[0];
    if (r1) return r1.id;
    var r2 = rooms.filter(function (r) { return !count(r).all; })[0];
    if (r2) return r2.id;
    return count(findRoom("ende")).all ? null : "ende";
  }

  function footer() {
    var s = '<div class="foot"><span>';
    if (VIEWER) s += '<span class="dot ' + (syncError ? "wait" : "ok") + '"></span>' + (syncError ? "keine Verbindung" : "live");
    else s += '<span class="dot ' + syncDot() + '"></span>' + syncText();
    s += '</span><button data-go="einstellungen">Einstellungen</button></div>';
    return s;
  }

  function renderRoom(id) {
    var r = findRoom(id);
    if (!r || r.skip) { location.hash = ""; return; }
    var c = count(r);
    var html = '<div class="wrap room">';
    html += '<button class="back" data-go="">‹ Alle Räume</button>';
    html += viewerBox();
    html += '<header class="roomhead' + (c.all ? " done" : "") + '"><h1>' + esc(r.name) + "</h1>";
    html += '<p class="sub">' + (c.all ? "Alles erledigt" : c.done + " von " + c.total + " erledigt") + "</p></header>";
    if (r.hint) html += '<p class="hint">' + esc(r.hint) + "</p>";
    if (r.note) html += '<p class="note">' + esc(r.note) + "</p>";
    html += '<ul class="tasks">';
    r.tasks.forEach(function (t) {
      var on = isDone(t.id);
      html += '<li><button class="task' + (on ? " on" : "") + '" data-task="' + t.id + '"' + (VIEWER ? " disabled" : "") + ">";
      html += '<span class="box">' + CHECK + '</span><span class="tx">' + badge(t.prio) + esc(t.text) + "</span></button></li>";
    });
    html += "</ul>";
    if (c.all) html += '<p class="finished">' + esc(r.name) + " ist sauber.</p>";
    html += '<button class="big' + (c.all ? "" : " light") + '" data-go="">Zurück zu allen Räumen</button>';
    html += "</div>";
    app.innerHTML = html;
  }

  var SIGN = '<svg class="sign" viewBox="0 0 20 24" aria-hidden="true"><path d="M10 1L2 23h4l4-12 4 12h4z" fill="#1F3A5F"/></svg>';
  var CHECK_S = '<svg class="cs" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

  var CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  var confirmReset = false;
  function renderSettings() {
    var html = '<div class="wrap settings">';
    html += '<button class="back" data-go="">← Übersicht</button><h1 style="font-size:1.6rem">Einstellungen</h1>';
    if (VIEWER) {
      html += "<p>Du schaust nur zu. Abhaken geht nur auf Mamas Handy.</p>";
      html += '<button class="big light" data-act="leave">Mitsehen beenden</button>';
    } else {
      html += "<h2>Paul mitsehen lassen</h2>";
      var link = shareLink();
      if (link) {
        html += "<p>Diesen Link an Paul schicken. Er sieht dann, was schon abgehakt ist.</p>";
        html += '<button class="big" data-act="share">Link an Paul schicken</button>';
        html += '<p class="code">' + esc(link) + "</p>";
      } else {
        html += "<p>Wird vorbereitet … (braucht einmal Internet)</p>";
        html += '<button class="big light" data-act="retry">Nochmal versuchen</button>';
      }
      html += "<p>Status: " + syncText() + "</p>";
      html += '<h2>Neu anfangen</h2><p>Am Montag fängt die Liste automatisch neu an. Nur drücken, wenn du von vorn beginnen willst.</p>';
      html += confirmReset
        ? '<button class="big danger" data-act="reset2">Ja, alle Haken löschen</button><button class="big light" data-act="reset0">Abbrechen</button>'
        : '<button class="big light" data-act="reset1">Alle Haken löschen</button>';
    }
    html += "</div>";
    app.innerHTML = html;
  }

  // ---------- Klicks ----------
  var rerender = null;
  app.addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.room) { location.hash = "#/raum/" + b.dataset.room; return; }
    if (b.dataset.go !== undefined) { confirmReset = false; location.hash = "#/" + b.dataset.go; return; }
    if (b.dataset.task) {
      toggle(b.dataset.task);
      b.classList.toggle("on", isDone(b.dataset.task));
      if (navigator.vibrate) { try { navigator.vibrate(15); } catch (x) {} }
      clearTimeout(rerender); rerender = setTimeout(render, 260); return;
    }
    var a = b.dataset.act;
    if (a === "share") doShare();
    else if (a === "retry") { pushNow(); }
    else if (a === "reset1") { confirmReset = true; render(); }
    else if (a === "reset0") { confirmReset = false; render(); }
    else if (a === "reset2") { confirmReset = false; state = emptyState(); save(); toast("Alles zurückgesetzt"); location.hash = "#/"; render(); }
    else if (a === "leave") { try { localStorage.removeItem(K_VIEW); } catch (x) {} location.href = location.pathname + "?mama"; }
  });
  window.addEventListener("hashchange", function () { render(); window.scrollTo(0, 0); });

  // ---------- Sync (Mitsehen) ----------
  var blobId = null, pushTimer = null, pushing = false, dirty = false, syncError = false, lastPush = 0;
  try { blobId = localStorage.getItem(K_BLOB); } catch (e) {}

  function shareLink() {
    if (!blobId) return null;
    return location.origin + location.pathname + "?sehen=" + encodeURIComponent(blobId);
  }
  function syncDot() { return blobId && !dirty && !syncError ? "ok" : "wait"; }
  function syncText() {
    if (!blobId) return syncError ? "Mitsehen noch nicht eingerichtet (kein Internet?)" : "Mitsehen wird eingerichtet …";
    if (dirty || syncError) return "auf dem Handy gespeichert, wird gesendet sobald Internet da ist";
    return "gespeichert und an Paul gesendet";
  }
  function doShare() {
    var link = shareLink(); if (!link) return;
    if (navigator.share) {
      navigator.share({ title: "Putzplan PKS – mitsehen", text: "Hier siehst du, wie weit ich beim Putzen bin:", url: link }).catch(function () {});
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(link).then(function () { toast("Link kopiert"); });
    }
  }
  function queuePush() {
    dirty = true;
    clearTimeout(pushTimer);
    pushTimer = setTimeout(pushNow, 1200);
  }
  function payload() { return JSON.stringify({ app: "putzplan-pks", v: 1, week: state.week, done: state.done, updated: state.updated }); }
  function pushNow() {
    if (VIEWER || pushing) return;
    pushing = true;
    var p;
    if (!blobId) {
      p = fetch(SYNC_URL, { method: "POST", headers: { "Content-Type": "application/json", "Accept": "application/json" }, body: payload() })
        .then(function (res) {
          if (!res.ok) throw new Error("HTTP " + res.status);
          var loc = res.headers.get("Location") || res.headers.get("location") || "";
          var id = loc.split("/").pop();
          if (!id) throw new Error("keine ID");
          blobId = id;
          try { localStorage.setItem(K_BLOB, id); } catch (e) {}
        });
    } else {
      p = fetch(SYNC_URL + "/" + encodeURIComponent(blobId), { method: "PUT", headers: { "Content-Type": "application/json", "Accept": "application/json" }, body: payload() })
        .then(function (res) {
          if (res.status === 404) { blobId = null; try { localStorage.removeItem(K_BLOB); } catch (e) {} throw new Error("weg"); }
          if (!res.ok) throw new Error("HTTP " + res.status);
        });
    }
    p.then(function () { dirty = false; syncError = false; lastPush = Date.now(); })
      .catch(function () { syncError = true; })
      .then(function () { pushing = false; render(); });
  }

  function pull() {
    if (!VIEWER) return;
    fetch(SYNC_URL + "/" + encodeURIComponent(viewId), { headers: { "Accept": "application/json" }, cache: "no-store" })
      .then(function (res) { if (!res.ok) throw new Error("HTTP " + res.status); return res.json(); })
      .then(function (d) {
        if (d && d.done) { state = { week: d.week, done: d.week === weekKey(new Date()) ? d.done : {}, updated: d.updated || 0 }; }
        syncError = false;
        try { localStorage.setItem(K_STATE + "_sehen", JSON.stringify(state)); } catch (e) {}
      })
      .catch(function () { syncError = true; })
      .then(render);
  }

  // ---------- Start ----------
  if (VIEWER) {
    try { state = JSON.parse(localStorage.getItem(K_STATE + "_sehen")); } catch (e) {}
    if (!state || !state.done) state = { week: "", done: {}, updated: 0 };
    render();
    pull();
    setInterval(function () { if (!document.hidden) pull(); }, 20000);
    document.addEventListener("visibilitychange", function () { if (!document.hidden) pull(); });
  } else {
    load();
    render();
    // Mitsehen einrichten bzw. nachholen
    if (!blobId || state.updated > lastPush) { dirty = true; pushNow(); }
    window.addEventListener("online", function () { if (dirty || !blobId) pushNow(); });
    document.addEventListener("visibilitychange", function () {
      if (!document.hidden) { var w = state.week; checkWeek(); if (w !== state.week) render(); if (dirty || syncError) pushNow(); }
    });
    setInterval(function () { if (dirty && !pushing) pushNow(); }, 30000);
  }
  setInterval(function () { if (!document.hidden && VIEWER) render(); }, 60000);

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () { navigator.serviceWorker.register("sw.js").catch(function () {}); });
  }
})();
