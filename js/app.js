/* Cotton BD — DOM layer. All strings bilingual; Bengali digits in Bangla mode. */
(function () {
  "use strict";
  var C = window.CottonCore;
  var lang = localStorage.getItem("cotton-bd-lang") || "en";
  var TABS = ["guide", "varieties", "plan", "quality", "log", "quiz"];
  var STR = {
    subtitle: { en: "Cotton (tula, Gossypium spp.) in Bangladesh — source-labelled facts, varieties, a field & import-gap planner, quality checks, a harvest log and a quiz. Works fully offline; your data stays on this device.",
                bn: "বাংলাদেশের তুলা (Gossypium spp.) — উৎসসহ তথ্য, জাত, মাঠ ও আমদানি-ঘাটতির হিসাব, মান পরীক্ষা, ফসল তোলার লগ ও কুইজ। সম্পূর্ণ অফলাইনে চলে; আপনার তথ্য এই ডিভাইসেই থাকে।" },
    tab_guide: { en: "Guide", bn: "গাইড" }, tab_varieties: { en: "Varieties", bn: "জাত" },
    tab_plan: { en: "Planner", bn: "পরিকল্পনা" }, tab_quality: { en: "Quality", bn: "মান" },
    tab_log: { en: "Log", bn: "লগ" }, tab_quiz: { en: "Quiz", bn: "কুইজ" },
    searchPh: { en: "Search varieties (EN / বাংলা)…", bn: "জাত খুঁজুন (EN / বাংলা)…" },
    cat_all: { en: "All categories", bn: "সব শ্রেণি" }, cat_cdb: { en: "CDB traditional", bn: "CDB প্রচলিত" },
    cat_hybrid: { en: "Hybrid", bn: "হাইব্রিড" }, cat_trial: { en: "Trial entries", bn: "পরীক্ষার জাত" },
    cat_popular: { en: "Locally popular", bn: "স্থানীয়ভাবে জনপ্রিয়" }, cat_bt: { en: "Bt", bn: "বিটি" },
    varEmpty: { en: "No variety matches. Try another search.", bn: "কোনো জাত মিলল না। অন্য শব্দে খুঁজুন।" },
    fav: { en: "Favourite", bn: "পছন্দ" },
    planTitle: { en: "Field planner (estimate)", bn: "মাঠের হিসাব (আনুমানিক)" },
    area: { en: "Area", bn: "জমির পরিমাণ" }, unit: { en: "Unit", bn: "একক" },
    unit_decimal: { en: "Decimal (shotangsho)", bn: "শতাংশ (ডেসিমাল)" },
    unit_bigha: { en: "Bigha (= 33 decimal)", bn: "বিঘা (= ৩৩ শতাংশ)" },
    unit_hectare: { en: "Hectare", bn: "হেক্টর" },
    crop: { en: "Crop type", bn: "ফসলের ধরন" },
    crop_traditional: { en: "Traditional CDB (~2.0 t/ha seed cotton)", bn: "প্রচলিত CDB (~২.০ টন/হেক্টর বীজ-তুলা)" },
    crop_hybrid: { en: "Chinese hybrid (3.0–3.5 t/ha)", bn: "চীনা হাইব্রিড (৩.০–৩.৫ টন/হেক্টর)" },
    crop_trial: { en: "Jagodishpur trial band (4.1–4.8 t/ha, trial only)", bn: "জগদীশপুর পরীক্ষার সীমা (৪.১–৪.৮ টন/হেক্টর, শুধু পরীক্ষা)" },
    got: { en: "GOT % (you adjust; trial up to 40.3%)", bn: "GOT % (আপনি বদলাতে পারেন; পরীক্ষায় সর্বোচ্চ ৪০.৩%)" },
    price: { en: "Price Tk/tonne seed cotton (default = MY2024-25 farm-gate, not current)", bn: "দাম টাকা/টন বীজ-তুলা (ডিফল্ট = MY2024-25 খামার-দাম, বর্তমান নয়)" },
    calc: { en: "Calculate", bn: "হিসাব করুন" },
    planNote: { en: "Estimate only. Yield bands: traditional ~2.0 t/ha and Chinese hybrid 3.0–3.5 t/ha (USDA FAS Dhaka); 4.1–4.8 t/ha is the Jagodishpur 2022-23 trial band, not a farm average. Bales shown in both conventions: CDB 182 kg and USDA 480 lb (217.7 kg). Value uses your price input.",
                bn: "শুধু আনুমানিক হিসাব। ফলনের সীমা: প্রচলিত ~২.০ টন/হেক্টর ও চীনা হাইব্রিড ৩.০–৩.৫ টন/হেক্টর (USDA FAS ঢাকা); ৪.১–৪.৮ টন/হেক্টর জগদীশপুর ২০২২-২৩ পরীক্ষার সীমা, খামারের গড় নয়। বেল দুই হিসাবেই দেখানো: CDB ১৮২ কেজি ও USDA ৪৮০ পাউন্ড (২১৭.৭ কেজি)। মূল্য আপনার দেওয়া দামে।" },
    r_ha: { en: "Area (hectares)", bn: "জমি (হেক্টর)" },
    r_seed: { en: "Seed cotton (kg)", bn: "বীজ-তুলা (কেজি)" },
    r_lint: { en: "Lint at your GOT (kg)", bn: "আপনার GOT-এ আঁশ (কেজি)" },
    r_balesCdb: { en: "Bales, CDB 182 kg", bn: "বেল, CDB ১৮২ কেজি" },
    r_balesUsda: { en: "Bales, USDA 480 lb (217.7 kg)", bn: "বেল, USDA ৪৮০ পাউন্ড (২১৭.৭ কেজি)" },
    r_value: { en: "Gross value at your price (Tk)", bn: "আপনার দামে মোট মূল্য (টাকা)" },
    gapTitle: { en: "Import-gap calculator (estimate)", bn: "আমদানি-ঘাটতির হিসাব (আনুমানিক)" },
    demand: { en: "Mill demand (million bales; default 8.2 = USDA MY2024/25 mill use)", bn: "মিলের চাহিদা (মিলিয়ন বেলে; ডিফল্ট ৮.২ = USDA MY2024/25 মিল ব্যবহার)" },
    home: { en: "Home production (thousand bales; default 153 = USDA MY2024/25)", bn: "দেশীয় উৎপাদন (হাজার বেলে; ডিফল্ট ১৫৩ = USDA MY2024/25)" },
    gapNote: { en: "Estimate only, in one bale convention at a time — do not mix CDB 182 kg bales with USDA 480 lb bales. CDB's own count (~224,000 bales of 182 kg, 3–4% of requirement) differs from USDA's (153,000 bales of 480 lb, under 2%); see the Guide.",
               bn: "শুধু আনুমানিক হিসাব, একবারে এক বেল-হিসাবে — CDB-র ১৮২ কেজি বেলের সঙ্গে USDA-র ৪৮০ পাউন্ড বেল মেশাবেন না। CDB-র নিজের হিসাব (~২,২৪,০০০ বেল × ১৮২ কেজি, চাহিদার ৩–৪%) USDA-র হিসাবের (১,৫৩,০০০ বেল × ৪৮০ পাউন্ড, ২%-এর কম) সঙ্গে মেলে না; গাইড দেখুন।" },
    r_share: { en: "Home share of demand", bn: "চাহিদায় দেশীয় ভাগ" },
    r_import: { en: "Import need (million bales)", bn: "আমদানির প্রয়োজন (মিলিয়ন বেল)" },
    errPlan: { en: "Check the inputs: area must be above 0, GOT between 0 and 100, price 0 or more.", bn: "ইনপুট দেখুন: জমি ০-এর বেশি, GOT ০–১০০-এর মধ্যে, দাম ০ বা বেশি হতে হবে।" },
    errGap: { en: "Check the inputs: demand must be above 0, home production 0 or more.", bn: "ইনপুট দেখুন: চাহিদা ০-এর বেশি, দেশীয় উৎপাদন ০ বা বেশি হতে হবে।" },
    date: { en: "Date", bn: "তারিখ" }, kind: { en: "Type", bn: "ধরন" },
    kind_buy: { en: "Buy seed", bn: "বীজ কেনা" }, kind_harvest: { en: "Harvest", bn: "ফসল তোলা" },
    kind_sell: { en: "Sell", bn: "বিক্রি" }, kind_use: { en: "Use", bn: "ব্যবহার" },
    kg: { en: "Kg", bn: "কেজি" }, tk: { en: "Tk (optional)", bn: "টাকা (ঐচ্ছিক)" },
    note: { en: "Note (optional)", bn: "নোট (ঐচ্ছিক)" }, add: { en: "Add entry", bn: "যোগ করুন" },
    logEmpty: { en: "No entries yet. Add your first harvest or sale above.", bn: "এখনো কোনো এন্ট্রি নেই। উপরে প্রথম ফসল তোলা বা বিক্রি যোগ করুন।" },
    errLog: { en: "Check the entry: valid date (not future), type, and kg above 0.", bn: "এন্ট্রি দেখুন: সঠিক তারিখ (ভবিষ্যতের নয়), ধরন, আর কেজি ০-এর বেশি।" },
    errFuture: { en: "Date cannot be in the future.", bn: "তারিখ ভবিষ্যতের হতে পারে না।" },
    del: { en: "Delete", bn: "মুছুন" },
    t_entries: { en: "Entries", bn: "এন্ট্রি" }, t_harvest: { en: "Harvested (kg)", bn: "তোলা হয়েছে (কেজি)" },
    t_sell: { en: "Sold (kg)", bn: "বিক্রি (কেজি)" }, t_sellTk: { en: "Sale income (Tk)", bn: "বিক্রির আয় (টাকা)" },
    t_buy: { en: "Seed bought (kg)", bn: "বীজ কেনা (কেজি)" }, t_use: { en: "Used (kg)", bn: "ব্যবহার (কেজি)" },
    dataTitle: { en: "Export / import / erase log", bn: "লগ রপ্তানি / আমদানি / মোছা" },
    export: { en: "Export JSON", bn: "JSON রপ্তানি" },
    import: { en: "Paste exported JSON here to import (replaces current log)", bn: "আমদানির জন্য রপ্তানি করা JSON এখানে বসান (বর্তমান লগ বদলে যাবে)" },
    importBtn: { en: "Import", bn: "আমদানি করুন" },
    eraseHint: { en: "Type DELETE to erase the whole log", bn: "পুরো লগ মুছতে DELETE লিখুন" },
    erase: { en: "Erase log", bn: "লগ মুছুন" },
    msgExported: { en: "Exported below — copy and keep it safe.", bn: "নিচে রপ্তানি হয়েছে — কপি করে নিরাপদে রাখুন।" },
    msgImported: { en: "Log imported.", bn: "লগ আমদানি হয়েছে।" },
    msgImportErr: { en: "Import failed: not a valid Cotton BD export.", bn: "আমদানি ব্যর্থ: বৈধ Cotton BD রপ্তানি নয়।" },
    msgErased: { en: "Log erased.", bn: "লগ মোছা হয়েছে।" },
    msgEraseBlocked: { en: "Type DELETE exactly to erase.", bn: "মুছতে ঠিক DELETE লিখুন।" },
    quizScore: { en: "Score", bn: "স্কোর" }, quizBest: { en: "Best", bn: "সেরা" },
    quizNext: { en: "Next question", bn: "পরের প্রশ্ন" }, quizRestart: { en: "Play again", bn: "আবার খেলুন" },
    quizDone: { en: "Quiz finished!", bn: "কুইজ শেষ!" },
    foot: { en: "Cotton BD — offline, no tracking, no network. Figures are labelled with sources in the Guide; USDA and CDB counts disagree (see Guide) and planner outputs are estimates, not promises.",
            bn: "Cotton BD — অফলাইন, কোনো ট্র্যাকিং নেই, নেটওয়ার্ক নেই। গাইডে প্রতিটি হিসাবের উৎস দেওয়া; USDA ও CDB-র হিসাব মেলে না (গাইড দেখুন) এবং পরিকল্পনার ফল আনুমানিক, প্রতিশ্রুতি নয়।" }
  };
  function t(k) { return STR[k][lang]; }
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function band(lo, hi, dec) {
    return Math.abs(hi - lo) < 0.005 ? C.fmt(lo, lang, dec)
      : C.fmt(lo, lang, dec) + "–" + C.fmt(hi, lang, dec);
  }
  function load(key, dflt) { try { var v = JSON.parse(localStorage.getItem(key)); return v == null ? dflt : v; } catch (e) { return dflt; } }
  function save(key, v) { localStorage.setItem(key, JSON.stringify(v)); }

  var favs = load("cotton-bd-favs", []);
  var log = load("cotton-bd-log", []);
  var activeTab = "guide";

  function renderStatic() {
    document.documentElement.lang = lang === "bn" ? "bn" : "en";
    $("langBtn").textContent = lang === "bn" ? "English" : "বাংলা";
    $("subtitle").textContent = t("subtitle");
    $("foot").textContent = t("foot");
    document.querySelectorAll("[data-i]").forEach(function (el) { el.textContent = t(el.dataset.i); });
    $("tabs").innerHTML = TABS.map(function (tab) {
      return '<button type="button" role="tab" data-tab="' + tab + '" aria-selected="' +
        (tab === activeTab) + '">' + esc(t("tab_" + tab)) + "</button>";
    }).join("");
    $("tabs").querySelectorAll("button").forEach(function (b) {
      b.addEventListener("click", function () { showTab(b.dataset.tab); });
    });
    $("varSearch").placeholder = t("searchPh");
    $("varCat").innerHTML = ["all", "cdb", "hybrid", "trial", "popular", "bt"].map(function (c) {
      return '<option value="' + c + '">' + esc(t("cat_" + c)) + "</option>";
    }).join("");
    $("unit").innerHTML = ["decimal", "bigha", "hectare"].map(function (u) {
      return '<option value="' + u + '">' + esc(t("unit_" + u)) + "</option>";
    }).join("");
    $("crop").innerHTML = ["traditional", "hybrid", "trial"].map(function (c) {
      return '<option value="' + c + '">' + esc(t("crop_" + c)) + "</option>";
    }).join("");
    $("logKind").innerHTML = [["buy-seed", "kind_buy"], ["harvest", "kind_harvest"],
      ["sell", "kind_sell"], ["use", "kind_use"]].map(function (p) {
      return '<option value="' + p[0] + '">' + esc(t(p[1])) + "</option>";
    }).join("");
  }
  function showTab(tab) {
    activeTab = tab;
    TABS.forEach(function (x) { $("tab-" + x).hidden = x !== tab; });
    $("tabs").querySelectorAll("button").forEach(function (b) {
      b.setAttribute("aria-selected", String(b.dataset.tab === tab));
    });
  }
  function renderFacts() {
    $("facts").innerHTML = C.FACTS.map(function (f) {
      return '<article class="card"><h3><span class="icon">' + f.icon + "</span> " +
        esc(f.title[lang]) + "</h3><p>" + esc(f.body[lang]) +
        '</p><p class="src">' + esc(f.source[lang]) + "</p></article>";
    }).join("");
  }
  function renderVarieties() {
    var q = $("varSearch").value.trim().toLowerCase(), cat = $("varCat").value;
    var list = C.VARIETIES.filter(function (v) {
      if (cat !== "all" && v.cat !== cat) return false;
      if (!q) return true;
      return (v.name.en + " " + v.name.bn + " " + v.note.en + " " + v.note.bn).toLowerCase().indexOf(q) >= 0;
    });
    $("varieties").innerHTML = list.map(function (v) {
      var fav = favs.indexOf(v.id) >= 0;
      return '<article class="card"><button type="button" class="fav" data-fav="' + v.id +
        '" aria-label="' + esc(t("fav")) + '">' + (fav ? "★" : "☆") + "</button><h3>" +
        esc(v.name[lang]) + '</h3><span class="tag">' + esc(t("cat_" + v.cat)) + "</span><p>" +
        esc(v.note[lang]) + "</p></article>";
    }).join("");
    $("varEmpty").hidden = list.length > 0;
    $("varEmpty").textContent = t("varEmpty");
    $("varieties").querySelectorAll("[data-fav]").forEach(function (b) {
      b.addEventListener("click", function () {
        var i = favs.indexOf(b.dataset.fav);
        if (i >= 0) favs.splice(i, 1); else favs.push(b.dataset.fav);
        save("cotton-bd-favs", favs); renderVarieties();
      });
    });
  }
  function renderQuality() {
    $("quality").innerHTML = C.QUALITY.map(function (q) {
      return '<article class="card"><h3><span class="icon">' + q.icon + "</span> " +
        esc(q.title[lang]) + "</h3><p>" + esc(q.body[lang]) + "</p></article>";
    }).join("");
  }
  function rows(pairs) {
    return "<table>" + pairs.map(function (p) {
      return "<tr><td>" + esc(p[0]) + "</td><td>" + esc(p[1]) + "</td></tr>";
    }).join("") + "</table>";
  }
  function onPlan(ev) {
    ev.preventDefault();
    var r = C.planField({ area: $("area").value, unit: $("unit").value, crop: $("crop").value,
      got: $("got").value, price: $("price").value });
    if (!r.ok) { $("planErr").textContent = t("errPlan"); $("planOut").innerHTML = ""; return; }
    $("planErr").textContent = "";
    $("planOut").innerHTML = rows([
      [t("r_ha"), C.fmt(r.ha, lang, 3)],
      [t("r_seed"), band(r.seedLowKg, r.seedHighKg, 0)],
      [t("r_lint"), band(r.lintLowKg, r.lintHighKg, 0)],
      [t("r_balesCdb"), band(r.balesCdbLow, r.balesCdbHigh, 2)],
      [t("r_balesUsda"), band(r.balesUsdaLow, r.balesUsdaHigh, 2)],
      [t("r_value"), band(r.valueLow, r.valueHigh, 0)]
    ]);
  }
  function onGap(ev) {
    ev.preventDefault();
    var r = C.importGap({ demandM: $("demand").value, homeK: $("home").value });
    if (!r.ok) { $("gapErr").textContent = t("errGap"); $("gapOut").innerHTML = ""; return; }
    $("gapErr").textContent = "";
    $("gapOut").innerHTML = rows([
      [t("r_share"), C.fmt(r.homeSharePct, lang, 2) + "%"],
      [t("r_import"), C.fmt(r.importNeedM, lang, 3)]
    ]);
  }
  function todayIso() { return new Date().toISOString().slice(0, 10); }
  function renderLog() {
    var totals = C.logTotals(log);
    $("logTotals").innerHTML = rows([
      [t("t_entries"), C.fmt(totals.count, lang, 0)],
      [t("t_harvest"), C.fmt(totals.harvestKg, lang, 1)],
      [t("t_sell"), C.fmt(totals.sellKg, lang, 1)],
      [t("t_sellTk"), C.fmt(totals.sellTk, lang, 0)],
      [t("t_buy"), C.fmt(totals.buySeedKg, lang, 1)],
      [t("t_use"), C.fmt(totals.useKg, lang, 1)]
    ]);
    var kindLabel = { "buy-seed": "kind_buy", harvest: "kind_harvest", sell: "kind_sell", use: "kind_use" };
    $("logList").innerHTML = log.map(function (e, i) {
      var date = lang === "bn" ? C.toBnDigits(e.date) : e.date;
      var extra = (e.tk !== "" && e.tk != null ? " · " + C.fmt(e.tk, lang, 0) + " Tk" : "") +
        (e.note ? " · " + esc(e.note) : "");
      return '<li><span class="grow"><strong>' + esc(date) + "</strong> · " + esc(t(kindLabel[e.type])) +
        " · " + C.fmt(e.kg, lang, 1) + " kg" + extra +
        '</span><button type="button" class="del" data-del="' + i + '">' + esc(t("del")) + "</button></li>";
    }).join("");
    $("logEmpty").hidden = log.length > 0;
    $("logEmpty").textContent = t("logEmpty");
    $("logList").querySelectorAll("[data-del]").forEach(function (b) {
      b.addEventListener("click", function () {
        log.splice(Number(b.dataset.del), 1); save("cotton-bd-log", log); renderLog();
      });
    });
  }
  function onLog(ev) {
    ev.preventDefault();
    var entry = { date: $("logDate").value, type: $("logKind").value,
      kg: $("logKg").value, tk: $("logTk").value, note: $("logNote").value.trim() };
    var errors = C.validateLogEntry(entry, todayIso());
    if (errors.length) {
      $("logErr").textContent = errors.indexOf("future") >= 0 ? t("errFuture") : t("errLog");
      return;
    }
    $("logErr").textContent = "";
    entry.kg = Number(entry.kg); entry.tk = entry.tk === "" ? "" : Number(entry.tk);
    log.push(entry); save("cotton-bd-log", log); renderLog();
    $("logKg").value = ""; $("logTk").value = ""; $("logNote").value = "";
  }
  var quiz = { i: 0, score: 0, answered: false };
  function renderQuiz() {
    var best = load("cotton-bd-quiz-best", 0), box = $("quizBox");
    if (quiz.i >= C.QUIZ.length) {
      if (quiz.score > best) { best = quiz.score; save("cotton-bd-quiz-best", best); }
      box.innerHTML = '<div class="card"><h3>' + esc(t("quizDone")) + "</h3><p>" +
        esc(t("quizScore")) + ": " + C.fmt(quiz.score, lang, 0) + "/" + C.fmt(C.QUIZ.length, lang, 0) +
        " · " + esc(t("quizBest")) + ": " + C.fmt(best, lang, 0) +
        '</p><button type="button" id="quizRestart" class="quizopt">' + esc(t("quizRestart")) + "</button></div>";
      $("quizRestart").addEventListener("click", function () {
        quiz = { i: 0, score: 0, answered: false }; renderQuiz();
      });
      return;
    }
    var item = C.QUIZ[quiz.i];
    box.innerHTML = '<div class="card"><p class="src">' + esc(t("quizScore")) + ": " +
      C.fmt(quiz.score, lang, 0) + " · " + esc(t("quizBest")) + ": " + C.fmt(best, lang, 0) +
      " · " + C.fmt(quiz.i + 1, lang, 0) + "/" + C.fmt(C.QUIZ.length, lang, 0) + "</p><h3>" +
      esc(item.q[lang]) + "</h3>" + item.opts.map(function (o, i) {
        return '<button type="button" class="quizopt" data-opt="' + i + '">' + esc(o[lang]) + "</button>";
      }).join("") + '<div id="quizNext"></div></div>';
    box.querySelectorAll(".quizopt").forEach(function (b) {
      b.addEventListener("click", function () {
        if (quiz.answered) return;
        quiz.answered = true;
        var pick = Number(b.dataset.opt);
        if (pick === item.a) quiz.score++;
        box.querySelectorAll(".quizopt").forEach(function (x, i) {
          if (i === item.a) x.classList.add("right");
          else if (i === pick) x.classList.add("wrong");
        });
        $("quizNext").innerHTML = '<button type="button" id="quizNextBtn" class="quizopt">' +
          esc(t("quizNext")) + "</button>";
        $("quizNextBtn").addEventListener("click", function () {
          quiz.i++; quiz.answered = false; renderQuiz();
        });
      });
    });
  }
  function renderAll() {
    renderStatic(); renderFacts(); renderVarieties(); renderQuality(); renderLog(); renderQuiz();
    showTab(activeTab);
  }
  $("langBtn").addEventListener("click", function () {
    lang = lang === "bn" ? "en" : "bn";
    localStorage.setItem("cotton-bd-lang", lang);
    $("planOut").innerHTML = ""; $("gapOut").innerHTML = "";
    renderAll();
  });
  $("varSearch").addEventListener("input", renderVarieties);
  $("varCat").addEventListener("change", renderVarieties);
  $("planForm").addEventListener("submit", onPlan);
  $("gapForm").addEventListener("submit", onGap);
  $("logForm").addEventListener("submit", onLog);
  $("exportBtn").addEventListener("click", function () {
    $("importText").value = C.exportLog(log);
    $("dataMsg").textContent = t("msgExported");
  });
  $("importBtn").addEventListener("click", function () {
    var r = C.importLog($("importText").value, todayIso());
    if (!r.ok) { $("dataMsg").textContent = t("msgImportErr"); return; }
    log = r.entries; save("cotton-bd-log", log); renderLog();
    $("dataMsg").textContent = t("msgImported");
  });
  $("eraseBtn").addEventListener("click", function () {
    if ($("eraseText").value !== "DELETE") { $("dataMsg").textContent = t("msgEraseBlocked"); return; }
    log = []; localStorage.removeItem("cotton-bd-log");
    $("eraseText").value = ""; renderLog();
    $("dataMsg").textContent = t("msgErased");
  });
  $("logDate").value = todayIso();
  renderAll();
})();
