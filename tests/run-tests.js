/* Cotton BD unit tests — node tests/run-tests.js */
const C = require("../js/core.js");
let pass = 0, fail = 0;
function check(name, ok) { ok ? pass++ : fail++; console.log(ok ? "ok" : "FAIL", name); }
function near(a, b, eps) { return Math.abs(a - b) <= (eps || 0.01); }

// area conversion
check("hectare identity", C.areaToHa(2.5, "hectare") === 2.5);
check("247.105 decimal = 1 ha", near(C.areaToHa(247.105, "decimal"), 1, 1e-9));
check("bigha = 33 decimal", near(C.areaToHa(1, "bigha"), C.areaToHa(33, "decimal"), 1e-12));

// field planner: 1 ha traditional, GOT 38, price 100000
let r = C.planField({ area: 1, unit: "hectare", crop: "traditional", got: 38, price: 100000 });
check("plan ok", r.ok);
check("traditional seed 2000 kg", near(r.seedLowKg, 2000) && near(r.seedHighKg, 2000));
check("lint 760 kg at 38% GOT", near(r.lintLowKg, 760));
check("CDB bales 760/182", near(r.balesCdbLow, 760 / 182, 1e-9));
check("USDA bales 760/217.7", near(r.balesUsdaLow, 760 / 217.7, 1e-9));
check("value 2t x 100000", near(r.valueLow, 200000));

// hybrid band 3.0-3.5 t/ha on 33 decimal (1 bigha)
r = C.planField({ area: 33, unit: "decimal", crop: "hybrid", got: 40, price: 100000 });
check("hybrid band ratio", near(r.seedHighKg / r.seedLowKg, 3.5 / 3.0, 1e-9));
check("hybrid seed low", near(r.seedLowKg, (33 / 247.105) * 3000, 0.5));

// trial band labelled 4.1-4.8
check("trial band", C.CROPS.trial.low === 4.1 && C.CROPS.trial.high === 4.8);
r = C.planField({ area: 1, unit: "hectare", crop: "trial", got: 40.3, price: 0 });
check("trial seed 4100-4800", near(r.seedLowKg, 4100) && near(r.seedHighKg, 4800));

// validation
check("area 0 rejected", !C.planField({ area: 0, unit: "decimal", crop: "hybrid", got: 38, price: 1 }).ok);
check("negative area rejected", !C.planField({ area: -5, unit: "decimal", crop: "hybrid", got: 38, price: 1 }).ok);
check("GOT 100 rejected", !C.planField({ area: 1, unit: "hectare", crop: "hybrid", got: 100, price: 1 }).ok);
check("GOT 0 rejected", !C.planField({ area: 1, unit: "hectare", crop: "hybrid", got: 0, price: 1 }).ok);
check("negative price rejected", !C.planField({ area: 1, unit: "hectare", crop: "hybrid", got: 38, price: -1 }).ok);
check("bad crop rejected", !C.planField({ area: 1, unit: "hectare", crop: "x", got: 38, price: 1 }).ok);
check("bad unit rejected", !C.planField({ area: 1, unit: "acre", crop: "hybrid", got: 38, price: 1 }).ok);

// import gap defaults: 8.2M demand, 153k home
let g = C.importGap({ demandM: 8.2, homeK: 153 });
check("gap ok", g.ok);
check("home share ~1.87%", near(g.homeSharePct, 0.153 / 8.2 * 100, 1e-9));
check("home share under 2%", g.homeSharePct < 2);
check("import need 8.047M", near(g.importNeedM, 8.047, 1e-9));
check("gap demand 0 rejected", !C.importGap({ demandM: 0, homeK: 153 }).ok);
check("gap negative home rejected", !C.importGap({ demandM: 8.2, homeK: -1 }).ok);
check("gap surplus clamps import at 0", C.importGap({ demandM: 0.1, homeK: 500 }).importNeedM === 0);

// log validation + totals
check("valid entry", C.validateLogEntry({ date: "2026-12-20", type: "harvest", kg: 250, tk: "" }, "2026-12-27").length === 0);
check("future rejected", C.validateLogEntry({ date: "2099-01-01", type: "harvest", kg: 1 }, "2026-12-27").includes("future"));
check("bad type rejected", C.validateLogEntry({ date: "2026-12-20", type: "x", kg: 1 }, "2026-12-27").length > 0);
check("kg 0 rejected", C.validateLogEntry({ date: "2026-12-20", type: "sell", kg: 0 }, "2026-12-27").length > 0);
check("negative tk rejected", C.validateLogEntry({ date: "2026-12-20", type: "sell", kg: 1, tk: -5 }, "2026-12-27").length > 0);
let totals = C.logTotals([
  { date: "2026-12-20", type: "harvest", kg: 250, tk: "" },
  { date: "2026-12-21", type: "sell", kg: 200, tk: 20000 },
  { date: "2026-12-22", type: "buy-seed", kg: 5, tk: 1500 },
  { date: "2026-12-23", type: "use", kg: 10, tk: "" }
]);
check("totals", totals.count === 4 && totals.harvestKg === 250 && totals.sellKg === 200 &&
  totals.sellTk === 20000 && totals.buySeedKg === 5 && totals.useKg === 10);

// export/import round trip
let exported = C.exportLog([{ date: "2026-12-20", type: "harvest", kg: 250, tk: "", note: "a" }]);
check("export has app tag", exported.includes('"cotton-bd"'));
let imported = C.importLog(exported, "2026-12-27");
check("import round trip", imported.ok && imported.entries.length === 1 && imported.entries[0].kg === 250);
check("import bad json rejected", !C.importLog("not json", "2026-12-27").ok);
check("import wrong app rejected", !C.importLog('{"app":"other","entries":[]}', "2026-12-27").ok);
check("import bad entry rejected", !C.importLog('{"app":"cotton-bd","entries":[{"date":"2099-01-01","type":"sell","kg":1}]}', "2026-12-27").ok);

// digits + formatting
check("bn digits", C.toBnDigits("0123456789") === "০১২৩৪৫৬৭৮৯");
check("fmt en grouping", C.fmt(100000, "en", 0) === "100,000");
check("fmt bn digits", C.fmt(153, "bn", 0) === "১৫৩");
check("fmt decimals", C.fmt(1.8658, "en", 2) === "1.87");

// content integrity
check("8 fact cards", C.FACTS.length === 8);
check("facts bilingual + sourced", C.FACTS.every(f => f.title.en && f.title.bn && f.body.en && f.body.bn && f.source.en && f.source.bn));
check("10 varieties", C.VARIETIES.length === 10);
check("varieties bilingual", C.VARIETIES.every(v => v.name.en && v.name.bn && v.note.en && v.note.bn && v.cat));
check("variety ids unique", new Set(C.VARIETIES.map(v => v.id)).size === 10);
check("6 quality checks", C.QUALITY.length === 6);
check("quality bilingual", C.QUALITY.every(q => q.title.en && q.title.bn && q.body.en && q.body.bn));
check("8 quiz questions", C.QUIZ.length === 8);
check("quiz answers in range", C.QUIZ.every(q => q.a >= 0 && q.a < q.opts.length && q.opts.length === 3));
check("quiz bilingual", C.QUIZ.every(q => q.q.en && q.q.bn && q.opts.every(o => o.en && o.bn)));
check("bale constants", C.BALE_CDB_KG === 182 && C.BALE_USDA_KG === 217.7);

console.log(`\n${pass}/${pass + fail} passed`);
process.exit(fail ? 1 : 0);
