// Walks through the whole app the way a student would. scripts/test_app.py adds it to a built course.
// It uses the app's own functions and variables (assets/app.js), so it works with any course.
const problems = new Set(),
  counts = {};
const check = (ok, what) => ok || problems.add(what);
const count = (what) => (counts[what] = (counts[what] || 0) + 1);
const broken = (text) => /NaN|undefined|Infinity|\[object/.test(text);
const visit = (screen, id) => {
  P = null;
  location.hash = "#" + screen + (id ? "/" + id : "");
  render();
};
const click = (selector) => M.querySelector(selector).click();

const tests = {
  screens() {
    for (const s in SECTIONS) {
      visit(s);
      check(M.querySelector("h1"), `screen ${s} is empty`);
      check(!broken(M.textContent), `screen ${s} shows a broken value`);
      count("screens");
    }
  },
  ideas() {
    for (const idea of IDEAS) {
      visit("idea", idea.id);
      check(M.querySelector("h1"), `idea ${idea.id} is empty`);
      check(!broken(M.textContent) && !M.textContent.includes("```"), `idea ${idea.id} shows a broken value`);
      count("ideas");
    }
    for (const t of C.topics)
      steps(t.id).forEach((_, n) => {
        G = null;
        visit("step", t.id + "/" + n);
        check(M.querySelector("h1") && M.querySelector(".foot .p"), `step ${n + 1} of topic ${t.id} is empty`);
        count("steps");
      });
  },
  widgets() {
    for (const card of C.theory || []) {
      if (!card.widget) continue;
      visit("theory", card.id);
      const el = M.querySelector('[data-wid]:not([data-wid$=":lead"])');
      check(el && el.querySelector("svg,canvas,.step"), `card ${card.id} draws nothing`);
      if (!el) continue;
      for (const id of [...el.querySelectorAll("[data-c]")].map((c) => c.dataset.c)) {
        const control = () => el.querySelector(`[data-c="${id}"]`);
        const c = control(),
          values = c.tagName === "SELECT" ? [...c.options].map((o) => o.value) : [c.min, c.max];
        for (const v of values) {
          control().value = v;
          control().dispatchEvent(new Event("input", { bubbles: true }));
          check(!broken(el.textContent), `card ${card.id} breaks with ${id} = ${v}`);
          count("control values");
        }
      }
    }
  },
  // At most one cache may hold a modified line, and the directory must know who has a copy
  coherence() {
    for (const o of [
      { mode: "numa", cores: 2, home: 0 },
      { mode: "numa", cores: 1, home: 3 },
      { mode: "bus", cores: 4, home: 0 },
      { mode: "bus", cores: 4, home: 0, mesi: true },
    ])
      for (let run = 0; run < 40; run++) {
        const total = (o.mode === "numa" ? 4 : 1) * o.cores;
        let s = { c: Array(total).fill("I"), v: Array(total).fill(0), m: 1, e: "U", s: [] };
        for (let k = 0; k < 25; k++) {
          const core = Math.floor(Math.random() * total),
            write = Math.random() < 0.5;
          s = access(s, core, write, o).pop().st;
          const owners = s.c.filter((x) => x === "M" || x === "E").length,
            copies = s.c.filter((x) => x !== "I").length;
          check(!owners || (owners === 1 && copies === 1), `coherence: two owners in ${s.c}`);
          check(write ? s.c[core] === "M" : s.c[core] !== "I", `coherence: the core did not get the line in ${s.c}`);
          if (o.mode === "numa") {
            const nodes = [...new Set(s.c.flatMap((x, n) => (x === "I" ? [] : [Math.floor(n / o.cores)])))].sort();
            check(nodes.join() === [...s.s].sort().join(), `coherence: the directory is wrong for ${s.c}`);
          }
          count("memory accesses");
        }
      }
  },
  drills() {
    for (const p of C.drills || [])
      for (let k = 0; k < 40; k++) {
        const fill = (value) => p.fields.forEach((f, i) => (M.querySelector("#c" + i).value = value(f)));
        visit("practice", p.id);
        fill((f) => (f.options ? f.correct : String(calc(f.answer, P.v))));
        window.check(p);
        check(M.querySelectorAll("[id^=r] .ok").length === p.fields.length, `drill ${p.id} rejects its own answer`);
        visit("practice", p.id);
        fill((f) => (f.options ? (f.correct + 1) % f.options.length : "99999"));
        window.check(p);
        check(!M.querySelector("[id^=r] .ok"), `drill ${p.id} accepts a wrong answer`);
        check(!broken(M.textContent) && !/\{\w+\}/.test(M.textContent), `drill ${p.id} shows a broken value`);
        count("drills solved");
      }
  },
  quiz() {
    for (let round = 0; round < 10; round++) {
      visit("quiz");
      click('[data-a="newRound"]');
      for (let n = 0; G.i < G.l.length && n < 60; n++) {
        const q = G.l[G.i],
          wrong = G.i < 10 && Math.random() < 0.3;
        if (q.options) click(`[data-o="${wrong ? (q.correct + 1) % q.options.length : q.correct}"]`);
        else {
          const words = [...q.text.matchAll(/\[\[(.+?)\]\]/g)].map((m) => m[1].split("|")[0]);
          M.querySelectorAll(".blank").forEach((b, i) => (b.value = wrong ? "zzz" : words[i]));
          click('[data-a="blank"]');
        }
        check(M.querySelector("#fb ." + (wrong ? "bad" : "ok")), `question ${q.id} is marked wrongly`);
        click('[data-a="next"]');
        count("questions answered");
      }
    }
  },
  exercises() {
    for (const x of C.exercises || []) {
      visit("exam", x.id);
      for (const part of sections(x)) {
        const box = () => [...M.querySelectorAll("[data-k]")].find((e) => e.dataset.k === x.id + "." + part.id);
        check(box(), `exercise ${x.id} does not show part ${part.id}`);
        if (!box()) continue;
        if (part.solution) {
          box().querySelector('[data-a="sol"]').click();
          check(!box().querySelector(".av.ok"), `exercise ${x.id} ${part.id} gives the solution before an attempt`);
          const answer = box().querySelector("textarea");
          answer.value = "An answer long enough to count as an attempt";
          answer.dispatchEvent(new Event("input", { bubbles: true }));
          for (let b; (b = box().querySelector('[data-a="hint"]')); ) b.click();
          box().querySelector('[data-a="sol"]')?.click();
          check(box().querySelector(".av.ok"), `exercise ${x.id} ${part.id} does not show its solution`);
        }
        count("exercise parts");
      }
    }
  },
  videos() {
    for (const x of C.videos || []) {
      visit("video", x.id);
      const v = M.querySelector("[data-video]").video;
      let frames = 0;
      while (v.advance(0.1) && frames++ < 3000) check(!broken(M.textContent), `video ${x.id} breaks in shot ${v.i + 1}`);
      check(v.i === x.shots.length - 1 && frames < 3000, `video ${x.id} does not reach the end`);
      count("videos");
    }
  },
  map() {
    visit("map");
    const graph = document.getElementById("g3").graph;
    for (const n of graph.N) {
      graph.pick(n);
      count("map nodes");
    }
  },
};

addEventListener("error", (e) => problems.add("error: " + e.message));
for (const name in tests) {
  try {
    localStorage.clear();
    tests[name]();
  } catch (e) {
    problems.add(`${name}: ${e.stack}`);
  }
}
localStorage.clear();
const report = document.createElement("pre");
report.id = "report";
report.textContent = JSON.stringify({ problems: [...problems], counts });
document.body.replaceChildren(report);
