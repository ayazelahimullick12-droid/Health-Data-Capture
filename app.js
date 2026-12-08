// Health Data Capture prototype - SK mobile app (BRD FR-B-001..005) + shared state for the dashboard.
(function () {
  "use strict";
  const H = window.HDC;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const store = {
    get(k, d) { try { const v = localStorage.getItem("hdc." + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem("hdc." + k, JSON.stringify(v)); } catch (e) { } },
  };

  // ---------------- shared state ----------------
  const S = {
    lang: store.get("lang", "bn"), online: store.get("online", true), user: null, stack: [], fails: 0, lockUntil: 0,
    local: store.get("local", []), // surveys entered in this browser (demo)
    listeners: [],
  };
  const allRecords = () => [...S.local, ...H.RECORDS];
  const synced = () => allRecords().filter(r => r.synced);
  const onChange = fn => S.listeners.push(fn);
  const changed = () => { store.set("local", S.local); S.listeners.forEach(f => f()); };

  // ---------------- language ----------------
  const L = {
    appName: ["স্বাস্থ্য তথ্য সংগ্রহ", "Health Data Capture"],
    navDash: ["ড্যাশবোর্ড", "Dashboard"], navNew: ["নতুন জরিপ", "New Survey"], navHist: ["আমার তথ্য", "My Data"], mand: ["আবশ্যক", "Required"], hello: ["শুভ সকাল,", "Good morning,"],
    totalSub: ["মোট জমা", "Total submitted"], memberCt: ["ব্র্যাক সদস্য", "BRAC members"], activity: ["সাম্প্রতিক কার্যকলাপ", "Recent activity"], mobile: ["মোবাইল", "Mobile"], branchL: ["ব্রাঞ্চ", "Branch"],
    memberDesc: ["ক্লায়েন্ট একজন নিবন্ধিত ব্র্যাক মেম্বার", "The client is a registered BRAC member"], nonMemberDesc: ["ক্লায়েন্ট ব্র্যাকের কোনো কর্মসূচির সাথে যুক্ত নন", "The client is not part of any BRAC programme"],
    scanBtn: ["NID কার্ড স্ক্যান করুন", "Scan NID card"], or: ["অথবা", "or"], scanning: ["কার্ড পড়া হচ্ছে…", "Reading the card…"],
    scanNoKey: ["Gemini API কী সেট করা নেই। লগইন স্ক্রিনের নিচের ডান কোণার ছোট কী (🔑) বাটন থেকে কী যোগ করুন।", "No Gemini API key is set. Add it with the small key button at the bottom right of the login screen."],
    scanFail: ["কার্ড থেকে তথ্য পড়া যায়নি। পরিষ্কার ছবি তুলে আবার চেষ্টা করুন বা নম্বর টাইপ করুন।", "Could not read the card. Retake a clear photo or type the number."],
    scanDone: ["কার্ড থেকে পাওয়া তথ্য", "Read from the card"], scanHint: ["যাচাই করুন চাপলে তথ্যগুলো জরিপ ফর্মে বসে যাবে। ভুল থাকলে ফর্মে ঠিক করে নিন।", "Tap Validate and these will be filled into the survey form. Fix anything wrong in the form."],
    forgot: ["ভুলে গেছেন?", "Forgot?"], idHint: ["আপনার পিন লিখুন", "Enter your PIN"], newClient: ["নতুন ক্লায়েন্ট", "New client"],
    home: ["হোম", "Home"], create: ["তৈরি করুন", "Create"], surveys: ["জরিপের তালিকা", "Survey List"], pending: ["সিঙ্ক বাকি", "Pending Sync"],
    dashboard: ["ড্যাশবোর্ড", "Dashboard"], logout: ["লগআউট", "Logout"], syncNow: ["এখন সিঙ্ক করুন", "Sync now"],
    goOffline: ["অফলাইন মোড (ডেমো)", "Go offline (demo)"], goOnline: ["অনলাইন মোড (ডেমো)", "Go online (demo)"],
    selectApp: ["অ্যাপ্লিকেশন নির্বাচন করুন", "Select Application"], healthApp: ["হেলথ ডাটা রেকর্ড", "Health Data Record"], healthDash: ["হেলথ ডাটা ড্যাশবোর্ড", "Health Data Dashboard"],
    isMember: ["ক্লায়েন্ট কি ব্র্যাক মেম্বার?", "Is client BRAC member or not?"], member: ["ব্র্যাক মেম্বার", "BRAC Member"], nonMember: ["নন-ব্র্যাক মেম্বার", "Non-BRAC Member"], cancel: ["বাতিল", "Cancel"],
    nidTitle: ["NID / স্মার্ট আইডি", "NID / Smart ID"], nidHint: ["ক্লায়েন্টের NID বা স্মার্ট আইডি নম্বর লিখুন", "Enter the client's NID or Smart ID number"],
    validate: ["যাচাই করুন", "Validate"], proceed: ["এগিয়ে যান", "Proceed"], back: ["পেছনে", "Back"], backHome: ["মূল মেনুতে ফিরে যান", "Back to main menu"],
    history: ["পূর্ববর্তী স্বাস্থ্য ইতিহাস", "Previous health history"], noHistory: ["পূর্ববর্তী কোনো স্বাস্থ্য তথ্য নেই", "No previous health history"],
    newPerson: ["নতুন ব্যক্তি — আগের কোনো তথ্য পাওয়া যায়নি। এগিয়ে গিয়ে নতুন তথ্য দিন।", "New person — no existing profile or previous information. Proceed to enter new data."],
    nidFormat: ["NID ১০, ১৩ বা ১৭ সংখ্যার হতে হবে", "NID must be 10, 13 or 17 digits"],
    branchMismatch: ["এই NID/Smart ID আপনার বর্তমান ব্রাঞ্চের কোনো মেম্বারের সাথে মেলেনি।", "NID/Smart ID does not match a member of your current branch."],
    isMemberStop: ["আপনি যে ব্যক্তির NID/Smart ID দিয়েছেন উনি একজন ব্র্যাক মেম্বার, দয়া করে Back বাটনে ক্লিক করে পুনরায় সঠিক তথ্য প্রদান করুন।", "The NID/Smart ID you entered belongs to a BRAC member. Please press Back and enter the correct information."],
    survey: ["স্বাস্থ্য জরিপ", "Health Data Survey"], general: ["সাধারণ", "General"], pkg: ["প্যাকেজ", "Package"], selectPkg: ["প্যাকেজের প্রশ্ন দেখতে উপরে প্যাকেজের ধরন নির্বাচন করুন", "Select the package type above to see the package questions"],
    socio: ["আর্থ-সামাজিক জরিপ", "Socio Economic Survey"], optional: ["ঐচ্ছিক", "Optional"], assetInfo: ["সম্পদের তথ্য", "Asset info"], personal: ["ব্যক্তিগত", "Personal"],
    submit: ["জমা দিন", "Submit"], select: ["নির্বাচন করুন", "Select"], required: ["এই তথ্যটি আবশ্যক", "This field is required"],
    fixErrors: ["লাল চিহ্নিত আবশ্যক ঘরগুলো পূরণ করুন", "Fill in the required fields marked in red"],
    submitted: ["জরিপ সফলভাবে জমা হয়েছে", "Survey submitted"], savedOffline: ["অফলাইনে সংরক্ষিত — ইন্টারনেট পেলে স্বয়ংক্রিয়ভাবে সিঙ্ক হবে", "Saved offline — it will sync automatically when internet is available"],
    syncing: ["সার্ভারের সাথে সিঙ্ক হচ্ছে… (ডেমো)", "Syncing with server… (demo)"], synced: ["সিঙ্ক সম্পন্ন", "Sync complete"],
    offlineBanner: ["আপনি অফলাইনে আছেন। জরিপ ফোনে সংরক্ষিত হবে এবং ইন্টারনেট পেলে স্বয়ংক্রিয়ভাবে সিঙ্ক হবে।", "You are offline. Surveys are saved on the phone and sync automatically when internet is back."],
    lastSync: ["সর্বশেষ সিঙ্ক", "Last sync"], todayCount: ["আজকের জরিপ", "Today's surveys"], waiting: ["অপেক্ষমাণ", "waiting"],
    noData: ["কোনো তথ্য পাওয়া যায়নি", "Data is not available"], details: ["বিস্তারিত", "Details"], memberNo: ["মেম্বার নং", "Member No"], vo: ["ভিও", "VO"],
    pin: ["পিন", "PIN"], password: ["পাসওয়ার্ড", "Password"], login: ["এসএসও দিয়ে লগইন", "Login with SSO"],
    badPin: ["ভুল পিন বা পাসওয়ার্ড", "Wrong PIN or password"], locked: ["অনেকবার ভুল চেষ্টা। কিছুক্ষণ পর আবার চেষ্টা করুন।", "Too many failed attempts. Try again shortly."],
    surveyed: ["জরিপকৃত রোগী", "Patients surveyed"], members: ["মেম্বার", "Members"], nonMembers: ["নন-মেম্বার", "Non-members"], p1: ["প্যাকেজ ১ সেবা", "Package 1 services"], p2: ["প্যাকেজ ২ সেবা", "Package 2 services"],
    testSummary: ["টেস্ট সারসংক্ষেপ", "Test Summary"], surveySummary: ["জরিপ সারসংক্ষেপ", "Survey Summary"], glassesYes: ["চশমা প্রয়োজন: হ্যাঁ", "Glasses needed: Yes"], glassesNo: ["চশমা প্রয়োজন: না", "Glasses needed: No"],
    tHb: ["হিমোগ্লোবিন টেস্ট", "Haemoglobin test"], tUrine: ["ইউরিন টেস্ট", "Urine test"], tDiab: ["ডায়াবেটিস টেস্ট", "Diabetes test"], tBp: ["প্রেশার টেস্ট", "Pressure test"], tEye: ["চোখের টেস্ট", "Eye test"],
    scope: ["এলাকা", "Scope"], recent: ["সাম্প্রতিক জরিপ", "Recent surveys"], seeAll: ["সব দেখুন", "See all"], date: ["তারিখ", "Date"], synced2: ["সিঙ্কড", "Synced"], pend2: ["বাকি", "Pending"],
  };
  const t = k => (L[k] ? L[k][S.lang === "bn" ? 0 : 1] : k);
  const lbl = q => (S.lang === "bn" ? q.bn : q.en);
  const opt = (q, i) => (q.opts && q.opts[i] ? (S.lang === "bn" ? q.opts[i].bn : q.opts[i].en) : "");
  const bnDigits = s => S.lang === "bn" ? String(s).replace(/\d/g, d => "০১২৩৪৫৬৭৮৯"[d]) : String(s);
  const toAscii = s => String(s || "").replace(/[০-৯]/g, d => "০১২৩৪৫৬৭৮৯".indexOf(d));
  const fmtDate = iso => { const [y, m, d] = iso.split("-"); return bnDigits(`${d}-${m}-${y}`); };
  const todayIso = () => new Date().toISOString().slice(0, 10);

  // ---------------- role scope (FR-B-007) ----------------
  function scopeOf(user) {
    if (!user) return {};
    switch (user.role) {
      case "BM": return { branch: user.branch };
      case "AM": return { area: user.area };
      case "RC": return { region: user.region };
      case "DC": return { division: user.division };
      default: return {};
    }
  }
  const inScope = (r, sc) => Object.entries(sc).every(([k, v]) => !v || r[k] === v);
  function agg(rs) {
    const a = { total: rs.length, members: 0, nonMembers: 0, p1: 0, p2: 0, hb: 0, urine: 0, diab: 0, bp: 0, eye: 0, glassYes: 0, glassNo: 0 };
    for (const r of rs) {
      r.clientType === 0 ? a.members++ : a.nonMembers++;
      r.package === 0 ? a.p1++ : a.p2++;
      if (r.hb !== "" && r.hb != null) a.hb++;
      if (r.urine) a.urine++;
      if (r.diabetes) a.diab++;
      if (r.bp) a.bp++;
      a.eye++; // eye test is part of both packages
      if (r.glasses === 0) a.glassYes++; else if (r.glasses === 1) a.glassNo++;
    }
    return a;
  }
  window.HDCX = { S, allRecords, synced, onChange, changed, scopeOf, inScope, agg, store };

  // ---------------- shell helpers ----------------
  const content = $("#content"), layer = $("#layer");
  const SYNC = size => icon("sync", size);
  const icon = (name, size = 24, color, fill) => `<span class="ms${fill ? " fill" : ""}" style="font-size:${size}px${color ? ";color:" + color : ""}">${name}</span>`;
  function toast(msg, ms = 2400) { $$(".toast", layer).forEach(x => x.remove()); const d = document.createElement("div"); d.className = "toast"; d.textContent = msg; layer.appendChild(d); setTimeout(() => d.remove(), ms); }
  function closeLayer() { layer.innerHTML = ""; }
  function scrim(html, dismiss = true) {
    const sc = document.createElement("div"); sc.className = "dlg-scrim"; sc.innerHTML = html;
    if (dismiss) sc.addEventListener("click", e => { if (e.target === sc) sc.remove(); });
    layer.appendChild(sc); return sc;
  }
  function alertDlg(title, msg, buttons = [{ label: "OK" }]) {
    const sc = scrim(`<div class="alert">${title ? `<h3>${esc(title)}</h3>` : ""}<p>${esc(msg)}</p><div class="acts"></div></div>`);
    for (const b of buttons) { const el = document.createElement("button"); el.textContent = b.label; el.onclick = () => { sc.remove(); b.fn && b.fn(); }; $(".acts", sc).appendChild(el); }
  }
  function progress(msg, ms, done) { const sc = scrim(`<div class="progress"><div class="spin"></div><div>${esc(msg)}</div></div>`, false); setTimeout(() => { sc.remove(); done && done(); }, ms); }

  function setTitle(s) { $("#title").textContent = s; }
  const ROOTS = ["login", "home", "mhome"];
  const NAVTAB = { home: "home", nid: "create", profile: "create", survey: "create", list: "history", record: "history" };
  function chrome(name) {
    const sc = $("#screen");
    sc.classList.toggle("noabar", name === "login");
    sc.classList.toggle("onlogin", name === "login");
    sc.classList.toggle("nonav", !S.user || name === "login" || name === "mhome");
    $("#menuIc").textContent = ROOTS.includes(name) ? "menu" : "arrow_back";
    $("#menuBtn").dataset.mode = ROOTS.includes(name) ? "menu" : "back";
    const tab = NAVTAB[name] === "history" && S.stack.length && S.stack[S.stack.length - 1][1] === "today" ? "home" : NAVTAB[name];
    $$("#bnav button").forEach(b => b.classList.toggle("on", b.dataset.nav === tab));
  }
  function go(name, arg, opt = {}) { if (opt.replace) S.stack.pop(); S.stack.push([name, arg]); render(); }
  function back() {
    if ($(".dlg-scrim", layer) || $(".menu-pop", layer)) return closeLayer();
    if ($("#drawer").classList.contains("on")) return drawer(false);
    if (S.stack.length > 1) { S.stack.pop(); render(); } else toast(S.lang === "bn" ? "এটিই প্রথম স্ক্রিন" : "Already on the first screen");
  }
  function homeName() { return S.user && S.user.role === "SK" ? "home" : "mhome"; }
  function goHome() { S.scan = null; S.stack = [[homeName()]]; render(); }

  function render() {
    closeLayer(); drawer(false);
    const [name, arg] = S.stack[S.stack.length - 1] || ["login"];
    content.scrollTop = 0;
    chrome(name);
    SCREENS[name](arg);
    updateChrome(name);
    document.dispatchEvent(new CustomEvent("hdc:screen", { detail: { name, arg } }));
  }
  function updateChrome(name) {
    $("#net").textContent = S.online ? "4G" : (S.lang === "bn" ? "অফলাইন" : "Offline");
    $("#net").classList.toggle("off", !S.online);
    $("#cloud").classList.toggle("on", S.online);
    $("#cloud .ms").textContent = S.online ? "cloud_done" : "cloud_off";
    $("#cloud").style.display = S.user ? "" : "none";
    const nl = [t("navDash"), t("navNew"), t("navHist")];
    $$("#bnav .nl").forEach((el, i) => el.textContent = nl[i]);
    $$("#lsw span").forEach(s => s.classList.toggle("on", s.dataset.l === S.lang));
    // like DCS, the language switch sits in the toolbar on the home screen only
    $("#lsw").style.display = name === "home" || name === "mhome" ? "" : "none";
  }

  // ---------------- screens ----------------
  const SCREENS = {};

  SCREENS.login = () => {
    setTitle("");
    const roles = Object.keys(H.USERS);
    const sel = store.get("role", "SK");
    const bn = S.lang === "bn";
    content.innerHTML = `<div class="login">
      <div class="lsw" id="lswLogin"><span data-l="en" class="${S.lang === "en" ? "on" : ""}">En</span><span data-l="bn" class="${bn ? "on" : ""}">বাং</span></div>
      <div class="logo">${icon("health_and_safety", 48)}</div>
      <h1>${esc(t("appName"))}</h1><div class="sub">The Human Archive: BRAC Health Data Platform</div>
      <div class="lcard">
        <div class="lf"><div class="lrow"><label for="pin">${esc(t("pin"))}</label></div><div class="lin">${icon("person", 24)}<input id="pin" inputmode="numeric" maxlength="6" placeholder="${esc(t("idHint"))}" value="${esc(H.USERS[sel].pin)}"></div></div>
        <div class="lf"><div class="lrow"><label for="pwd">${esc(t("password"))}</label><a id="forgot">${esc(t("forgot"))}</a></div><div class="lin">${icon("lock", 24)}<input id="pwd" type="password" placeholder="••••••••" value="demo1234"><button type="button" id="eye">${icon("visibility", 24)}</button></div></div>
        <div id="lerr"></div>
        <button class="btn-main" id="lbtn"><span>${esc(t("login"))}</span>${icon("arrow_forward", 24)}</button>
        <div class="lfoot"><p>${bn ? "© ২০২৪ ব্র্যাক স্বাস্থ্য কর্মসূচি" : "© 2024 BRAC Health Programme"}</p><div class="vchips"><span>Vers. 2.4.0</span><span>Secure Node 88</span></div></div>
      </div>
      <div class="demo-box"><div class="demo">${bn ? "ডেমো ব্যবহারকারী (পিন বসিয়ে দেয়)" : "Demo users (fills the PIN)"}</div>
      <div class="roles">${roles.map(r => `<button data-r="${r}" class="${r === sel ? "on" : ""}">${r}</button>`).join("")}</div>
      <div class="demo">${bn ? "প্রোটোটাইপ — কোনো সার্ভারে সংযোগ হয় না" : "Prototype — never contacts a server"}</div></div>
      <img class="brand-foot" src="img/logo_text.png" alt="BRAC"></div>`;
    $("#lswLogin").onclick = () => setLang(S.lang === "bn" ? "en" : "bn");
    $("#eye").onclick = () => { const p = $("#pwd"), show = p.type === "password"; p.type = show ? "text" : "password"; $("#eye .ms").textContent = show ? "visibility_off" : "visibility"; };
    $("#forgot").onclick = () => toast(bn ? "প্রোটোটাইপে পাসওয়ার্ড রিসেট নেই" : "Password reset is not part of the prototype");
    $$(".roles button").forEach(b => b.onclick = () => { store.set("role", b.dataset.r); $("#pin").value = H.USERS[b.dataset.r].pin; $$(".roles button").forEach(x => x.classList.toggle("on", x === b)); $("#lerr").innerHTML = ""; });
    $("#lbtn").onclick = () => {
      const err = m => $("#lerr").innerHTML = `<div class="lerr">${esc(m)}</div>`;
      if (Date.now() < S.lockUntil) return err(t("locked") + ` (${Math.ceil((S.lockUntil - Date.now()) / 1000)}s)`);
      const pin = toAscii($("#pin").value.trim());
      const user = Object.values(H.USERS).find(u => u.pin === pin);
      if (!user || !$("#pwd").value) {
        S.fails++;
        if (S.fails >= 3) { S.lockUntil = Date.now() + 30000; S.fails = 0; return err(t("locked") + " (30s)"); }
        return err(`${t("badPin")} — ${3 - S.fails} ${S.lang === "bn" ? "বার চেষ্টা বাকি" : "attempts left"}`);
      }
      S.fails = 0; S.user = user;
      progress(S.lang === "bn" ? "এসএসও যাচাই হচ্ছে…" : "Signing in with SSO…", 700, () => { S.stack = [[homeName()]]; buildDrawer(); render(); });
    };
  };

  SCREENS.home = () => {
    setTitle(t("appName"));
    const mine = S.local.filter(r => r.skPin === S.user.pin);
    const pend = mine.filter(r => !r.synced).length;
    const br = allRecords().filter(r => r.branch === S.user.branch);
    const today = br.filter(r => r.date === todayIso()).length;
    const recent = br.slice(0, 3);
    const bn = S.lang === "bn";
    const stat = (cls, ic, lab, val, go_, badge) => `<button class="stat-card" data-go="${go_}"><span class="ic ${cls}">${icon(ic, 24)}</span><span><span class="lb">${esc(lab)}</span><div class="vl">${bnDigits(val)}</div></span>${badge ? `<span class="badge">${bnDigits(badge)}</span>` : ""}</button>`;
    content.innerHTML = `<div class="page"><h2 class="h-hero">${esc(t("hello"))}<br><span class="sec">${esc(S.user.name)}</span></h2>
      <p class="h-sub" style="font-size:13.5px;margin-top:8px">${esc(S.user.title)} (${bn ? "আইডি" : "ID"}: ${bnDigits(S.user.pin)}) · ${esc(S.user.branch)} · ${esc(S.user.area)}</p>
      <div class="sync-chip ${S.online ? "ok" : "warn"}">${icon(S.online ? "cloud_done" : "cloud_off", 16)}${S.online ? `${esc(t("lastSync"))}: ${bnDigits(new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }))}` : esc(bn ? "অফলাইন" : "Offline")}</div>
      ${S.online ? "" : `<div class="banner warn">${icon("cloud_off", 22)}<div>${esc(t("offlineBanner"))}</div></div>`}
      <div class="stat-grid">
        ${stat("a", "inventory_2", t("totalSub"), br.length, "list")}
        ${stat("b", "today", t("todayCount"), today, "today")}
        ${stat("c", "pending_actions", t("pending"), pend, "pending", pend)}
        ${stat("d", "groups", t("memberCt"), br.filter(r => r.clientType === 0).length, "list")}
      </div>
      <div class="stack-gap"><button class="btn-main" id="createBtn">${icon("add_circle", 24)}<span>${esc(t("create"))}</span></button>
        <div class="row2"><button class="btn-soft" id="syncBtn">${icon("sync", 21)}<span>${esc(bn ? "সিঙ্ক" : "Sync")}</span></button><button class="btn-soft" id="histBtn">${icon("history", 21)}<span>${esc(t("navHist"))}</span></button></div></div>
      <div class="panel"><div class="head"><h3>${esc(t("activity"))}</h3><a id="seeAll">${esc(t("seeAll"))}</a></div>
        <div class="activity">${recent.length ? recent.map(r => `<div class="act" data-rid="${esc(r.id)}"><span class="dot${r.synced ? "" : " pend"}"></span><div class="tx"><b>${esc(r.name)}</b><span>${fmtDate(r.date)} · ${esc(r.synced ? t("synced2") : t("pend2"))}</span></div>${icon("chevron_right", 24)}</div>`).join("") : `<div class="empty" style="padding:16px">${esc(t("noData"))}</div>`}</div>
        <span class="ms wm">analytics</span></div></div>`;
    $$("[data-rid]").forEach(c => c.onclick = () => go("record", c.dataset.rid));
    $("#seeAll").onclick = () => go("list", "all");
    $("#createBtn").onclick = askClientType;
    $("#syncBtn").onclick = syncNow;
    $("#histBtn").onclick = () => go("list", "all");
    $$("[data-go]").forEach(el => el.onclick = () => {
      const g = el.dataset.go;
      if (g === "list") go("list", "all"); else if (g === "pending") go("list", "pending"); else go("list", "today");
    });
  };

  // FR-B-003
  function askClientType() {
    const sc = scrim(`<div class="dcs-dlg"><div class="dt">${esc(t("isMember"))}</div><div class="db">
      <button class="opt" data-ct="0"><span class="tx"><b>${esc(t("member"))}</b><span>${esc(t("memberDesc"))}</span></span><span class="rd"></span></button>
      <button class="opt" data-ct="1"><span class="tx"><b>${esc(t("nonMember"))}</b><span>${esc(t("nonMemberDesc"))}</span></span><span class="rd"></span></button>
      <button class="x">${esc(t("cancel"))}</button></div></div>`);
    $$("[data-ct]", sc).forEach(b => b.onclick = () => { sc.remove(); go("nid", +b.dataset.ct); });
    $(".x", sc).onclick = () => sc.remove();
  }

  // demo NIDs that exercise each validation path (prototype only)
  const DEMO_NIDS = [
    { ct: 0, nid: "1987654321098", bn: "এই ব্রাঞ্চের মেম্বার, আগের ইতিহাস আছে", en: "Member of this branch, with history" },
    { ct: 0, nid: "1985987654321", bn: "এই ব্রাঞ্চের মেম্বার, আগের ইতিহাস নেই", en: "Member of this branch, no history" },
    { ct: 0, nid: "1979246813579", bn: "অন্য ব্রাঞ্চের মেম্বার — আটকে যাবে", en: "Member of another branch — blocked" },
    { ct: 1, nid: "1990123456789", bn: "আসলে মেম্বার — থামিয়ে দেওয়া হবে", en: "Actually a member — process stops" },
    { ct: 1, nid: "1995112233445", bn: "আগে জরিপ হয়েছে — পুরনো তথ্য দেখাবে", en: "Surveyed before — shows existing record" },
    { ct: 1, nid: "1234567890", bn: "নতুন ব্যক্তি — কোনো আগের তথ্য নেই", en: "New person — no previous data" },
  ];

  // FR-B-004 - NID / Smart ID entry and validation
  SCREENS.nid = (ct) => {
    setTitle(t("nidTitle"));
    content.innerHTML = `<div class="page"><span class="chip">${esc(ct === 0 ? t("member") : t("nonMember"))}</span>
      <h2 class="h-hero" style="margin-top:14px;font-size:28px">${esc(t("nidTitle"))}</h2><p class="h-sub">${esc(t("nidHint"))}</p>
      <label class="nlabel" for="nidIn">${esc(t("nidTitle"))}</label>
      <div class="nid-in" id="nidBox"><input id="nidIn" inputmode="numeric" maxlength="17" placeholder="Ex: 1990123456789"></div><div id="nidErr"></div>
      <div style="margin-top:30px"><button class="btn-main" id="valBtn">${icon("verified_user", 24)}<span>${esc(t("validate"))}</span></button></div>
      <div class="or-line">${esc(t("or"))}</div>
      <button class="btn-soft" id="scanBtn" style="width:100%;margin-top:12px">${icon("document_scanner", 22)}<span>${esc(t("scanBtn"))}</span></button><input type="file" id="scanFile" accept="image/*" hidden>
      <div id="scanInfo">${scanInfoHtml(S.scan)}</div>
      <div id="nidResult"></div>
      <div class="demo-nids" id="demoNids"><div class="st">${icon("science", 20)}<span>${S.lang === "bn" ? "ডেমো NID" : "Demo NIDs"}</span><small>${S.lang === "bn" ? "পরীক্ষার জন্য" : "for testing"}</small>${icon("expand_more", 22).replace('class="ms"', 'class="ms chev"')}</div>
        <div class="body">${DEMO_NIDS.filter(d => d.ct === ct).map(d => `<button class="dn" data-nid="${d.nid}"><b>${bnDigits(d.nid)}</b><span>${esc(S.lang === "bn" ? d.bn : d.en)}</span></button>`).join("")}</div></div></div>`;
    const inp = $("#nidIn"); inp.focus();
    $("#demoNids .st").onclick = () => $("#demoNids").classList.toggle("open");
    $$("#demoNids [data-nid]").forEach(b => b.onclick = () => { inp.value = b.dataset.nid; $("#valBtn").click(); });
    inp.addEventListener("keydown", e => { if (e.key === "Enter") $("#valBtn").click(); });
    $("#scanBtn").onclick = () => { if (!gemKey()) return alertDlg("", t("scanNoKey")); $("#scanFile").click(); };
    $("#scanFile").onchange = async e => {
      const f = e.target.files[0]; e.target.value = ""; if (!f) return;
      const sc = scrim(`<div class="progress"><div class="spin"></div><div>${esc(t("scanning"))}</div></div>`, false);
      try {
        const d = await readNidCard(f); sc.remove();
        S.scan = d; $("#scanInfo").innerHTML = scanInfoHtml(d);
        if (d.nid) { inp.value = bnDigits(d.nid); $("#nidBox").classList.remove("err"); $("#nidErr").innerHTML = ""; }
      } catch (err) { sc.remove(); alertDlg("", err && err.userMsg ? err.userMsg : t("scanFail")); }
    };
    $("#valBtn").onclick = () => {
      const nid = toAscii(inp.value).replace(/\D/g, "");
      $("#nidErr").innerHTML = ""; $("#nidBox").classList.remove("err"); $("#nidResult").innerHTML = "";
      if (![10, 13, 17].includes(nid.length)) { $("#nidBox").classList.add("err"); $("#nidErr").innerHTML = `<div class="errtext" style="margin:8px 0 0 4px">${esc(t("nidFormat"))}</div>`; return; }
      progress(S.lang === "bn" ? "NID যাচাই হচ্ছে…" : "Validating NID…", 600, () => validate(ct, nid));
    };
  };
  function validate(ct, nid) {
    const member = H.MEMBERS.find(m => m.nid === nid);
    const prev = allRecords().filter(r => r.nid === nid).sort((a, b) => b.date.localeCompare(a.date));
    const res = $("#nidResult");
    const stopCard = (msg, extra, label) => `<div class="res-card"><div class="ri">${icon("person_search", 32)}</div><p>${esc(msg)}${extra ? `<br><span style="opacity:.8">${esc(extra)}</span>` : ""}</p><button class="btn-main" id="toHome">${esc(label)}${icon("arrow_forward", 22)}</button></div>`;
    if (ct === 0) {
      if (!member || member.branch !== S.user.branch) {
        res.innerHTML = stopCard(t("branchMismatch"), "", t("backHome"));
        $("#toHome").onclick = goHome; return;
      }
      return go("profile", { ct, nid, person: { ...member, clientType: 0 }, prev }, { replace: false });
    }
    if (member) {
      res.innerHTML = stopCard(L.isMemberStop[0], S.lang === "en" ? L.isMemberStop[1] : "", t("back"));
      $("#toHome").onclick = goHome; return;
    }
    const known = H.KNOWN_NON_MEMBERS.find(k => k.nid === nid) || (prev[0] && { name: prev[0].name, nid, mobile: prev[0].mobile, headName: prev[0].headName, gender: prev[0].gender, birthYear: prev[0].birthYear });
    go("profile", { ct, nid, person: known ? { ...known, clientType: 1 } : null, prev });
  }

  // matched profile + previous health history
  SCREENS.profile = (a) => {
    setTitle(a.ct === 0 ? t("member") : t("nonMember"));
    const p = a.person;
    const bn = S.lang === "bn";
    let h = `<div class="page">`;
    if (p) {
      h += `<div class="phead"><div class="big">${icon("person", 52)}</div><h2>${esc(p.name)}</h2><p>${p.memberNo ? `${esc(t("memberNo"))}: #${bnDigits(p.memberNo)}` : `NID: ${bnDigits(p.nid)}`}</p>
        <span class="verified">${icon("verified", 16)}${a.ct === 0 ? (bn ? "মেম্বার যাচাইকৃত" : "Member verified") : (bn ? "আগের রেকর্ড পাওয়া গেছে" : "Existing record found")}</span></div>
        <div class="bento"><div class="full"><small>${bn ? "ক্লায়েন্টের নাম" : "Client name"}</small><b>${esc(p.name)}</b></div>
          <div class="cell"><span class="ci">${icon("call", 24)}</span><div><small>${esc(t("mobile"))}</small><b>${bnDigits(p.mobile)}</b></div></div>
          <div class="cell"><span class="ci b">${icon("badge", 24)}</span><div><small>NID</small><b>${bnDigits(p.nid)}</b></div></div>
          ${p.memberNo ? `<div class="cell"><span class="ci c">${icon("location_on", 24)}</span><div><small>${esc(t("branchL"))}</small><b>${esc(p.branch || S.user.branch)}</b></div></div>
          <div class="cell"><span class="ci c">${icon("groups", 24)}</span><div><small>${esc(t("vo"))}</small><b>${esc(p.vo)}</b></div></div>` : ""}</div>`;
    } else h += `<div class="banner info">${icon("info", 22)}<div>${esc(t("newPerson"))}</div></div>`;
    if (p) {
      h += `<div class="sech">${icon("description", 22)}${esc(t("history"))}<small>${bnDigits(a.prev.length)}</small></div>`;
      h += a.prev.length ? a.prev.map(r => histCard(r)).join("") : `<div class="empty" style="padding:22px 12px">${esc(t("noHistory"))}</div>`;
    }
    h += `</div><div class="actions"><button class="btn-main grey back" id="pBack">${esc(t("back"))}</button><button class="btn-main" id="pGo">${icon("play_circle", 24)}<span>${esc(t("proceed"))}</span></button></div>`;
    content.innerHTML = h;
    $$("[data-rid]").forEach(c => c.onclick = () => go("record", c.dataset.rid));
    $("#pBack").onclick = back;
    $("#pGo").onclick = () => go("survey", { ct: a.ct, nid: a.nid, person: p });
  };
  function histCard(r) {
    const pk = H.GENERAL.find(q => q.k === "package"), sv = H.GENERAL.find(q => q.k === "service");
    return `<div class="hcard" data-rid="${esc(r.id)}">
      <div class="row"><b>${fmtDate(r.date)}</b><span class="pill pk">${esc(opt(pk, r.package))}</span></div>
      <div>${esc(opt(sv, r.service))} · BP ${bnDigits(r.bp)}${r.hb ? ` · Hb ${bnDigits(r.hb)}` : ""}</div>
      <div class="muted">${esc(r.branch)} · ${esc(r.sk || "")}</div></div>`;
  }

  // read-only details of one survey (tap on a history item)
  SCREENS.record = (id) => {
    const r = allRecords().find(x => x.id === id);
    setTitle(t("details"));
    if (!r) { content.innerHTML = `<div class="empty">${esc(t("noData"))}</div>`; return; }
    const val = (q, v, other) => {
      if (v == null || v === "" || (Array.isArray(v) && !v.length)) return "—";
      if (q.type === "multi") return v.map(i => opt(q, i) + (other && q.opts[i] && isOther(q.opts[i]) ? `: ${other}` : "")).join(", ");
      if (q.opts && typeof v === "number") return opt(q, v);
      return bnDigits(v) + (q.unit ? " " + q.unit : "");
    };
    const kvs = (title, qs, src) => `<div class="kvs"><h4>${esc(title)}</h4>${qs.map(q => `<div class="kv"><span>${esc(lbl(q))}</span><span>${esc(val(q, src[q.k], src[q.k + "Other"]))}</span></div>`).join("")}</div>`;
    let h = `<div class="page"><div class="phead"><div class="big">${icon("person", 52)}</div><h2>${esc(r.name)}</h2><p>${fmtDate(r.date)} · ${esc(r.id)}</p><p style="font-size:13px;margin-top:2px">${esc(r.branch)}, ${esc(r.area)}</p>
      <span class="verified" style="${r.synced ? "" : "background:var(--warn-bg);color:var(--warn)"}">${icon(r.synced ? "cloud_done" : "cloud_off", 16)}${esc(r.synced ? t("synced2") : t("pend2"))}</span></div>`;
    h += kvs(t("general"), H.GENERAL, r);
    h += kvs(opt(H.GENERAL.find(q => q.k === "package"), r.package), H.PACKAGE.filter(q => q.pkg.includes(r.package + 1)), r);
    if (r.socio) h += kvs(t("socio"), H.SOCIO, r.socio);
    content.innerHTML = h + `</div>`;
  };

  // ---------------- the survey form (Mandatory Survey + optional Socio-Economic) ----------------
  const isOther = o => o.en.startsWith("Others");
  const otherText = k => ($(`[data-k="${k}Other"]`, content)?.closest(".other-box")?.hidden === false ? $(`[data-k="${k}Other"]`, content).value.trim() : "");
  function field(q, v, o = {}) {
    const req = q.req ? `<span class="star">${esc(t("mand"))}</span>` : "";
    let input;
    if (q.type === "readonly") input = `<div class="fbox ro"><input data-k="${q.k}" value="${esc(q.opts ? opt(q, v) : v)}" readonly></div>`;
    else if (q.type === "select") input = `<div class="fbox"><select data-k="${q.k}"><option value="">${esc(t("select"))}</option>${q.opts.map((x, i) => `<option value="${i}"${v === i ? " selected" : ""}>${esc(opt(q, i))}</option>`).join("")}</select></div>`;
    else if (q.type === "multi" && q.list) return `<div class="frow stack" data-row="${q.k}"><label>${esc(lbl(q))}${req}</label><div class="fin"><div class="checks ticks" data-k="${q.k}">${q.opts.map((x, i) => `<label><input type="checkbox" value="${i}"${isOther(x) ? " data-other" : ""}${(v || []).includes(i) ? " checked" : ""}><span>${esc(opt(q, i))}</span></label>`).join("")}</div>
      ${q.opts.some(isOther) ? `<div class="fbox other-box" hidden><input data-k="${q.k}Other" maxlength="120" placeholder="${esc(S.lang === "bn" ? "অন্যান্য — লিখুন" : "Others — please write")}"></div>` : ""}</div></div>`;
    else if (q.type === "multi") return `<div class="frow stack" data-row="${q.k}"><label>${esc(lbl(q))}${req}</label><div class="fin"><div class="checks" data-k="${q.k}">${q.opts.map((x, i) => `<label><input type="checkbox" value="${i}"${(v || []).includes(i) ? " checked" : ""}>${esc(opt(q, i))}</label>`).join("")}</div></div></div>`;
    else if (q.type === "bp") { const [s, d] = String(v || "").split("/"); input = `<div style="display:flex;gap:10px"><div class="fbox" style="flex:1"><input data-k="bp_s" inputmode="numeric" maxlength="3" placeholder="SYS ${bnDigits(120)}" value="${esc(s || "")}"></div><div class="fbox" style="flex:1"><input data-k="bp_d" inputmode="numeric" maxlength="3" placeholder="DIA ${bnDigits(80)}" value="${esc(d || "")}"><span class="unit">${q.unit}</span></div></div>`; }
    else {
      const im = q.type === "tel" || q.type === "year" ? "numeric" : q.type === "number" ? "decimal" : "text";
      const ph = q.ph ? (S.lang === "bn" ? q.ph.bn : q.ph.en) : q.type === "year" ? (S.lang === "bn" ? "যেমন ১৯৮৮" : "e.g. 1988") : "";
      input = `<div class="fbox"><input data-k="${q.k}" inputmode="${im}"${q.max ? ` maxlength="${q.max}"` : q.type === "year" ? ' maxlength="4"' : ""} placeholder="${esc(ph)}" value="${esc(v == null ? "" : v)}">${q.unit ? `<span class="unit">${q.unit}</span>` : ""}</div>`;
    }
    return `<div class="frow stack" data-row="${q.k}"><label>${esc(lbl(q))}${req}</label><div class="fin">${input}</div></div>`;
  }
  SCREENS.survey = (a) => {
    setTitle(t("survey"));
    const p = a.person || {};
    const sn = S.scan && S.scan.nid === a.nid ? S.scan : {}; // details read from the NID photo (only when it is this client's card)
    const bloodQ = H.GENERAL.find(q => q.k === "blood"), bloodIdx = sn.blood ? bloodQ.opts.findIndex(o => o.en === sn.blood) : -1;
    const v = { name: p.name || (S.lang === "bn" ? sn.nameBn || sn.nameEn : sn.nameEn || sn.nameBn) || "", clientType: a.ct, mobile: p.mobile || "", headName: p.headName || (S.lang === "bn" ? sn.headBn || sn.headEn : sn.headEn || sn.headBn) || "", gender: p.gender, birthYear: p.birthYear || sn.birthYear || "", nid: a.nid, blood: bloodIdx >= 0 ? bloodIdx : undefined };
    const addr = sn.address || "";
    content.innerHTML = `<div class="page" style="padding-bottom:0"><span class="chip">${esc(a.ct === 0 ? t("member") : t("nonMember"))}</span>
      <h2 class="h-hero" style="margin-top:12px;font-size:30px">${esc(t("survey"))}</h2><p class="h-sub" style="margin-bottom:22px">${esc(S.lang === "bn" ? "ক্লায়েন্টের তথ্য সংগ্রহ করুন" : "Capture the client's health information")}</p>
      <div class="fsec"><div class="st">${icon("person", 24)}<span>${esc(t("general"))}</span></div>${H.GENERAL.map(q => field(q, v[q.k])).join("")}</div>
      <div class="fsec low" id="pkgSec"><div class="st">${icon("inventory_2", 24)}<span class="stt">${esc(t("pkg"))}</span></div><div id="pkgBody"><div class="empty" style="padding:10px">${esc(t("selectPkg"))}</div></div></div>
      <div class="fsec collapse${addr ? " open" : ""}" id="socioSec"><div class="st">${icon("analytics", 24)}<span>${esc(t("socio"))}</span><small>${esc(t("optional"))}</small>${icon("expand_more", 24).replace('class="ms"', 'class="ms chev"')}</div><div class="body">
        <div class="subhead" style="margin-top:6px">${esc(t("assetInfo"))}</div>${H.SOCIO.filter(q => q.group === "asset").map(q => field(q, null)).join("")}
        <div class="subhead">${esc(t("personal"))}</div>${H.SOCIO.filter(q => q.group === "personal").map(q => field(q, q.k === "presentAddr" && addr ? addr : null)).join("")}
      </div></div></div>
      <div class="actions"><button class="btn-main" id="subBtn"><span>${esc(t("submit"))}</span>${icon("arrow_forward", 24)}</button></div>`;
    const pkgSel = $('select[data-k="package"]');
    const renderPkg = () => {
      const pk = pkgSel.value === "" ? null : +pkgSel.value + 1;
      $("#pkgSec .stt").textContent = pk ? opt(H.GENERAL.find(q => q.k === "package"), pk - 1) : t("pkg");
      $("#pkgBody").innerHTML = pk ? H.PACKAGE.filter(q => q.pkg.includes(pk)).map(q => field(q, null)).join("") : `<div class="empty" style="padding:10px">${esc(t("selectPkg"))}</div>`;
    };
    pkgSel.addEventListener("change", renderPkg);
    $("#socioSec .st").onclick = () => $("#socioSec").classList.toggle("open");
    content.addEventListener("input", e => { const row = e.target.closest(".frow"); if (row) { $$(".fbox.err", row).forEach(b => b.classList.remove("err")); $$(".errtext", row).forEach(x => x.remove()); } });
    $("#subBtn").onclick = () => submit(a);
  };
  function readField(q) {
    if (q.type === "readonly") return null;
    if (q.type === "multi") { const box = $(`.checks[data-k="${q.k}"]`, content); return box ? $$("input:checked", box).map(i => +i.value) : []; }
    if (q.type === "bp") { const s = toAscii($('[data-k="bp_s"]', content)?.value || "").trim(), d = toAscii($('[data-k="bp_d"]', content)?.value || "").trim(); return s && d ? `${s}/${d}` : ""; }
    const el = $(`[data-k="${q.k}"]`, content); if (!el) return null;
    if (q.type === "select") return el.value === "" ? null : +el.value;
    return toAscii(el.value).trim();
  }
  function submit(a) {
    const rec = {}; const errs = [];
    const pkgV = readField(H.GENERAL.find(q => q.k === "package"));
    const qs = [...H.GENERAL, ...(pkgV == null ? [] : H.PACKAGE.filter(q => q.pkg.includes(pkgV + 1)))];
    for (const q of qs) {
      if (q.type === "readonly") continue;
      const v = readField(q); rec[q.k] = v;
      if (q.list) rec[q.k + "Other"] = otherText(q.k);
      let bad = q.req && (v == null || v === "" || (Array.isArray(v) && !v.length && q.k !== "chronic"));
      if (q.k === "mobile" && v && !/^01\d{9}$/.test(v)) bad = true;
      if (q.k === "birthYear" && v && !(+v >= 1900 && +v <= new Date().getFullYear())) bad = true;
      if (bad) errs.push(q.k);
    }
    if (pkgV == null) errs.push("package");
    $$(".fbox.err", content).forEach(b => b.classList.remove("err")); $$(".errtext", content).forEach(x => x.remove());
    if (errs.length) {
      for (const k of errs) { const row = $(`[data-row="${k}"]`, content); if (!row) continue; const fb = $(".fbox", row); if (fb) fb.classList.add("err"); $(".fin", row).insertAdjacentHTML("beforeend", `<div class="errtext">${esc(t("required"))}</div>`); }
      const first = $(`[data-row="${errs[0]}"]`, content); if (first) content.scrollTop = first.offsetTop - 80;
      return toast(t("fixErrors"));
    }
    let socio = null;
    if ($("#socioSec").classList.contains("open") || H.SOCIO.some(q => { const v = readField(q); return v != null && v !== "" && !(Array.isArray(v) && !v.length); })) {
      socio = {}; for (const q of H.SOCIO) { socio[q.k] = readField(q); if (q.list && otherText(q.k)) socio[q.k + "Other"] = otherText(q.k); }
      if (!Object.values(socio).some(v => v != null && v !== "" && !(Array.isArray(v) && !v.length))) socio = null;
    }
    const u = S.user;
    const r = { ...rec, id: "HD-L" + Date.now().toString().slice(-6), date: todayIso(), division: u.division, region: u.region, area: u.area, branch: u.branch, sk: u.name, skPin: u.pin,
      clientType: a.ct, nid: a.nid, memberNo: a.person && a.person.memberNo || "", socio, synced: S.online, temp: rec.temp };
    progress(S.lang === "bn" ? "সংরক্ষণ হচ্ছে…" : "Saving…", 700, () => {
      S.local.unshift(r); changed();
      const sc = scrim(`<div class="alert"><div class="done-ic">${icon("check_circle", 32, "", true)}</div><h3>${esc(t("submitted"))}</h3><p>${esc(S.online ? (S.lang === "bn" ? "তথ্য সার্ভারে পাঠানো হয়েছে এবং ড্যাশবোর্ডে দেখা যাবে। (ডেমো)" : "Sent to the server and visible on the dashboard. (demo)") : t("savedOffline"))}</p><div class="acts"><button>OK</button></div></div>`, false);
      $("button", sc).onclick = () => { sc.remove(); goHome(); };
    });
  }

  // list of surveys entered on this phone + branch history
  SCREENS.list = (mode) => {
    const rs = (mode === "pending" ? S.local.filter(r => !r.synced) : mode === "today" ? allRecords().filter(r => r.date === todayIso() && r.branch === S.user.branch) : allRecords().filter(r => r.branch === S.user.branch));
    const ttl = mode === "pending" ? t("pending") : mode === "today" ? t("todayCount") : t("surveys");
    setTitle(ttl);
    content.innerHTML = `<div class="page"><h2 class="h-hero" style="font-size:28px">${esc(ttl)}</h2><p class="h-sub" style="margin-bottom:20px">${bnDigits(rs.length)} ${esc(S.lang === "bn" ? "টি জরিপ" : "surveys")}</p>`
      + (mode === "pending" && rs.length && S.online ? `<div style="margin-bottom:16px"><button class="btn-main" id="syncBtn">${icon("sync", 22)}<span>${esc(t("syncNow"))}</span></button></div>` : "")
      + (rs.length ? rs.slice(0, 60).map(r => surveyCard(r)).join("") : `<div class="empty">${esc(t("noData"))}</div>`) + `</div>`;
    $$("[data-rid]").forEach(c => c.onclick = () => go("record", c.dataset.rid));
    if ($("#syncBtn")) $("#syncBtn").onclick = syncNow;
  };

  function surveyCard(r) {
    return `<div class="card" data-rid="${esc(r.id)}"><div class="av${r.synced ? "" : " pending"}">${icon(r.synced ? "person" : "cloud_off", 24)}</div><div class="cb">
      <div class="row"><b>${esc(r.name)}</b><span class="pill ${r.synced ? "ok" : "pend"}">${esc(r.synced ? t("synced2") : t("pend2"))}</span></div>
      <div>${fmtDate(r.date)} · ${esc(opt(H.GENERAL.find(q => q.k === "package"), r.package))} · ${esc(r.clientType === 0 ? t("member") : t("nonMember"))}</div>
      <div class="muted">NID ${bnDigits(r.nid)} · ${bnDigits(r.mobile || "")}</div></div></div>`;
  }

  // managers in the app: role-scoped dashboard (process flow lanes BM/AM, DC/RC, HO)
  SCREENS.mhome = () => {
    setTitle(t("appName"));
    const sc = scopeOf(S.user);
    const rs = synced().filter(r => inScope(r, sc));
    const LVL = { branch: ["ব্রাঞ্চ", "Branch"], area: ["এরিয়া", "Area"], region: ["রিজিয়ন", "Region"], division: ["বিভাগ", "Division"] };
    const scopeTxt = S.user.role === "HO" ? (S.lang === "bn" ? "সকল এলাকা" : "All demarcations") : Object.entries(sc).map(([k, v]) => `${LVL[k][S.lang === "bn" ? 0 : 1]}: ${v}`).join("");
    const head = `<h2 class="h-hero" style="font-size:28px">${esc(t("healthDash"))}</h2><p class="h-sub" style="font-size:13.5px">${esc(S.user.pin)} - ${esc(S.user.name)} (${esc(S.user.role)})<br>${esc(scopeTxt)}</p>`;
    if (!rs.length) { content.innerHTML = `<div class="page">${head}<div class="empty">${esc(t("noData"))}</div></div>`; return; }
    const a = agg(rs);
    content.innerHTML = `<div class="page">${head}
      <div class="msec"><div class="st"><span>${esc(t("surveySummary"))}</span><small>${S.lang === "bn" ? "শুরু থেকে আজ পর্যন্ত" : "Inception to date"}</small></div><div class="mstats">
        <div class="mstat w full"><span>${esc(t("surveyed"))}</span><b>${bnDigits(a.total)}</b></div>
        <div class="mstat g"><span>${esc(t("members"))}</span><b>${bnDigits(a.members)}</b></div><div class="mstat n"><span>${esc(t("nonMembers"))}</span><b>${bnDigits(a.nonMembers)}</b></div>
        <div class="mstat y"><span>${esc(t("p1"))}</span><b>${bnDigits(a.p1)}</b></div><div class="mstat o"><span>${esc(t("p2"))}</span><b>${bnDigits(a.p2)}</b></div></div></div>
      <div class="msec"><div class="st"><span>${esc(t("testSummary"))}</span></div><div class="mstats">
        <div class="mstat g"><span>${esc(t("tHb"))}</span><b>${bnDigits(a.hb)}</b></div><div class="mstat g"><span>${esc(t("tUrine"))}</span><b>${bnDigits(a.urine)}</b></div>
        <div class="mstat y"><span>${esc(t("tDiab"))}</span><b>${bnDigits(a.diab)}</b></div><div class="mstat y"><span>${esc(t("tBp"))}</span><b>${bnDigits(a.bp)}</b></div>
        <div class="mstat n"><span>${esc(t("tEye"))}</span><b>${bnDigits(a.eye)}</b></div><div class="mstat o"><span>${esc(t("glassesYes"))}</span><b>${bnDigits(a.glassYes)}</b></div>
        <div class="mstat n full"><span>${esc(t("glassesNo"))}</span><b>${bnDigits(a.glassNo)}</b></div></div></div></div>`;
  };

  // ---------------- sync / offline ----------------
  function syncNow() {
    const pend = S.local.filter(r => !r.synced);
    if (!S.online) return toast(t("offlineBanner"));
    if (!pend.length) return toast(t("synced"));
    progress(t("syncing"), 1200, () => { pend.forEach(r => r.synced = true); changed(); toast(`${t("synced")} (${bnDigits(pend.length)})`); render(); });
  }
  function setOnline(on) {
    S.online = on; store.set("online", on);
    if (S.user) render(); else updateChrome();
    if (on && S.local.some(r => !r.synced) && S.user) syncNow(); // auto-sync when the connection returns
    document.dispatchEvent(new CustomEvent("hdc:net"));
  }

  // ---------------- drawer & menu ----------------
  function drawer(on) { $("#drawer").classList.toggle("on", on); $("#scrim").classList.toggle("on", on); }
  function buildDrawer() {
    if (!S.user) return;
    const items = S.user.role === "SK"
      ? [["home", "dashboard", t("home")], ["create", "add_circle", t("create")], ["list", "list_alt", t("surveys")], ["pending", "sync", t("pending")]]
      : [["mhome", "dashboard", t("healthDash")]];
    items.push(["logout", "logout", t("logout")]);
    $("#drawer").innerHTML = `<div class="dr-head"><div class="av">${esc((S.user.name || "?").trim().charAt(0))}</div><b>${esc(S.user.name)}</b><span>${esc(S.user.title)} · ${esc(S.user.branch)}</span></div>`
      + `<div style="height:8px"></div>` + items.map(([k, ic, l]) => `<div class="dr-item" data-k="${k}">${icon(ic, 24)}<span>${esc(l)}</span></div>`).join("");
    $$(".dr-item").forEach(el => el.onclick = () => {
      drawer(false); const k = el.dataset.k;
      if (k === "home" || k === "mhome") goHome(); else if (k === "create") { goHome(); askClientType(); }
      else if (k === "list") go("list", "all"); else if (k === "pending") go("list", "pending"); else if (k === "logout") logout();
    });
  }
  function logout() { S.user = null; S.scan = null; S.stack = [["login"]]; render(); }
  function overflow() {
    closeLayer();
    const sc = document.createElement("div"); sc.style.cssText = "position:absolute;inset:0"; sc.onclick = closeLayer; layer.appendChild(sc);
    const m = document.createElement("div"); m.className = "menu-pop";
    const items = [["sync", t("syncNow")], ["net", S.online ? t("goOffline") : t("goOnline")]];
    if (S.local.length) items.push(["clear", S.lang === "bn" ? `ডেমো জরিপ মুছুন (${bnDigits(S.local.length)})` : `Clear demo surveys (${S.local.length})`]);
    items.push(["logout", t("logout")]);
    m.innerHTML = items.map(([k, l]) => `<div data-k="${k}">${esc(l)}</div>`).join(""); layer.appendChild(m);
    $$("div", m).forEach(d => d.onclick = () => {
      closeLayer(); const k = d.dataset.k;
      if (k === "sync") syncNow(); else if (k === "net") setOnline(!S.online);
      else if (k === "clear") alertDlg("", S.lang === "bn" ? "এই ব্রাউজারে জমা দেওয়া ডেমো জরিপগুলো মুছে যাবে।" : "Surveys entered in this browser will be removed.", [{ label: t("cancel") }, { label: "OK", fn: () => { S.local.length = 0; changed(); render(); } }]);
      else logout();
    });
  }

  // ---------------- NID photo reading (Google Gemini) ----------------
  // The API key is pasted by the user (small key button on the login screen) and kept only in this browser's localStorage.
  const GEM = "https://generativelanguage.googleapis.com/v1beta";
  const gemKey = () => store.get("gemKey", "");
  const gemModel = () => store.get("gemModel", "gemini-2.5-flash");
  const bnTxt = (b, e) => (S.lang === "bn" ? b : e);
  const gemErr = (status) => {
    const e = new Error("gemini " + status);
    e.userMsg = status === 400 || status === 401 || status === 403 ? bnTxt("Gemini এই API কী গ্রহণ করেনি। লগইন স্ক্রিনের কী বাটন থেকে সঠিক কী দিন।", "Gemini rejected the API key. Paste a valid key with the key button on the login screen.")
      : status === 429 ? bnTxt("Gemini-র কোটা শেষ বা অনেক বেশি অনুরোধ। একটু পরে আবার চেষ্টা করুন।", "Gemini quota or rate limit reached. Try again shortly.")
      : status === 0 ? bnTxt("Gemini-র সাথে সংযোগ হয়নি। ইন্টারনেট দেখুন।", "Could not reach Gemini. Check the internet connection.") : t("scanFail");
    return e;
  };
  // pick the newest stable "flash" model this key can use (best speed/accuracy/cost for reading ID cards)
  async function pickModel(key) {
    let r; try { r = await fetch(`${GEM}/models?pageSize=200`, { headers: { "x-goog-api-key": key } }); } catch (e) { throw gemErr(0); }
    if (!r.ok) throw gemErr(r.status);
    const j = await r.json(); let best = null, bv = -1;
    for (const m of j.models || []) {
      const mm = /^models\/gemini-(\d+(?:\.\d+)?)-flash$/.exec(m.name || "");
      if (mm && (m.supportedGenerationMethods || []).includes("generateContent") && parseFloat(mm[1]) > bv) { bv = parseFloat(mm[1]); best = m.name.slice(7); }
    }
    return best || "gemini-2.5-flash";
  }
  function keyDialog() {
    const sc = scrim(`<div class="alert"><h3>Gemini API key</h3>
      <p style="margin-bottom:6px">${esc(bnTxt("NID ছবি পড়তে ব্যবহার হবে। কী শুধু এই ব্রাউজারে থাকে। ছবি Google Gemini-তে পাঠানো হয় — শুধু নমুনা কার্ড ব্যবহার করুন।", "Used to read NID photos. The key stays in this browser only. Photos are sent to Google Gemini, so use sample cards only."))}</p>
      <input class="keyinp" id="keyIn" type="password" autocomplete="off" spellcheck="false" placeholder="AIza…" value="${esc(gemKey())}">
      <div class="keystat" id="keyStat">${gemKey() ? esc(bnTxt("কী সেট করা আছে · মডেল: ", "Key saved · model: ") + gemModel()) : ""}</div>
      <div class="acts"><button id="keyClear">${esc(bnTxt("মুছুন", "Clear"))}</button><button id="keyCancel">${esc(t("cancel"))}</button><button id="keySave">${esc(bnTxt("সংরক্ষণ", "Save"))}</button></div></div>`);
    const stat = (m, c) => { const el = $("#keyStat", sc); el.textContent = m; el.className = "keystat " + (c || ""); };
    $("#keyCancel", sc).onclick = () => sc.remove();
    $("#keyClear", sc).onclick = () => { store.set("gemKey", ""); store.set("gemModel", ""); $("#keyBtn").classList.remove("set"); sc.remove(); toast(bnTxt("কী মুছে ফেলা হয়েছে", "Key removed")); };
    $("#keySave", sc).onclick = async () => {
      const k = $("#keyIn", sc).value.trim(); if (!k) return stat(bnTxt("কী পেস্ট করুন", "Paste the key first"), "bad");
      stat(bnTxt("যাচাই হচ্ছে…", "Checking…"));
      try { const m = await pickModel(k); store.set("gemKey", k); store.set("gemModel", m); $("#keyBtn").classList.add("set"); stat(bnTxt("সংরক্ষিত · মডেল: ", "Saved · model: ") + m, "ok"); setTimeout(() => sc.remove(), 900); }
      catch (e) { stat(e.userMsg || t("scanFail"), "bad"); }
    };
  }
  // shrink the photo so it uploads fast on mobile data
  async function photoToJpeg(file) {
    const bmp = await createImageBitmap(file), k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
    const c = document.createElement("canvas"); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
    c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
    return c.toDataURL("image/jpeg", 0.88).split(",")[1];
  }
  const NID_PROMPT = `This is a photo of a Bangladesh National ID card (old NID or smart card; front or back side). Read it and return the fields below.
Rules: use ASCII digits (0-9) for nid and birthYear; nid is digits only with no spaces; birthYear is the 4-digit year of the date of birth; blood is one of A+,A-,B+,B-,AB+,AB-,O+,O- or empty; headBn/headEn is the husband's name if printed, otherwise the father's name; address is the present address text if printed (usually on the back of the old card), else empty. nameBn/headBn are in Bangla script as printed, nameEn/headEn in English as printed. Never guess: use an empty string for anything not clearly visible. Set isNidCard false if the photo is not an ID card.`;
  async function readNidCard(file) {
    const key = gemKey(); if (!key) throw Object.assign(new Error("nokey"), { userMsg: t("scanNoKey") });
    let data; try { data = await photoToJpeg(file); } catch (e) { throw Object.assign(new Error("img"), { userMsg: t("scanFail") }); }
    const str = { type: "STRING" };
    const body = { contents: [{ parts: [{ inline_data: { mime_type: "image/jpeg", data } }, { text: NID_PROMPT }] }],
      generationConfig: { temperature: 0, responseMimeType: "application/json", responseSchema: { type: "OBJECT", properties: { isNidCard: { type: "BOOLEAN" }, nid: str, nameBn: str, nameEn: str, headBn: str, headEn: str, birthYear: str, blood: str, address: str }, required: ["isNidCard"] } } };
    let r; try { r = await fetch(`${GEM}/models/${gemModel()}:generateContent`, { method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": key }, body: JSON.stringify(body) }); } catch (e) { throw gemErr(0); }
    if (!r.ok) throw gemErr(r.status);
    let d; try { const j = await r.json(); d = JSON.parse(j.candidates[0].content.parts[0].text); } catch (e) { throw gemErr(-1); }
    if (!d.isNidCard) throw gemErr(-1);
    const clean = {
      nid: toAscii(d.nid).replace(/\D/g, ""), nameBn: (d.nameBn || "").trim(), nameEn: (d.nameEn || "").trim(), headBn: (d.headBn || "").trim(), headEn: (d.headEn || "").trim(),
      birthYear: ((toAscii(d.birthYear).match(/(?:19|20)\d{2}/) || [""])[0]), blood: ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].includes((d.blood || "").trim()) ? d.blood.trim() : "", address: (d.address || "").trim(),
    };
    if (!Object.values(clean).some(Boolean)) throw gemErr(-1);
    // front and back scanned separately: merge when it is the same card
    const old = S.scan;
    if (old && (!clean.nid || clean.nid === old.nid)) for (const k of Object.keys(old)) if (!clean[k]) clean[k] = old[k];
    return clean;
  }
  function scanInfoHtml(d) {
    if (!d) return "";
    const rows = [[bnTxt("নাম", "Name"), bnTxt(d.nameBn || d.nameEn, d.nameEn || d.nameBn)], [bnTxt("বাবা/স্বামী", "Father/husband"), bnTxt(d.headBn || d.headEn, d.headEn || d.headBn)], ["NID", d.nid && bnDigits(d.nid)],
      [bnTxt("জন্মসাল", "Birth year"), d.birthYear && bnDigits(d.birthYear)], [bnTxt("রক্তের গ্রুপ", "Blood group"), d.blood], [bnTxt("ঠিকানা", "Address"), d.address]].filter(r => r[1]);
    return `<div class="scan-info"><b>${icon("document_scanner", 18)} ${esc(t("scanDone"))}</b>${rows.map(r => `${esc(r[0])}: <strong>${esc(r[1])}</strong>`).join("<br>")}<br><span style="opacity:.85">${esc(t("scanHint"))}</span></div>`;
  }

  // ---------------- init ----------------
  function setLang(l) { S.lang = l; store.set("lang", l); document.documentElement.lang = l; buildDrawer(); if (S.stack.length) render(); }
  $("#menuBtn").onclick = () => { if (!S.user) return; if ($("#menuBtn").dataset.mode === "back") back(); else drawer(true); };
  $$("#bnav button").forEach(b => b.onclick = () => { if (!S.user) return; const k = b.dataset.nav; if (k === "home") goHome(); else if (k === "create") { goHome(); askClientType(); } else go("list", "all"); });
  $("#scrim").onclick = () => drawer(false);
  $("#navBack").onclick = back; $("#navHome").onclick = () => S.user ? goHome() : null;
  content.addEventListener("change", e => {
    if (!e.target.matches("input[data-other]")) return;
    const box = $(".other-box", e.target.closest(".fin")); box.hidden = !e.target.checked;
    if (e.target.checked) $("input", box).focus();
  });
  $("#keyBtn").onclick = keyDialog; $("#keyBtn").classList.toggle("set", !!gemKey());
  $("#moreBtn").onclick = overflow;
  $("#lsw").onclick = () => setLang(S.lang === "bn" ? "en" : "bn");
    document.addEventListener("keydown", e => { if (e.key === "Escape") back(); });
  const clock = () => $("#clock").textContent = new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  clock(); setInterval(clock, 15000);
  // scale the phone to fit the window
  function fit() {
    const ph = $("#phone");
    const k = Math.min(1, (window.innerHeight - 24) / ph.offsetHeight, (window.innerWidth - 16) / ph.offsetWidth);
    ph.style.transform = `scale(${k})`;
  }
  window.addEventListener("resize", fit); fit();
  document.documentElement.lang = S.lang;
  window.HDCX.ui = { setOnline, setLang, go, goHome, render, logout };
  S.stack = [["login"]]; render();
})();
