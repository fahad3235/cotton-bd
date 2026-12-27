/* Cotton BD — pure logic + data. Loadable in browser (window.CottonCore) and Node. */
(function (root) {
  "use strict";
  var DEC_PER_HA = 247.105; // 1 ha = 2.47105 acre; 1 acre = 100 decimal
  var DEC_PER_BIGHA = 33;
  var BALE_CDB_KG = 182;    // CDB bale convention
  var BALE_USDA_KG = 217.7; // USDA 480 lb bale
  var CROPS = {
    traditional: { low: 2.0, high: 2.0 },
    hybrid: { low: 3.0, high: 3.5 },
    trial: { low: 4.1, high: 4.8 }
  };
  var LOG_TYPES = ["buy-seed", "harvest", "sell", "use"];

  function areaToHa(value, unit) {
    if (unit === "hectare") return value;
    if (unit === "bigha") return (value * DEC_PER_BIGHA) / DEC_PER_HA;
    return value / DEC_PER_HA; // decimal
  }

  function planField(input) {
    var errors = [];
    var area = Number(input.area), got = Number(input.got), price = Number(input.price);
    if (!isFinite(area) || area <= 0) errors.push("area");
    if (["decimal", "bigha", "hectare"].indexOf(input.unit) < 0) errors.push("unit");
    if (!CROPS[input.crop]) errors.push("crop");
    if (!isFinite(got) || got <= 0 || got >= 100) errors.push("got");
    if (!isFinite(price) || price < 0) errors.push("price");
    if (errors.length) return { ok: false, errors: errors };
    var ha = areaToHa(area, input.unit), band = CROPS[input.crop];
    var seedLow = ha * band.low * 1000, seedHigh = ha * band.high * 1000;
    var lintLow = seedLow * got / 100, lintHigh = seedHigh * got / 100;
    return {
      ok: true, ha: ha, seedLowKg: seedLow, seedHighKg: seedHigh,
      lintLowKg: lintLow, lintHighKg: lintHigh,
      balesCdbLow: lintLow / BALE_CDB_KG, balesCdbHigh: lintHigh / BALE_CDB_KG,
      balesUsdaLow: lintLow / BALE_USDA_KG, balesUsdaHigh: lintHigh / BALE_USDA_KG,
      valueLow: seedLow / 1000 * price, valueHigh: seedHigh / 1000 * price
    };
  }

  function importGap(input) {
    var errors = [];
    var demand = Number(input.demandM), homeK = Number(input.homeK);
    if (!isFinite(demand) || demand <= 0) errors.push("demand");
    if (!isFinite(homeK) || homeK < 0) errors.push("home");
    if (errors.length) return { ok: false, errors: errors };
    var homeM = homeK / 1000;
    return {
      ok: true, homeM: homeM, homeSharePct: homeM / demand * 100,
      importNeedM: Math.max(0, demand - homeM)
    };
  }

  function validateLogEntry(e, todayIso) {
    var errors = [];
    if (!e || !/^\d{4}-\d{2}-\d{2}$/.test(e.date || "")) errors.push("date");
    else if (todayIso && e.date > todayIso) errors.push("future");
    if (LOG_TYPES.indexOf(e && e.type) < 0) errors.push("type");
    var kg = Number(e && e.kg);
    if (!isFinite(kg) || kg <= 0) errors.push("kg");
    if (e && e.tk !== "" && e.tk != null && (!isFinite(Number(e.tk)) || Number(e.tk) < 0)) errors.push("tk");
    return errors;
  }

  function logTotals(entries) {
    var t = { count: entries.length, harvestKg: 0, sellKg: 0, sellTk: 0, buySeedKg: 0, useKg: 0 };
    entries.forEach(function (e) {
      var kg = Number(e.kg) || 0, tk = Number(e.tk) || 0;
      if (e.type === "harvest") t.harvestKg += kg;
      if (e.type === "sell") { t.sellKg += kg; t.sellTk += tk; }
      if (e.type === "buy-seed") t.buySeedKg += kg;
      if (e.type === "use") t.useKg += kg;
    });
    return t;
  }

  function exportLog(entries) {
    return JSON.stringify({ app: "cotton-bd", version: 1, entries: entries }, null, 2);
  }

  function importLog(text, todayIso) {
    var data;
    try { data = JSON.parse(text); } catch (err) { return { ok: false, error: "json" }; }
    if (!data || data.app !== "cotton-bd" || !Array.isArray(data.entries)) return { ok: false, error: "format" };
    for (var i = 0; i < data.entries.length; i++) {
      if (validateLogEntry(data.entries[i], todayIso).length) return { ok: false, error: "entry" };
    }
    return { ok: true, entries: data.entries };
  }

  var BN_DIGITS = "০১২৩৪৫৬৭৮৯";
  function toBnDigits(s) {
    return String(s).replace(/[0-9]/g, function (d) { return BN_DIGITS[Number(d)]; });
  }
  function fmt(n, lang, decimals) {
    var s = Number(n).toLocaleString("en-US", {
      minimumFractionDigits: decimals || 0, maximumFractionDigits: decimals || 0
    });
    return lang === "bn" ? toBnDigits(s) : s;
  }

  var FACTS = [
    { icon: "🌍",
      title: { en: "A giant importer, a tiny grower", bn: "বিশাল আমদানিকারক, ক্ষুদ্র উৎপাদক" },
      body: { en: "Harvested area is about 45,000 ha — just 0.55% of 8.1 million ha of arable land — grown in 39 of 64 districts and 131+ upazilas, mostly by ~1-acre smallholders, entirely by hand. Production was 153,000 bales (480 lb) in MY2024/25, with the same estimated for MY2025/26, at a lint yield of 740 kg/ha. Mill use was 8.2 million bales and imports 8.05 million bales in MY2024/25, making Bangladesh the world's largest raw-cotton importer that year; home production supplies less than 2% of textile demand. American upland is ~90% of area, sown Aug–Sep, harvested Jan–Feb.",
              bn: "কর্তনকৃত জমি প্রায় ৪৫,০০০ হেক্টর — ৮১ লক্ষ হেক্টর আবাদি জমির মাত্র ০.৫৫% — ৬৪ জেলার ৩৯টিতে ও ১৩১+ উপজেলায় চাষ হয়, বেশিরভাগই প্রায় ১ একরের ক্ষুদ্র কৃষকের হাতে, সম্পূর্ণ হাতে-কলমে। MY2024/25-এ উৎপাদন ১,৫৩,০০০ বেল (৪৮০ পাউন্ড), MY2025/26-এর হিসাবও একই; আঁশের ফলন হেক্টরপ্রতি ৭৪০ কেজি। ওই বছরে মিলের চাহিদা ৮২ লক্ষ বেল, আমদানি ৮০.৫ লক্ষ বেল — বাংলাদেশ ছিল বিশ্বের সবচেয়ে বড় কাঁচা তুলা আমদানিকারক; দেশীয় উৎপাদন বস্ত্র চাহিদার ২%-এরও কম মেটায়। জমির প্রায় ৯০% আমেরিকান আপল্যান্ড, বপন আগস্ট–সেপ্টেম্বর, তোলা জানুয়ারি–ফেব্রুয়ারি।" },
      source: { en: "Source: USDA FAS Dhaka (MY = Aug–Jul)", bn: "উৎস: USDA FAS ঢাকা (MY = আগস্ট–জুলাই)" } },
    { icon: "⚖️",
      title: { en: "Two counts that disagree — read carefully", bn: "দুটি হিসাব মেলে না — সাবধানে পড়ুন" },
      body: { en: "CDB's own count differs from USDA's: 205,421 bales in FY2023-24 and about 224,000 bales more recently, and CDB officials say home production meets about 3–4% of total requirement — versus USDA's 153,000 bales and under 2%. This is a real disagreement, not a typo: CDB uses a 182 kg bale while USDA uses a 480 lb (217.7 kg) bale, and coverage/estimation methods differ. This app shows both and never mixes them silently.",
              bn: "সিডিবির নিজের হিসাব USDA-র সঙ্গে মেলে না: FY2023-24-এ ২,০৫,৪২১ বেল এবং সাম্প্রতিক হিসেবে প্রায় ২,২৪,০০০ বেল; সিডিবি কর্মকর্তাদের মতে দেশীয় উৎপাদন মোট চাহিদার প্রায় ৩–৪% মেটায় — যেখানে USDA বলে ১,৫৩,০০০ বেল ও ২%-এর কম। এটি আসল মতপার্থক্য, ছাপার ভুল নয়: সিডিবির বেল ১৮২ কেজি, USDA-র বেল ৪৮০ পাউন্ড (২১৭.৭ কেজি), আর হিসাবের আওতাও আলাদা। এই অ্যাপ দুটোই দেখায়, চুপিচুপি মেশায় না।" },
      source: { en: "Sources: Cotton Development Board (CDB) vs USDA FAS Dhaka", bn: "উৎস: তুলা উন্নয়ন বোর্ড (CDB) বনাম USDA FAS ঢাকা" } },
    { icon: "🚢",
      title: { en: "Calendar-2025 imports and suppliers", bn: "২০২৫ সালের আমদানি ও সরবরাহকারী দেশ" },
      body: { en: "Customs data for calendar 2025: imports of 7.82 million bales worth $3.52 billion, down 6.1% from 8.33 million bales in 2024. Brazil was the largest supplier in 2025 with 27.0% (2.11 million bales), then India (1.24m), Benin (0.80m), USA (0.77m) and Australia (0.70m). Keep these calendar-year customs figures apart from USDA's marketing-year figures in the first card.",
              bn: "ক্যালেন্ডার ২০২৫ সালের শুল্ক তথ্য: ৭৮.২ লক্ষ বেল আমদানি, মূল্য ৩.৫২ বিলিয়ন ডলার — ২০২৪ সালের ৮৩.৩ লক্ষ বেলের চেয়ে ৬.১% কম। ২০২৫-এ সবচেয়ে বড় সরবরাহকারী ব্রাজিল ২৭.০% (২১.১ লক্ষ বেল), তারপর ভারত (১২.৪ লক্ষ), বেনিন (৮.০ লক্ষ), যুক্তরাষ্ট্র (৭.৭ লক্ষ) ও অস্ট্রেলিয়া (৭.০ লক্ষ)। এই ক্যালেন্ডার-বছরের শুল্ক হিসাবকে প্রথম কার্ডের USDA বিপণন-বছরের হিসাবের সঙ্গে মেশাবেন না।" },
      source: { en: "Source: NBR customs data via Financial Express / New Age", bn: "উৎস: NBR শুল্ক তথ্য, Financial Express / New Age-এর মাধ্যমে" } },
    { icon: "🗺️",
      title: { en: "Where cotton grows", bn: "কোথায় তুলা হয়" },
      body: { en: "The core belt is the south-west — Jashore, Jhenaidah, Kushtia, Chuadanga and Meherpur. Hill cotton (Gossypium arboreum) grows in the Chittagong Hill Tracts, and char cotton on river islands. The dominant upland type is Gossypium hirsutum. One locality report from Pakutia, Tangail put seed-cotton moisture at 6–6.5% with farmers averaging 560–600 kg per bigha there — one place's report, not a national average.",
              bn: "মূল বলয় দক্ষিণ-পশ্চিমে — যশোর, ঝিনাইদহ, কুষ্টিয়া, চুয়াডাঙ্গা ও মেহেরপুর। পাহাড়ি তুলা (Gossypium arboreum) হয় পার্বত্য চট্টগ্রামে, আর চর-তুলা নদীর চরে। প্রধান আপল্যান্ড জাত Gossypium hirsutum। টাঙ্গাইলের পাকুটিয়ার এক স্থানীয় প্রতিবেদনে বীজ-তুলার আর্দ্রতা ৬–৬.৫% ও কৃষকদের গড় ফলন বিঘাপ্রতি ৫৬০–৬০০ কেজি বলা হয়েছে — এটি এক এলাকার খবর, জাতীয় গড় নয়।" },
      source: { en: "Sources: USDA FAS Dhaka; Textile Today (Pakutia)", bn: "উৎস: USDA FAS ঢাকা; Textile Today (পাকুটিয়া)" } },
    { icon: "🏛️",
      title: { en: "The Cotton Development Board and price", bn: "তুলা উন্নয়ন বোর্ড ও দাম" },
      body: { en: "The Cotton Development Board (CDB) was founded on 14 December 1972 under the Ministry of Agriculture. It has released 22 CB-series varieties and provides extension services and input credit. The farm-gate price is set jointly by CDB and the Bangladesh Cotton Ginners Association: Tk 100,000 per metric ton of seed cotton for MY2024-25, up 2.5% year on year and below the world price at the time. That price is a past-season figure, not today's price.",
              bn: "তুলা উন্নয়ন বোর্ড (CDB) প্রতিষ্ঠিত হয় ১৪ ডিসেম্বর ১৯৭২, কৃষি মন্ত্রণালয়ের অধীনে। বোর্ড ২২টি CB-সিরিজের জাত ছেড়েছে এবং সম্প্রসারণ সেবা ও উপকরণ ঋণ দেয়। খামার-পর্যায়ের দাম ঠিক করে CDB ও বাংলাদেশ কটন জিনার্স অ্যাসোসিয়েশন যৌথভাবে: MY2024-25-এ বীজ-তুলা মেট্রিক টনপ্রতি ১,০০,০০০ টাকা, আগের বছরের চেয়ে ২.৫% বেশি, তখন বিশ্বদামের নিচে। এটি গত মৌসুমের দাম, আজকের দাম নয়।" },
      source: { en: "Sources: CDB; USDA FAS Dhaka", bn: "উৎস: CDB; USDA FAS ঢাকা" } },
    { icon: "🌱",
      title: { en: "Yields: traditional, hybrid, trial", bn: "ফলন: প্রচলিত, হাইব্রিড, পরীক্ষা" },
      body: { en: "Traditional CDB varieties such as CB-9 yield about 2 tonnes of seed cotton per hectare and take 7+ months from sowing to final picking. Chinese hybrids, introduced from 2009-10 by private seed firms, yield about 3–3.5 t/ha and mature in under 5 months. In a 2022-23 trial at the Cotton Research Centre, Jagodishpur (Jashore), DM-4 reached 4,774 kg/ha seed cotton with 40.30% GOT, White Gold-1 4,304 kg/ha, the control CB Hybrid-1 4,123 kg/ha, and Rupali-1 had 40.00% GOT — trial yields, not farm averages. An older Dinajpur trial (Our Nature, 2011, ETL-sprayed) recorded SR05 2,498 kg/ha, CB9 2,248 and CB10 2,173.",
              bn: "CB-9-এর মতো প্রচলিত CDB জাতের ফলন হেক্টরপ্রতি প্রায় ২ টন বীজ-তুলা, বপন থেকে শেষ তোলা পর্যন্ত ৭+ মাস লাগে। ২০০৯-১০ থেকে বেসরকারি বীজ কোম্পানির আনা চীনা হাইব্রিডের ফলন প্রায় ৩–৩.৫ টন/হেক্টর, পাকে ৫ মাসের কম সময়ে। যশোরের জগদীশপুর তুলা গবেষণা কেন্দ্রের ২০২২-২৩ পরীক্ষায় DM-4 দিয়েছে ৪,৭৭৪ কেজি/হেক্টর বীজ-তুলা ও ৪০.৩০% GOT, White Gold-1 ৪,৩০৪ কেজি/হেক্টর, নিয়ন্ত্রণ জাত CB Hybrid-1 ৪,১২৩ কেজি/হেক্টর, রূপালী-১-এর GOT ৪০.০০% — এগুলো পরীক্ষার ফলন, খামারের গড় নয়। দিনাজপুরের পুরনো পরীক্ষায় (Our Nature, ২০১১, ETL-স্প্রে করা) SR05 ২,৪৯৮ কেজি/হেক্টর, CB9 ২,২৪৮, CB10 ২,১৭৩।" },
      source: { en: "Sources: USDA FAS Dhaka; Jagodishpur trial 2022-23; Our Nature 2011", bn: "উৎস: USDA FAS ঢাকা; জগদীশপুর পরীক্ষা ২০২২-২৩; Our Nature ২০১১" } },
    { icon: "🧬",
      title: { en: "Bt cotton: limited release, one study", bn: "বিটি তুলা: সীমিত ছাড়, একটি গবেষণা" },
      body: { en: "Two Bt varieties — JKCH 1947 Bt and JKCH 1050 Bt — were recommended for limited field release in 2022. A CDB study for MY2023/24 put Bt return at $2,436 per hectare versus $1,624 per hectare for conventional cotton. That is one study's result reported via USDA, not a guaranteed income for any farm.",
              bn: "দুটি বিটি জাত — JKCH 1947 Bt ও JKCH 1050 Bt — ২০২২ সালে সীমিত মাঠ-ছাড়ের সুপারিশ পায়। MY2023/24-এর এক CDB গবেষণায় বিটি তুলার আয় হেক্টরপ্রতি ২,৪৩৬ ডলার, প্রচলিত তুলায় ১,৬২৪ ডলার। এটি USDA-র মাধ্যমে জানা একটি গবেষণার ফল, কোনো খামারের নিশ্চিত আয় নয়।" },
      source: { en: "Source: CDB study via USDA FAS Dhaka", bn: "উৎস: CDB গবেষণা, USDA FAS ঢাকার মাধ্যমে" } },
    { icon: "👕",
      title: { en: "Why it matters: garments and a 2030 target", bn: "কেন গুরুত্বপূর্ণ: পোশাকশিল্প ও ২০৩০ লক্ষ্য" },
      body: { en: "Ready-made garments earned $39.34 billion in FY2024-25. Textile industry capacity is about 15 million bales a year, roughly half utilised, and BTMA puts annual cotton demand at about 8.5 million bales. CDB's roadmap targets 500,000 bales of home production by 2030 — a target, not a forecast. Even hitting it would still leave most mill demand to imports at today's demand level.",
              bn: "FY2024-25-এ তৈরি পোশাক আয় করেছে ৩৯.৩৪ বিলিয়ন ডলার। বস্ত্রশিল্পের সক্ষমতা বছরে প্রায় ১৫০ লক্ষ বেল, প্রায় অর্ধেক ব্যবহৃত হয়; BTMA-র মতে বার্ষিক তুলার চাহিদা প্রায় ৮৫ লক্ষ বেল। CDB-র রোডম্যাপে ২০৩০ সালের মধ্যে দেশীয় উৎপাদন ৫,০০,০০০ বেলের লক্ষ্য — এটি লক্ষ্য, পূর্বাভাস নয়। সেই লক্ষ্য পূরণ হলেও আজকের চাহিদার বেশিরভাগই আমদানি দিয়েই মেটাতে হবে।" },
      source: { en: "Sources: export/BTMA figures via USDA; CDB roadmap via BSS", bn: "উৎস: রপ্তানি/BTMA হিসাব USDA-র মাধ্যমে; CDB রোডম্যাপ BSS-এর মাধ্যমে" } }
  ];

  var NO_YIELD = { en: "No verified yield figure in sources used.", bn: "ব্যবহৃত উৎসে যাচাই করা ফলনের হিসাব নেই।" };
  var VARIETIES = [
    { id: "cb9", cat: "cdb", name: { en: "CB-9", bn: "CB-৯" },
      note: { en: "Traditional CDB variety, about 2 t/ha seed cotton class; 2,248 kg/ha in the 2011 Dinajpur trial (ETL-sprayed). 7+ months sowing to final picking for traditional types.",
              bn: "প্রচলিত CDB জাত, প্রায় ২ টন/হেক্টর বীজ-তুলার শ্রেণি; ২০১১ সালের দিনাজপুর পরীক্ষায় (ETL-স্প্রে) ২,২৪৮ কেজি/হেক্টর। প্রচলিত জাত বপন থেকে শেষ তোলা ৭+ মাস।" } },
    { id: "cb10", cat: "cdb", name: { en: "CB-10", bn: "CB-১০" },
      note: { en: "CDB CB-series variety; 2,173 kg/ha in the 2011 Dinajpur trial (ETL-sprayed).",
              bn: "CDB-র CB-সিরিজের জাত; ২০১১ সালের দিনাজপুর পরীক্ষায় (ETL-স্প্রে) ২,১৭৩ কেজি/হেক্টর।" } },
    { id: "sr05", cat: "trial", name: { en: "SR05", bn: "SR০৫" },
      note: { en: "Top entry in the 2011 Dinajpur trial at 2,498 kg/ha seed cotton (ETL-sprayed). Trial figure, not a farm average.",
              bn: "২০১১ সালের দিনাজপুর পরীক্ষায় সেরা, ২,৪৯৮ কেজি/হেক্টর বীজ-তুলা (ETL-স্প্রে)। পরীক্ষার হিসাব, খামারের গড় নয়।" } },
    { id: "cbhybrid1", cat: "hybrid", name: { en: "CB Hybrid-1", bn: "CB হাইব্রিড-১" },
      note: { en: "Control variety in the 2022-23 Jagodishpur trial: 4,123 kg/ha seed cotton. Also named among popular varieties around Pakutia, Tangail.",
              bn: "২০২২-২৩ জগদীশপুর পরীক্ষার নিয়ন্ত্রণ জাত: ৪,১২৩ কেজি/হেক্টর বীজ-তুলা। টাঙ্গাইলের পাকুটিয়া এলাকার জনপ্রিয় জাতের তালিকাতেও নাম আছে।" } },
    { id: "rupali1", cat: "trial", name: { en: "Rupali-1", bn: "রূপালী-১" },
      note: { en: "GOT 40.00% in the 2022-23 Jagodishpur trial; named among popular varieties around Pakutia, Tangail. No verified yield figure in sources used.",
              bn: "২০২২-২৩ জগদীশপুর পরীক্ষায় GOT ৪০.০০%; পাকুটিয়া, টাঙ্গাইলের জনপ্রিয় জাতের তালিকায় নাম আছে। ব্যবহৃত উৎসে যাচাই করা ফলনের হিসাব নেই।" } },
    { id: "dm4", cat: "trial", name: { en: "DM-4", bn: "DM-৪" },
      note: { en: "Best in the 2022-23 Jagodishpur trial: 4,774 kg/ha seed cotton, GOT 40.30%. Trial figure, not a farm average; also named popular around Pakutia.",
              bn: "২০২২-২৩ জগদীশপুর পরীক্ষায় সেরা: ৪,৭৭৪ কেজি/হেক্টর বীজ-তুলা, GOT ৪০.৩০%। পরীক্ষার হিসাব, খামারের গড় নয়; পাকুটিয়াতেও জনপ্রিয় বলে নাম আছে।" } },
    { id: "whitegold1", cat: "trial", name: { en: "White Gold-1", bn: "হোয়াইট গোল্ড-১" },
      note: { en: "4,304 kg/ha seed cotton in the 2022-23 Jagodishpur trial. Trial figure, not a farm average.",
              bn: "২০২২-২৩ জগদীশপুর পরীক্ষায় ৪,৩০৪ কেজি/হেক্টর বীজ-তুলা। পরীক্ষার হিসাব, খামারের গড় নয়।" } },
    { id: "shuvro3", cat: "popular", name: { en: "Shuvro-3", bn: "শুভ্র-৩" },
      note: { en: "Named among popular varieties around Pakutia, Tangail (Textile Today). No verified yield figure in sources used.",
              bn: "টাঙ্গাইলের পাকুটিয়া এলাকার জনপ্রিয় জাতের তালিকায় নাম আছে (Textile Today)। ব্যবহৃত উৎসে যাচাই করা ফলনের হিসাব নেই।" } },
    { id: "jkch1947", cat: "bt", name: { en: "JKCH 1947 Bt", bn: "JKCH ১৯৪৭ Bt" },
      note: { en: "Bt variety recommended for limited field release in 2022. No verified yield figure in sources used.",
              bn: "বিটি জাত, ২০২২ সালে সীমিত মাঠ-ছাড়ের সুপারিশ পেয়েছে। ব্যবহৃত উৎসে যাচাই করা ফলনের হিসাব নেই।" } },
    { id: "jkch1050", cat: "bt", name: { en: "JKCH 1050 Bt", bn: "JKCH ১০৫০ Bt" },
      note: { en: "Bt variety recommended for limited field release in 2022. No verified yield figure in sources used.",
              bn: "বিটি জাত, ২০২২ সালে সীমিত মাঠ-ছাড়ের সুপারিশ পেয়েছে। ব্যবহৃত উৎসে যাচাই করা ফলনের হিসাব নেই।" } }
  ];

  var QUALITY = [
    { icon: "☀️", title: { en: "Pick dry, sell dry", bn: "শুকনো তুলুন, শুকনো বেচুন" },
      body: { en: "Pick after dew has dried and let picked cotton sun-dry before bagging. Wet cotton loses grade and can heat and stain in storage. For reference, one Pakutia (Tangail) report put seed-cotton moisture at 6–6.5% — a locality figure, not a standard.",
              bn: "শিশির শুকানোর পর তুলুন এবং বস্তায় ভরার আগে রোদে শুকিয়ে নিন। ভেজা তুলার মান কমে, গুদামে গরম হয়ে দাগ পড়তে পারে। জানার জন্য: পাকুটিয়া (টাঙ্গাইল) এলাকার এক প্রতিবেদনে বীজ-তুলার আর্দ্রতা ৬–৬.৫% বলা হয়েছে — এটি স্থানীয় হিসাব, কোনো মানদণ্ড নয়।" } },
    { icon: "🧺", title: { en: "Keep contamination out", bn: "ময়লা-আবর্জনা ঢুকতে দেবেন না" },
      body: { en: "Use clean cotton cloth bags or sheets for picking — never polythene or jute sacks that shed fibres into the lint. Keep hair, plastic, string and coloured cloth away from the picking basket; mills discount contaminated lots heavily.",
              bn: "তোলার জন্য পরিষ্কার সুতির কাপড়ের থলে বা চাদর ব্যবহার করুন — পলিথিন বা পাটের বস্তা নয়, সেগুলোর আঁশ তুলায় মিশে যায়। চুল, প্লাস্টিক, সুতা ও রঙিন কাপড় তোলার ঝুড়ি থেকে দূরে রাখুন; ময়লা মেশানো লটে মিল বড় ছাড় কাটে।" } },
    { icon: "🍂", title: { en: "Remove trash before sale", bn: "বেচার আগে আবর্জনা বাছুন" },
      body: { en: "Shake and hand-clean leaf, boll husk, sticks and soil from the picked cotton, and keep stained or immature bolls in a separate lot. Cleaner cotton gins better and usually earns a better price than a mixed lot.",
              bn: "তোলা তুলা ঝেড়ে পাতা, খোসা, ডাঁটা ও মাটি হাতে বেছে ফেলুন; দাগধরা বা কাঁচা বল আলাদা লটে রাখুন। পরিষ্কার তুলা জিনিংয়ে ভালো হয় এবং মেশানো লটের চেয়ে সাধারণত ভালো দাম পায়।" } },
    { icon: "⚙️", title: { en: "What GOT means", bn: "GOT মানে কী" },
      body: { en: "GOT (ginning out-turn) is the share of lint in seed cotton by weight: 38% GOT means 100 kg of seed cotton gives about 38 kg of lint and the rest mostly seed. In the Jagodishpur trial, GOT reached 40.30% (DM-4). Higher GOT means more saleable fibre from the same harvest.",
              bn: "GOT (জিনিং আউট-টার্ন) হলো বীজ-তুলার ওজনে আঁশের ভাগ: ৩৮% GOT মানে ১০০ কেজি বীজ-তুলা থেকে প্রায় ৩৮ কেজি আঁশ, বাকিটা বেশিরভাগ বীজ। জগদীশপুর পরীক্ষায় GOT পৌঁছেছিল ৪০.৩০%-এ (DM-4)। GOT বেশি মানে একই ফসল থেকে বেশি বিক্রিযোগ্য আঁশ।" } },
    { icon: "📏", title: { en: "Staple and micronaire, in plain words", bn: "স্ট্যাপল ও মাইক্রোনেয়ার সহজ ভাষায়" },
      body: { en: "Staple is fibre length — longer staple can spin finer, stronger yarn. Micronaire describes fibre fineness and maturity together; very low or very high values both cause dyeing and spinning problems. Ask the ginner which of your lots tested how, and keep the slip with your log.",
              bn: "স্ট্যাপল হলো আঁশের দৈর্ঘ্য — লম্বা স্ট্যাপলে সূক্ষ্ম ও শক্ত সুতা হয়। মাইক্রোনেয়ার আঁশের সূক্ষ্মতা ও পরিপক্বতা একসঙ্গে বোঝায়; খুব কম বা খুব বেশি — দুটোতেই রং ও সুতা কাটায় সমস্যা হয়। জিনারকে জিজ্ঞেস করুন কোন লটের পরীক্ষা কেমন হলো, আর স্লিপটা লগের সঙ্গে রেখে দিন।" } },
    { icon: "🏠", title: { en: "Store dry and off the floor", bn: "শুকনো জায়গায়, মেঝে থেকে উঁচুতে রাখুন" },
      body: { en: "Store bagged cotton on a raised platform or wooden slats, away from damp walls, fertiliser and fuel. Check bags weekly for damp smell or heating; re-dry in sun at the first sign. Never mix a new picking into an old damp lot.",
              bn: "বস্তাবন্দি তুলা উঁচু মাচা বা কাঠের পাটাতনে রাখুন, স্যাঁতসেঁতে দেয়াল, সার ও জ্বালানি থেকে দূরে। প্রতি সপ্তাহে বস্তা পরীক্ষা করুন — ভেজা গন্ধ বা গরম ভাব দেখলেই রোদে আবার শুকান। নতুন তোলা তুলা পুরনো ভেজা লটে কখনো মেশাবেন না।" } }
  ];

  var QUIZ = [
    { q: { en: "In MY2024/25, Bangladesh was the world's…", bn: "MY2024/25-এ বাংলাদেশ ছিল বিশ্বের…" },
      opts: [{ en: "largest raw-cotton importer", bn: "সবচেয়ে বড় কাঁচা তুলা আমদানিকারক" },
             { en: "largest cotton exporter", bn: "সবচেয়ে বড় তুলা রপ্তানিকারক" },
             { en: "largest cotton grower", bn: "সবচেয়ে বড় তুলা উৎপাদক" }], a: 0 },
    { q: { en: "USDA put MY2024/25 production at…", bn: "USDA-র মতে MY2024/25-এ উৎপাদন ছিল…" },
      opts: [{ en: "153,000 bales (480 lb)", bn: "১,৫৩,০০০ বেল (৪৮০ পাউন্ড)" },
             { en: "8.2 million bales", bn: "৮২ লক্ষ বেল" },
             { en: "500,000 bales", bn: "৫,০০,০০০ বেল" }], a: 0 },
    { q: { en: "Why do CDB and USDA bale counts differ?", bn: "CDB ও USDA-র বেলের হিসাব আলাদা কেন?" },
      opts: [{ en: "Different bale sizes (182 kg vs 480 lb) and coverage", bn: "বেলের মাপ আলাদা (১৮২ কেজি বনাম ৪৮০ পাউন্ড) ও হিসাবের আওতা আলাদা" },
             { en: "One of them counts jute", bn: "একটি পাট গোনে" },
             { en: "A printing mistake", bn: "ছাপার ভুল" }], a: 0 },
    { q: { en: "Largest cotton supplier to Bangladesh in calendar 2025?", bn: "ক্যালেন্ডার ২০২৫-এ বাংলাদেশের সবচেয়ে বড় তুলা সরবরাহকারী?" },
      opts: [{ en: "Brazil (27.0%)", bn: "ব্রাজিল (২৭.০%)" }, { en: "India", bn: "ভারত" }, { en: "USA", bn: "যুক্তরাষ্ট্র" }], a: 0 },
    { q: { en: "The core cotton belt is in the…", bn: "মূল তুলা বলয় কোন দিকে?" },
      opts: [{ en: "south-west (Jashore, Kushtia…)", bn: "দক্ষিণ-পশ্চিমে (যশোর, কুষ্টিয়া…)" },
             { en: "north-east hills only", bn: "শুধু উত্তর-পূর্বের পাহাড়ে" },
             { en: "coastal islands only", bn: "শুধু উপকূলের দ্বীপে" }], a: 0 },
    { q: { en: "Chinese hybrids yield about…", bn: "চীনা হাইব্রিডের ফলন প্রায়…" },
      opts: [{ en: "3–3.5 t/ha seed cotton", bn: "৩–৩.৫ টন/হেক্টর বীজ-তুলা" },
             { en: "10 t/ha seed cotton", bn: "১০ টন/হেক্টর বীজ-তুলা" },
             { en: "0.5 t/ha seed cotton", bn: "০.৫ টন/হেক্টর বীজ-তুলা" }], a: 0 },
    { q: { en: "Best Jagodishpur trial entry (2022-23)?", bn: "জগদীশপুর পরীক্ষায় (২০২২-২৩) সেরা জাত?" },
      opts: [{ en: "DM-4, 4,774 kg/ha", bn: "DM-4, ৪,৭৭৪ কেজি/হেক্টর" },
             { en: "CB-9, 2,248 kg/ha", bn: "CB-9, ২,২৪৮ কেজি/হেক্টর" },
             { en: "Shuvro-3", bn: "শুভ্র-৩" }], a: 0 },
    { q: { en: "CDB's roadmap target for 2030 is…", bn: "২০৩০ সালের জন্য CDB রোডম্যাপের লক্ষ্য…" },
      opts: [{ en: "500,000 bales", bn: "৫,০০,০০০ বেল" },
             { en: "8.5 million bales", bn: "৮৫ লক্ষ বেল" },
             { en: "15 million bales", bn: "১৫০ লক্ষ বেল" }], a: 0 }
  ];

  var api = {
    DEC_PER_HA: DEC_PER_HA, DEC_PER_BIGHA: DEC_PER_BIGHA,
    BALE_CDB_KG: BALE_CDB_KG, BALE_USDA_KG: BALE_USDA_KG, CROPS: CROPS,
    LOG_TYPES: LOG_TYPES, areaToHa: areaToHa, planField: planField,
    importGap: importGap, validateLogEntry: validateLogEntry,
    logTotals: logTotals, exportLog: exportLog, importLog: importLog,
    toBnDigits: toBnDigits, fmt: fmt, FACTS: FACTS, VARIETIES: VARIETIES,
    QUALITY: QUALITY, QUIZ: QUIZ
  };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.CottonCore = api;
})(typeof window !== "undefined" ? window : globalThis);
