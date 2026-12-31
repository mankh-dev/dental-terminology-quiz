/* OPENCOUNT: per-device opens, shown in the footer */
(function(){ var n = 1; try { n = parseInt(localStorage.getItem("denterm3.opens") || "0", 10) + 1; localStorage.setItem("denterm3.opens", String(n)); } catch(e){} window.__OPENS_DEVICE = n; })();

(function(){
  "use strict";
  window.__dentalReady = Promise.all([
    fetch("data/bank.json", {cache:"no-store"}).then(function(r){
      if (!r.ok) throw new Error("bank " + r.status);
      return r.json();
    }).then(function(d){ window.__dentalBank = d; }),
    fetch("data/book-quizzes.json", {cache:"no-store"}).then(function(r){
      if (!r.ok) throw new Error("quizzes " + r.status);
      return r.json();
    }).then(function(d){ window.__dentalQuizzes = d; })
  ]);
  window.__bankDone = new Promise(function(resolve){ window.__bankDoneResolve = resolve; });
  window.__bankError = function(err){
    try { console.error("Question data failed:", err); } catch(e){}
    if (document.getElementById("bank-error")) return;
    var box = document.createElement("div");
    box.id = "bank-error";
    box.setAttribute("role", "alert");
    box.style.cssText = "position:fixed;left:12px;right:12px;bottom:12px;z-index:2147483647;padding:12px 14px;border-radius:12px;background:#a83a34;color:#fff;font:14px/1.5 system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.25)";
    box.textContent = "Couldn't load the questions. Check your connection and reload the page.";
    document.body.appendChild(box);
  };
})();

;

/* ---- quiz sound effects (real audio files) + completion celebration ---- */
(function(){
  function play(id){
    var a = document.getElementById(id);
    if(!a) return;
    try { a.currentTime = 0; var pr = a.play(); if(pr && pr.catch) pr.catch(function(){}); } catch(e){}
  }
  window.__sfx = function(ok){ play(ok ? "sfxOk" : "sfxNo"); };
window.__celebrate = function(){
    try{
      if(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      var cv = document.createElement("canvas");
      cv.id = "celebrateCanvas";
      cv.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:2147482000";
      document.body.appendChild(cv);
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      function size(){ cv.width = innerWidth*dpr; cv.height = innerHeight*dpr; }
      size();
      var g = cv.getContext("2d");
      g.scale(dpr, dpr);
      var COLORS = ["#0f766e","#14b8a6","#f59e0b","#ef4444","#6366f1","#22c55e","#eab308"];
      var parts = [], W = innerWidth, H = innerHeight;
      for(var i=0;i<140;i++){
        parts.push({
          x: Math.random()*W,
          y: -20 - Math.random()*H*0.6,
          w: 5 + Math.random()*6,
          h: 8 + Math.random()*8,
          vy: 90 + Math.random()*160,
          vx: -40 + Math.random()*80,
          rot: Math.random()*Math.PI*2,
          vr: -4 + Math.random()*8,
          col: COLORS[(Math.random()*COLORS.length)|0]
        });
      }
      var start = null, last = null;
      function frame(ts){
        if(start === null){ start = ts; last = ts; }
        var dt = Math.min((ts - last)/1000, 0.05); last = ts;
        var elapsed = (ts - start)/1000;
        g.clearRect(0,0,W,H);
        var alive = 0;
        for(var i=0;i<parts.length;i++){
          var p = parts[i];
          p.vy += 220*dt;
          p.x += p.vx*dt; p.y += p.vy*dt; p.rot += p.vr*dt;
          if(p.y < H + 40) alive++;
          g.save();
          g.translate(p.x, p.y); g.rotate(p.rot);
          g.globalAlpha = elapsed > 4.2 ? Math.max(0, 1 - (elapsed-4.2)/1.0) : 1;
          g.fillStyle = p.col;
          g.fillRect(-p.w/2, -p.h/2, p.w, p.h);
          g.restore();
        }
        if(elapsed < 5.2 && alive > 0){ requestAnimationFrame(frame); }
        else { if(cv.parentNode) cv.parentNode.removeChild(cv); }
      }
      requestAnimationFrame(frame);
      window.addEventListener("resize", size, {once:true});
    }catch(e){}
  };
})();

;

(function(){
"use strict";
var DATA = {"banks":[{"id":"p1","name":"Introduction to dental anatomy","desc":"DDA101","items":[]},{"id":"p2","name":"The permanent maxillary incisors","desc":"DDA101","items":[]},{"id":"p3","name":"The permanent mandibular incisors","desc":"DDA101","items":[]},{"id":"p4","name":"The permanent canines","desc":"DDA101","items":[]},{"id":"p5","name":"The slides and the data","desc":"DDA101","items":[]}],"verses":[{"ar":"وَقُل رَّبِّ زِدْنِي عِلْمًا","en":"And say: My Lord, increase me in knowledge.","ref":"Ta-Ha 114"},{"ar":"يَرْفَعِ اللَّهُ الَّذِينَ آمَنُوا مِنكُمْ وَالَّذِينَ أُوتُوا الْعِلْمَ دَرَجَاتٍ","en":"Allah will raise those who have believed among you and those who were given knowledge, by degrees.","ref":"Al-Mujadila 11"},{"ar":"وَأَن لَّيْسَ لِلْإِنسَانِ إِلَّا مَا سَعَىٰ","en":"And that there is not for man except that for which he strives.","ref":"An-Najm 39"},{"ar":"فَإِنَّ مَعَ الْعُسْرِ يُسْرًا","en":"For indeed, with hardship comes ease.","ref":"Ash-Sharh 5"},{"ar":"إِنَّ اللَّهَ لَا يُغَيِّرُ مَا بِقَوْمٍ حَتَّىٰ يُغَيِّرُوا مَا بِأَنفُسِهِمْ","en":"Indeed, Allah will not change the condition of a people until they change what is in themselves.","ref":"Ar-Ra'd 11"}]};
var app = document.getElementById("app");
var L = "ABCDE";
var THEME_KEY = "denterm2.theme", HIST_KEY = "denterm3.hist", SLOT = "denterm3.stage.";

function el(tag, cls, text){
  var e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined && text !== null) e.textContent = text;
  return e;
}
function store(k, v){ try { localStorage.setItem(k, v); } catch(e){} }
function read(k){ try { return localStorage.getItem(k); } catch(e){ return null; } }
function unstore(k){ try { localStorage.removeItem(k); } catch(e){} }

/* ---- theme ---- */
var THEME_OPTIONS = [
  {id:"dark",label:"داكن",group:"dark",bg:"#0c0f11",surface:"#14181b",surface2:"#111518",text:"#e9edee",muted:"#96a0a5",line:"#232a2e",line2:"#333c41",accent:"#5fc9bc",accentSoft:"#11302d",onAccent:"#07201d"},
  {id:"light",label:"فاتح",group:"light",bg:"#f6f5f2",surface:"#ffffff",surface2:"#fbfaf8",text:"#232421",muted:"#8b8982",line:"#e5e2dc",line2:"#d3cfc7",accent:"#0e6f66",accentSoft:"#e7f1ef",onAccent:"#ffffff"},
  {id:"night",label:"ليلي",group:"dark",bg:"#0d1922",surface:"#14232d",surface2:"#11202a",text:"#e4eef4",muted:"#99aebc",line:"#243642",line2:"#35505f",accent:"#55b8d2",accentSoft:"#183b47",onAccent:"#06202a"},
  {id:"mint",label:"نعناعي",group:"light",bg:"#f1f5ee",surface:"#fbfdf9",surface2:"#e6eee2",text:"#202b22",muted:"#68766a",line:"#d9e2d5",line2:"#c1cec0",accent:"#5d7c57",accentSoft:"#e5eee1",onAccent:"#ffffff"},
  {id:"indigo",label:"نيلي",group:"dark",bg:"#111422",surface:"#1a1e31",surface2:"#161a2c",text:"#edf0ff",muted:"#a1a8c6",line:"#2c3048",line2:"#414765",accent:"#a99aff",accentSoft:"#292444",onAccent:"#17132b"},
  {id:"rose",label:"وردي",group:"light",bg:"#faf1f3",surface:"#fffafb",surface2:"#f2e6ea",text:"#342129",muted:"#806c75",line:"#ebdce2",line2:"#d7c0cb",accent:"#a45170",accentSoft:"#f3e1e9",onAccent:"#ffffff"}
];
var theme = read(THEME_KEY);
if (theme === "sage") theme = "mint";
if (theme === "ocean") theme = "night";
if (!THEME_OPTIONS.some(function(option){ return option.id === theme; })) {
  theme = (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) ? "dark" : "light";
}
function setTheme(t){
  theme = t;
  document.documentElement.setAttribute("data-theme", t);
  store(THEME_KEY, t);
}
setTheme(theme);

/* ---- history ---- */
var hist = { w:{}, s:{}, a:{} };
(function(){
  try {
    var raw = JSON.parse(read(HIST_KEY) || "null");
    if (raw && raw.w && raw.s) hist = { w: raw.w, s: raw.s, a: raw.a || {} };
  } catch(e){}
})();
function saveHist(){ store(HIST_KEY, JSON.stringify(hist)); }

/* ---- state ---- */
var LV = [["e", "Easy"], ["m", "Medium"], ["h", "Hard"]];
var state = { lv: { e: true, m: true, h: true }, run: null, vi: 0 };
function sig(){
  var out = "";
  for (var i = 0; i < LV.length; i++) if (state.lv[LV[i][0]]) out += LV[i][0];
  return out || "none";
}
function slotKey(bankId, signature){ return SLOT + bankId + "." + (signature || sig()); }
function loadSlot(bankId, signature){
  try {
    var v = JSON.parse(read(slotKey(bankId, signature)) || "null");
    if (v && v.items && v.items.length && v.results && v.results.length === v.items.length) {
      if (!v.picks || v.picks.length !== v.items.length) {
        v.picks = [];
        for (var q = 0; q < v.items.length; q++) v.picks.push(null);
      }
      return v;
    }
  } catch(e){}
  return null;
}
function matchingInProgressSlot(bankId, items){
  var current = sig();
  var signatures = [current, "emh", "em", "eh", "mh", "e", "m", "h"];
  var seen = {}, best = null, bestCount = 0;
  for (var s = 0; s < signatures.length; s++) {
    var signature = signatures[s];
    if (seen[signature]) continue;
    seen[signature] = true;
    var slot = loadSlot(bankId, signature);
    if (!slot || slot.done) continue;
    var saved = {};
    slot.items.forEach(function(pair, i){ saved[keyOf(pair[0], pair[1])] = slot.results[i]; });
    var count = items.reduce(function(n, pair){ return n + (saved[keyOf(pair[0], pair[1])] !== undefined && saved[keyOf(pair[0], pair[1])] !== null ? 1 : 0); }, 0);
    if (signature === current && count > 0) return slot;
    if (count > bestCount) { best = slot; bestCount = count; }
  }
  return bestCount > 0 ? best : null;
}
function saveSlot(bankId, slot){ try { store(slotKey(bankId), JSON.stringify(slot)); } catch(e){} }
function dropSlot(bankId){ unstore(slotKey(bankId)); }

function bankById(id){
  for (var i = 0; i < DATA.banks.length; i++) if (DATA.banks[i].id === id) return DATA.banks[i];
  return null;
}
function keyOf(b, i){ return b + ":" + i; }
function lvOf(item){ return item.lv || "m"; }
function inFilter(bankId, idx, item){
  if (state.lv[lvOf(item)]) return true;
  var k = keyOf(bankId, idx);
  return !!(state.lv.h && (hist.s[k] || hist.w[k]));
}
function stageItems(bank){
  var out = [];
  if (bank.book) {
    bank.items.forEach(function(it, i){ out.push([bank.id, i]); });
    return out;
  }
  bank.items.forEach(function(it, i){ if (inFilter(bank.id, i, it)) out.push([bank.id, i]); });
  return out;
}
function totalQuestions(){
  return DATA.banks.reduce(function(a, b){ return a + b.items.length; }, 0);
}
function selectedTotal(){
  return DATA.banks.reduce(function(a, b){ return a + stageItems(b).length; }, 0);
}
function completedInStage(bank){
  return stageItems(bank).reduce(function(n, pair){ return n + (hist.a[keyOf(pair[0], pair[1])] ? 1 : 0); }, 0);
}
function pctOf(r, t){ return t ? Math.round(100 * r / t) : 0; }
function reviewList(kind){
  var out = [];
  DATA.banks.forEach(function(b){
    b.items.forEach(function(it, i){
      var k = keyOf(b.id, i);
      if (kind === "w" ? hist.w[k] : hist.s[k]) out.push([b.id, i]);
    });
  });
  return out;
}

/* ---- start ---- */
var themeMenuLayer = null, themeMenuTrigger = null, themeMenuKeyHandler = null;
function closeThemeMenu(restoreFocus){
  if (!themeMenuLayer) return;
  var trigger = themeMenuTrigger;
  if (themeMenuKeyHandler) document.removeEventListener("keydown", themeMenuKeyHandler);
  if (themeMenuLayer.parentNode) themeMenuLayer.parentNode.removeChild(themeMenuLayer);
  themeMenuLayer = null;
  themeMenuTrigger = null;
  themeMenuKeyHandler = null;
  if (trigger) {
    trigger.setAttribute("aria-expanded", "false");
    if (restoreFocus && trigger.isConnected) trigger.focus();
  }
}
function openThemeMenu(trigger){
  if (themeMenuLayer) { closeThemeMenu(false); return; }
  var layer = el("div", "theme-menu-layer");
  var panel = el("div", "theme-menu-panel");
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-modal", "true");
  panel.setAttribute("aria-label", "اختار الثيم");
  panel.setAttribute("dir", "rtl");
  var head = el("div", "theme-menu-head");
  var titles = el("div", "theme-menu-titles");
  titles.appendChild(el("h2", "theme-menu-title", "اختار الثيم"));
  titles.appendChild(el("p", "theme-menu-subtitle", "كل ثيم بيغير ألوان التطبيق كله"));
  head.appendChild(titles);
  var close = el("button", "theme-menu-close", "×");
  close.type = "button";
  close.setAttribute("aria-label", "إغلاق");
  close.onclick = function(event){ event.stopPropagation(); closeThemeMenu(true); };
  head.appendChild(close);
  panel.appendChild(head);
  var options = el("div", "theme-menu-options");
  THEME_OPTIONS.forEach(function(option){
    var choice = el("button", "theme-choice");
    choice.type = "button";
    choice.setAttribute("data-theme-option", option.id);
    choice.setAttribute("data-theme-group", option.group);
    choice.setAttribute("aria-label", option.label + "، ثيم");
    choice.setAttribute("aria-pressed", theme === option.id ? "true" : "false");
    choice.setAttribute("dir", "rtl");
    var preview = el("span", "theme-preview");
    preview.setAttribute("aria-hidden", "true");
    preview.style.setProperty("--preview-bg", option.bg);
    preview.style.setProperty("--preview-text", option.text);
    preview.style.setProperty("--preview-muted", option.muted);
    preview.style.setProperty("--preview-accent", option.accent);
    preview.appendChild(el("span", "theme-preview-head"));
    preview.appendChild(el("span", "theme-preview-line"));
    preview.appendChild(el("span", "theme-preview-line short"));
    var footer = el("span", "theme-preview-footer");
    footer.appendChild(el("span", "theme-preview-accent"));
    footer.appendChild(el("span", "theme-preview-dot"));
    preview.appendChild(footer);
    choice.appendChild(preview);
    choice.appendChild(el("span", "theme-choice-name", option.label));
    choice.appendChild(el("span", "theme-choice-mark", "✓"));
    choice.onclick = function(){ setTheme(option.id); closeThemeMenu(true); };
    options.appendChild(choice);
  });
  panel.appendChild(options);
  panel.addEventListener("click", function(event){ event.stopPropagation(); });
  layer.addEventListener("click", function(){ closeThemeMenu(false); });
  layer.appendChild(panel);
  document.body.appendChild(layer);
  trigger.setAttribute("aria-expanded", "true");
  themeMenuLayer = layer;
  themeMenuTrigger = trigger;
  themeMenuKeyHandler = function(event){
    if (event.key === "Escape") { event.preventDefault(); closeThemeMenu(true); }
  };
  document.addEventListener("keydown", themeMenuKeyHandler);
  close.focus();
}
function themeSwitch(){
  var control = el("div", "theme-control");
  var trigger = el("button", "theme-trigger");
  trigger.type = "button";
  trigger.setAttribute("aria-label", "الثيمات");
  trigger.setAttribute("title", "الثيمات");
  trigger.setAttribute("aria-haspopup", "dialog");
  trigger.setAttribute("aria-expanded", "false");
  trigger.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.2a8.8 8.8 0 0 0 0 17.6h1.2a2 2 0 0 0 1.1-3.7 1.35 1.35 0 0 1 .75-2.48h1.15A4.6 4.6 0 0 0 20.8 10C20.8 6.25 16.86 3.2 12 3.2Z"/><circle cx="7.5" cy="11" r=".9"/><circle cx="10" cy="7.4" r=".9"/><circle cx="14.2" cy="7.2" r=".9"/></svg>';
  trigger.onclick = function(event){
    event.stopPropagation();
    if (themeMenuLayer) closeThemeMenu(false);
    else openThemeMenu(trigger);
  };
  control.appendChild(trigger);
  return control;
}

function verseBlock(){
  var cur = DATA.verses[0];
  var v = el("div", "verse");
  v.setAttribute("role", "note");
  v.setAttribute("aria-label", "Quran verse, Ta-Ha 114");
  v.appendChild(el("div", "ar", "\uFD3F" + cur.ar + "\uFD3E"));
  v.appendChild(el("div", "en", cur.en));
  return v;
}


var OPENS = null;
try {
  var __opens = parseInt(localStorage.getItem("denterm3.opens") || "0", 10) + 1;
  localStorage.setItem("denterm3.opens", String(__opens));
  OPENS = __opens;
} catch(e){}

function resetScroll(){
  try {
    window.scrollTo(0, 0);
    if (document.scrollingElement) document.scrollingElement.scrollTop = 0;
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
    var scrollers = document.querySelectorAll(".screen, .home-scroll, .run-scroll, #app");
    for (var i = 0; i < scrollers.length; i++) scrollers[i].scrollTop = 0;
    requestAnimationFrame(function(){
      window.scrollTo(0, 0);
      if (document.scrollingElement) document.scrollingElement.scrollTop = 0;
      for (var j = 0; j < scrollers.length; j++) scrollers[j].scrollTop = 0;
    });
  } catch(e){}
}
function showStart(){
  resetScroll();
  state.run = null;
  app.innerHTML = "";
  var s = el("div", "screen start");
  var homeFixed = el("div", "home-fixed");

  var head = el("div", "head");
  head.appendChild(el("h1", null, "Dental Anatomy"));
  head.appendChild(themeSwitch());
  homeFixed.appendChild(head);
  var sub = el("p", "sub", "");
  homeFixed.appendChild(sub);
  homeFixed.appendChild(verseBlock());
  s.appendChild(homeFixed);

  var homeScroll = el("div", "home-scroll");
  var diff = el("div", "diff");
  diff.appendChild(el("div", "label", "Difficulty"));
  var checks = el("div", "checks");
  LV.forEach(function(p){
    var b = el("button", "chk");
    b.setAttribute("role", "checkbox");
    b.setAttribute("aria-checked", state.lv[p[0]] ? "true" : "false");
    var bx = el("span", "bx");
    bx.innerHTML = '<svg viewBox="0 0 12 12" aria-hidden="true" focusable="false"><path d="M2.4 6.15 4.75 8.55 9.6 3.35" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    b.appendChild(bx);
    b.appendChild(el("span", null, p[1]));
    b.onclick = function(){
      state.lv[p[0]] = !state.lv[p[0]];
      showStart();
    };
    checks.appendChild(b);
  });
  diff.appendChild(checks);
  homeScroll.appendChild(diff);

  var rev = el("div", "diff review");
  rev.appendChild(el("div", "label", "Review"));
  var revrow = el("div", "checks");
  [["s", "Starred"], ["w", "Missed"]].forEach(function(p){
    var n = reviewList(p[0]).length;
    var b = el("button", "chk");
    var lead = el("span", "chk-lead");
    if (p[0] === "s") lead.innerHTML = '<svg class="revicon" viewBox="0 0 24 24" width="13" height="13" aria-hidden="true" focusable="false"><path d="M12 2.6l2.9 5.9 6.5.95-4.7 4.58 1.11 6.47L12 17.45 6.19 20.5 7.3 14.03 2.6 9.45l6.5-.95z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>';
    lead.appendChild(el("span", "revlabel-t", p[1]));
    b.appendChild(lead);
    b.appendChild(el("span", "revn", String(n)));
    if (!n) b.disabled = true;
    b.onclick = function(){ openReview(p[0]); };
    revrow.appendChild(b);
  });
  rev.appendChild(revrow);
  homeScroll.appendChild(rev);

  var stages = el("div", "stages");
  DATA.banks.forEach(function(b, stageIndex){
    var items = stageItems(b);
    var n = items.length;
    var slot = matchingInProgressSlot(b.id, items) || loadSlot(b.id);
    var migrated = false;
    ["emh", "em", "eh", "mh", "e", "m", "h"].forEach(function(signature){
      var savedSlot = loadSlot(b.id, signature);
      if (savedSlot && savedSlot.items && savedSlot.results) savedSlot.items.forEach(function(pair, i){
        if (savedSlot.results[i] !== null && !hist.a[keyOf(pair[0], pair[1])]) {
          hist.a[keyOf(pair[0], pair[1])] = 1;
          migrated = true;
        }
      });
    });
    if (migrated) saveHist();
    var completed = items.reduce(function(total, pair){ return total + (hist.a[keyOf(pair[0], pair[1])] ? 1 : 0); }, 0);
    var savedResults = {};
    if (slot && slot.items && slot.results) slot.items.forEach(function(pair, i){ savedResults[keyOf(pair[0], pair[1])] = slot.results[i]; });
    var answeredInSelection = items.reduce(function(total, pair){ return total + (savedResults[keyOf(pair[0], pair[1])] !== undefined && savedResults[keyOf(pair[0], pair[1])] !== null ? 1 : 0); }, 0);
    var inProgress = !!(slot && !slot.done && n > 0 && answeredInSelection > 0 && answeredInSelection < n);
    var card = el("div", b.book ? "stage stage-book" : "stage");
    card.setAttribute("role", "group");
    card.setAttribute("aria-label", b.name);
    card.setAttribute("data-bank-id", b.id);
    card.setAttribute("data-total", String(n));
    card.setAttribute("data-completed", String(completed));

    var top = el("div", "stage-top");
    if (!b.book) top.appendChild(el("span", "stage-number", String(stageIndex + 1).padStart(2, "0")));
    top.appendChild(el("span", "stage-total", String(n) + " questions"));
    card.appendChild(top);
    var nameEl = el("div", "sname", b.name);
    if (b.book) nameEl.dir = "ltr";
    card.appendChild(nameEl);

    var prog = el("div", "stage-progress");
    var compEl = el("span", "stage-completed");
    compEl.appendChild(el("span", "completed-word", "Completed "));
    compEl.appendChild(document.createTextNode(completed + "/" + n));
    prog.appendChild(compEl);
    prog.appendChild(el("span", "stage-percent", n ? String(Math.round(100 * completed / n)) + "%" : "0%"));
    card.appendChild(prog);
    var track = el("div", "stage-track");
    var fill = el("span", "stage-fill");
    fill.style.width = (n ? Math.min(100, Math.round(100 * completed / n)) : 0) + "%";
    track.appendChild(fill);
    card.appendChild(track);

    var start = el("button", "stage-start", n === 0 ? "None available" : (inProgress ? "Continue" : "Start"));
    start.type = "button";
    start.disabled = n === 0;
    start.onclick = function(){ openStage(b); };
    card.appendChild(start);
    stages.appendChild(card);
  });
  homeScroll.appendChild(stages);

  var bookCard = el("div", "book-card");
  bookCard.dir = "rtl";
  var bookCover = el("div", "book-cover");
  var coverImg = document.createElement("img");
  coverImg.src = "assets/book-cover.jpg";
  coverImg.alt = "غلاف كتاب القسم";
  coverImg.onerror = function(){ coverImg.remove(); };
  bookCover.appendChild(coverImg);
  bookCard.appendChild(bookCover);
  var bookBody = el("div", "book-body");
  bookBody.appendChild(el("div", "book-title", "كتاب القسم المعدل"));
  bookBody.appendChild(el("p", "book-desc", "كلام الدكتور والسلايدات والصور مدموجة جوه، كل حاجة في مكان واحد. 70 صفحة بدل 130 صفحة."));
  var bookDl = el("a", "book-dl", "تحميل الـPDF");
  bookDl.id = "bookDownload";
  if (window.__BOOK_READY) {
    bookDl.href = window.__BOOK_READY;
    bookDl.setAttribute("download", "");
  } else {
    bookDl.setAttribute("aria-disabled", "true");
  }
  bookBody.appendChild(bookDl);
  bookCard.appendChild(bookBody);
  homeScroll.appendChild(bookCard);

  var cred = el("div", "credit", "Made By Rokaya Khalefa :) \u00b7 " + (window.__OPENS_DEVICE || 1) + " opens");
  var opens = el("span", "opensn", "");
  opens.id = "opensLine";
  if (OPENS !== null) opens.textContent = OPENS + " opens";
  cred.appendChild(opens);
  homeScroll.appendChild(cred);
  s.appendChild(homeScroll);
  app.appendChild(s);
  var coreBanks = DATA.banks.filter(function(b){ return !b.book; });
  var tot = coreBanks.reduce(function(a, b){ return a + b.items.length; }, 0);
  var sel = coreBanks.reduce(function(a, b){ return a + stageItems(b).length; }, 0);
  var hasBook = DATA.banks.some(function(b){ return b.book; });
  var stageLabel = coreBanks.length + (coreBanks.length === 1 ? " section" : " sections") + (hasBook ? " + quizzes" : "");
  sub.textContent = (sel === tot ? String(tot) + " questions" : String(sel) + " questions selected") + " · " + stageLabel;
  sub.setAttribute("data-selected-questions", String(sel));
  sub.setAttribute("data-source-questions", String(tot));
}

function openStage(bank){
  var fresh = stageItems(bank);
  if (!fresh.length) return;
  var slot = matchingInProgressSlot(bank.id, fresh) || loadSlot(bank.id);
  var carryLast = (slot && slot.last) ? slot.last : null;
  if (slot && !slot.done) {
    var prior = {};
    slot.items.forEach(function(pair, i){ prior[keyOf(pair[0], pair[1])] = { result: slot.results[i], pick: slot.picks ? slot.picks[i] : null }; });
    var results = [], picks = [];
    fresh.forEach(function(pair){
      var saved = prior[keyOf(pair[0], pair[1])];
      results.push(saved ? saved.result : null);
      picks.push(saved ? saved.pick : null);
    });
    var j = results.findIndex(function(x){ return x === null; });
    if (j >= 0 && results.some(function(x){ return x !== null; })) {
      state.run = { bankId: bank.id, items: fresh, i: j, results: results, picks: picks, last: carryLast };
      saveRun();
      renderRun();
      return;
    }
  }
  {
    var results = [], picks = [];
    for (var i = 0; i < fresh.length; i++) { results.push(null); picks.push(null); }
    state.run = { bankId: bank.id, items: fresh, i: 0, results: results, picks: picks, last: carryLast };
  }
  renderRun();
}

function openReview(kind){
  var list = reviewList(kind);
  if (!list.length) return;
  var results = [], picks = [];
  for (var i = 0; i < list.length; i++) { results.push(null); picks.push(null); }
  state.run = { bankId: list[0][0], items: list, i: 0, results: results, picks: picks, last: null, review: kind };
  renderRun();
}

/* ---- run ---- */
function saveRun(){
  if (state.run && state.run.review) return;
  if (!state.run) return;
  saveSlot(state.run.bankId, {
    items: state.run.items,
    i: state.run.i,
    results: state.run.results,
    picks: state.run.picks,
    done: false,
    last: state.run.last || null
  });
}
function runStats(){
  var r = 0, w = 0;
  state.run.results.forEach(function(x){ if (x === true) r++; else if (x === false) w++; });
  var a = r + w;
  return { r: r, w: w, a: a, pct: a ? Math.round(100 * r / a) : null };
}

function renderRun(){
  resetScroll();
  app.innerHTML = "";
  var run = state.run;
  var pair = run.items[run.i];
  var bank = bankById(pair[0]);
  var it = bank.items[pair[1]];
  var kkey = keyOf(pair[0], pair[1]);
  var review = run.review || null;
  var s = el("div", "screen run");

  var bar = el("div", "bar");
  var back = el("button", "back r");
  back.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path d="M15 5 8 12l7 7" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  back.setAttribute("aria-label", "Back");
  back.onclick = function(){ saveRun(); showStart(); };
  var barLine = el("div", "bar-line");
  bar.appendChild(barLine);
  barLine.appendChild(back);
  var STAR_PATH = "M12 2.6l2.9 5.9 6.5.95-4.7 4.58 1.11 6.47L12 17.45 6.19 20.5 7.3 14.03 2.6 9.45l6.5-.95z";
  function starSVG(filled){
    return '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path d="' + STAR_PATH + '" fill="' + (filled ? "currentColor" : "none") + '" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>';
  }
  var star = el("button", "star l");
  star.innerHTML = starSVG(!!hist.s[kkey]);
  star.setAttribute("aria-label", "Star this question");
  star.setAttribute("aria-pressed", hist.s[kkey] ? "true" : "false");
  function starPop(){
    star.classList.remove("pop");
    void star.offsetWidth;
    star.classList.add("pop");
    setTimeout(function(){ star.classList.remove("pop"); }, 520);
    for (var i = 0; i < 7; i++) {
      var sp = document.createElement("span");
      sp.className = "spark";
      var ang = (Math.PI * 2 * i) / 7 + Math.random() * 0.5;
      var dist = 13 + Math.random() * 8;
      sp.style.setProperty("--dx", Math.round(Math.cos(ang) * dist) + "px");
      sp.style.setProperty("--dy", Math.round(Math.sin(ang) * dist) + "px");
      star.appendChild(sp);
      (function(node){ setTimeout(function(){ if (node.parentNode) node.parentNode.removeChild(node); }, 1300); })(sp);
    }
  }
  function starSound(){
    try { var _sa = document.getElementById("sfxStar"); if (_sa) { _sa.currentTime = 0; var _pp = _sa.play(); if (_pp && _pp.catch) _pp.catch(function(){}); } } catch(e){}
  }
  star.addEventListener("pointerdown", starSound, {passive:true});
  star.onclick = function(){
    if (hist.s[kkey]) { delete hist.s[kkey]; star.innerHTML = starSVG(false); star.setAttribute("aria-pressed", "false"); }
    else { hist.s[kkey] = 1; star.innerHTML = starSVG(true); star.setAttribute("aria-pressed", "true"); }
    saveHist();
    starPop();
  };
  barLine.appendChild(star);
  s.appendChild(bar);

  var refreshStats = function(){};
  var stats = null;
  if (review) {
    s.appendChild(el("div", "revlabel", (review === "w" ? "Missed questions" : "Starred questions") + " · " + bank.name));
  } else {
    var st = runStats();
    stats = el("div", "stats compact");
    function cell(cls, label, value){
      var d = el("div", "stat " + cls);
      d.appendChild(el("div", "k", label));
      d.appendChild(el("div", "v", value));
      return d;
    }
    var cRight = cell("right", "Right", String(st.r));
    var cWrong = cell("wrong", "Wrong", String(st.w));
    var cPct = cell("pct", "Score", st.pct === null ? "—" : st.pct + "%");
    stats.appendChild(cRight);
    stats.appendChild(cWrong);
    stats.appendChild(cPct);
    barLine.insertBefore(stats, star);
    refreshStats = function(){
      var x = runStats();
      cRight.lastChild.textContent = String(x.r);
      cWrong.lastChild.textContent = String(x.w);
      cPct.lastChild.textContent = x.pct === null ? "—" : x.pct + "%";
    };
  }

  var progressRow = el("div", "progress-row");
  var track = el("div", "track");
  var fill = el("div", "fill");
  fill.style.width = (100 * (run.i + 1) / run.items.length) + "%";
  track.appendChild(fill);
  progressRow.appendChild(track);
  var count = el("div", "count", (run.i + 1) + " / " + run.items.length);
  progressRow.appendChild(count);
  bar.appendChild(progressRow);

  var prompt = el("div", "qprompt");
  var promptInner = el("div", "qprompt-inner");
  var qs = el("div", "qscroll");
  var qi = el("div", "qinner");
  if (it.g) promptInner.appendChild(el("div", "chip", it.g));
  var imageFrame = null, questionImage = null;
  function fitQuestionImage(){
    if (!imageFrame || !questionImage || !questionImage.naturalWidth || !questionImage.naturalHeight) return;
    var maxWidth = Math.min(640, Math.max(1, promptInner.clientWidth || window.innerWidth - 44));
    var maxHeight = Math.min(520, Math.max(1, window.innerHeight * 0.48));
    var scale = Math.min(1, maxWidth / questionImage.naturalWidth, maxHeight / questionImage.naturalHeight);
    var width = Math.max(1, Math.round(questionImage.naturalWidth * scale));
    var height = Math.max(1, Math.round(questionImage.naturalHeight * scale));
    imageFrame.style.width = width + "px";
    imageFrame.style.height = height + "px";
    questionImage.style.width = width + "px";
    questionImage.style.height = height + "px";
  }
  if (it.image) {
    imageFrame = el("div", "quiz-image-frame");
    imageFrame.dir = "ltr";
    questionImage = el("img", "quiz-question-image");
    questionImage.alt = it.imageAlt || "Question image";
    questionImage.onload = fitQuestionImage;
    imageFrame.appendChild(questionImage);
    promptInner.appendChild(imageFrame);
    questionImage.src = it.image;
  }
  if (it.q) {
    var qt = el("div", "qtext", it.q);
    qt.dir = "ltr";
    promptInner.appendChild(qt);
  }
  prompt.appendChild(promptInner);
  function revealImageMarker(){
    if (!imageFrame || !it.marker || imageFrame.querySelector(".quiz-image-marker")) return;
    var x = it.marker.x, y = it.marker.y;
    if (typeof x !== "number" || typeof y !== "number" || x < 0 || x > 1 || y < 0 || y > 1) return;
    var marker = el("span", "quiz-image-marker");
    marker.setAttribute("aria-hidden", "true");
    marker.style.setProperty("--mx", (x * 100) + "%");
    marker.style.setProperty("--my", (y * 100) + "%");
    imageFrame.appendChild(marker);
  }
  function answerDetails(){
    if (!it.explanation) return null;
    var card = el("div", "answer");
    card.appendChild(el("div", "alabel", it.explanationLabel || "Why?"));
    card.appendChild(el("div", "answer-text", it.explanation));
    return card;
  }

  var slot = el("div", "slot");
  var answered = false;

  function prevBtn(){
    var b = el("button", "navbtn");
    b.setAttribute("aria-label", "Previous question");
    if (run.i === 0) b.disabled = true;
    b.onclick = function(){
      if (run.i === 0) return;
      run.i -= 1;
      saveRun();
      renderRun();
    };
    return b;
  }
  function nextBtn(){
    var b = el("button", "btn primary", run.i + 1 >= run.items.length ? (review ? "Done" : "Finish") : "Next");
    b.onclick = next;
    return b;
  }
  function slotReset(){
    slot.innerHTML = "";
    var ph = el("div", "fb", "\u00A0");
    ph.style.visibility = "hidden";
    slot.appendChild(ph);
    return ph;
  }
  function actions(main){
    slotReset();
    var row = el("div", "slotrow");
    row.appendChild(prevBtn());
    if (main) row.appendChild(main);
    slot.appendChild(row);
  }
  function feedback(ok){
    slot.innerHTML = "";
    revealImageMarker();
    if (it.a === undefined) {
      var details = answerDetails();
      if (details) {
        qi.appendChild(details);
        details.scrollIntoView({block:"nearest"});
      }
    }
    var row = el("div", "slotrow");
    row.appendChild(prevBtn());
    row.appendChild(nextBtn());
    slot.appendChild(row);
  }
  var __streak = 0;
  function record(ok, pick){
    if (window.__sfx) window.__sfx(ok);
    if (ok) { __streak++; if (__streak % 10 === 0 && window.__praise) window.__praise(__streak); }
    else { __streak = 0; }
    run.results[run.i] = ok;
    if (!run.picks) { run.picks = []; for (var q = 0; q < run.items.length; q++) run.picks.push(null); }
    run.picks[run.i] = (pick === undefined ? null : pick);
    hist.a[kkey] = 1;
    if (!ok) hist.w[kkey] = 1; else delete hist.w[kkey];
    saveHist();
    saveRun();
    refreshStats();
  }
  function next(){
    if (run.i + 1 >= run.items.length) {
      if (review) { showStart(); return; }
      finish(); return;
    }
    run.i += 1;
    saveRun();
    renderRun();
  }

  if (it.a !== undefined) {
    var box = el("div");
    qi.appendChild(box);
    function showAnswerCard(){
      box.innerHTML = "";
      var details = answerDetails();
      if (details) box.appendChild(details);
      revealImageMarker();
    }
    if (review) {
      var rv = el("button", "btn primary", "Show answer");
      rv.onclick = function(){ showAnswerCard(); actions(nextBtn()); };
      actions(rv);
    } else if (run.results[run.i] !== null) {
      showAnswerCard();
      feedback(run.results[run.i]);
    } else {
      var reveal = el("button", "btn primary", "Show answer");
      reveal.onclick = function(){
        showAnswerCard();
        var row = el("div", "slotrow");
        row.appendChild(prevBtn());
        var pair2 = el("div", "rowbtns");
        pair2.style.flex = "1";
        var yes = el("button", "btn secondary", "I knew it");
        var no = el("button", "btn secondary", "I didn't");
        var picked = false;
        yes.onclick = function(){ if (picked) return; picked = true; record(true); feedback(true); };
        no.onclick = function(){ if (picked) return; picked = true; record(false); feedback(false); };
        pair2.appendChild(yes);
        pair2.appendChild(no);
        row.appendChild(pair2);
        slotReset();
        slot.appendChild(row);
      };
      actions(reveal);
    }
  } else {
    var opts = el("div", "opts");
    var buttons = [];
    it.o.forEach(function(text, i){
      var b = el("button", "opt");
      b.dir = "ltr";
      b.appendChild(el("span", "letter", L.charAt(i)));
      b.appendChild(el("span", "otext", text));
      b.onclick = function(){
        if (answered || review) return;
        answered = true;
        var ok = (i === it.k);
        buttons.forEach(function(btn, j){
          if (j === it.k) btn.classList.add("correct");
          else if (j === i) btn.classList.add("wrong");
          else btn.classList.add("dim");
        });
        record(ok, i);
        feedback(ok);
      };
      buttons.push(b);
      opts.appendChild(b);
    });
    qi.appendChild(opts);

    if (review) {
      var rv2 = el("button", "btn primary", "Show answer");
      rv2.onclick = function(){
        buttons.forEach(function(btn, j){
          if (j === it.k) btn.classList.add("correct");
          else btn.classList.add("dim");
        });
        revealImageMarker();
        var details = answerDetails();
        if (details) qi.appendChild(details);
        actions(nextBtn());
      };
      actions(rv2);
    } else if (run.results[run.i] !== null) {
      answered = true;
      var wasPick = run.picks ? run.picks[run.i] : null;
      buttons.forEach(function(btn, j){
        if (j === it.k) btn.classList.add("correct");
        else if (j === wasPick) btn.classList.add("wrong");
        else btn.classList.add("dim");
      });
      feedback(run.results[run.i]);
    } else {
      actions(null);
    }
  }

  qs.appendChild(qi);
  s.appendChild(prompt);
  s.appendChild(qs);
  s.appendChild(slot);
  app.appendChild(s);
  if (questionImage && questionImage.complete && questionImage.naturalWidth) fitQuestionImage();
}

/* ---- end ---- */
function finish(){
  var run = state.run;
  var total = run.items.length;
  var right = 0, picks = [];
  run.results.forEach(function(r, i){
    if (r === true) right++;
    else picks.push(run.items[i]);
  });
  saveSlot(run.bankId, { items: run.items, i: run.items.length, results: run.results, picks: run.picks, done: true, last: { r: right, t: total } });

  app.innerHTML = "";
  if (window.__celebrate) window.__celebrate();
  try { var _endA = document.getElementById("sfxEnd"); if (_endA) { _endA.currentTime = 0; var _p = _endA.play(); if (_p && _p.catch) _p.catch(function(){}); } } catch(e){}
  var s = el("div", "screen end");
  var top = el("div", "toprow");
  top.appendChild(themeSwitch());
  s.appendChild(top);
  var endBank = bankById(run.bankId);
  s.appendChild(el("div", "end-kicker", endBank && endBank.book ? "Quizzes complete" : "Stage complete"));
  var score = el("div", "score", String(right));
  score.appendChild(el("span", "of", "/ " + total));
  s.appendChild(score);
  var pct = total ? Math.round(100 * right / total) : 0;
  if (total && right < total && pct === 100) pct = 99;
  s.appendChild(el("div", "pct", pct + "%"));

  var acts = el("div", "end-actions");
  if (picks.length) {
    var rev = el("button", "btn primary", "Review the ones you got wrong · " + picks.length);
    rev.onclick = function(){
      var list = picks.slice();
      var results = [], pk = [];
      for (var i = 0; i < list.length; i++) { results.push(null); pk.push(null); }
      state.run = { bankId: run.bankId, items: list, i: 0, results: results, picks: pk, last: run.last, review: "w" };
      renderRun();
    };
    acts.appendChild(rev);
  }
  var again = el("button", "btn secondary", "Back to stages");
  again.onclick = showStart;
  acts.appendChild(again);
  s.appendChild(acts);
  app.appendChild(s);
  if (window.scrollTo) window.scrollTo(0, 0);
}

window.__quiz = { data: DATA, state: state, hist: hist, openStage: openStage, showStart: showStart };
var _quietBaseShowStart = showStart;
showStart = function(){
  _quietBaseShowStart.apply(this, arguments);
  var root = app.querySelector(".screen.start");
  if (!root) return;
  var heading = root.querySelector(".home-fixed .head h1");
  if (heading) heading.textContent = "Dental Anatomy";
  var openCount = root.querySelector(".opensn");
  if (openCount) openCount.remove();
};
window.__quiz.showStart = showStart;
var _quietBaseRenderRun = renderRun;
renderRun = function(){
  _quietBaseRenderRun.apply(this, arguments);
  var line = app.querySelector(".screen.run .bar-line");
  if (line && !line.querySelector(".theme-control")) line.appendChild(themeSwitch());
};

function loadQuestionArray(){
  var payload = window.__dentalBank || JSON.parse(document.getElementById("question-data").textContent);
  var parts = (payload && payload.parts) || [];
  var total = 0;
  parts.forEach(function(part){ total += (part.items || []).length; });
  if (!parts.length || total > 400) throw new Error("Question data must carry parts with up to 400 questions.");
  parts.forEach(function(part){
    (part.items || []).forEach(function(item){
      if (typeof item.k === "string") item.k = "ABCD".indexOf(item.k.toUpperCase());
      if (item.k < 0 || item.k > 3) throw new Error("Each answer key must be A, B, C or D.");
      item.lv = String(item.lv || "").toLowerCase();
      if ("emh".indexOf(item.lv) < 0) item.lv = "m";
    });
  });
  DATA.banks = parts.map(function(part){
    return { id: part.id, name: part.name, desc: part.desc, items: part.items || [] };
  });
  showStart();
}
function __bootBank(){ return Promise.resolve(window.__dentalReady).then(loadQuestionArray).catch(window.__bankError).then(function(){ window.__bankDoneResolve(); }); }
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", __bootBank, {once:true});
else __bootBank();
})();

;

(function(){
  var ADHKAR = [
    "سبحان الله وبحمده، سبحان الله العظيم",
    "لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير",
    "أستغفر الله العظيم وأتوب إليه",
    "اللهم صلِّ وسلِّم على نبينا محمد",
    "لا حول ولا قوة إلا بالله"
  ];  var card = null, idx = 0, hideTimer = null, rotateTimer = null;

  function hide(){
    if(!card) return;
    card.classList.remove("show");
    if(hideTimer){ clearTimeout(hideTimer); hideTimer = null; }
  }

  var DHIKR_KEY = "denterm3.dhikr";
  try { var saved = parseInt(localStorage.getItem(DHIKR_KEY) || "0", 10); if (saved >= 0) idx = saved; } catch(e){}

  function show(){
    if(!card) return;
    card.textContent = ADHKAR[idx % ADHKAR.length];
    idx = (idx + 1) % ADHKAR.length;
    try { localStorage.setItem(DHIKR_KEY, String(idx)); } catch(e){}
    card.classList.add("show");
    if(hideTimer) clearTimeout(hideTimer);
    hideTimer = setTimeout(hide, 6500);
    if(rotateTimer) clearTimeout(rotateTimer);
    rotateTimer = setTimeout(show, 18000);
  }

  function init(){
    if(document.getElementById("dhikrCard")) return;
    card = document.createElement("div");
    card.id = "dhikrCard";
    card.setAttribute("role","status");
    card.setAttribute("aria-live","polite");
    card.addEventListener("click", hide);
    document.body.appendChild(card);
    setTimeout(show, 12000);
  }

  window.__praise = function(n){
    var el = document.getElementById("praiseCard");
    if(!el){ el = document.createElement("div"); el.id = "praiseCard"; document.body.appendChild(el); }
    el.textContent = "الله ينور، " + n + " أسئلة صح!";
    el.classList.add("show");
    if(el._t) clearTimeout(el._t);
    el._t = setTimeout(function(){ el.classList.remove("show"); }, 4500);
  };

  if(document.readyState === "loading"){
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();

;

/* ---- «كويزات الكتاب» — the doctor's four DDA101 forms ---- */
(function(){
"use strict";
var QUIZZES = [];

/* the engine wants the key as an option index and a level on every item */
QUIZZES.forEach(function(quiz){
  quiz.book = true;
  quiz.items.forEach(function(it){
    it.lv = it.lv || "m";
    if (typeof it.k === "string") it.k = "ABCD".indexOf(it.k.toUpperCase());
  });
});

function mk(tag, cls, text){
  var e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined && text !== null) e.textContent = text;
  return e;
}
function keyOf(b, i){ return b + ":" + i; }
function answeredMap(){
  var q = window.__quiz;
  return (q && q.hist && q.hist.a) || {};
}

function buildBank(){
  var items = [];
  QUIZZES.forEach(function(quiz){
    quiz.items.forEach(function(it){
      if (!it.g) it.g = quiz.name;
      items.push(it);
    });
  });
  return { id: "bq", name: "كويزات الكتاب", desc: "20 questions", book: true, items: items };
}

function init(){
  if (window.__dentalQuizzes){
    QUIZZES = window.__dentalQuizzes;
    QUIZZES.forEach(function(quiz){
      quiz.book = true;
      quiz.items.forEach(function(it){
        it.lv = it.lv || "m";
        if (typeof it.k === "string") it.k = "ABCD".indexOf(it.k.toUpperCase());
      });
    });
  }
  var data = window.__quiz && window.__quiz.data;
  if (!data || !data.banks) return;
  if (!data.banks.some(function(b){ return b.id === "bq"; })) data.banks.push(buildBank());
  var q = window.__quiz;
  if (q && q.showStart && !(q.state && q.state.run)) q.showStart();
}
window.__bankDone.then(init).catch(function(){});
})();

;

  /* Set this to the book file's path to make the card's button download it directly.
     Empty means the file is not on the site and the button stays locked. */
  window.__BOOK_READY = "book/dental-anatomy-book.pdf";

;

(function(){
  var KEY = "denterm2.themeChosen";
  try { if (localStorage.getItem(KEY)) return; } catch(e){}
  var OPTS = [["light","فاتح","#f6f5f2","#0e6f66"],["dark","داكن","#0c0f11","#5fc9bc"],["night","ليلي","#0d1922","#55b8d2"],["mint","نعناعي","#f1f5ee","#5d7c57"],["indigo","نيلي","#111422","#a99aff"],["rose","وردي","#faf1f3","#a45170"]];
  var box = document.getElementById("themeFirst"), grid = document.getElementById("tfGrid");
  if (!box || !grid) return;
  OPTS.forEach(function(o){
    var b = document.createElement("button"); b.type = "button";
    var dot = document.createElement("span"); dot.className = "dot";
    dot.style.background = o[3]; dot.style.boxShadow = "inset 0 0 0 3px " + o[2];
    b.appendChild(dot); b.appendChild(document.createTextNode(o[1]));
    b.onclick = function(){
      document.documentElement.setAttribute("data-theme", o[0]);
      try { localStorage.setItem("denterm2.theme", o[0]); localStorage.setItem(KEY, "1"); } catch(e){}
      box.hidden = true;
    };
    grid.appendChild(b);
  });
  box.hidden = false;
})();
