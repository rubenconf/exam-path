"use strict";
const C = JSON.parse(document.getElementById("course").textContent),
  K = "study:" + C.course,
  LANG = C.lang || "en",
  UI = C.ui || {},
  M = document.getElementById("m");
/* Interface texts are written in English and looked up in locales/<lang>.json */
const tr = (s, ...a) => (UI[s] || s).replace(/\{(\d)\}/g, (_, i) => a[i]),
  LOC = LANG + "-u-nu-latn";
document.documentElement.lang = LANG;
if (/^(ar|he|fa|ur)\b/.test(LANG)) document.documentElement.dir = "rtl";
let S = {};
try {
  S = JSON.parse(localStorage.getItem(K)) || {};
} catch (e) {}
for (const k of ["answers", "marks", "hint", "tasks", "drill", "grades", "q", "known"]) S[k] = S[k] || {};
S.mistakes = S.mistakes || [];
S.mistakesDone = S.mistakesDone || {};
S.signs = S.signs || {};
const save = () => {
  try {
    localStorage.setItem(K, JSON.stringify(S));
  } catch (e) {
    toast(tr("This browser does not let the app save your progress"));
  }
};
/* What the student does goes to the recorder on this computer (scripts/activity.py), if it is on. Nothing goes anywhere else */
const news = [];
let live = null,
  sending = 0,
  waiting = {};
function tell(x) {
  news.push({ ...x, at: Date.now() });
  news.splice(0, news.length - 200);
  send();
}
/* Typing is noted when it pauses */
const noteAnswer = (k) => {
  clearTimeout(waiting[k]);
  waiting[k] = setTimeout(() => tell({ do: "answer", part: k, text: S.answers[k].slice(0, 8000) }), 1500);
};
function send() {
  if (!live || sending || !news.length) return;
  const l = news.slice(0, 20),
    to = live;
  sending = 1;
  fetch(`http://127.0.0.1:${to.port}/note?${to.key}`, { method: "POST", mode: "no-cors", body: JSON.stringify(l) }).then(
    () => {
      news.splice(0, l.length);
      sending = 0;
      send();
    },
    () => {
      sending = 0;
      live = null;
      recording();
    },
  );
}
function recording() {
  const e = document.getElementById("live");
  if (e) e.hidden = !live;
}
function findRecorder() {
  if (live) return send();
  const s = document.createElement("script");
  s.src = ".live.js?" + Date.now();
  s.onload = () => {
    s.remove();
    const o = window.APP_LIVE;
    if (!o || live) return;
    fetch(`http://127.0.0.1:${o.port}/ping?${o.key}`, { method: "POST", mode: "no-cors", body: "[]" }).then(
      () => {
        if (live) return;
        live = o;
        recording();
        /* The first time, also what was already written */
        if (S.told !== o.key) {
          S.told = o.key;
          save();
          for (const k in S.answers)
            if (S.answers[k]?.trim()) news.unshift({ do: "answer", part: k, text: S.answers[k].slice(0, 8000), at: Date.now() });
        }
        send();
      },
      () => {},
    );
  };
  s.onerror = () => s.remove();
  document.head.append(s);
}
const $ = (s, r = M) => r.querySelector(s),
  $$ = (s, r = M) => [...r.querySelectorAll(s)];
const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const num = (x) => (Math.round(x * 100) / 100).toLocaleString(LOC, { useGrouping: false });
const toNumber = (s) => {
  s = String(s).trim().replace(",", ".");
  return s === "" ? NaN : Number(s);
};
let toastTimer;
function toast(t) {
  const a = document.getElementById("toast");
  a.textContent = t;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (a.textContent = ""), 2600);
}
const mm = (t, x, a = "") => `<${t}${a}>${x}</${t}>`,
  mrow = (x) => mm("mrow", x);
/* LaTeX subset used in the notes, turned into MathML, which browsers draw without libraries */
const TX = {
  cdot: "·",
  times: "×",
  infty: "∞",
  varphi: "φ",
  phi: "φ",
  alpha: "α",
  approx: "≈",
  le: "≤",
  ge: "≥",
  neq: "≠",
  to: "→",
  rightarrow: "→",
  Rightarrow: "⇒",
  sum: "∑",
  Delta: "Δ",
  pm: "±",
  div: "÷",
  ldots: "…",
  lceil: "⌈",
  rceil: "⌉",
  lfloor: "⌊",
  rfloor: "⌋",
  beta: "β",
  gamma: "γ",
  delta: "δ",
  epsilon: "ε",
  varepsilon: "ε",
  zeta: "ζ",
  eta: "η",
  theta: "θ",
  iota: "ι",
  kappa: "κ",
  mu: "μ",
  nu: "ν",
  xi: "ξ",
  pi: "π",
  rho: "ρ",
  sigma: "σ",
  tau: "τ",
  upsilon: "υ",
  chi: "χ",
  psi: "ψ",
  omega: "ω",
  Gamma: "Γ",
  Theta: "Θ",
  Lambda: "Λ",
  Xi: "Ξ",
  Pi: "Π",
  Sigma: "Σ",
  Phi: "Φ",
  Psi: "Ψ",
  Omega: "Ω",
  hbar: "ℏ",
  ell: "ℓ",
  partial: "∂",
  nabla: "∇",
  propto: "∝",
  equiv: "≡",
  sim: "∼",
  ll: "≪",
  gg: "≫",
  mp: "∓",
  prod: "∏",
  oint: "∮",
  circ: "∘",
  degree: "°",
  angle: "∠",
  perp: "⊥",
  parallel: "∥",
  leftarrow: "←",
  leftrightarrow: "↔",
  rightleftharpoons: "⇌",
  Leftrightarrow: "⇔",
  cup: "∪",
  cap: "∩",
  subset: "⊂",
  subseteq: "⊆",
  emptyset: "∅",
  forall: "∀",
  exists: "∃",
  neg: "¬",
  land: "∧",
  lor: "∨",
  cdots: "⋯",
  vdots: "⋮",
  langle: "⟨",
  rangle: "⟩",
  leq: "≤",
  geq: "≥",
  ne: "≠",
  prime: "′",
  lambda: "λ",
  in: "∈",
  int: "∫",
};
function tex(s, bl) {
  const T = s.match(/\\text\{[^}]*\}|\\[a-zA-Z]+|\\.|\d+(?:[.,]\d+)*|\S/g) || [];
  let i = 0;
  const at = () => {
    const t = T[i++];
    if (t === undefined) throw Error("tex");
    if (t === "{") {
      const x = fi();
      i++;
      return mrow(x);
    }
    if (/^\\text/.test(t)) return mm("mtext", esc(t.slice(6, -1)).replace(/^ | $/g, "&nbsp;"));
    if (t === "\\frac") return mm("mfrac", at() + at());
    if (t === "\\sqrt") return mm("msqrt", at());
    if (t === "\\underbrace") {
      const a = at();
      let b = "";
      if (T[i] === "_") {
        i++;
        b = at();
      }
      return mm("munder", mm("munder", a + '<mo stretchy="true">⏟</mo>') + (b || "<mrow></mrow>"), ' class="ll"');
    }
    if (t === "\\left" || t === "\\right") return mm("mo", esc(T[i++]));
    if (/^\\[,;: ]$/.test(t)) return '<mspace width=".3em"/>';
    if (/^\\(log|ln|max|min|sin|cos|tan|cot|sinh|cosh|tanh|arcsin|arccos|arctan|exp|lim|det|gcd|arg|mod|Pr)$/.test(t))
      return mm("mi", t.slice(1)) + '<mspace width=".17em"/>';
    if (/^\\(vec|hat|bar|dot)$/.test(t))
      return mm("mover", at() + mm("mo", { vec: "→", hat: "^", bar: "¯", dot: "˙" }[t.slice(1)]), ' accent="true"');
    if (/^\\(quad|qquad)$/.test(t)) return '<mspace width="1.2em"/>';
    if (t[0] === "\\") {
      const n = t.slice(1),
        c = TX[n] || (n.length === 1 ? n : null);
      if (!c) throw Error("tex " + t);
      return mm(/[Α-Ωα-ω∞ℏℓ∅]/.test(c) ? "mi" : "mo", esc(c));
    }
    return mm(/^\d/.test(t) ? "mn" : /^\p{L}$/u.test(t) ? "mi" : "mo", t === "-" ? "−" : esc(t));
  };
  const fi = () => {
    let h = "";
    while (i < T.length && T[i] !== "}") {
      let a = at(),
        b = "",
        p = "";
      while (T[i] === "_" || T[i] === "^") {
        const o = T[i++],
          x = at();
        o === "_" ? (b = x) : (p = x);
      }
      h += b && p ? mm("msubsup", a + b + p) : b ? mm("msub", a + b) : p ? mm("msup", a + p) : a;
    }
    return h;
  };
  try {
    const h = fi();
    if (i < T.length) throw Error("tex");
    return mm("math", mrow(h), bl ? ' display="block"' : ' displaystyle="true"');
  } catch (e) {
    return "<code>" + esc(s) + "</code>";
  }
}
/* Formulas written as plain text (ts + m·tw, n²/P) are drawn too */
const SYMBOLS = /^(t(?:s|w|c|body|task|synch)|T(?:\d|P|p|∞)|S(?:\d|P|p|∞)|E(?:P|p)|Pmin)$/;
function plainMath(s, bl) {
  if (/[;{}#"→*_%<>\[\]&|$?!¿]/.test(s)) return null;
  const T = s.match(/\d+(?:,\d+)?|\p{L}[\p{L}\d∞]*|\S/gu) || [];
  let i = 0;
  const isWord = (t) => /^\p{L}/u.test(t || "");
  const at = () => {
    const t = T[i++];
    if (t === "(") {
      const x = ex();
      if (T[i++] !== ")") throw 0;
      return { h: mrow("<mo>(</mo>" + x + "<mo>)</mo>"), d: mrow(x) };
    }
    if (t === "-") return { h: "<mo>−</mo>" + at().h };
    if (/^\d/.test(t || "")) return { h: mm("mn", t) };
    if (t === "∞" || t === "φ") return { h: mm("mi", t) };
    if (!isWord(t)) throw 0;
    if (/^(raíz|sqrt)$/.test(t) && T[i] === "(") {
      const x = at();
      return { h: mm("msqrt", x.d) };
    }
    if (SYMBOLS.test(t)) return { h: mm("msub", mm("mi", t[0]) + mm("mrow", mm(t.length > 2 ? "mtext" : "mi", t.slice(1)))) };
    if (t.length === 1 && !(isWord(T[i]) && T[i].length > 1 && !SYMBOLS.test(T[i]))) return { h: mm("mi", t) };
    const w = [t];
    while (isWord(T[i]) && !SYMBOLS.test(T[i])) w.push(T[i++]);
    return { h: mm("mtext", esc(w.join(" "))) };
  };
  const po = () => {
    let a = at();
    while (T[i] === "²" || T[i] === "³" || T[i] === "^") {
      const o = T[i++],
        b = o === "²" ? "<mn>2</mn>" : o === "³" ? "<mn>3</mn>" : ((x) => x.d || x.h)(at());
      a = { h: mm("msup", mrow(a.h) + mrow(b)) };
    }
    return a;
  };
  const mu = () => {
    let a = po();
    while (/^[·×/]$/.test(T[i] || "")) {
      const o = T[i++],
        b = po();
      a = { h: o === "/" ? mm("mfrac", mrow(a.d || a.h) + mrow(b.d || b.h)) : a.h + mm("mo", o) + b.h };
    }
    return a.h;
  };
  const su = () => {
      let a = mu();
      while (T[i] === "+" || T[i] === "-") a += mm("mo", T[i++] === "+" ? "+" : "−") + mu();
      return a;
    },
    ex = su;
  try {
    let h = su();
    while (/^[=≈≤≥]$/.test(T[i] || "")) h += mm("mo", T[i++]) + su();
    if (i < T.length) return null;
    return mm("math", mrow(h), bl ? ' display="block"' : ' displaystyle="true"');
  } catch (e) {
    return null;
  }
}
const formula = (h) => `<div class="formula">${h}</div>`;
const PAL = ["#0b4fd0", "#c2491d", "#0a7a4c", "#b3206b", "#6b46c1", "#00748a", "#a33a2c", "#5f6b16"],
  col = (n) => PAL[((Math.floor(n) % 8) + 8) % 8];
function diagram(t) {
  const [k, ...L] = t
    .trim()
    .split("\n")
    .map((x) => x.trim());
  if (k === "flow")
    return `<div class="drawing">${L.map(
      (l) =>
        `<div class="fl">${l
          .split(" > ")
          .map((x, i) => (i % 2 ? `<span class="fe">${esc(x)}<i></i></span>` : `<span class="no">${esc(x)}</span>`))
          .join("")}</div>`,
    ).join("")}</div>`;
  const F = L.map((l) => l.split("|").map((x) => x.trim()));
  if (k === "cells")
    return `<div class="drawing">${F.map(
      ([n, v]) =>
        `<div class="li"><span>${esc(n)}</span><div class="pi">${v
          .split(/\s+/)
          .map((x) => (/^\d+$/.test(x) ? `<i style="background:${col(+x)}">${x}</i>` : `<i class="n">${esc(x)}</i>`))
          .join("")}</div></div>`,
    ).join("")}</div>`;
  if (k !== "bars") return "<pre>" + esc(t) + "</pre>";
  const p = F.map(([n, ...b]) => [
      n,
      b.map((x) => {
        const m = x.match(/^(.*?)\s+([\d.]+)$/);
        return [m[1], +m[2]];
      }),
    ]),
    mx = Math.max(...p.map((x) => x[1].reduce((a, b) => a + b[1], 0))),
    nm = [...new Set(p.flatMap((x) => x[1].map((y) => y[0])).filter((x) => x !== "."))];
  return `<div class="drawing">${p.map(([n, b]) => `<div class="li"><span>${esc(n)}</span><div class="pi">${b.map(([x, d]) => `<i class="${x === "." ? "v" : ""}" title="${esc(x)}" style="flex:none;width:calc(${(d / mx) * 100}% - 3px);background:${col(nm.indexOf(x))}">${x === "." ? "" : esc(x)}</i>`).join("")}</div></div>`).join("")}</div>`;
}
function md(t) {
  const li = (s) =>
    s
      .split(/(`[^`]+`|\$[^$\n]+\$|\[\[[a-z][\w-]*\]\])/)
      .map((x, i) => {
        if (i % 2) {
          if (x[0] === "$") return tex(x.slice(1, -1));
          if (x[0] === "[") {
            const k = x.slice(2, -2),
              n = note(k);
            return n ? `<button class="link" data-go="idea/${k}">${esc(n.title)}</button>` : esc(x);
          }
          const c = x.slice(1, -1),
            m = (/[·φ≈∞²]/.test(c) || SYMBOLS.test(c) || /^[a-zA-Z]\/[a-zA-Z]$/.test(c)) && plainMath(c);
          return m || "<code>" + esc(c) + "</code>";
        }
        return esc(x).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
      })
      .join("");
  /* bold text may contain code: solve that before splitting */
  const l = (s) => {
    const z = [];
    const y = s.replace(/`[^`]+`|\$[^$\n]+\$/g, (x) => {
      z.push(li(x));
      return "\u0001" + (z.length - 1) + "\u0002";
    });
    return li(y).replace(/\u0001(\d+)\u0002/g, (_, n) => z[n]);
  };
  return String(t ?? "")
    .split(/```/)
    .map((b, i) => {
      if (i % 2) {
        const g = (b.match(/^(\w*)\n/) || [])[1],
          x = b.replace(/^\w*\n/, "").replace(/\n$/, "");
        if (g === "diagram") return diagram(x);
        const f = x.split(/\n|\s{3,}/).filter((y) => y.trim());
        if (!g && f.every((y) => /[=·²]/.test(y))) {
          const h = f.map((y) => plainMath(y.trim(), 1));
          if (h.every(Boolean)) return h.map(formula).join("");
        }
        return "<pre><code>" + esc(x) + "</code></pre>";
      }
      let h = "",
        ul = 0;
      for (const x of b.split("\n")) {
        const f = x.match(/^\s*\$\$(.+)\$\$\s*$/);
        if (/^- /.test(x)) {
          if (!ul) {
            h += "<ul>";
            ul = 1;
          }
          h += "<li>" + l(x.slice(2)) + "</li>";
        } else {
          if (ul) {
            h += "</ul>";
            ul = 0;
          }
          if (f) h += formula(tex(f[1], 1));
          else if (x.trim()) h += "<p>" + l(x) + "</p>";
        }
      }
      return h + (ul ? "</ul>" : "");
    })
    .join("");
}
/* Own calculator: arithmetic only, it never runs code */
const FN = {
    max: Math.max,
    min: Math.min,
    cond: (c, a, b) => (c ? a : b),
    mod: (a, b) => ((a % b) + b) % b,
    floor: Math.floor,
    ceil: Math.ceil,
    pow: Math.pow,
    log2: Math.log2,
    sqrt: Math.sqrt,
    abs: Math.abs,
    exp: Math.exp,
    ln: Math.log,
    sin: Math.sin,
    cos: Math.cos,
    tan: Math.tan,
    atan2: Math.atan2,
  },
  compiled = new Map();
function calc(e, v) {
  let f = compiled.get(e);
  if (!f) compiled.set(e, (f = compileExpr(e)));
  return f(v);
}
function compileExpr(e) {
  const t = String(e).match(/\d+\.?\d*|\.\d+|[A-Za-z_]\w*|[<>=!]=|[-+*/(),<>]/g) || [];
  let i = 0;
  const at = () => {
    const x = t[i++];
    if (x === "(") {
      const r = cmp();
      i++;
      return r;
    }
    if (x === "-") {
      const a = at();
      return (v) => -a(v);
    }
    if (/^[\d.]/.test(x)) {
      const n = +x;
      return () => n;
    }
    if (t[i] === "(") {
      i++;
      const a = [];
      while (t[i] !== ")") {
        a.push(cmp());
        if (t[i] === ",") i++;
      }
      i++;
      if (!Object.hasOwn(FN, x)) throw Error(x);
      const g = FN[x],
        [p, q, r] = a;
      return a.length === 1
        ? (v) => g(p(v))
        : a.length === 2
          ? (v) => g(p(v), q(v))
          : a.length === 3
            ? (v) => g(p(v), q(v), r(v))
            : (v) => g(...a.map((y) => y(v)));
    }
    if (x === "pi") return () => Math.PI;
    return (v) => {
      if (!(x in v)) throw Error("missing " + x);
      return v[x];
    };
  };
  const mu = () => {
    let a = at();
    while (t[i] === "*" || t[i] === "/") {
      const o = t[i++],
        l = a,
        r = at();
      a = o === "*" ? (v) => l(v) * r(v) : (v) => l(v) / r(v);
    }
    return a;
  };
  const su = () => {
    let a = mu();
    while (t[i] === "+" || t[i] === "-") {
      const o = t[i++],
        l = a,
        r = mu();
      a = o === "+" ? (v) => l(v) + r(v) : (v) => l(v) - r(v);
    }
    return a;
  };
  const CMP = {
    "<": (a, b) => a < b,
    ">": (a, b) => a > b,
    "<=": (a, b) => a <= b,
    ">=": (a, b) => a >= b,
    "==": (a, b) => a === b,
    "!=": (a, b) => a !== b,
  };
  const cmp = () => {
    const a = su(),
      o = CMP[t[i]];
    if (!o) return a;
    i++;
    const b = su();
    return (v) => o(a(v), b(v));
  };
  return cmp();
}
const today = () => {
  const d = new Date();
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
};
const daysBetween = (a, b) => Math.round((Date.parse(b + "T12:00Z") - Date.parse(a + "T12:00Z")) / 864e5);
const date = (d) => new Date(d + "T12:00").toLocaleDateString(LOC, { weekday: "long", day: "numeric", month: "long" });
const topic = (i) => C.topics.find((t) => t.id === i) || { name: i },
  exercise = (i) => C.exercises.find((x) => x.id === i),
  drill = (i) => (C.drills || []).find((x) => x.id === i);
const fileLink = (a, p) => "../" + a.split("/").map(encodeURIComponent).join("/") + (p ? "#page=" + p : "");
const sections = (x) =>
  x.parts?.length ? x.parts : [{ id: "_", text: tr("Do the exercise using the PDF and write your answer here.") }];
const MARKS = { good: ["ok", tr("Right")], partly: ["re", tr("Partly right")], bad: ["bad", tr("Wrong")] };
function statusOf(x) {
  const p = sections(x),
    n = p.map((a) => S.marks[x.id + "." + a.id]),
    h = n.filter(Boolean).length;
  if (!h) return ["", tr("Not done"), 0];
  if (h < p.length) return ["ac", tr("{0} of {1}", h, p.length), 1];
  return n.every((k) => k === "good") ? ["ok", tr("Right"), 3] : ["re", tr("Review"), 2];
}
const badge = (e) => `<span class="badge ${e[0]}">${esc(e[1])}</span>`;
function copyText(t) {
  const ok = () => toast(tr("Copied. Paste it into your AI chat")),
    alt = () => {
      const a = document.createElement("textarea");
      a.value = t;
      document.body.append(a);
      a.select();
      document.execCommand("copy");
      a.remove();
      ok();
    };
  navigator.clipboard ? navigator.clipboard.writeText(t).then(ok, alt) : alt();
}
const mistakes = () => [
  ...(C.mistakes || []).map((e, i) => ({
    ...e,
    k: "c" + i + e.mistake,
    ok: S.mistakesDone["c" + i + e.mistake] ?? e.status === "solved",
  })),
  ...S.mistakes.map((e) => ({ ...e, ok: !!S.mistakesDone[e.k] })),
];
const logMistake = (t, f, r) => {
  S.mistakes.push({ k: "e" + Date.now() + Math.random(), topic: t, mistake: f, rule: r || "", date: today() });
  save();
};
const mastery = (t) => {
  const v = [
    ...(C.tests || []).filter((x) => x.topic === t).map((x) => Math.min(1, (S.q[x.id]?.[0] || 0) / 3)),
    ...(C.drills || [])
      .filter((x) => x.topic === t)
      .map((x) => {
        const r = S.drill[x.id];
        return r ? (Math.min(1, r[1] / 3) * r[0]) / r[1] : 0;
      }),
    ...C.exercises
      .filter((x) => x.topic === t)
      .map((x) => {
        const p = sections(x);
        return p.reduce((a, b) => a + ({ good: 1, partly: 0.5 }[S.marks[x.id + "." + b.id]] || 0), 0) / p.length;
      }),
  ];
  return v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0;
};
const IDEAS = C.topics.flatMap((t) => (t.summary?.ideas || []).map((k) => ({ ...k, topic: t.id }))),
  card = (i) => (C.theory || []).find((x) => x.id === i),
  note = (i) => IDEAS.find((x) => x.id === i) || card(i);
for (const k of IDEAS) {
  const v = k.topic + "." + k.title;
  if (S.known[v]) {
    S.known[k.id] = true;
    delete S.known[v];
  }
}
const TOPICS = [...C.topics].sort((a, b) => a.priority - b.priority),
  LINE_COLORS = ["#d42a20", "#0b4fd0", "#0a7a4c", "#b3206b", "#a85200", "#00748a", "#6b46c1", "#5f6b16"],
  topicColor = (i) =>
    LINE_COLORS[
      Math.max(
        0,
        TOPICS.findIndex((t) => t.id === i),
      ) % 8
    ];
const SECTIONS = {
  guide: tr("My path"),
  map: tr("3D map"),
  plan: tr("Day-by-day plan"),
  theory: tr("All the theory"),
  exam: tr("All exercises"),
  practice: tr("Practice exercises"),
  quiz: tr("Quiz"),
  video: tr("Videos"),
  mock: tr("Mock exam"),
  mistakes: tr("My mistakes"),
  grade: tr("My grade"),
};
if (!C.theory?.length && !IDEAS.length) delete SECTIONS.theory;
if (!C.tests?.length) delete SECTIONS.quiz;
if (!C.mock) delete SECTIONS.mock;
if (!C.grading) delete SECTIONS.grade;
if (!C.drills?.length) delete SECTIONS.practice;
const ICONS = {
    idea: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3z"/>',
    quiz: '<circle cx="12" cy="12" r="9"/><path d="M10 8.5l5.5 3.5-5.5 3.5z"/>',
    drill: '<path d="M4 20l1-4L16 5l3 3L8 19z M14 7l3 3"/>',
    exercise: '<path d="M6 3h9l4 4v14H6z M9 11h7M9 15h7"/>',
  },
  PHASES = { idea: tr("Understand"), quiz: tr("Quiz"), drill: tr("Practise"), exercise: tr("Exam level") },
  icon = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[k]}</svg>`;
/* Path of a topic: ideas, quiz, practice and real exercises */
function steps(t) {
  const I = IDEAS.filter((x) => x.topic === t),
    us = new Set(I.map((x) => x.detail)),
    q = (C.tests || []).filter((x) => x.topic === t);
  return [
    ...I.map((x) => ({ f: "idea", id: x.id, t: x.title, h: !!S.known[x.id] })),
    ...(C.theory || [])
      .filter((x) => x.topic === t && !us.has(x.id))
      .map((x) => ({ f: "idea", id: x.id, t: x.title, h: !!S.known[x.id] })),
    ...(q.length
      ? [{ f: "quiz", id: t, t: tr("Quick questions"), h: q.filter((x) => (S.q[x.id]?.[0] || 0) > 0).length >= q.length * 0.7 }]
      : []),
    ...(C.drills || [])
      .filter((x) => x.topic === t)
      .map((x) => ({ f: "drill", id: x.id, t: x.title, h: (S.drill[x.id]?.[0] || 0) > 0 })),
    ...C.exercises
      .filter((x) => x.topic === t)
      .sort((a, b) => (a.type === "exam" ? 0 : 1) - (b.type === "exam" ? 0 : 1))
      .map((x) => ({ f: "exercise", id: x.id, t: x.title, h: statusOf(x)[2] === 3 })),
  ];
}
const firstTodo = (t) => {
  const L = steps(t),
    i = L.findIndex((x) => !x.h);
  return { L, i };
};
/* Advice: wrong answers are tagged with the confusion behind them. What the tutor saw in the chat counts double.
   Right answers clear it. An outside link only appears if they saw the explanation and still got it wrong */
const confusion = (i) => (C.confusions || []).find((x) => x.id === i);
const seenInChat = (i) => mistakes().filter((e) => e.confusion === i && !e.ok);
const signsOf = (i) => 2 * seenInChat(i).length + (S.signs[i]?.n || 0);
function sign(i, good, where) {
  if (!confusion(i)) return;
  const s = (S.signs[i] = S.signs[i] || { n: 0, from: [] });
  if (good) s.n = Math.max(-2 * seenInChat(i).length, s.n - 1);
  else {
    s.n = Math.min(4, s.n + 1);
    s.from = [where, ...s.from.filter((x) => x !== where)].slice(0, 2);
    if (s.seen) s.stuck = true;
  }
  if (signsOf(i) <= 0) {
    s.seen = s.stuck = false;
    s.from = [];
  }
  save();
}
const signs = (tags, hit, good, where) =>
  good ? [...new Set(tags.filter(Boolean))].forEach((i) => sign(i, true)) : sign(hit, false, where);
function advice() {
  const on = (C.confusions || [])
    .filter((x) => signsOf(x.id) >= 2)
    .sort(
      (a, b) =>
        signsOf(b.id) * (4 - Math.min(3, topic(b.topic).priority)) - signsOf(a.id) * (4 - Math.min(3, topic(a.topic).priority)),
    );
  let x = on[0],
    y;
  const been = new Set();
  while (x && !been.has(x.id) && (y = on.find((z) => z.id === x.first))) {
    been.add(x.id);
    x = y;
  }
  return x;
}
const langName = (l) => {
  try {
    return new Intl.DisplayNames([LANG], { type: "language" }).of(l);
  } catch (e) {
    return l;
  }
};
function adviceHtml() {
  const x = advice();
  if (!x) return "";
  const s = S.signs[x.id] || { from: [] },
    r = s.stuck && (C.resources || []).find((r) => r.confusion === x.id),
    from = [...seenInChat(x.id).map((e) => e.mistake), ...s.from].slice(0, 2),
    next = (C.confusions || []).find((y) => y.first === x.id && signsOf(y.id) >= 2);
  return `<section class="box advice"><p class="sec">${tr("What is holding you back")}</p><h2>${esc(x.name)}</h2>${md(x.why)}${next ? `<p>${tr("Start here, because this depends on it: {0}.", `<strong>${esc(next.name)}</strong>`)}</p>` : ""}<p class="sec small">${tr("I say this because of: {0}", from.map(esc).join(" · "))}</p>
 <div class="row"><button class="p" data-seen="${esc(x.id)}" data-go="idea/${esc(x.idea)}">${tr("See why")}</button>${x.check ? `<button data-go="${drill(x.check) ? "practice" : "exam"}/${esc(x.check)}">${tr("Check whether I have it now")}</button>` : ""}</div>
 ${r ? `<p style="margin:14px 0 0">${tr("You have seen it here and it still does not click. Try another explanation:")} <a href="${esc(r.url)}" target="_blank" rel="noopener noreferrer"><strong>${esc(r.title)}</strong> ↗</a>. ${esc(r.why)}${r.part ? ` <strong>${tr("Only this part: {0}.", esc(r.part))}</strong>` : ""}${r.note ? ` ${tr("Watch out")}: ${esc(r.note)}` : ""} <span class="sec small">${[{ video: tr("Video"), article: tr("Article"), interactive: tr("Interactive") }[r.kind], tr("{0} min", r.minutes), langName(r.lang), r.author].map(esc).join(" · ")}</span></p>` : ""}</section>`;
}
const whyButton = (i) => {
  const x = confusion(i);
  return x
    ? `<p style="margin-top:8px"><button data-seen="${esc(i)}" data-go="idea/${esc(x.idea)}">${tr("See why")}</button></p>`
    : "";
};
const SEE = new Set();
/* One drawing at a time: with two, an idea keeps the second one inside "I want more detail" */
const secondBox = (t) => (t?.lead && t.widget ? widgetBoxes({ id: t.id, widget: t.widget }) : "");
const widgetBoxes = (t) =>
  (t.lead ? `<div class="box wid" data-wid="${esc(t.id)}:lead"></div>` : "") +
  (t.widget ? `<div class="box wid" data-wid="${esc(t.id)}"></div>` : "");
function ideaHtml(k) {
  const id = k.id,
    f = IDEAS.includes(k) ? card(k.detail) : null,
    e = f?.widget || f?.lead ? f : k.widget || k.lead ? k : null,
    re = k.links || [],
    tm = C.topics.find((t) => t.id === k.topic);
  return `<h1>${esc(k.title)}</h1>${k.short ? `<p class="short">${esc(k.short)}</p>` : ""}${(C.videos || [])
    .filter((x) => x.idea === id)
    .map((x) => `<p><button data-go="video/${esc(x.id)}">▶ ${tr("Watch the video, {0} s", videoLength(x))}</button></p>`)
    .join(
      "",
    )}${e ? widgetBoxes(f && e.lead ? { id: e.id, lead: e.lead } : e) : ""}<div class="prose">${md(k.text)}</div>${k.simpler ? `<div class="simpler"><strong>${tr("It is like…")}</strong>${md(k.simpler)}</div>` : ""}
 ${f ? `<details class="fold"><summary>${tr("I want more detail")}</summary>${md(f.text)}${secondBox(e)}</details>` : ""}<p class="small sec source">${k.page && tm.summary ? `${tr("Source:")} <a href="${esc(fileLink(tm.summary.file, k.page))}" target="_blank">${tr("the topic PDF, page {0}", k.page)}</a>` : k.source ? tr("Source:") + " " + esc(k.source) : ""}</p>
 ${re.length ? `<div class="row related"><span class="sec small">${tr("Related to")}</span>${re.map((x) => `<button data-go="idea/${esc(x)}">${esc(note(x).title)}</button>`).join("")}</div>` : ""}`;
}
function go(h) {
  if (location.hash === "#" + h) render();
  else location.hash = h;
}
/* Exercises and the plan can link to a card, an idea or a topic */
const place = (i) => (IDEAS.some((k) => k.id === i) ? "idea/" : "theory/") + esc(i);
const titleOf = (i) => note(i)?.title || tr("Summary: {0}", topic(i.slice(6)).name);
const taskHtml = (d, t, i) => {
  const k = d.day + "|" + t.text;
  return `<div class="task ${S.tasks[k] ? "h" : ""}"><input type="checkbox" id="t${d.day}-${i}" data-t="${esc(k)}" ${S.tasks[k] ? "checked" : ""}><span><label for="t${d.day}-${i}">${md(t.text).replace(/<\/?p>/g, "")}</label>${t.exercise ? ` <button class="link" data-go="${drill(t.exercise) ? "practice" : "exam"}/${esc(t.exercise)}">${tr("Open")}</button>` : ""}${(t.theory || []).map((x) => `<br><button class="link" data-go="${place(x)}">${esc(titleOf(x))}</button>`).join("")}</span></div>`;
};
if (!C.videos?.length) delete SECTIONS.video;
const V = {
  guide() {
    const sg = TOPICS.map((t) => ({ t, ...firstTodo(t.id) })).find((x) => x.i >= 0),
      h = today(),
      pl = C.plan.find((d) => d.day === h),
      fin = C.exam.date;
    return `${adviceHtml()}${sg ? `<section class="next" style="--tc:${topicColor(sg.t.id)}"><div><p>${tr("Next in {0}", esc(sg.t.name))}</p><h1>${esc(sg.L[sg.i].t)}</h1>${pl ? `<p>${tr("Today in your plan: {0}", esc(pl.title))}</p>` : ""}</div><button data-go="step/${esc(sg.t.id)}/${sg.i}">${tr("Continue")}</button></section>` : `<h1>${tr("You have finished the path")}</h1><p class="short">${tr("Do the mock exam and review your mistakes.")}</p>`}
 <ol class="track">${TOPICS.map((t) => {
   const L = steps(t.id),
     n = L.filter((x) => x.h).length,
     p = L.length ? Math.round((n / L.length) * 100) : 0;
   return `<li style="--tc:${topicColor(t.id)}"><div class="station ${p === 100 ? "ok" : ""}">${p}%</div><div><h2>${esc(t.name)}</h2><p>${esc(t.why)}</p><div class="phases">${Object.keys(
     PHASES,
   )
     .map((f) => {
       const l = L.filter((x) => x.f === f);
       if (!l.length) return "";
       const m = l.filter((x) => x.h).length,
         i = L.findIndex((x) => x.f === f && !x.h);
       return `<button class="${m === l.length ? "done" : ""}" data-go="step/${esc(t.id)}/${i < 0 ? L.indexOf(l[0]) : i}">${icon(f)}${PHASES[f]}<small>${f === "quiz" ? (m ? tr("Done") : tr("Short quiz")) : tr("{0} of {1}", m, l.length)}</small></button>`;
     })
     .join("")}</div></div></li>`;
 }).join("")}
 ${C.mock ? `<li style="--tc:var(--tx)"><div class="station"></div><div><h2>${tr("Mock exam")}</h2><p>${tr("A whole exam, timed and without notes.")}</p><button data-go="mock">${tr("Open the mock exam")}</button></div></li>` : ""}<li style="--tc:var(--tx)"><div class="station ok" style="color:var(--bg)"></div><div><h2>${esc(C.exam.title || tr("Exam"))}</h2><p>${fin ? esc(date(fin)) : tr("Date to be confirmed")}</p></div></li></ol>`;
  },
  step(t, n) {
    const T = C.topics.find((x) => x.id === t);
    if (!T) return V.guide();
    const L = steps(t);
    n = Math.max(0, Math.min(L.length - 1, +n || 0));
    const x = L[n];
    if (!x) return V.guide();
    return `<div style="--tc:${topicColor(t)}"><div class="prog">${L.map((y, i) => `<button class="${i === n ? "y" : y.h ? "h" : ""}" data-go="step/${esc(t)}/${i}" aria-label="${esc(PHASES[y.f] + ": " + y.t)}" title="${esc(y.t)}" ${i === n ? 'aria-current="step"' : ""}></button>`).join("")}</div><p class="sec">${esc(T.name)} · ${PHASES[x.f]}</p>
 ${x.f === "idea" ? ideaHtml(note(x.id)) : V[{ quiz: "quiz", drill: "practice", exercise: "exam" }[x.f]](x.id)}
 <div class="foot">${n ? `<button data-go="step/${esc(t)}/${n - 1}">${tr("Back")}</button>` : `<button data-go="guide">${tr("Back to the path")}</button>`}<button class="p" data-sig="${n + 1 < L.length ? `step/${esc(t)}/${n + 1}` : "guide"}" ${x.f === "idea" ? `data-known="${esc(x.id)}"` : ""}>${x.f === "idea" ? tr("Got it, next") : n + 1 < L.length ? tr("Next") : tr("Finish the topic")}</button></div></div>`;
  },
  video(id) {
    const x = (C.videos || []).find((x) => x.id === id);
    if (!x)
      return `<h1>${tr("Videos")}</h1><p class="sec">${tr("Short explanations with voice and subtitles.")}</p><div class="list">${(C.videos || []).map((x) => `<button data-go="video/${esc(x.id)}"><strong>${esc(x.title)}</strong><span class="badge">${tr("{0} s", videoLength(x))}</span></button>`).join("")}</div>`;
    return `<div style="--tc:${topicColor(x.topic)}"><p><button class="link" data-back>${tr("Back")}</button></p><h1>${esc(x.title)}</h1><div class="player" data-video="${esc(id)}"></div>${x.idea ? `<button data-go="idea/${esc(x.idea)}">${tr("Read the explanation")}</button>` : ""}</div>`;
  },
  idea(id) {
    const k = note(id);
    return k
      ? `<div style="--tc:${topicColor(k.topic)}"><div class="row" style="margin:0 0 14px"><button data-go="map/${esc(id)}">${tr("See it on the map")}</button><button data-go="step/${esc(k.topic)}/${Math.max(
          0,
          steps(k.topic).findIndex((x) => x.id === id),
        )}">${tr("Go to this step")}</button></div>${ideaHtml(k)}</div>`
      : V.theory();
  },
  map() {
    const G = (k, n, p) => `<button data-f="${k}" aria-pressed="true"><svg viewBox="0 0 14 14">${p}</svg>${n}</button>`;
    return `<h1>${tr("Everything at a glance")}</h1><p class="sec">${tr("Drag to rotate, scroll to zoom and click any point. Filled means done.")}</p>
 <div class="filters">${G("idea", tr("Ideas"), '<circle cx="7" cy="7" r="6"/>')}${G("drill", tr("Practice exercises"), '<path d="M7 0l7 13H0z"/>')}${G("exercise", tr("Real exercises"), '<path d="M1 1h12v12H1z"/>')}<button data-all>${tr("Show all")}</button></div>
 <div class="map"><canvas id="g3" tabindex="0" role="img" aria-label="${esc(tr("3D map of the course. Rotate it with the arrow keys. The same content is listed below"))}"></canvas><aside class="panel" id="pan" aria-live="polite"></aside></div>
 <h2>${tr("The same content as a list")}</h2>${TOPICS.map(
   (t) =>
     `<details class="box"><summary>${esc(t.name)}</summary><div class="row">${steps(t.id)
       .map((x, i) => `<button data-go="step/${esc(t.id)}/${i}">${esc(x.t)}</button>`)
       .join("")}</div></details>`,
 ).join("")}`;
  },
  plan() {
    return (
      `<h1>${tr("Day-by-day plan")}</h1><p class="sec">${tr("Tick things off as you go.")}</p>${C.advice ? `<details class="box"><summary>${tr("Why this order")}</summary>${md(C.advice)}</details>` : ""}` +
      C.plan
        .map(
          (d) =>
            `<div class="box"><div class="row sep"><h3>${esc(date(d.day))}: ${esc(d.title)}</h3>${d.day === today() ? `<span class="badge ac">${tr("Today")}</span>` : `<span class="sec small">${tr("{0} min", d.minutes)}</span>`}</div>${d.tasks.map((t, i) => taskHtml(d, t, i)).join("")}</div>`,
        )
        .join("")
    );
  },
  exam(id) {
    const x = exercise(id);
    if (!x)
      return (
        `<h1>${tr("Real exercises")}</h1><p class="sec">${tr("From past exams and problem sets, sorted by what comes up most.")}</p>` +
        [...C.topics]
          .sort((a, b) => a.priority - b.priority)
          .map((t) => {
            const l = C.exercises.filter((x) => x.topic === t.id);
            return l.length
              ? `<h2>${esc(t.name)}</h2><div class="list">${l.map((x) => `<button data-go="exam/${esc(x.id)}"><span><strong>${esc(x.title)}</strong><br><span class="sec small">${x.type === "exam" ? tr("Exam") : tr("Problem set")}${x.points ? ", " + tr("{0} points", num(x.points)) : ""}${x.why ? ". " + esc(x.why) : ""}</span></span>${badge(statusOf(x))}</button>`).join("")}</div>`
              : "";
          })
          .join("")
      );
    return `<p><button class="link" data-go="exam">${tr("All exercises")}</button></p><h1>${esc(x.title)}</h1>
 <p class="sec">${esc(topic(x.topic).name)}${x.points ? ", " + tr("{0} points", num(x.points)) : ""}. ${x.file ? `<a href="${esc(fileLink(x.file, x.page))}" target="_blank">${x.page ? tr("Open the PDF (page {0})", x.page) : tr("Open the PDF")}</a>${x.has_solution ? " " + tr("(it shows the solutions: open it afterwards)") : ""}` : ""}</p>
 ${x.why ? `<div class="av ac">${md(x.why)}</div>` : ""}${x.theory?.length ? `<p>${tr("Review first: {0}", x.theory.map((i) => `<button class="link" data-go="${place(i)}">${esc(titleOf(i))}</button>`).join(", "))}</p>` : ""}${x.statement ? `<div class="box">${md(x.statement)}</div>` : ""}
 ${sections(x)
   .map((a) => {
     const k = x.id + "." + a.id,
       n = S.hint[k] || 0,
       p = a.hints || [],
       v = S.marks[k],
       sol = n > p.length;
     return `<section class="box" data-k="${esc(k)}" id="ap-${esc(a.id)}">
 <div class="row sep"><h3>${a.id === "_" ? tr("Your answer") : tr("Part {0}", esc(a.id))}${a.points ? ` <span class="sec small">${tr("{0} pts", num(a.points))}</span>` : ""}</h3>${v ? badge(MARKS[v]) : ""}</div>${md(a.text)}
 <textarea class="${a.code ? "cod" : ""}" aria-label="${esc(tr("Your answer"))}" placeholder="${esc(tr("Write your answer as you would in the exam"))}" ${a.code ? 'spellcheck="false"' : ""}>${esc(S.answers[k])}</textarea>
 ${p
   .slice(0, n)
   .map((t, i) => `<div class="av re"><strong>${tr("Hint {0}", i + 1)}</strong>${md(t)}</div>`)
   .join("")}
 <div class="row">${n < p.length ? `<button data-a="hint">${tr("Hint {0} of {1}", n + 1, p.length)}</button>` : ""}${a.solution && !sol ? `<button data-a="sol">${tr("Show solution")}</button>` : ""}<button data-a="copyText">${tr("Copy for your AI to check")}</button></div>
 ${a.see ? `<p style="margin:12px 0 0"><button data-a="see">${SEE.has(k) ? tr("Hide the drawing") : tr("See it in the drawing")}</button></p>${SEE.has(k) ? `<div class="box wid" data-wid="${esc(a.see.card)}${a.see.lead ? ":lead" : ""}" ${a.see.case != null ? `data-case="${a.see.case}"` : ""} ${a.see.set ? `data-set="${esc(JSON.stringify(a.see.set))}"` : ""}></div>` : ""}` : ""}${sol && a.solution ? `<div class="av ok" style="margin-top:12px"><strong>${a.origin === "official" ? tr("Official solution") : tr("Solution suggested by the AI")}</strong>${md(a.solution)}</div>${a.erratum ? `<div class="av re"><strong>${tr("Watch out")}</strong>${md(a.erratum)}</div>` : ""}` : ""}
 ${
   sol || !a.solution
     ? `<div class="row" style="margin-top:12px"><span>${tr("How did it go?")}</span>${Object.entries(MARKS)
         .map(([c, e]) => `<button data-n="${c}" ${v === c ? 'class="p"' : ""}>${e[1]}</button>`)
         .join("")}</div>`
     : ""
 }
 <div class="mistake" hidden style="margin-top:12px"><label>${tr("What did you get wrong? You will review it tomorrow.")}<input type="text"></label><button data-a="mistake" style="margin-top:8px">${tr("Save to my mistakes")}</button></div></section>`;
   })
   .join("")}`;
  },
  practice(id) {
    const p = drill(id);
    if (!p)
      return (
        `<h1>${tr("Practise")}</h1><p class="sec">${tr("Exercises like the real ones, with new numbers every time. They check themselves and tell you what you mixed up.")}</p>` +
        [...C.topics]
          .sort((a, b) => a.priority - b.priority)
          .map((t) => {
            const l = C.drills.filter((x) => x.topic === t.id);
            return l.length
              ? `<h2>${esc(t.name)}</h2><div class="list">${l
                  .map((x) => {
                    const r = S.drill[x.id] || [0, 0];
                    return `<button data-go="practice/${esc(x.id)}"><span><strong>${esc(x.title)}</strong><br><span class="sec small">${tr("Based on: {0}", esc(x.based_on))}</span></span><span class="badge ${r[1] && r[0] / r[1] >= 0.7 ? "ok" : r[1] ? "re" : ""}">${r[1] ? tr("{0} of {1} right", r[0], r[1]) : tr("Not done")}</span></button>`;
                  })
                  .join("")}</div>`
              : "";
          })
          .join("")
      );
    if (!P || P.id !== id) fresh(p);
    const f = (t) => String(t).replace(/\{(\w+)\}/g, (_, k) => num(P.v[k]));
    return `<p><button class="link" data-go="practice">${tr("All practice exercises")}</button></p><h1>${esc(p.title)}</h1><p class="sec">${tr("Practice exercise based on: {0}", esc(p.based_on))}</p><div class="box">${md(f(p.statement))}
 ${p.fields.map((c, i) => `<div class="field"><label for="c${i}">${md(f(c.text)).replace(/<\/?p>/g, "")}</label>${c.options ? `<select id="c${i}"><option value="">${tr("Choose")}</option>${P.ord[i].map((o) => `<option value="${o}">${esc(c.options[o])}</option>`).join("")}</select>` : `<input type="text" inputmode="decimal" style="width:160px" id="c${i}" autocomplete="off">`}<div id="r${i}" aria-live="polite" style="margin-top:8px"></div></div>`).join("")}
 <div class="row"><button class="p" data-a="check">${tr("Check")}</button><button data-a="another">${tr("Another one with new numbers")}</button></div></div>`;
  },
  theory(id) {
    const te = C.topics.find((x) => "topic-" + x.id === id && x.summary);
    if (te) {
      const R = te.summary,
        NV = { read: ["ok", tr("Read these")], skim: ["re", tr("Skim")], skip: ["", tr("Skip")] };
      return `<div style="--tc:${topicColor(te.id)}"><p><button class="link" data-go="theory">${tr("All the theory")}</button></p><h1>${esc(te.name)}</h1>${md(R.idea)}<div class="list">${R.ideas.map((k) => `<button data-go="idea/${esc(k.id)}"><span><strong>${esc(k.title)}</strong><br><span class="sec small">${esc(k.short)}</span></span>${S.known[k.id] ? badge(["ok", tr("Done")]) : ""}</button>`).join("")}</div>
 ${R.exam?.length ? `<h2>${tr("In the exam")}</h2><div class="av re">${md(R.exam.map((x) => "- " + x).join("\n"))}</div>` : ""}<h2>${tr("What to read in the PDF")}</h2><p class="sec small">${esc(R.source)}</p><div class="box">${R.pages.map((p) => `<div class="row sep" style="padding:7px 0;flex-wrap:nowrap;align-items:flex-start"><span><a href="${esc(fileLink(R.file, parseInt(p.range)))}" target="_blank">${tr("Pages {0}", esc(p.range))}</a>: ${esc(p.what)}</span>${badge(NV[p.level])}</div>`).join("")}</div></div>`;
    }
    const t = (C.theory || []).find((x) => x.id === id);
    if (!t)
      return (
        `<h1>${tr("Theory")}</h1><p class="sec">${tr("Just enough to solve the exercises.")}</p>` +
        [...C.topics]
          .sort((a, b) => a.priority - b.priority)
          .map((k) => {
            const l = C.theory.filter((x) => x.topic === k.id);
            return l.length || k.summary
              ? `<h2>${esc(k.name)}</h2><div class="list">${k.summary ? `<button data-go="theory/topic-${esc(k.id)}"><span><strong>${tr("Topic summary")}</strong><br><span class="sec small">${tr("The ideas, the exam and which pages to read")}</span></span></button>` : ""}${l.map((x) => `<button data-go="theory/${esc(x.id)}"><strong>${esc(x.title)}</strong>${x.widget ? `<span class="badge ac">${tr("Interactive")}</span>` : ""}</button>`).join("")}</div>`
              : "";
          })
          .join("")
      );
    const e = C.exercises.filter((x) => x.theory?.includes(id)),
      q = (C.drills || []).filter((x) => x.theory?.includes(id));
    return `<p><button class="link" data-go="theory">${tr("All the theory")}</button></p><h1>${esc(t.title)}</h1><p class="sec">${esc(t.source || "")}</p><div class="prose">${md(t.text)}</div>${widgetBoxes(t)}
 ${e.length + q.length ? `<h2>${tr("Put it into practice")}</h2><div class="list">${q.map((x) => `<button data-go="practice/${esc(x.id)}"><strong>${esc(x.title)}</strong><span class="badge">${tr("Practice")}</span></button>`).join("")}${e.map((x) => `<button data-go="exam/${esc(x.id)}"><strong>${esc(x.title)}</strong><span class="badge">${x.type === "exam" ? tr("Exam") : tr("Problem set")}</span></button>`).join("")}</div>` : ""}`;
  },
  quiz(tm) {
    if (!G && tm)
      return `<h1>${tr("Quick questions")}</h1><p class="short">${tr("Check whether you got it. If you miss one, you will see why.")}</p><button class="p" data-a="newRound" style="font-size:1.15rem;padding:14px 28px">${tr("Start")}</button>`;
    if (!G)
      return `<h1>${tr("Quiz")}</h1><p class="sec">${tr("Rounds of 10 questions. Topics worth more points and questions you miss come up more often.")}</p><div class="box"><div class="row sep"><div><p class="sec">${tr("Your best score")}</p><div class="big">${tr("{0} points", S.record || 0)}</div></div><button class="p" data-a="newRound">${tr("Start a round")}</button></div><p class="sec small" style="margin:14px 0 0">${tr("Each right answer is worth 10 points, and more on a streak (up to 50).")}</p></div>
 <h2>${tr("Questions you have mastered")}</h2><div class="box">${C.topics
   .map((t) => {
     const l = C.tests.filter((x) => x.topic === t.id),
       n = l.filter((x) => (S.q[x.id]?.[0] || 0) >= 3).length;
     return l.length
       ? `<div style="margin-bottom:12px"><div class="row sep"><span>${esc(t.name)}</span><span class="sec">${tr("{0} of {1}", n, l.length)}</span></div><div class="bar"><i style="width:${(n / l.length) * 100}%"></i></div></div>`
       : "";
   })
   .join("")}</div>`;
    if (G.i >= G.l.length)
      return `<h1>${tr("Round finished")}</h1><div class="box"><div class="big">${tr("{0} points", G.pts)}</div><p style="margin-top:8px">${tr("{0} of {1} right first time. Best streak: {2}.{3}", G.ok, G.n, G.max, G.isRecord ? " " + tr("New best score!") : "")}</p><button class="p" data-a="newRound">${tr("Another round")}</button></div>${G.bad.length ? `<h2>${tr("To review")}</h2>${G.bad.map((x) => `<div class="box">${md(x.explain)}</div>`).join("")}` : ""}`;
    const x = G.l[G.i];
    return `<div class="row sep sec"><span>${tr("Question {0} of {1}, {2}", G.i + 1, G.l.length, esc(topic(x.topic).name))}</span><span>${tr("{0} points", G.pts)}${G.streak > 1 ? ", " + tr("streak of {0}", G.streak) : ""}</span></div><div class="bar" style="margin:8px 0 16px"><i style="width:${(G.i / G.l.length) * 100}%"></i></div>
 <div class="box">${x.options ? `${md(x.question)}<div class="ops">${G.ord.map((o) => `<button data-o="${o}">${md(x.options[o]).replace(/<\/?p>/g, "")}</button>`).join("")}</div>` : `<p class="sec">${tr("Fill in the blanks")}</p>${blanks(x)}<button class="p" data-a="blank" style="margin-top:6px">${tr("Check answers")}</button>`}<div id="fb" aria-live="polite"></div></div>`;
  },
  mock() {
    const s = C.mock,
      r = S.mockStart ? Math.max(0, s.minutes * 60 - Math.floor((Date.now() - S.mockStart) / 1000)) : null;
    return `<h1>${tr("Mock exam: {0}", esc(s.title))}</h1><p class="sec">${tr("{0} minutes, without notes, on paper or here.", s.minutes)}</p><div class="box"><div class="row sep"><div class="big" id="clock">${r === null ? s.minutes + ":00" : ""}</div><div class="row">${S.mockStart ? `<button data-a="mockstop">${tr("Stop")}</button>` : `<button class="p" data-a="mockstart">${tr("Start")}</button>`}<a href="${esc(fileLink(s.file))}" target="_blank">${tr("Open the exam paper")}</a></div></div></div>
 ${s.sections.map((p, i) => `<div class="box" data-k="mock.${i}"><h3>${esc(p)}</h3><textarea class="cod" aria-label="${esc(p)}">${esc(S.answers["mock." + i])}</textarea></div>`).join("")}<button class="p" data-a="mockcopy">${tr("Copy everything for your AI to check")}</button>`;
  },
  mistakes() {
    const l = mistakes();
    return `<h1>${tr("My mistakes")}</h1><p class="sec">${tr("Review them before you start. Mark them once you get them right without looking.")}</p><p><button data-a="prog">${tr("Copy my progress for your AI")}</button></p>${
      l.length
        ? l
            .sort((a, b) => a.ok - b.ok)
            .map(
              (e) =>
                `<div class="box"><div class="row sep"><h3>${esc(e.mistake)}</h3>${badge(e.ok ? ["ok", tr("Solved")] : ["re", tr("Pending")])}</div><p class="sec small">${esc(topic(e.topic).name)}</p>${md(e.rule)}<button data-e="${esc(e.k)}">${e.ok ? tr("Back to pending") : tr("I can do it now")}</button></div>`,
            )
            .join("")
        : `<p>${tr("No mistakes yet. They will show up here as you practise.")}</p>`
    }`;
  },
  grade() {
    const E = C.grading;
    return `<h1>${tr("My grade")}</h1><p class="sec">${tr("Based on {0}. Missing grades are assumptions: change them to try things out.", esc(E.source))}</p><div class="box"><div class="grades">${E.variables
      .filter((v) => v.id !== E.target)
      .map(
        (v) =>
          `<label for="v-${v.id}">${esc(v.name)} ${v.value == null ? `<span class="badge re">${tr("Assumed")}</span>` : ""}</label><input type="number" min="0" max="${E.max || 10}" step="0.1" id="v-${v.id}" value="${S.grades[v.id] ?? v.value ?? v.assumed ?? 5}">`,
      )
      .join(
        "",
      )}</div></div><div class="box" id="res"></div>${(E.warnings || []).map((a) => `<div class="av re">${md(a)}</div>`).join("")}`;
  },
};
let G = null;
const blanks = (x) => {
  let n = 0;
  return md(x.text).replace(
    /\[\[(.+?)\]\]/g,
    (_, a) =>
      `<input type="text" class="blank" size="${Math.max(4, a.split("|")[0].length + 1)}" aria-label="${esc(tr("Blank {0}", ++n))}" autocomplete="off" autocapitalize="off" spellcheck="false">`,
  );
};
const clean = (t) =>
  t
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f\s;]/g, "");
function shuffle() {
  const x = G.l[G.i];
  G.done = false;
  G.ord = x?.options
    ? x.options
        .map((_, i) => [Math.random(), i])
        .sort((a, b) => a[0] - b[0])
        .map((y) => y[1])
    : 0;
}
function newRound(tm) {
  const l = C.tests
    .filter((x) => !tm || x.topic === tm)
    .map((x) => [Math.random() ** (1 / ((4 - Math.min(3, topic(x.topic).priority)) * (5 - Math.min(4, S.q[x.id]?.[0] || 0)))), x])
    .sort((a, b) => b[0] - a[0])
    .slice(0, 10)
    .map((y) => y[1]);
  G = { l, n: l.length, i: 0, pts: 0, streak: 0, max: 0, ok: 0, bad: [] };
  shuffle();
}
const plain = (x) =>
  (x.question || x.explain)
    .replace(/```[^]*?```/g, "")
    .replace(/[*`]/g, "")
    .trim()
    .slice(0, 110);
function answerQuiz(good, hit) {
  const x = G.l[G.i],
    re = G.i >= G.n,
    c = S.q[x.id] || [0, 0];
  if (G.done) return;
  G.done = true;
  tell({
    do: "question",
    title: x.question || x.text.replace(/\[\[.+?\]\]/g, "__"),
    given: G.given,
    right: G.right,
    good: !!good,
  });
  hit = hit || x.confusion;
  if (!re) signs([x.confusion, ...Object.values(x.wrong || {})], hit, good, plain(x));
  if (good) {
    G.streak++;
    G.max = Math.max(G.max, G.streak);
    G.pts += re ? 5 : 10 * Math.min(5, G.streak);
    if (!re) {
      G.ok++;
      S.q[x.id] = [Math.min(4, c[0] + 1), c[1]];
    }
  } else {
    G.streak = 0;
    S.q[x.id] = [0, c[1] + 1];
    if (!re) {
      G.bad.push(x);
      G.l.push(x);
    }
    if (c[1] + 1 === 2)
      logMistake(
        x.topic,
        (x.question || x.explain)
          .replace(/```[^]*?```/g, "")
          .trim()
          .slice(0, 140),
        x.explain,
      );
  }
  save();
  $("#fb").innerHTML =
    `<div class="av ${good ? "ok" : "bad"}" style="margin-top:14px"><strong>${good ? tr("Correct") : tr("Not quite")}</strong>${!good && confusion(hit) ? `<p>${tr("It looks like this: {0}.", esc(confusion(hit).name))}</p>` : ""}${md(x.explain)}${good ? "" : whyButton(hit)}</div><button class="p" data-a="next">${G.i + 1 < G.l.length ? tr("Next") : tr("See the result")}</button>`;
  $("#fb [data-a]").focus({ preventScroll: true });
}
/* Widgets described with data: timeline, grid (2D and 3D) and steps */
function widget(el) {
  const [wi, lead] = el.dataset.wid.split(":"),
    E = C.theory.find((t) => t.id === wi)[lead ? "lead" : "widget"],
    v = {};
  if (E.type === "coherence") return coherence(el, E);
  if (E.type === "trace") return trace(el, E);
  if (E.type === "scene") return scene(el, E);
  for (const c of E.controls || []) v[c.id] = c.value;
  let is3d = !!E.start3d,
    ang = 3.75,
    step = 0;
  el.innerHTML = `<h3>${esc(E.title)}</h3>${E.help ? `<p class="sec small">${esc(E.help)}</p>` : ""}<div class="ctl">${(E.controls || []).map((c) => (c.options ? `<label>${esc(c.name)} <select data-c="${c.id}">${c.options.map((o, i) => `<option value="${i}" ${i === c.value ? "selected" : ""}>${esc(o)}</option>`).join("")}</select></label>` : `<label>${esc(c.name)} <input type="range" data-c="${c.id}" min="${c.min}" max="${c.max}" step="${c.step || 1}" value="${c.value}"><output>${c.value}</output></label>`)).join("")}${E.type === "grid" && E.height ? `<button data-3>${is3d ? tr("See in 2D") : tr("See in 3D")}</button>` : ""}</div><div class="stage"></div><div class="legend"></div>`;
  const z = $(".stage", el),
    legend = $(".legend", el),
    w = () => {
      const x = { ...v };
      for (const k in E.calc || {}) x[k] = calc(E.calc[k], x);
      return x;
    };
  const vals = (x) =>
    (E.values || []).map((d) => `<span><strong>${esc(d.text)}:</strong> ${num(calc(d.expr, x))}</span>`).join("");
  function drawTimeline() {
    const x = w(),
      b = [];
    for (const B of E.bars)
      for (let p = 0, n = calc(B.repeat, x); p < n; p++) {
        const y = { ...x, p };
        if (B.only && !calc(B.only, y)) continue;
        b.push({ f: calc(B.row, y), a: calc(B.start, y), d: calc(B.dur, y), t: B.text, c: B.color || 0 });
      }
    const F = calc(E.rows, x),
      T = Math.max(1, ...b.map((q) => q.a + q.d)),
      X = (t) => 50 + (t / T) * 730;
    z.innerHTML = `<svg viewBox="0 0 800 ${F * 42 + 34}" role="img" aria-label="${esc(E.title)}">${Array.from({ length: F }, (_, f) => `<text x="4" y="${f * 42 + 26}">${esc(E.row || "")}${f}</text><line x1="50" x2="780" y1="${f * 42 + 40}" y2="${f * 42 + 40}" stroke="var(--lin)"/>`).join("")}${b
      .map((q) => {
        const W = (q.d / T) * 730;
        return `<g><title>${tr("{0}: from {1} to {2}", esc(q.t), num(q.a), num(q.a + q.d))}</title><rect x="${X(q.a)}" y="${q.f * 42 + 6}" width="${Math.max(1, W)}" height="30" rx="3" fill="${col(q.c)}"/>${W > q.t.length * 7 + 8 ? `<text x="${X(q.a) + W / 2}" y="${q.f * 42 + 26}" text-anchor="middle" style="fill:#fff">${esc(q.t)}</text>` : ""}</g>`;
      })
      .join(
        "",
      )}<text x="50" y="${F * 42 + 26}">0</text><text x="780" y="${F * 42 + 26}" text-anchor="end">${num(T)}</text></svg>`;
    legend.innerHTML =
      E.bars
        .filter((B, i) => E.bars.findIndex((q) => q.text === B.text) === i)
        .map((B) => `<span><i style="background:${col(B.color || 0)}"></i>${esc(B.text)}</span>`)
        .join("") + vals(x);
  }
  function drawGrid() {
    const x = w(),
      R = calc(E.rows, x),
      Q = calc(E.cols, x),
      c = [];
    for (let i = 0; i < R; i++)
      for (let j = 0; j < Q; j++) {
        const y = { ...x, i, j };
        c.push({ i, j, c: calc(E.color, y), h: E.height ? calc(E.height, y) : 0 });
      }
    legend.innerHTML =
      [...new Set(c.map((q) => q.c))]
        .sort((a, b) => a - b)
        .map((n) => `<span><i style="background:${col(n)}"></i>${esc(E.legend?.[n] ?? (E.group || "") + n)}</span>`)
        .join("") + vals(x);
    if (!is3d) {
      const t = Math.min(44, 560 / Math.max(R, Q)),
        W = Q * t + 80;
      z.innerHTML = `<svg viewBox="0 0 ${W} ${R * t + 26}" style="max-width:${W}px" role="img" aria-label="${esc(E.title)}">${c.map((q) => `<rect x="${70 + q.j * t}" y="${22 + q.i * t}" width="${t - 2}" height="${t - 2}" rx="3" fill="${col(q.c)}"/>${E.height && t > 26 ? `<text x="${69 + q.j * t + t / 2}" y="${26 + q.i * t + t / 2}" text-anchor="middle" style="fill:#fff;font-size:12px">${num(q.h)}</text>` : ""}`).join("")}${Array.from({ length: R }, (_, i) => `<text x="62" y="${26 + i * t + t / 2}" text-anchor="end">${esc((E.row_names || [])[i] ?? tr("row {0}", i))}</text>`).join("")}${Array.from({ length: Q }, (_, j) => `<text x="${69 + j * t + t / 2}" y="14" text-anchor="middle">${j}</text>`).join("")}</svg>`;
      return;
    }
    if (!$("canvas", z)) {
      z.innerHTML = `<canvas tabindex="0" role="img" aria-label="${esc(tr("3D view. Rotate it with the left and right arrow keys"))}"></canvas>`;
      const k = $("canvas", z);
      let u = null;
      k.onpointerdown = (e) => {
        u = e.clientX;
        k.setPointerCapture(e.pointerId);
      };
      k.onpointermove = (e) => {
        if (u !== null) {
          ang += (e.clientX - u) * 0.01;
          u = e.clientX;
          drawGrid();
        }
      };
      k.onpointerup = k.onpointercancel = () => (u = null);
      k.onkeydown = (e) => {
        const d = { ArrowLeft: -0.12, ArrowRight: 0.12 }[e.key];
        if (d) {
          ang += d;
          e.preventDefault();
          drawGrid();
        }
      };
    }
    const k = $("canvas", z),
      g = k.getContext("2d"),
      D = devicePixelRatio || 1,
      W = k.clientWidth,
      H = k.clientHeight;
    k.width = W * D;
    k.height = H * D;
    g.scale(D, D);
    const mx = Math.max(1, ...c.map((q) => q.h)),
      L = Math.max(R, Q),
      t = Math.min(W / (L * 1.55), H / (L * 1.35)),
      hh = L * 0.62,
      co = Math.cos(ang),
      si = Math.sin(ang);
    const pr = (a, b, h) => {
      a -= Q / 2;
      b -= R / 2;
      return [W / 2 + (a * co - b * si) * t, H * 0.66 + ((a * si + b * co) * 0.5 - h * 0.8) * t];
    };
    c.sort((a, b) => (a.j + 0.5 - Q / 2) * si + (a.i + 0.5 - R / 2) * co - ((b.j + 0.5 - Q / 2) * si + (b.i + 0.5 - R / 2) * co));
    const face = (pts, f, o) => {
      g.beginPath();
      pts.forEach((q, n) => (n ? g.lineTo(...q) : g.moveTo(...q)));
      g.closePath();
      g.fillStyle = f;
      g.fill();
      if (o) {
        g.fillStyle = `rgba(0,0,0,${o})`;
        g.fill();
      }
      g.strokeStyle = "rgba(0,0,0,.25)";
      g.lineWidth = 0.6;
      g.stroke();
    };
    for (const q of c) {
      const a = q.j + 0.06,
        b = q.i + 0.06,
        A = q.j + 0.94,
        B = q.i + 0.94,
        h = ((q.h + mx * 0.03) / mx) * hh,
        f = col(q.c),
        yb = co > 0 ? B : b,
        xa = si > 0 ? A : a;
      face([pr(a, yb, 0), pr(A, yb, 0), pr(A, yb, h), pr(a, yb, h)], f, 0.18);
      face([pr(xa, b, 0), pr(xa, B, 0), pr(xa, B, h), pr(xa, b, h)], f, 0.36);
      face([pr(a, b, h), pr(A, b, h), pr(A, B, h), pr(a, B, h)], f, 0);
    }
  }
  function steps() {
    const q = E.steps[step],
      N = Object.fromEntries(E.nodes.map((n) => [n.id, n])),
      val = {};
    E.steps.slice(0, step + 1).forEach((p) => Object.assign(val, p.values));
    z.innerHTML = `<svg viewBox="0 0 ${E.width || 800} ${E.height || 360}" role="img" aria-label="${esc(E.title)}">${(
      E.edges || []
    )
      .map(([a, b, t], n, all) => {
        const A = N[a],
          B = N[b],
          /* The way back shares the line: its text goes under it */
          back = all.slice(0, n).some((e) => e[0] === b && e[1] === a),
          on = q.active?.includes(a) && q.active.includes(b);
        return `<line x1="${A.x}" y1="${A.y}" x2="${B.x}" y2="${B.y}" stroke="${on ? "var(--ac)" : "var(--lin)"}" stroke-width="${on ? 4 : 2}"/>${t ? `<text x="${(A.x + B.x) / 2}" y="${(A.y + B.y) / 2 + (back ? 20 : -7)}" text-anchor="middle">${esc(t)}</text>` : ""}`;
      })
      .join("")}${E.nodes
      .map((n) => {
        const on = q.active?.includes(n.id),
          W = n.w || 120,
          H = n.h || 50;
        return `<rect x="${n.x - W / 2}" y="${n.y - H / 2}" width="${W}" height="${H}" rx="7" fill="${on ? "var(--acs)" : "var(--sup)"}" stroke="${on ? "var(--ac)" : "var(--lin)"}" stroke-width="${on ? 3 : 1.5}"/><text x="${n.x}" y="${n.y + (val[n.id] ? -4 : 5)}" text-anchor="middle">${esc(n.text)}</text>${val[n.id] ? `<text x="${n.x}" y="${n.y + 15}" text-anchor="middle" style="font-weight:700">${esc(val[n.id])}</text>` : ""}`;
      })
      .join(
        "",
      )}</svg><div class="av ac"><strong>${tr("Step {0} of {1}", step + 1, E.steps.length)}</strong>${md(q.text)}</div><div class="row"><button data-p="-1" ${step ? "" : "disabled"}>${tr("Previous")}</button><button class="p" data-p="1" ${step < E.steps.length - 1 ? "" : "disabled"}>${tr("Next")}</button></div>`;
  }
  const drawing = { timeline: drawTimeline, grid: drawGrid, steps }[E.type];
  el.oninput = (e) => {
    const k = e.target.dataset.c;
    if (!k) return;
    v[k] = +e.target.value;
    const o = e.target.nextElementSibling;
    if (o) o.textContent = e.target.value;
    drawing();
  };
  el.onclick = (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    if ("3" in b.dataset) {
      is3d = !is3d;
      b.textContent = is3d ? tr("See in 2D") : tr("See in 3D");
      z.innerHTML = "";
      drawing();
    }
    if (b.dataset.p) {
      step += +b.dataset.p;
      drawing();
    }
  };
  drawing();
}
/* Flat isometric drawings: a mesh floor, blocks in three plain shades, rounded cables and pill labels. What takes no part in a step fades */
const still = () => matchMedia("(prefers-reduced-motion:reduce)").matches;
const palette = () =>
  matchMedia("(prefers-color-scheme:dark)").matches
    ? {
        ground: "#17232b",
        mesh: "#24343e",
        ink: "#e6eef1",
        soft: "#9fb1ba",
        via: "#56707d",
        moving: "#ff7f57",
        alarm: "#ff4d5e",
        chip: "#2a3a45",
        rim: "#46586400",
        ghost: "#2b3b45",
        cell: "#22323c",
        core: "#4b7a94",
        memory: "#38ad91",
        directory: "#8f7ee0",
        data: "#f0b44c",
        good: "#4cc9a4",
        state: { I: "#2b3b45", S: "#5c93ec", M: "#e07b39", E: "#38ad91" },
        worker: ["#5c93ec", "#cf5f82", "#38ad91", "#d99a35", "#8f7ee0", "#2c98a8", "#c96f4a", "#7d9a4f"],
      }
    : {
        ground: "#e6ecee",
        mesh: "#cdd8dc",
        ink: "#14252e",
        soft: "#52656f",
        via: "#8fa3ad",
        moving: "#e2461f",
        alarm: "#c8102e",
        chip: "#ffffff",
        rim: "#14252e1f",
        ghost: "#dfe5e8",
        cell: "#f7fafa",
        core: "#35596e",
        memory: "#2f9c82",
        directory: "#7c6ac7",
        data: "#d08a1c",
        good: "#1f7d67",
        state: { I: "#dfe5e8", S: "#3a76d8", M: "#c8601f", E: "#2f9c82" },
        worker: ["#3a76d8", "#b8476a", "#2f9c82", "#c07c14", "#7c6ac7", "#17808f", "#b2562f", "#637d35"],
      };
const FONT = 'Inter,Figtree,"Segoe UI",system-ui,sans-serif';
function shade(c, to, t) {
  const n = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  return "rgb(" + n.map((x) => Math.round(x + (to - x) * t)).join() + ")";
}
/* A canvas that asks its drawing how tall it wants to be, and tells which shape was touched */
function stage(cv, o) {
  let raf = 0,
    hits = [];
  const g = cv.getContext("2d");
  function paint() {
    raf = 0;
    const W = cv.clientWidth;
    if (!W) return;
    const D = (devicePixelRatio || 1) * (cv.closest(".player") ? 1.8 : 1),
      H = Math.round(o.height(W));
    if (cv.style.height !== H + "px") cv.style.height = H + "px";
    if (cv.width !== Math.round(W * D) || cv.height !== Math.round(H * D)) {
      cv.width = Math.round(W * D);
      cv.height = Math.round(H * D);
    }
    const C = palette();
    hits = [];
    g.setTransform(D, 0, 0, D, 0, 0);
    g.globalAlpha = 1;
    g.fillStyle = C.ground;
    g.fillRect(0, 0, W, H);
    const k = {
      g,
      W,
      H,
      C,
      base: 1,
      hit: (id, path) => id && hits.push([id, path]),
      text(t, x, y, size, color, { bold = 600, align = "center", a = 1 } = {}) {
        g.globalAlpha = a * k.base;
        g.fillStyle = color;
        g.textAlign = align;
        g.textBaseline = "middle";
        g.font = `${bold} ${size}px ${FONT}`;
        g.fillText(t, x, y);
      },
      wide(t, size, bold = 600) {
        g.font = `${bold} ${size}px ${FONT}`;
        return g.measureText(t).width;
      },
      round(x, y, w, h, r, fill, line, lw = 1.5, a = 1) {
        const p = new Path2D();
        p.roundRect(x, y, w, h, r);
        g.globalAlpha = a * k.base;
        if (fill) {
          g.fillStyle = fill;
          g.fill(p);
        }
        if (line) {
          g.strokeStyle = line;
          g.lineWidth = lw;
          g.setLineDash([]);
          g.stroke(p);
        }
        return p;
      },
      chip(x, y, t, sub, { bg = C.chip, ink = C.ink, subInk = C.soft, line = C.rim, id, size = 14 } = {}) {
        const w = Math.max(k.wide(t, size), sub ? k.wide(sub, size - 2.5, 600) : 0) + 20,
          h = sub ? size * 2 + 11 : size + 11;
        x = Math.max(w / 2 + 4, Math.min(W - w / 2 - 4, x));
        y = Math.max(4, y);
        const p = k.round(x - w / 2, y, w, h, Math.min(13, h / 2), bg, line);
        k.hit(id, p);
        k.text(t, x, y + (sub ? size * 0.5 + 6 : h / 2 + 0.5), size, ink);
        if (sub) k.text(sub, x, y + size * 1.5 + 6.5, size - 2.5, subInk, { bold: 600 });
        return h;
      },
    };
    o.draw(k);
  }
  const ask = () => {
      if (!raf && cv.isConnected) raf = requestAnimationFrame(paint);
    },
    find = (e) => {
      const r = cv.getBoundingClientRect(),
        x = e.clientX - r.left,
        y = e.clientY - r.top;
      g.save();
      g.setTransform(1, 0, 0, 1, 0, 0);
      let id = null;
      for (let i = hits.length; i-- && !id;) if (g.isPointInPath(hits[i][1], x, y)) id = hits[i][0];
      g.restore();
      return id;
    };
  if (o.pick) {
    cv.onclick = (e) => {
      const id = find(e);
      if (id) o.pick(id);
    };
    cv.onpointermove = (e) => (cv.style.cursor = find(e) ? "pointer" : "default");
  }
  new ResizeObserver(ask).observe(cv);
  return { ask, paint };
}
/* Isometric space on that canvas: a runs down to the right, b down to the left, z up. u = pixels of one unit */
function isometric(k, ox, oy, u) {
  const { g, C } = k,
    p = (a, b, z = 0) => [ox + (a - b) * u, oy + ((a + b) * u) / 2 - z * u],
    shape = (q) => {
      const s = new Path2D();
      q.forEach((v, i) => (i ? s.lineTo(...v) : s.moveTo(...v)));
      s.closePath();
      return s;
    };
  const fill = (s, c, a = 1) => {
      g.globalAlpha = a * k.base;
      g.fillStyle = c;
      g.fill(s);
    },
    line = (s, c, w, dash = [], a = 1) => {
      g.globalAlpha = a * k.base;
      g.strokeStyle = c;
      g.lineWidth = w;
      g.lineJoin = g.lineCap = "round";
      g.setLineDash(dash);
      g.stroke(s);
      g.setLineDash([]);
    };
  const I = {
    p,
    mesh(a0, a1, b0, b1) {
      const s = new Path2D();
      for (let a = a0; a <= a1; a++) {
        s.moveTo(...p(a, b0));
        s.lineTo(...p(a, b1));
      }
      for (let b = b0; b <= b1; b++) {
        s.moveTo(...p(a0, b));
        s.lineTo(...p(a1, b));
      }
      line(s, C.mesh, 1);
    },
    zone(a0, a1, b0, b1, name, c, on) {
      const s = shape([p(a0, b0), p(a1, b0), p(a1, b1), p(a0, b1)]);
      fill(s, c, on ? 0.13 : 0.07);
      line(s, c, 2, [2, 6], on ? 1 : 0.75);
      if (name) {
        const [x, y] = p(a0 + 0.15, b1 + 0.36);
        g.save();
        g.transform(1, 0.5, -1, 0.5, x, y);
        k.text(name, 0, 0, Math.max(10, u * 0.27), c, { align: "left", bold: 650 });
        g.restore();
      }
    },
    block(a, b, h, z0, z1, c, { rows = [], ghost, edge, id, shadow } = {}) {
      if (shadow)
        fill(
          shape([
            p(a - h - 0.14, b - h - 0.14),
            p(a + h + 0.14, b - h - 0.14),
            p(a + h + 0.14, b + h + 0.14),
            p(a - h - 0.14, b + h + 0.14),
          ]),
          "#0b1d26",
          0.16,
        );
      const F = [
        [shape([p(a - h, b + h, z0), p(a + h, b + h, z0), p(a + h, b + h, z1), p(a - h, b + h, z1)]), shade(c, 0, 0.27)],
        [shape([p(a + h, b + h, z0), p(a + h, b - h, z0), p(a + h, b - h, z1), p(a + h, b + h, z1)]), c],
        [
          shape([p(a - h, b - h, z1), p(a + h, b - h, z1), p(a + h, b + h, z1), p(a - h, b + h, z1)]),
          shade(c, 255, ghost ? 0.07 : 0.22),
        ],
      ];
      for (const [s, q] of F) {
        fill(s, q, ghost ? 0.8 : 1);
        if (ghost) line(s, C.soft, 1.3, [4, 4], 0.8);
        k.hit(id, s);
      }
      if (!ghost) line(F[2][0], shade(c, 255, 0.48), 1);
      if (edge) for (const [s] of F) line(s, edge, 2.5);
      const [x, y] = p(a + h, b + h, z1),
        w = 2 * h * u,
        rh = ((z1 - z0) * u) / Math.max(1, rows.length);
      rows.forEach((t, i) => {
        if (!t) return;
        g.save();
        g.transform(1, -0.5, 0, 1, x, y);
        const [s, o] = Array.isArray(t) ? [t[0], t[1]] : [t];
        k.round(3, i * rh + 2.5, w - 6, rh - 5, 2.5, o || "#ffffff", null, 0, o ? 1 : 0.15);
        let z = Math.min(13.5, rh * 0.62);
        while (z > 7 && k.wide(s, z) > w - 12) z -= 0.5;
        k.text(s, 7, i * rh + rh / 2 + 0.5, z, ghost ? C.ink : "#fff", { align: "left" });
        g.restore();
      });
    },
    disk(a, b, r, z, c, { rings = 1, ghost, id, edge, shadow } = {}) {
      const [x, y0] = p(a, b),
        rx = r * u,
        ry = rx / 2,
        y = y0 - z * u,
        s = new Path2D(),
        t = new Path2D();
      if (shadow) {
        const q = new Path2D();
        q.ellipse(x, y0 + 3, rx * 1.12, ry * 1.12, 0, 0, 7);
        fill(q, "#0b1d26", 0.16);
      }
      s.moveTo(x - rx, y);
      s.lineTo(x - rx, y0);
      s.ellipse(x, y0, rx, ry, 0, Math.PI, 0, true);
      s.lineTo(x + rx, y);
      s.closePath();
      t.ellipse(x, y, rx, ry, 0, 0, 7);
      fill(s, c, ghost ? 0.8 : 1);
      fill(t, shade(c, 255, ghost ? 0.07 : 0.22), ghost ? 0.8 : 1);
      for (let i = 1; i <= rings; i++) {
        const q = new Path2D();
        q.ellipse(x, y + (i * z * u) / (rings + 1), rx, ry, 0, 0, Math.PI);
        line(q, shade(c, 255, 0.5), 1.3, [], ghost ? 0.4 : 0.8);
      }
      if (ghost) {
        line(s, C.soft, 1.3, [4, 4], 0.8);
        line(t, C.soft, 1.3, [4, 4], 0.8);
      } else line(t, shade(c, 255, 0.48), 1);
      if (edge) {
        line(s, edge, 2.5);
        line(t, edge, 2.5);
      }
      k.hit(id, s);
      k.hit(id, t);
    },
    cable(q, c, w, { dash, a = 1, tip, z = 0 } = {}) {
      const P = q.map((v) => p(v[0], v[1], z)).filter((v, i, l) => !i || Math.hypot(v[0] - l[i - 1][0], v[1] - l[i - 1][1]) > 1);
      if (P.length < 2) return;
      const s = new Path2D();
      s.moveTo(...P[0]);
      for (let i = 1; i < P.length - 1; i++) {
        const r = Math.min(
          12,
          Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]) / 2,
          Math.hypot(P[i][0] - P[i + 1][0], P[i][1] - P[i + 1][1]) / 2,
        );
        s.arcTo(...P[i], ...P[i + 1], r);
      }
      s.lineTo(...P.at(-1));
      line(s, c, w, dash, a);
      if (tip) {
        const [x, y] = P.at(-1),
          [x0, y0] = P.at(-2),
          t = Math.atan2(y - y0, x - x0),
          n = 6 + w;
        fill(
          shape([
            [x, y],
            [x - Math.cos(t - 0.5) * n * 1.4, y - Math.sin(t - 0.5) * n * 1.4],
            [x - Math.cos(t + 0.5) * n * 1.4, y - Math.sin(t + 0.5) * n * 1.4],
          ]),
          c,
          a,
        );
      }
    },
  };
  return I;
}
const mix = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t),
  ease = (t) => (t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2);
/* A point at fraction t of a path */
function along(q, t) {
  const L = q.slice(1).map((p, i) => Math.hypot(...p.map((x, k) => x - q[i][k])));
  let d = t * L.reduce((a, b) => a + b, 0);
  for (let i = 0; i < L.length; i++) {
    if (d <= L[i]) return mix(q[i], q[i + 1], L[i] ? d / L[i] : 0);
    d -= L[i];
  }
  return q[q.length - 1];
}
const shuffled = (l) =>
  l
    .map((x) => [Math.random(), x])
    .sort((a, b) => a[0] - b[0])
    .map((x) => x[1]);
const boardHtml = (E, src = "") =>
  `<h3>${esc(E.title)}</h3><div class="tabs" role="group"></div>${src}<div class="ctl"></div><div class="now" aria-live="polite"></div><canvas role="img" aria-label="${esc(E.title)}"></canvas><div class="row pad"></div>`;
const tabsHtml = (l, m) =>
  l.length < 2 ? "" : l.map(([k, n]) => `<button data-mode="${k}" aria-pressed="${k === m}">${n}</button>`).join("");

/* Cache coherence: one line, on a snooping bus or across nodes with a directory. Every copy carries its value, so old data can be seen.
   State: c = state of each cache, v = value in each cache, m = value in memory, e and s = directory. mv = what travels in each step */
function access(s, c, w, o) {
  const K = o.cores,
    L = Math.floor(c / K),
    H = o.home,
    F = [],
    num = o.mode === "numa",
    copy = () => ({ c: [...s.c], v: [...s.v], m: s.m, e: s.e, s: [...s.s] });
  s = copy();
  const p = (t, x = {}) => F.push({ t: t.filter(Boolean).join(" "), ...x, st: copy() }),
    send = (a, b, cmd, mv, ...t) =>
      p([...t, a === b && tr("It is the same node, so nothing goes over the network.")], { cmd, mv: [mv], de: a, a: b });
  const de = (n) => [...Array(K)].map((_, i) => n * K + i),
    siblings = de(L).filter((i) => i !== c),
    yo = s.c[c],
    good = Math.max(s.m, ...s.v.map((x, i) => (s.c[i] === "I" ? 0 : x))),
    write = () => {
      s.v[c] = good + 1;
      return tr("It writes x = {0}.", good + 1);
    },
    stale = () => s.m < good && tr("Memory now has an old value.");
  if (yo === "M" || (!w && yo !== "I")) {
    const t = w && write();
    p([tr("Core {0} already has it in {1}: a hit. It tells no one.", c, yo), t], { on: c });
    return F;
  }
  if (yo === "E") {
    s.c[c] = "M";
    const t = write();
    p([tr("Core {0} had the only copy (E). It moves to M without telling anyone.", c), t], { on: c });
    return F;
  }
  const bus = !w ? "BusRd" : yo === "S" ? "BusUpgr" : "BusRdX";
  p(
    [
      !w
        ? tr("Core {0} wants to read (PrRd) and does not have it.", c)
        : yo === "S"
          ? tr("Core {0} wants to write (PrWr) and has it in S.", c)
          : tr("Core {0} wants to write (PrWr) and does not have it.", c),
      num ? tr("It announces it on the bus of its node.") : tr("It announces it on the bus."),
    ],
    { cmd: bus, mv: siblings.map((i) => ({ a: "c" + c, b: "c" + i })) },
  );
  const m = siblings.find((i) => s.c[i] === "M");
  if (m !== undefined) {
    const old = s.m,
      x = s.v[m];
    s.c[m] = w ? "I" : "S";
    s.c[c] = w ? "M" : "S";
    s.v[c] = x;
    const mv = [{ a: "c" + m, b: "c" + c, x }];
    if (!w) {
      s.m = x;
      s.e = "S";
      mv.push({ a: "c" + m, b: "m" + H, x });
    }
    const t = w && write();
    p(
      [
        old < x &&
          tr("Cache {0} has the only good value: memory still has x = {1}. That is why it has to hand it over (Flush).", m, old),
        tr("Cache {0} had it in M: it supplies the line and moves to {1}.", m, s.c[m]),
        !w && tr("Memory is up to date again."),
        t,
        num &&
          (w
            ? tr("The directory does not change: the line still belongs to the same node.")
            : tr("The directory goes from M to S.")),
      ],
      { cmd: "Flush", mv },
    );
    return F;
  }
  if (w) {
    const q = siblings.filter((i) => s.c[i] !== "I");
    q.forEach((i) => (s.c[i] = "I"));
    if (q.length)
      p(
        [
          tr("These copies move to I: {0}.", q.map((i) => tr("cache {0}", i)).join(", ")),
          tr("Otherwise they would keep reading the old value."),
        ],
        { hit: q },
      );
  }
  if (!num) {
    const q = siblings.filter((i) => s.c[i] !== "I");
    q.forEach((i) => (s.c[i] = "S"));
    s.c[c] = w ? "M" : o.mesi && !q.length ? "E" : "S";
    if (bus !== "BusUpgr") s.v[c] = s.m;
    const x = s.v[c],
      t = w && write();
    p(
      [
        bus === "BusUpgr" ? tr("It already had the data.") : tr("Memory supplies the line."),
        t,
        tr("Cache {0} ends up in {1}.", c, s.c[c]),
        w && stale(),
      ],
      bus === "BusUpgr" ? { on: c } : { mv: [{ a: "m0", b: "c" + c, x }] },
    );
    return F;
  }
  const request = !w ? "RdReq" : yo === "S" ? "UpgrReq" : "WrReq";
  send(L, H, request, { a: "c" + c, b: "d" + H }, tr("Node {0} asks node {1}, where the line lives.", L, H));
  if (s.e === "M") {
    const O = s.s[0],
      k = de(O).find((i) => s.c[i] === "M");
    send(
      H,
      O,
      "Fetch",
      { a: "d" + H, b: "c" + k },
      tr("The directory says node {0} has it modified. The home node asks for it.", O),
      w && tr("It also tells it to drop its copy."),
    );
    const old = s.m;
    s.c[k] = w ? "I" : "S";
    s.m = s.v[k];
    send(
      O,
      H,
      "Dreply",
      { a: "c" + k, b: "m" + H, x: s.m },
      tr("Cache {0} has the only good value: memory still has x = {1}. That is why it has to hand it over (Flush).", k, old),
      tr("Cache {0} flushes it, moves to {1}, and the line goes back to the home node.", k, s.c[k]),
    );
  } else if (w)
    for (const O of s.s.filter((n) => n !== L)) {
      const k = de(O).filter((i) => s.c[i] !== "I");
      send(
        H,
        O,
        "Invalidate",
        { a: "d" + H, b: "c" + (k[0] ?? O * K) },
        tr("Node {0} has a copy. The home node tells it to drop it.", O),
      );
      k.forEach((i) => (s.c[i] = "I"));
      send(O, H, "Ack", { a: "c" + (k[0] ?? O * K), b: "d" + H }, tr("Node {0} confirms: its copy is now in I.", O));
    }
  const up = request === "UpgrReq";
  s.s = w ? [L] : [...new Set([...s.s, L])].sort();
  s.e = w ? "M" : "S";
  s.c[c] = w ? "M" : "S";
  if (!up) s.v[c] = s.m;
  const x = s.v[c],
    t = w && write();
  send(
    H,
    L,
    up ? "Ack" : "Dreply",
    up ? { a: "d" + H, b: "c" + c } : { a: "m" + H, b: "c" + c, x },
    up ? tr("Permission granted.") : tr("The home node sends the line."),
    t,
    tr("Cache {0} ends up in {1}, and the directory in {2}.", c, s.c[c], s.e),
    w && stale(),
  );
  return F;
}
function coherence(el, E) {
  const num = E.mode === "numa",
    N = num ? E.nodes : 1,
    K = E.cores,
    o = { mode: E.mode, cores: K, home: E.home || 0, mesi: !!E.mesi },
    cases = E.cases || [],
    tour = E.tour || [];
  let places = {},
    st,
    F = [],
    i = 0,
    re,
    sel = 0,
    cas = 0,
    at = 0,
    anim = 1,
    t0 = 0,
    timer = 0,
    mode;
  const bits = (s) => [...Array(N)].map((_, k) => (s.s.includes(N - 1 - k) ? 1 : 0)).join(""),
    dir = (s) => s.e + " " + bits(s),
    player = !!el.closest(".player"),
    auto = () => player || mode === "tour" || mode === "quiz";
  const empty = () => ({ c: Array(N * K).fill("I"), v: Array(N * K).fill(0), m: 1, e: "U", s: [] }),
    end = () => (F.length ? F[F.length - 1].st : st),
    go = (q) => [parseInt(q), q.endsWith("w") ? 1 : 0];
  function fresh(x) {
    clearTimeout(timer);
    st = empty();
    F = [];
    i = 0;
    re = null;
    anim = 1;
    o.home = x?.home ?? o.home;
    for (const q of x?.before || []) st = access(st, ...go(q), o).pop().st;
    if (x?.run) sel = go(x.run)[0];
  }
  /* Each node is a zone on the floor: its cores in front, each one under its cache, and its memory and directory behind the bus */
  const cols = N < 4 ? N : Math.ceil(Math.sqrt(N)),
    rows = Math.ceil(N / cols),
    wide = 2.3,
    len = Math.max(4.4, K * wide + 0.2),
    deep = 4.5,
    A = (n) => (n % cols) * (len + 1.2),
    B = (n) => Math.floor(n / cols) * (deep + 1.2),
    aEnd = A(cols - 1) + len,
    bEnd = B(N - 1) + deep,
    nodeOf = (q) => (q[0] === "c" ? Math.floor(q.slice(1) / K) : +q.slice(1));
  const spot = (q) => {
    const n = nodeOf(q);
    return q[0] === "c"
      ? [A(n) + 0.1 + wide * ((q.slice(1) % K) + 0.5), B(n) + 3.35]
      : q[0] === "m"
        ? [A(n) + 1.15, B(n) + 0.95]
        : [A(n) + 3.15, B(n) + 0.95];
  };
  const route = (a, b) => {
    const P = spot(a),
      Q = spot(b),
      n = nodeOf(a),
      m = nodeOf(b),
      y0 = B(n) + 2.15,
      y1 = B(m) + 2.15,
      l = [P, [P[0], y0]];
    if (n !== m && y0 !== y1) {
      const c = Math.min(n % cols, m % cols),
        x = A(c) + len + 0.6;
      l.push([x, y0], [x, y1]);
    }
    l.push([Q[0], y1], Q);
    return l;
  };
  const top = { c: 1.25, m: 0.95, d: 0.8 };
  function draw(k) {
    const { C, W } = k,
      u = Math.min((W - 26) / (aEnd + bEnd + 0.5), 62),
      small = u < 34,
      I = isometric(k, 13 + (bEnd + 0.2) * u + Math.max(0, (W - 26 - (aEnd + bEnd + 0.5) * u) / 2), 58, u);
    const f = F[i - 1],
      s = !f ? st : anim < 1 ? (i > 1 ? F[i - 2].st : st) : f.st,
      good = Math.max(s.m, ...s.v.map((x, q) => (s.c[q] === "I" ? 0 : x))),
      H = num ? o.home : 0,
      mv = f?.mv || [];
    const part = new Set();
    if (f && i <= F.length && !re?.ids) {
      for (const q of F.flatMap((x) => x.mv || [])) part.add(q.a).add(q.b);
      for (const q of F) for (const c of [...(q.hit || []), ...(q.on != null ? [q.on] : [])]) part.add("c" + c);
      s.c.forEach((x, q) => {
        if (x !== "I") part.add("c" + q);
      });
      if (num) {
        part.add("d" + H);
        if ([...part].some((q) => q[0] === "m")) part.add("m" + H);
      }
    }
    const dim = (q) => (part.size && !part.has(q) ? 0.35 : 1);
    I.mesh(-1, Math.ceil(aEnd) + 1, -1, Math.ceil(bEnd) + 1);
    for (let n = 0; n < N; n++)
      I.zone(
        A(n),
        A(n) + len,
        B(n),
        B(n) + deep,
        num ? tr("Node {0}", n) : "",
        num && n === H ? C.memory : C.soft,
        num && n === H,
      );
    for (let n = 0; n < N; n++) {
      const y = B(n) + 2.15;
      I.cable(
        [
          [A(n) + 0.4, y],
          [A(n) + len - 0.4, y],
        ],
        C.via,
        4,
      );
      for (let c = n * K; c < n * K + K; c++) I.cable([[spot("c" + c)[0], y], spot("c" + c)], C.via, 3);
      I.cable([[spot("m" + n)[0], y], spot("m" + n)], C.via, 3, { a: n === H ? 1 : 0.5 });
      if (num && n === H) I.cable([[spot("d" + n)[0], y], spot("d" + n)], C.via, 3);
      if (num && cols > 1) {
        const c = n % cols;
        if (c < cols - 1)
          I.cable(
            [
              [A(n) + len - 0.4, y],
              [A(n) + len + 0.6, y],
            ],
            C.via,
            3,
            { dash: [2, 7] },
          );
        if (c)
          I.cable(
            [
              [A(n) + 0.4, y],
              [A(n) - 0.6, y],
            ],
            C.via,
            3,
            { dash: [2, 7] },
          );
      }
    }
    if (num && rows > 1)
      for (let c = 0; c < cols - 1; c++)
        I.cable(
          [
            [A(c) + len + 0.6, B(0) + 2.15],
            [A(c) + len + 0.6, B((rows - 1) * cols) + 2.15],
          ],
          C.via,
          3,
          { dash: [2, 7] },
        );
    for (const q of mv) I.cable(route(q.a, q.b), C.moving, 5, { tip: 0 });
    const things = [];
    for (let n = 0; n < N; n++) {
      things.push(["m" + n]);
      if (num && n === H) things.push(["d" + n]);
      for (let c = n * K; c < n * K + K; c++) things.push(["c" + c]);
    }
    for (const [q] of things) places[q] = I.p(...spot(q), 0.6);
    for (const [q] of things.sort((p, r) => {
      const x = spot(p[0]),
        y = spot(r[0]);
      return x[0] + x[1] - y[0] - y[1];
    })) {
      const n = +q.slice(1),
        [a, b] = spot(q),
        live =
          mv.some((m) => m.a === q || m.b === q) || (f?.on === n && q[0] === "c") || ((f?.hit || []).includes(n) && q[0] === "c");
      k.base = dim(q);
      if (q[0] === "m") {
        const home = n === H;
        I.disk(a, b, 0.8, home ? 0.8 : 0.4, home ? (s.m < good ? C.via : C.memory) : C.ghost, {
          ghost: !home,
          rings: home ? 2 : 0,
          id: home ? q : null,
          edge: live ? C.moving : 0,
          shadow: 1,
        });
      } else if (q[0] === "d") {
        for (let z = 0; z < 3; z++)
          I.block(a, b, 0.68, z * 0.25, z * 0.25 + 0.18, C.directory, { id: q, edge: live ? C.moving : 0, shadow: !z });
      } else {
        const z = s.c[n];
        I.block(a, b, 0.72, 0, 0.42, C.core, {
          rows: [tr("core {0}", n)],
          id: q,
          shadow: 1,
          edge: mode === "free" && sel === n && !live ? C.ink : 0,
        });
        I.block(a, b, 0.72, 0.47, 1.1, C.state[z], {
          ghost: z === "I",
          id: q,
          rows: z === "I" ? [] : ["x = " + s.v[n]],
          edge: live ? C.moving : 0,
        });
      }
    }
    k.base = 1;
    const size = small ? 10.5 : Math.min(14, u * 0.27 + 1);
    for (const [q] of things) {
      const n = +q.slice(1),
        [a, b] = spot(q),
        home = n === H,
        [x, y] = I.p(a, b, q[0] === "m" ? 0.95 + 0.4 : q[0] === "d" ? 0.8 + 0.36 : 1.15 + 0.36);
      if (q[0] === "m" && !home) continue;
      const c = q[0] === "c" ? s.c[n] : 0,
        old = s.m < good,
        two = !small && (q[0] !== "c" || c !== "I");
      k.base = dim(q);
      const h = two ? size * 2 + 11 : size + 11;
      if (q[0] === "m")
        k.chip(x, y - h, small ? "x = " + s.m : tr("memory"), two ? "x = " + s.m + (old ? " · " + tr("old value") : "") : 0, {
          id: q,
          size,
          subInk: old ? C.alarm : C.good,
          ink: small && old ? C.alarm : C.ink,
        });
      else if (q[0] === "d") k.chip(x, y - h, small ? dir(s) : tr("directory"), two ? dir(s) : 0, { id: q, size, subInk: C.ink });
      else
        k.chip(
          x,
          y - h,
          small ? c : tr("cache {0}", n),
          two ? { M: tr("M · modified"), S: tr("S · shared"), E: tr("E · exclusive") }[c] : 0,
          {
            id: q,
            size,
            ink: c === "I" ? C.soft : C.ink,
            subInk: c === "I" ? C.soft : shade(C.state[c], matchMedia("(prefers-color-scheme:dark)").matches ? 255 : 0, 0.35),
          },
        );
      if (c === "I" && !small) {
        const [X, Y] = I.p(a, b, 1.1);
        k.text("I", X, Y, Math.max(12, u * 0.3), C.soft, { bold: 700 });
      }
    }
    k.base = 1;
    for (const q of mv) {
      const [a, b] = along(route(q.a, q.b), anim < 1 ? ease(anim) : 0.5),
        d = q.x != null,
        [x, y] = I.p(a, b, d ? 1.75 : 0.5);
      if (d) {
        I.block(a, b, 0.34, 1.05, 1.5, C.data);
        k.chip(x, y - 14, "x = " + q.x, 0, { bg: C.data, ink: "#1d1a10", size: size + 1 });
      } else k.chip(x, y - 14, f.cmd, 0, { bg: C.moving, ink: "#fff", size: size + 1 });
    }
  }
  el.classList.add("board", "simulator");
  el.innerHTML = boardHtml(E);
  const G = stage($("canvas", el), {
    height: (W) => {
      const u = Math.min((W - 26) / (aEnd + bEnd + 0.5), 62);
      return ((aEnd + bEnd) * u) / 2 + 58 + Math.max(26, u * 0.7);
    },
    draw,
    pick: (q) => {
      if (re && re.d == null) {
        const n = re.ids ? re.ids.indexOf(q) : -1;
        if (n >= 0) answer(n);
        return;
      }
      if (q[0] === "c" && mode === "free") {
        sel = +q.slice(1);
        ui();
        G.ask();
      }
    },
  });
  function tick(now) {
    if (!el.isConnected || anim >= 1) return;
    anim = Math.min(1, (now - t0) / 1500);
    if (anim >= 1) ui();
    G.ask();
    if (anim < 1) requestAnimationFrame(tick);
  }
  function step(n) {
    clearTimeout(timer);
    const fwd = n > i;
    i = Math.max(0, Math.min(F.length, n));
    anim = 1;
    if (fwd && F[i - 1]?.mv?.length && !still()) {
      anim = 0;
      t0 = performance.now();
      requestAnimationFrame(tick);
    }
    ui();
    G.ask();
    if (auto() && i < F.length) timer = setTimeout(() => el.isConnected && step(i + 1), player ? 1750 : 2300);
  }
  function run(c, w) {
    st = end();
    sel = c;
    F = access(st, c, w, o);
    i = 0;
    step(1);
  }
  function answer(n) {
    re.d = n;
    tell({ do: "drawing", title: E.title + ". " + re.p, given: re.op[n], right: re.op[re.b], good: n === re.b });
    sign(E.confusion, n === re.b, re.p);
    run(re.c, re.w);
  }
  function setMode(m) {
    mode = m;
    o.home = E.home || 0;
    o.mesi = !!E.mesi;
    if (m === "tour") return visit(0);
    if (m === "case") {
      fresh(cases[cas]);
      ui();
      return G.ask();
    }
    fresh();
    if (m === "quiz") return challenge();
    ui();
    G.ask();
  }
  function visit(n) {
    at = n;
    const x = tour[n];
    fresh({ home: E.home || 0, ...x });
    if (x.run) run(...go(x.run));
    else {
      ui();
      G.ask();
    }
  }
  const crumb = (f) => `<p class="step">${f.cmd ? `<code>${f.cmd}</code> ` : ""}${esc(f.t)}</p>`;
  function ui() {
    const f = F[i - 1],
      x = cases[cas],
      busy = i < F.length,
      wait = re && re.d == null;
    $(".tabs", el).innerHTML = tabsHtml(
      [
        ...(tour.length ? [["tour", tr("Theory")]] : []),
        ...(cases.length ? [["case", tr("Examples")]] : []),
        ["quiz", tr("Exercise")],
        ["free", tr("Try it yourself")],
      ],
      mode,
    );
    $(".ctl", el).innerHTML =
      mode === "case"
        ? `<label>${tr("Situation")} <select data-case>${cases.map((q, n) => `<option value="${n}" ${n === cas ? "selected" : ""}>${esc(q.name)}</option>`).join("")}</select></label>`
        : mode === "free"
          ? (num
              ? `<label>${tr("The line lives in")} <select data-home>${[...Array(N)].map((_, n) => `<option value="${n}" ${n === o.home ? "selected" : ""}>${tr("node {0}", n)}</option>`).join("")}</select></label>`
              : `<label><input type="checkbox" data-mesi ${o.mesi ? "checked" : ""}> ${tr("With MESI")}</label>`) +
            `<button data-x="clear">${tr("Start again")}</button>`
          : "";
    $(".now", el).innerHTML =
      mode === "tour"
        ? `<div class="say">${md(tour[at].say)}</div>`
        : mode === "case"
          ? `<div class="say">${md(x.ask || "")}</div>${f ? crumb(f) : ""}`
          : mode === "quiz" && re
            ? `<div class="say"><p>${esc(re.p)}${wait && re.ids ? ` <span class="sec">${tr("Touch it in the drawing or choose here.")}</span>` : ""}</p></div><div class="ops line">${re.op.map((q, n) => `<button data-res="${n}" ${wait ? "" : "disabled"} class="${wait ? "" : n === re.b ? "good" : n === re.d ? "mistake" : ""}">${esc(q)}</button>`).join("")}</div>${f ? crumb(f) : ""}`
            : f
              ? crumb(f)
              : `<p class="step">${tr("Choose a core and press Read or Write.")}</p>`;
    const nav = `<button data-x="back" ${i < 2 ? "disabled" : ""}>${tr("Back")}</button><button class="p" data-x="next">${tr("Next step")}</button><span class="sec small">${tr("Step {0} of {1}", i, F.length)}</span>`,
      again = F.length ? `<button data-x="again">${tr("See it again")}</button>` : "";
    $(".pad", el).innerHTML =
      mode === "tour"
        ? `<button data-x="prev" ${at ? "" : "disabled"}>${tr("Back")}</button>${at < tour.length - 1 ? `<button class="p" data-x="on">${tr("Next")}</button>` : `<button class="p" data-mode="${cases.length ? "case" : "quiz"}">${cases.length ? tr("Now, an example") : tr("Now, an exercise")}</button>`}<span class="sec small">${tr("{0} of {1}", at + 1, tour.length)}</span>${again}`
        : mode === "case"
          ? !F.length
            ? `<button class="p" data-x="solve">${tr("Solve it step by step")}</button>`
            : busy
              ? nav
              : `${again}${cas < cases.length - 1 ? `<button class="p" data-x="nextcase">${tr("Next example")}</button>` : `<button class="p" data-mode="quiz">${tr("Now, an exercise")}</button>`}`
          : mode === "quiz"
            ? wait
              ? ""
              : `<button class="p" data-x="challenge">${tr("Another one")}</button>${busy ? "" : again}`
            : busy
              ? nav
              : `${[...Array(N * K)].map((_, c) => `<button data-core="${c}" aria-pressed="${c === sel}" class="${c === sel ? "sel" : ""}">${tr("Core {0}", c)}</button>`).join("")}<span class="gap"></span><button class="p" data-do="0">${tr("Read")}</button><button class="p" data-do="1">${tr("Write")}</button>${again}`;
    if (num && mode !== "tour")
      $(".pad", el).insertAdjacentHTML(
        "beforeend",
        `<span class="sec small" style="width:100%">${tr("Directory: the state and one bit per node, in the order {0}.", [...Array(N)].map((_, q) => N - 1 - q).join(" "))}</span>`,
      );
  }
  /* Three kinds of question: who has the good value, what goes on the bus, and how the directory ends up */
  function challenge() {
    st = end();
    F = [];
    i = 0;
    clearTimeout(timer);
    anim = 1;
    const pick = () => [Math.floor(Math.random() * st.c.length), Math.random() < 0.5 ? 1 : 0];
    if (st.c.every((x) => x === "I")) for (let k = 0; k < 3; k++) st = access(st, ...pick(), o).pop().st;
    let c,
      w,
      q,
      g = 0;
    do {
      [c, w] = pick();
      q = access(st, c, w, o);
    } while (q.length < 2 && g++ < 50);
    const says = (w ? tr("Core {0} wants to write.", c) : tr("Core {0} wants to read.", c)) + " ";
    if (st.c[c] === "I" && Math.random() < 0.6) {
      const mem = "m" + (num ? o.home : 0),
        owner = st.c.indexOf("M"),
        ok = owner >= 0 ? "c" + owner : mem,
        ids = [mem, ...st.c.flatMap((x, k) => (x !== "I" && k !== c ? ["c" + k] : []))];
      while (ids.length < 3) {
        const k = "c" + Math.floor(Math.random() * st.c.length);
        if (!ids.includes(k) && k !== "c" + c) ids.push(k);
      }
      re = {
        c,
        w,
        ids,
        op: ids.map((x) => (x[0] === "m" ? tr("Memory") : tr("Cache {0}", x.slice(1)))),
        b: ids.indexOf(ok),
        p: says + tr("Who has to give it the good value?"),
      };
    } else {
      let ok, op;
      if (num) {
        ok = dir(q[q.length - 1].st);
        const z = new Set([ok]);
        while (z.size < 4) {
          const l = [...Array(N).keys()].filter(() => Math.random() < 0.5),
            e = Math.random() < 0.5 ? "M" : "S";
          if (l.length && (e === "S" || l.length === 1)) z.add(e + " " + bits({ s: l }));
        }
        op = [...z];
      } else {
        op = ["BusRd", "BusRdX", "BusUpgr", tr("Nothing")];
        ok = q[0].cmd || tr("Nothing");
      }
      op = shuffled(op);
      re = {
        c,
        w,
        op,
        b: op.indexOf(ok),
        p: says + (num ? tr("What will the directory look like?") : tr("What does it put on the bus?")),
      };
    }
    sel = c;
    ui();
    G.ask();
  }
  el.onclick = (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    const D = b.dataset,
      x = D.x;
    if (D.mode) return setMode(D.mode);
    if (D.core) {
      sel = +D.core;
      ui();
      return G.ask();
    }
    if (D.do) return run(sel, +D.do);
    if (D.res !== undefined && re?.d == null) return answer(+D.res);
    if (x === "next") step(i + 1);
    else if (x === "back") step(i - 1);
    else if (x === "again") (step(0), step(1));
    else if (x === "clear") {
      fresh();
      ui();
      G.ask();
    } else if (x === "challenge") challenge();
    else if (x === "on" || x === "prev") visit(at + (x === "on" ? 1 : -1));
    else if (x === "solve") run(...go(cases[cas].run));
    else if (x === "nextcase") {
      cas++;
      setMode("case");
    }
  };
  el.onchange = (e) => {
    const D = e.target.dataset,
      v = e.target.value;
    if ("case" in D) {
      cas = +v;
      return setMode("case");
    }
    if ("home" in D) o.home = +v;
    else if ("mesi" in D) o.mesi = e.target.checked;
    else return;
    fresh();
    ui();
    G.ask();
  };
  el.machine = {
    press(c, w) {
      run(c, w);
    },
  };
  el.where = (q) => places[q];
  if (el.dataset.case) {
    cas = +el.dataset.case;
    setMode("case");
  } else setMode(player ? "free" : tour.length ? "tour" : cases.length ? "case" : "free");
}

/* Matrices visited by a piece of code. Each iteration reads some cells and writes one; whoever owns that cell does it.
   A value written before by the same loops has to be waited for. If it belongs to another worker, it also has to travel */
function trace(el, E) {
  const v = {},
    foc = { q: null };
  for (const c of E.controls || []) v[c.id] = c.value;
  const tour = E.tour || [];
  let spots = {},
    marks = [],
    beat = 0,
    S,
    t = 0,
    play = false,
    last = 0,
    quiz = null,
    look = null,
    mode,
    spot = 0,
    goal = null;
  const w = () => {
      const x = { ...v };
      for (const k in E.calc || {}) x[k] = calc(E.calc[k], x);
      return x;
    },
    key = (a, r, c) => a + ":" + r + ":" + c,
    arr = (i) => E.arrays.find((a) => a.id === i),
    name = (k) => {
      const [a, r, c] = k.split(":");
      return arr(a).name + (S.dim[a][0] > 1 ? `[${r}]` : "") + `[${c}]`;
    },
    wn = (p) => (E.worker_name || "P") + p;
  function simulate() {
    const x = w(),
      dim = {},
      its = [],
      by = {},
      msgs = new Map(),
      own = (a, r, c) => calc(arr(a).owner, { ...x, r, c });
    for (const a of E.arrays) dim[a.id] = [calc(a.rows || "1", x), calc(a.cols, x)];
    const inside = (a, r, c) => r >= 0 && c >= 0 && r < dim[a][0] && c < dim[a][1];
    (function nest(k, y) {
      if (k === E.loops.length) {
        const cell = (q) => [q.array, calc(q.row || "0", y), calc(q.col, y)],
          W = cell(E.write),
          it = { n: its.length, y: { ...y }, w: key(...W), p: own(...W), need: [] };
        for (const q of E.reads) {
          const z = cell(q);
          if (inside(...z) && !it.need.some((d) => d.k === key(...z)))
            it.need.push({ k: key(...z), p: own(...z), by: by[key(...z)] });
        }
        by[it.w] = it.n;
        its.push(it);
        return;
      }
      const l = E.loops[k];
      for (let i = calc(l.from, y); i < calc(l.to, y); i += calc(l.step || "1", y)) nest(k + 1, { ...y, [l.var]: i });
    })(0, { ...x });
    for (const it of its)
      for (const d of it.need)
        if (d.p !== it.p) {
          const [a, r, c] = d.k.split(":"),
            g = [
              d.p,
              it.p,
              a,
              d.by == null ? "old" + (r < +it.w.split(":")[1] ? 0 : 1) : calc(E.message || "0", { ...x, r: +r, c: +c }),
            ].join("|");
          if (!msgs.has(g)) msgs.set(g, { from: d.p, to: it.p, cells: new Map(), to_cell: it.w });
          msgs.get(g).cells.set(d.k, d.by);
          d.m = msgs.get(g);
        }
    const P = calc(E.workers, x),
      free = Array(P).fill(0),
      got = Array(P).fill(0),
      L = [...msgs.values()],
      send = (m) => {
        const r = Math.max(0, ...[...m.cells.values()].map((b) => (b == null ? 0 : its[b].e)));
        m.s = Math.max(r, got[m.to]);
        m.e = m.s + calc(E.message_time || "1", { ...x, m: m.cells.size });
        got[m.to] = m.e;
      };
    for (const m of L)
      if ([...m.cells.values()].every((b) => b == null)) {
        send(m);
        free[m.to] = Math.max(free[m.to], m.e);
      }
    const Q = Array.from({ length: P }, (_, p) => its.filter((i) => i.p === p)),
      cost = calc(E.time || "1", x);
    let left = its.length;
    while (left) {
      let best = null;
      for (let p = 0; p < P; p++) {
        const it = Q[p][0];
        if (!it || !it.need.every((d) => (d.m ? d.m.e != null : d.by == null || its[d.by].e != null))) continue;
        const s = Math.max(free[p], ...it.need.map((d) => (d.m ? d.m.e : d.by == null ? 0 : its[d.by].e)));
        if (!best || s < best[0]) best = [s, p, it];
      }
      if (!best) break;
      const [s, p, it] = best;
      it.idle = free[p];
      it.s = s;
      it.e = free[p] = s + cost;
      Q[p].shift();
      left--;
      for (const m of L)
        if (m.e == null && m.from === p && [...m.cells.values()].every((b) => b == null || its[b].e != null)) {
          send(m);
          free[p] = m.e;
        }
    }
    S = {
      x,
      dim,
      its,
      by,
      L,
      P,
      T: Math.max(...its.map((i) => i.e || 0), 0),
      own,
      stuck: left,
      lists: Array.from({ length: P }, (_, p) => its.filter((i) => i.p === p && i.e != null)),
    };
    S.marks = [...new Set([0, ...its.map((i) => i.s), ...L.map((m) => m.s), S.T].filter((n) => n != null))].sort((a, b) => a - b);
    /* The real numbers: what each cell holds before the loop and after its iteration */
    S.has = Array.from({ length: P }, (_, p) => {
      const a = E.arrays.find((a) => its.some((i) => i.p === p && i.w.startsWith(a.id + ":"))) || E.arrays[0],
        R = [],
        Q = [];
      for (let r = 0; r < dim[a.id][0]; r++)
        for (let c = 0; c < dim[a.id][1]; c++)
          if (own(a.id, r, c) === p) {
            if (!R.includes(r)) R.push(r);
            if (!Q.includes(c)) Q.push(c);
          }
      if (!R.length) return "";
      const f = (l) => (l.every((x, i) => !i || x === l[i - 1] + 1) && l.length > 1 ? l[0] + "-" + l.at(-1) : l.join(", "));
      return R.length < dim[a.id][0] ? tr("rows {0}", f(R)) : Q.length < dim[a.id][1] ? tr("columns {0}", f(Q)) : tr("all of it");
    });
    const val = (S.first = {});
    for (const a of E.arrays)
      for (let r = 0; r < dim[a.id][0]; r++)
        for (let c = 0; c < dim[a.id][1]; c++) val[key(a.id, r, c)] = calc(a.init || "mod(r*3+c*5,9)+1", { ...x, r, c });
    const cur = { ...val };
    S.now = {};
    for (const it of its) {
      const y = { ...it.y };
      E.reads.forEach((q, i) => {
        const k = key(q.array, calc(q.row || "0", y), calc(q.col, y));
        it.y["v" + i] = y["v" + i] = cur[k] ?? 0;
      });
      if (E.value) cur[it.w] = S.now[it.w] = calc(E.value, y) + 0;
    }
  }

  const list = (q) => {
    const l = [...q].map((k) => k.split(":")),
      a = l[0][0],
      R = [...new Set(l.map((x) => +x[1]))].sort((x, y) => x - y),
      Q = [...new Set(l.map((x) => +x[2]))].sort((x, y) => x - y),
      n = (z) => (z.length > 1 ? z[0] + "-" + z.at(-1) : z[0]);
    return arr(a).name + (S.dim[a][0] > 1 ? `[${n(R)}]` : "") + `[${n(Q)}]`;
  };
  const doing = (p) => {
      const l = S.lists[p],
        it = l.find((i) => i.e > t + 1e-9);
      return it ? { it, on: it.s <= t + 1e-9 } : null;
    },
    ready = (d) => (d.m ? d.m.e <= t + 1e-9 : d.by == null || S.its[d.by].e <= t + 1e-9);
  /* Square matrices seen from the front, with their numbers. Beside them, the workers and the messages between them */
  function plan(W) {
    const n = E.arrays.length,
      Cm = Math.max(...E.arrays.map((a) => S.dim[a.id][1])),
      Rm = Math.max(...E.arrays.map((a) => S.dim[a.id][0])),
      side = W > 760 && n < 2,
      mw = side ? W * 0.43 : W,
      cell = Math.min(46, (mw - 20) / n / (Cm + 1.7), side ? 46 : 36),
      each = (Cm + 1.7) * cell,
      mh = (Rm + 2) * cell + (side ? 24 : 44),
      x0 = side ? 16 : (W - each * n) / 2;
    const u0 = side ? W - each * n - 40 : W - 20,
      span = (S.P - 1) * 2.6 + 3.5,
      u = Math.min(60, u0 / span, side ? 1e9 : 46),
      ph = (span * u) / 2 + (side ? 84 : 112);
    return {
      cell,
      each,
      x0,
      side,
      H: side ? Math.max(mh + 12, ph + 20) : mh + ph,
      mh,
      u,
      ox: side ? x0 + each * n + 24 + (u0 - span * u) / 2 + 1.75 * u : (W - span * u) / 2 + 1.75 * u,
      oy: side ? Math.max(70, (Math.max(mh, ph) - ph) / 2 + 78) : mh + 78,
    };
  }
  function draw(k) {
    const { g, W, C } = k,
      L = plan(W),
      wr = new Map(S.its.map((i) => [i.w, i])),
      act = S.lists.map((_, p) => (quiz ? null : doing(p))),
      now = new Map(act.filter((a) => a?.on).map((a) => [a.it.w, a])),
      c = L.cell,
      own = (a, r, q) => C.worker[S.own(a, r, q) % 8],
      lit = new Set(),
      unused = new Set(E.arrays.map((a) => a.id).filter((a) => a === E.write.array && !E.reads.some((q) => q.array === a)));
    for (const a of act) if (a?.on) for (const d of a.it.need) lit.add(d.k);
    const A = (p) => p * 2.6,
      I = isometric(k, L.ox, L.oy, L.u);
    I.mesh(-2, Math.ceil(A(S.P - 1)) + 2, -3, 3);
    spots = {};
    const org = {};
    E.arrays.forEach((a, i) => (org[a.id] = [L.x0 + i * L.each + c * 0.95, L.side ? (L.H - L.mh) / 2 + c * 1.35 : c * 1.35]));
    const at = (key) => {
      const [a, r, q] = key.split(":"),
        [x, y] = org[a];
      return [x + (+q + 0.5) * c, y + (+r + 0.5) * c];
    };
    for (const a of E.arrays) {
      const [R, Q] = S.dim[a.id],
        [x, y] = org[a.id];
      k.round(x - 5 + 6, y - 5 + 7, Q * c + 10, R * c + 10, 8, "#0b1d26", null, 0, 0.2);
      k.round(x - 5, y - 5, Q * c + 10, R * c + 10, 8, C.chip, C.rim);
      k.text(a.name, x - c * 0.5, y - c * 0.72, Math.max(13, c * 0.42), C.ink, { bold: 750 });
      for (let q = 0; q < Q; q++) k.text(q, x + (q + 0.5) * c, y - c * 0.42, Math.max(9, c * 0.26), C.soft);
      if (R > 1) for (let r = 0; r < R; r++) k.text(r, x - c * 0.42, y + (r + 0.5) * c, Math.max(9, c * 0.26), C.soft);
      for (let r = 0; r < R; r++)
        for (let q = 0; q < Q; q++) {
          const id = key(a.id, r, q),
            it = wr.get(id),
            done = it && it.e <= t + 1e-9,
            n = now.has(id),
            plain = !it || done,
            X = x + q * c,
            Y = y + r * c,
            col1 = own(a.id, r, q),
            tg = quiz?.it.w === id,
            pk = quiz && !quiz.done && quiz.pick.has(id),
            sent = S.L.some((m) => m.s <= t && m.e > t && m.cells.has(id));
          k.round(X + 1.5, Y + 1.5, c - 3, c - 3, 4, C.cell);
          const p = k.round(
            X + 1.5,
            Y + 1.5,
            c - 3,
            c - 3,
            4,
            col1,
            null,
            0,
            n ? 1 : done ? 0.92 : E.arrays.length > 1 && !it && !S.its.some((i) => i.w.startsWith(a.id + ":")) ? 0.55 : 0.26,
          );
          k.hit(id, p);
          const strong = n || done,
            v = done ? S.now[id] : unused.has(a.id) ? null : S.first[id];
          k.text(tg ? "?" : v == null ? "" : num(v), X + c / 2, Y + c / 2 + 0.5, Math.max(8, c * 0.36), strong ? "#fff" : C.ink, {
            bold: n || lit.has(id) ? 750 : 600,
          });
          if (n || tg || pk || look === id || sent)
            k.round(X + 1.5, Y + 1.5, c - 3, c - 3, 4, null, tg || sent ? C.moving : pk ? C.data : n ? C.ink : C.ink, 3);
        }
      /* Thick lines where the worker changes */
      g.globalAlpha = 1;
      g.fillStyle = C.chip;
      for (let r = 1; r < R; r++)
        if (S.own(a.id, r, 0) !== S.own(a.id, r - 1, 0)) g.fillRect(x - 4, y + r * c - 2.5, Q * c + 8, 5);
      for (let q = 1; q < Q; q++)
        if (S.own(a.id, 0, q) !== S.own(a.id, 0, q - 1)) g.fillRect(x + q * c - 2.5, y - 4, 5, R * c + 8);
    }
    const arrow = (p, q, cc, dash) => {
      const dx = q[0] - p[0],
        dy = q[1] - p[1],
        l = Math.hypot(dx, dy) || 1,
        s = c * 0.3,
        P = [p[0] + (dx / l) * s, p[1] + (dy / l) * s],
        Q = [q[0] - (dx / l) * s * 1.1, q[1] - (dy / l) * s * 1.1],
        m = [(P[0] + Q[0]) / 2 - (dy / l) * Math.min(22, l * 0.18), (P[1] + Q[1]) / 2 + (dx / l) * Math.min(22, l * 0.18)],
        t = Math.atan2(Q[1] - m[1], Q[0] - m[0]),
        n = Math.max(7, c * 0.2);
      for (const [w, z] of [
        [6, C.chip],
        [3, cc],
      ]) {
        g.globalAlpha = 1;
        g.strokeStyle = g.fillStyle = z;
        g.lineWidth = w;
        g.lineCap = "round";
        g.setLineDash(w === 3 ? dash : []);
        g.beginPath();
        g.moveTo(...P);
        g.quadraticCurveTo(...m, ...Q);
        g.stroke();
        g.setLineDash([]);
      }
      g.beginPath();
      g.moveTo(Q[0] + Math.cos(t) * 3, Q[1] + Math.sin(t) * 3);
      g.lineTo(Q[0] - Math.cos(t - 0.55) * n, Q[1] - Math.sin(t - 0.55) * n);
      g.lineTo(Q[0] - Math.cos(t + 0.55) * n, Q[1] - Math.sin(t + 0.55) * n);
      g.fill();
    };
    /* Between two matrices a frame says it better than an arrow over the numbers */
    const link = (from, to, ok) => {
      const cc = ok ? C.good : C.moving;
      if (from.split(":")[0] === to.split(":")[0]) return arrow(at(from), at(to), cc, ok ? [] : [5, 6]);
      const [x, y] = at(from);
      k.round(x - c / 2 + 1, y - c / 2 + 1, c - 2, c - 2, 4, null, cc, 3.5);
    };
    if (!quiz)
      for (const a of act) {
        if (!a || (!a.on && t < a.it.idle)) continue;
        for (const d of a.it.need) {
          if (d.k === a.it.w) continue;
          const ok = ready(d);
          if (!a.on && ok) continue;
          link(d.k, a.it.w, ok);
        }
      }
    for (const a of E.arrays) {
      const [R, Q] = S.dim[a.id];
      spots[a.id] = [org[a.id][0] + (Q * c) / 2, org[a.id][1] + (R * c) / 2];
      for (let r = 0; r < R; r++)
        for (let q = 0; q < Q; q++) {
          const id = key(a.id, r, q);
          spots[id] = at(id);
        }
    }
    for (let p = 0; p < S.P; p++) spots["P" + p] = I.p(p * 2.6, 0, 0.5);
    spots.workers = I.p((S.P - 1) * 1.3, 0, 0.4);
    for (const q of marks) {
      const [x, y] = at(q),
        w = 2 + 1.6 * Math.sin(beat * 4);
      k.round(x - c / 2 - w, y - c / 2 - w, c + 2 * w, c + 2 * w, 6, null, C.data, 3.5);
    }
    /* The correction: a tick on what was right, a cross on what was not read, and a dashed frame on what was missed */
    if (quiz?.done) {
      const need = new Set(quiz.it.need.map((d) => d.k).filter((q) => q !== quiz.it.w));
      for (const q of new Set([...need, ...quiz.pick])) {
        const [x, y] = at(q),
          yes = need.has(q),
          got = quiz.pick.has(q),
          cc = !yes ? C.alarm : got ? C.good : C.data;
        g.globalAlpha = 1;
        g.strokeStyle = cc;
        g.lineWidth = 3.5;
        g.setLineDash(yes && !got ? [5, 4] : []);
        g.beginPath();
        g.roundRect(x - c / 2 + 1.5, y - c / 2 + 1.5, c - 3, c - 3, 4);
        g.stroke();
        g.setLineDash([]);
        g.fillStyle = cc;
        g.beginPath();
        g.arc(x + c / 2 - 3, y - c / 2 + 3, Math.max(7, c * 0.21), 0, 7);
        g.fill();
        k.text(!yes ? "✕" : got ? "✓" : "!", x + c / 2 - 3, y - c / 2 + 3.5, Math.max(9, c * 0.27), "#fff", { bold: 800 });
      }
    }
    /* Workers: one block each, with what it owns and the copies it has received */
    const u = L.u,
      pairs = new Set(S.L.map((m) => m.from + "|" + m.to)),
      size = Math.max(10.5, Math.min(14, u * 0.27 + 1)),
      lane = (f, g2) => {
        const d = f < g2 ? 1.4 : -1.4,
          e = Math.sign(d) * 0.74;
        return [
          [A(f), e],
          [A(f), d],
          [A(g2), d],
          [A(g2), e],
        ];
      };
    for (const q of pairs) {
      const [f, g2] = q.split("|").map(Number);
      I.cable(lane(f, g2), C.via, 4, { tip: 0 });
    }
    const flying = S.L.filter((m) => m.s != null && m.s <= t && m.e > t && !quiz);
    for (const m of flying) I.cable(lane(m.from, m.to), C.moving, 5);
    for (let p = 0; p < S.P; p++) {
      const got = S.L.filter((m) => m.to === p && m.e <= t + 1e-9);
      I.block(A(p), 0, 0.74, 0, 1.02, C.worker[p % 8], { shadow: 1, rows: [S.has[p], ...copies(got)] });
    }
    for (let p = 0; p < S.P; p++) {
      const [x, y] = I.p(A(p), 0, 1.02 + 0.37),
        a = act[p],
        h = size * 2 + 11;
      k.chip(x, y - h - 3, wn(p), quiz ? 0 : status(p, 1), { size, subInk: a?.on ? C.good : a ? C.moving : C.soft });
    }
    for (const m of flying) {
      const q = along(lane(m.from, m.to), ease((t - m.s) / (m.e - m.s || 1))),
        l = Math.min(8, m.cells.size);
      for (let j = 0; j < l; j++) I.block(q[0] + (j - (l - 1) / 2) * 0.2, q[1], 0.09, 0.25, 0.43, C.worker[m.from % 8]);
      const [x, y] = I.p(q[0], q[1], 0.8);
      k.chip(x, y - 18, list(m.cells.keys()), 0, { bg: C.moving, ink: "#fff", size });
    }
  }
  /* One row for each neighbour that has sent something, in the colour of its owner */
  const copies = (got) => {
    const l = [...new Set(got.map((m) => m.from))].map((f) => {
      const q = got.filter((m) => m.from === f).flatMap((m) => [...m.cells.keys()]);
      return [tr("copy: {0}", list(q.filter((x) => x.split(":")[0] === q[0].split(":")[0]))), palette().worker[f % 8]];
    });
    return l.length ? l : [""];
  };
  function status(p, short) {
    const a = doing(p);
    if (!a) return tr("Finished");
    const n = name(a.it.w),
      out = S.L.find((m) => m.from === p && m.s <= t && m.e > t && m.s > 0);
    if (a.on) return tr("Computes {0}", n);
    if (out) return tr("Sends data to {0}", wn(out.to));
    const inn = S.L.find((m) => m.to === p && m.s <= t && m.e > t);
    if (inn) return tr("Receives from {0}", wn(inn.from));
    const d = a.it.need.find((d) => !ready(d));
    return d ? tr("Waits for {0}", name(d.k)) : tr("Waits");
  }
  const why = (it, d) =>
    d.k === it.w
      ? tr("{0}: its own old value.", name(d.k))
      : d.by == null
        ? d.m
          ? tr("{0}: it uses its first value, but {1} has it. It has to be sent, once, at the start.", name(d.k), wn(d.p))
          : tr("{0}: it already has it.", name(d.k))
        : d.m
          ? tr(
              "{0}: this same loop computes it before, and it belongs to {1}. {2} has to wait until it is computed and sent.",
              name(d.k),
              wn(d.p),
              wn(it.p),
            )
          : tr("{0}: this same loop computes it before, and it is its own. It only has to follow the order.", name(d.k));
  el.classList.add("board", "trace");
  el.innerHTML = boardHtml(E, '<pre class="src"></pre>');
  $(".ctl", el).innerHTML = (E.controls || [])
    .map((c) =>
      c.options
        ? `<label>${esc(c.name)} <select data-c="${c.id}">${c.options.map((x, i) => `<option value="${i}" ${i === c.value ? "selected" : ""}>${esc(x)}</option>`).join("")}</select></label>`
        : `<label>${esc(c.name)} <input type="range" data-c="${c.id}" min="${c.min}" max="${c.max}" step="${c.step || 1}" value="${c.value}"><output>${num(c.value)}</output></label>`,
    )
    .join("");
  const G = stage($("canvas", el), {
    height: (W) => plan(W).H,
    draw,
    pick: (k) => {
      if (quiz) {
        if (!quiz.done && k !== quiz.it.w) {
          quiz.pick.has(k) ? quiz.pick.delete(k) : quiz.pick.add(k);
          ui();
        }
      } else {
        look = look === k ? null : k;
        ui();
      }
      G.ask();
    },
  });
  const sum = (it) =>
    E.value && E.formula ? E.formula.replace(/\{(\d)\}/g, (_, i) => num(it.y["v" + i])) + " = " + num(S.now[it.w]) : "";
  function ui() {
    const it = quiz
        ? quiz.it
        : look && S.by[look] != null
          ? S.its[S.by[look]]
          : S.lists.map((_, p) => doing(p)).find((x) => x?.on)?.it,
      sub = it ? E.loops.map((l) => l.var + " = " + it.y[l.var]).join(", ") : "";
    $(".tabs", el).innerHTML = tabsHtml(
      [...(tour.length ? [["tour", tr("Theory")]] : []), ["run", tr("Example")], ["quiz", tr("Exercise")]],
      mode,
    );
    $(".ctl", el).hidden = mode !== "run";
    $(".src", el).innerHTML =
      E.code
        .split("\n")
        .map((l, i) => `<span class="${i + 1 === E.line ? "hot" : ""}">${esc(l)}</span>`)
        .join("\n") + (sub ? `<i>${esc(sub)}</i>` : "");
    const calcd = it && !quiz && sum(it) ? `<p class="step"><strong>${esc(name(it.w))}</strong> = ${esc(sum(it))}</p>` : "",
      seen = look && S.by[look] != null;
    $(".now", el).innerHTML = S.stuck
      ? `<div class="av bad">${tr("With this split they wait for each other and it never ends.")}</div>`
      : quiz
        ? `<div class="say"><p>${tr("{0} is going to compute {1}. Touch the other cells it reads.", `<strong>${esc(wn(quiz.it.p))}</strong>`, `<strong>${esc(name(quiz.it.w))}</strong>`)}</p></div>${
            quiz.done
              ? `<div class="av ${quiz.ok ? "ok" : "bad"}"><strong>${quiz.ok ? tr("Correct") : tr("Not quite")}</strong><p style="margin:4px 0">${tr("Put {0} in the code. It reads:", `<strong>${esc(sub)}</strong>`)}</p><ul>${E.reads
                  .map((r) => [r, key(r.array, calc(r.row || "0", quiz.it.y), calc(r.col, quiz.it.y))])
                  .filter(([, q]) => quiz.it.need.some((d) => d.k === q))
                  .map(([r, q]) => {
                    const d = quiz.it.need.find((d) => d.k === q),
                      own = q === quiz.it.w;
                    return `<li><b class="mk ${own || quiz.pick.has(q) ? "y" : "m"}">${own || quiz.pick.has(q) ? "✓" : "!"}</b> <code>${esc(arr(r.array).name + (S.dim[r.array][0] > 1 ? `[${r.row}]` : "") + `[${r.col}]`)}</code> → <strong>${esc(name(q))}</strong>. ${own ? tr("It is the cell itself, with its old value.") : (quiz.pick.has(q) ? "" : tr("You missed it.") + " ") + (S.own(...q.split(":").map((x, n) => (n ? +x : x))) === quiz.it.p ? tr("It belongs to {0} itself.", esc(wn(quiz.it.p))) : tr("It belongs to {0}, so it has to be sent.", esc(wn(d.p))))}</li>`;
                  })
                  .join("")}${[...quiz.pick]
                  .filter((q) => !quiz.it.need.some((d) => d.k === q))
                  .map(
                    (q) =>
                      `<li><b class="mk n">✕</b> <strong>${esc(name(q))}</strong>. ${tr("The code does not read it in this step.")}</li>`,
                  )
                  .join("")}</ul></div>`
              : `<div class="chips">${quiz.near.map((k) => `<button data-k3="${k}" aria-pressed="${quiz.pick.has(k)}" class="${quiz.pick.has(k) ? "sel" : ""}">${esc(name(k))}</button>`).join("")}</div>`
          }`
        : `${mode === "tour" ? `<div class="say">${md(tour[spot].say)}</div>` : seen ? "" : E.help ? `<div class="say">${md(E.help)}</div>` : ""}${seen ? `<div class="av ac"><strong>${tr("{0} is computed by {1}, at time {2}.", esc(name(look)), esc(wn(it.p)), num(it.s))}</strong><ul>${it.need.map((d) => `<li>${esc(why(it, d))}</li>`).join("")}</ul></div>` : calcd || `<p class="step"></p>`}`;
    const clock = `<span class="sec small">${t >= S.T - 1e-9 ? tr("It ends at time {0}", num(S.T)) : tr("Time {0}", num(t))}</span>`,
      key2 = `<span class="sec small key"><b class="g"></b>${tr("it has the data")} <b class="r"></b>${tr("it is still waiting for it")}. ${tr("Touch any cell to see what it needs.")}</span>`;
    if (mode === "run" && $("[data-t]", el)) {
      const T = $("[data-t]", el);
      T.max = S.T;
      T.value = t;
      $('[data-x="play"]', el).textContent = play ? tr("Pause") : tr("Play");
      $(".clock", el).innerHTML = clock;
    } else
      $(".pad", el).innerHTML =
        mode === "run"
          ? `<button data-x="back">${tr("Back")}</button><button class="p" data-x="next">${tr("Next step")}</button><button data-x="play">${tr("Play")}</button><input type="range" data-t min="0" max="${S.T}" value="${t}" step="any" aria-label="${esc(tr("Time"))}"><span class="clock">${clock}</span>${key2}`
          : mode === "tour"
            ? `<button data-x="prev" ${spot ? "" : "disabled"}>${tr("Back")}</button>${spot < tour.length - 1 ? `<button class="p" data-x="on">${tr("Next")}</button>` : `<button class="p" data-mode="quiz">${tr("Now, an exercise")}</button>`}<span class="sec small">${tr("{0} of {1}", spot + 1, tour.length)}</span>${clock}${key2}`
            : quiz?.done
              ? `<button class="p" data-x="more">${tr("Another one")}</button>`
              : `<button class="p" data-x="check3">${tr("Check")}</button>`;
  }
  function ask() {
    play = false;
    look = goal = null;
    const l = S.its.filter((i) => i.need.some((d) => d.k !== i.w)),
      far = l.filter((i) => i.need.some((d) => d.m)),
      it = az(far.length && Math.random() < 0.65 ? far : l),
      [a, r, c] = it.w.split(":"),
      near = new Set(it.need.map((d) => d.k).filter((k) => k !== it.w));
    for (const b of shuffled(
      E.arrays.flatMap((q) =>
        [
          [0, 1],
          [1, 0],
          [0, -1],
          [-1, 0],
          [1, 1],
          [-1, -1],
          [0, 0],
        ].map((d) => [q.id, +r + d[0], +c + d[1]]),
      ),
    )) {
      const k = key(...b);
      if (near.size < 6 && b[1] >= 0 && b[2] >= 0 && b[1] < S.dim[b[0]][0] && b[2] < S.dim[b[0]][1] && k !== it.w) near.add(k);
    }
    t = it.s;
    quiz = { it, pick: new Set(), near: [...near].sort(), done: false };
    ui();
    G.ask();
  }
  /* Play until the end, or until the moment this step of the explanation talks about */
  function loop(now) {
    if (!play || !el.isConnected) return;
    const stop = goal ?? S.T;
    t = Math.min(
      stop,
      t +
        Math.min(0.05, (now - (last || now)) / 1000) *
          (goal != null ? Math.max(3, (goal - (S.from || 0)) / 3) : Math.max(1.6, S.T / 28)),
    );
    last = now;
    if (t >= stop) play = false;
    ui();
    G.ask();
    if (play) requestAnimationFrame(loop);
  }
  const start = () => {
    play = true;
    last = 0;
    requestAnimationFrame(loop);
  };
  function visit(n, back) {
    spot = n;
    look = null;
    const q = tour[n];
    for (const k in q.set || {}) {
      v[k] = q.set[k];
      const c = $(`[data-c="${k}"]`, el);
      c.value = q.set[k];
      if (c.nextElementSibling) c.nextElementSibling.textContent = num(q.set[k]);
    }
    if (q.set) simulate();
    goal = Math.min(S.T, q.t || 0);
    if (back || still() || t > goal || !n) {
      t = still() || back ? goal : Math.min(t, goal);
      if (!n) t = goal;
    }
    play = false;
    S.from = t;
    if (t < goal) start();
    ui();
    G.ask();
  }
  function setMode(m) {
    mode = m;
    quiz = look = goal = null;
    play = false;
    $(".pad", el).innerHTML = "";
    if (m === "quiz") return ask();
    if (m === "tour") {
      t = 0;
      return visit(0);
    }
    t = 0;
    ui();
    G.ask();
  }
  el.onclick = (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    const x = b.dataset.x,
      k = b.dataset.k3;
    if (b.dataset.mode) return setMode(b.dataset.mode);
    if (k) {
      quiz.pick.has(k) ? quiz.pick.delete(k) : quiz.pick.add(k);
      ui();
      $(`[data-k3="${k}"]`, el).focus();
      return G.ask();
    }
    if (x === "on" || x === "prev") return visit(spot + (x === "on" ? 1 : -1), x === "prev");
    if (x === "more") return ask();
    if (x === "next") {
      play = false;
      t = S.marks.find((m) => m > t + 1e-9) ?? S.T;
    } else if (x === "back") {
      play = false;
      t = S.marks.filter((m) => m < t - 1e-9).pop() ?? 0;
    } else if (x === "play") {
      goal = null;
      if (play) play = false;
      else {
        if (t >= S.T) t = 0;
        start();
      }
    } else if (x === "check3") {
      if (!quiz.pick.size) return toast(tr("Touch at least one cell"));
      const n = quiz.it.need.map((d) => d.k).filter((k) => k !== quiz.it.w);
      quiz.done = true;
      quiz.ok = n.every((k) => quiz.pick.has(k)) && [...quiz.pick].every((k) => n.includes(k));
      tell({
        do: "drawing",
        title: E.title + ". " + name(quiz.it.w),
        given: [...quiz.pick].map(name).join(", "),
        right: n.map(name).join(", "),
        good: quiz.ok,
      });
      sign(E.confusion, quiz.ok, E.title);
    } else return;
    ui();
    G.ask();
  };
  el.oninput = (e) => {
    const D = e.target.dataset;
    if ("t" in D) {
      t = +e.target.value;
      play = false;
      ui();
      return G.ask();
    }
    if (!D.c) return;
    v[D.c] = +e.target.value;
    const x = e.target.nextElementSibling;
    if (x) x.textContent = num(v[D.c]);
    simulate();
    t = 0;
    quiz = look = goal = null;
    play = false;
    ui();
    G.ask();
  };
  el.trace = {
    get S() {
      return S;
    },
    at(x) {
      t = x;
      ui();
      G.paint();
    },
    seek(x, m = [], b = 0) {
      t = Math.min(S.T, x);
      marks = m;
      beat = b;
      play = false;
      G.paint();
    },
  };
  el.where = (q) => spots[q];
  if (el.dataset.set) Object.assign(v, JSON.parse(el.dataset.set));
  simulate();
  for (const k in v) {
    const c = $(`[data-c="${k}"]`, el);
    if (c) {
      c.value = v[k];
      if (c.nextElementSibling) c.nextElementSibling.textContent = num(v[k]);
    }
  }
  setMode(el.dataset.set || !tour.length || el.closest(".player") ? "run" : "tour");
}
/* Scenes described with data: fields, forces, moving bodies, curves and surfaces, in 3D or flat. x = right, y = away, z = up */
function scene(el, E) {
  const v = {},
    R = E.size || 3,
    flat = !!E.flat,
    items = E.items,
    bodies = items.filter((m) => m.kind === "body");
  let ya = flat ? 0 : (E.yaw ?? -0.6),
    tilt = flat ? 0 : (E.pitch ?? 0.32),
    t = 0,
    play = !matchMedia("(prefers-reduced-motion:reduce)").matches,
    flow = 0,
    last = 0,
    raf = 0,
    seen = true,
    cache = new Map(),
    B = {},
    shownAt = 0;
  for (const c of E.controls || []) v[c.id] = c.value;
  const isDyn = (s, names) =>
      new RegExp(
        "\\b(" +
          ["t", ...bodies.flatMap((b) => ["x", "y", "z", "vx", "vy", "vz"].map((k) => b.id + k)), ...names].join("|") +
          ")\\b",
      ).test(s),
    dynCalc = [];
  for (const k in E.calc || {}) if (isDyn(E.calc[k], dynCalc)) dynCalc.push(k);
  const dyn = new Map(items.map((m) => [m, m.kind !== "body" && isDyn(JSON.stringify({ ...m, kind: 0, text: 0 }), dynCalc)])),
    moves = bodies.length || items.some((m) => dyn.get(m) || m.kind === "field") || dynCalc.length;
  el.innerHTML = `<h3>${esc(E.title)}</h3>${E.help ? `<p class="sec small">${esc(E.help)}</p>` : ""}<div class="ctl">${(E.controls || []).map((c) => (c.options ? `<label>${esc(c.name)} <select data-c="${c.id}">${c.options.map((o, i) => `<option value="${i}" ${i === c.value ? "selected" : ""}>${esc(o)}</option>`).join("")}</select></label>` : `<label>${esc(c.name)} <input type="range" data-c="${c.id}" min="${c.min}" max="${c.max}" step="${c.step || 1}" value="${c.value}"><output>${num(c.value)}</output></label>`)).join("")}</div><canvas tabindex="0" role="img" aria-label="${esc(E.title)}. ${flat ? "" : esc(tr("3D scene. Rotate it with the arrow keys"))}" ${flat ? 'style="cursor:default"' : ""}></canvas><div class="row" style="margin-top:10px">${moves ? `<button data-play></button>` : ""}${bodies.length ? `<button data-again>${tr("Start again")}</button>` : ""}<div class="legend" style="margin:0"></div></div>`;
  const cv = $("canvas", el),
    g = cv.getContext("2d"),
    leg = $(".legend", el),
    vec = (a, w) => a.map((e) => calc(e, w));
  const base = () => {
    const w = { ...v, t };
    for (const k in E.calc || {}) if (!dynCalc.includes(k)) w[k] = calc(E.calc[k], w);
    return w;
  };
  const env = () => {
    const w = base();
    for (const b of bodies) ["x", "y", "z", "vx", "vy", "vz"].forEach((k, i) => (w[b.id + k] = B[b.id].s[i]));
    for (const k of dynCalc) w[k] = calc(E.calc[k], w);
    return w;
  };
  const restart = () => {
    t = 0;
    cache.clear();
    const w = base();
    for (const b of bodies) B[b.id] = { s: [...vec(b.start, w), ...vec(b.velocity || ["0", "0", "0"], w)], trail: [], end: 0 };
  };
  function move(b, dt) {
    const o = B[b.id],
      w = base(),
      K = ["x", "y", "z", "vx", "vy", "vz"],
      f = (s) => {
        K.forEach((k, i) => (w[k] = s[i]));
        return [s[3], s[4], s[5], ...vec(b.acceleration || ["0", "0", "0"], w)];
      },
      add = (s, d, h) => s.map((x, i) => x + d[i] * h);
    if (o.end) {
      o.end += dt;
      if (o.end > 1.2) {
        const w0 = base();
        o.s = [...vec(b.start, w0), ...vec(b.velocity || ["0", "0", "0"], w0)];
        o.trail = [];
        o.end = 0;
      }
      return;
    }
    for (let n = 0; n < 4; n++) {
      const h = dt / 4,
        a = f(o.s),
        p = f(add(o.s, a, h / 2)),
        c = f(add(o.s, p, h / 2)),
        d = f(add(o.s, c, h));
      o.s = o.s.map((x, i) => x + (h / 6) * (a[i] + 2 * p[i] + 2 * c[i] + d[i]));
    }
    if (b.trail) {
      o.trail.push(o.s.slice(0, 3));
      if (o.trail.length > b.trail) o.trail.shift();
    }
    f(o.s);
    if ((b.until && calc(b.until, w)) || o.s.some((x) => !Number.isFinite(x))) o.end = 0.001;
  }
  /* Field lines: follow the field from each seed, both ways */
  function lines(m, w) {
    const L = [],
      h = R / 45,
      F = (q) => {
        w.x = q[0];
        w.y = q[1];
        w.z = q[2];
        const f = vec(m.vector, w),
          n = Math.hypot(...f);
        return n > 1e-9 && n < (m.max || 1e4) ? f.map((x) => x / n) : null;
      };
    for (let p = 0, n = calc(m.repeat, w); p < n; p++) {
      w.p = p;
      const s = vec(m.seed, w);
      let closed = false;
      const go = (d) => {
        const o = [];
        let q = s;
        for (let k = 0; k < 420; k++) {
          const a = F(q);
          if (!a) break;
          const b = F(q.map((x, i) => x + ((a[i] * h) / 2) * d));
          if (!b) break;
          q = q.map((x, i) => x + b[i] * h * d);
          if (Math.hypot(...q) > R * 1.7) break;
          o.push(q);
          if (k > 8 && Math.hypot(...q.map((x, i) => x - s[i])) < h * 0.7) {
            closed = true;
            break;
          }
        }
        return o;
      };
      const a = go(1),
        b = closed ? [] : go(-1);
      L.push([...b.reverse(), s, ...a]);
    }
    return L;
  }
  const box = (c, s, a) => {
    const [x, y, z] = s.map((q) => q / 2),
      co = Math.cos(a),
      si = Math.sin(a),
      V = [];
    for (const i of [-1, 1])
      for (const j of [-1, 1])
        for (const k of [-1, 1]) V.push([c[0] + i * x * co - k * z * si, c[1] + j * y, c[2] + i * x * si + k * z * co]);
    return [
      [0, 1, 3, 2],
      [4, 5, 7, 6],
      [0, 1, 5, 4],
      [2, 3, 7, 6],
      [0, 2, 6, 4],
      [1, 3, 7, 5],
    ].map((f) => f.map((i) => V[i]));
  };
  /* Each item becomes simple shapes */
  function shapes(m, w) {
    const O = [],
      c = (x) => calc(m.color ?? "0", x);
    if (m.kind === "field") return lines(m, w).map((q) => ({ k: "flow", q, c: calc(m.color ?? "0", w) }));
    if (m.kind === "surface") {
      const n = m.n || 30,
        [a, b] = vec(m.range || [-R, R], w),
        V = [];
      for (let i = 0; i <= n; i++)
        for (let j = 0; j <= n; j++) {
          w.x = a + ((b - a) * i) / n;
          w.y = a + ((b - a) * j) / n;
          V.push([w.x, w.y, calc(m.z, w)]);
        }
      for (let i = 0; i < n; i++)
        for (let j = 0; j < n; j++) {
          const k = i * (n + 1) + j,
            q = [V[k], V[k + 1], V[k + n + 2], V[k + n + 1]];
          O.push({
            k: "face",
            q,
            c: c(w),
            a: 0.95,
            s: Math.max(-0.35, Math.min(0.35, (q[2][2] - q[0][2]) * 0.9 + (q[0][2] + q[2][2]) * 0.22)),
            thin: 1,
          });
        }
      return O;
    }
    for (let p = 0, n = calc(m.repeat ?? "1", w); p < n; p++) {
      w.p = p;
      if (m.only && !calc(m.only, w)) continue;
      if (m.kind === "arrow") {
        const a = vec(m.from, w);
        O.push({
          k: "arrow",
          q: [a, m.to ? vec(m.to, w) : vec(m.vector, w).map((x, i) => x + a[i])],
          c: c(w),
          t: m.text,
          l: m.width || 4,
        });
      } else if (m.kind === "ball") O.push({ k: "ball", q: [vec(m.at, w)], r: calc(m.r ?? ".15", w), c: c(w), t: m.text });
      else if (m.kind === "box")
        box(vec(m.at, w), vec(m.size, w), calc(m.tilt ?? "0", w)).forEach((q, i) =>
          O.push({ k: "face", q, c: c(w), s: [-0.12, -0.12, 0.05, -0.2, -0.25, 0.12][i] }),
        );
      else if (m.kind === "face") O.push({ k: "face", q: m.points.map((x) => vec(x, w)), c: c(w), a: m.alpha ?? 1, s: 0 });
      else if (m.kind === "curve") {
        const N = m.n || 80,
          [a, b] = vec(m.range, w),
          q = [];
        for (let i = 0; i <= N; i++) {
          w.s = a + ((b - a) * i) / N;
          q.push(vec(m.at, w));
        }
        O.push({ k: "line", q, c: c(w), l: m.width || 3 });
      } else if (m.kind === "text") O.push({ k: "text", q: [vec(m.at, w)], t: m.text });
    }
    return O;
  }
  function paint() {
    const D = devicePixelRatio || 1,
      W = cv.clientWidth,
      H = cv.clientHeight,
      st = getComputedStyle(document.documentElement),
      tx = st.getPropertyValue("--tx").trim(),
      bg = st.getPropertyValue("--cod").trim();
    if (!W) return;
    if (cv.width !== Math.round(W * D) || cv.height !== Math.round(H * D)) {
      cv.width = Math.round(W * D);
      cv.height = Math.round(H * D);
    }
    g.setTransform(D, 0, 0, D, 0, 0);
    g.clearRect(0, 0, W, H);
    const co = Math.cos(ya),
      si = Math.sin(ya),
      cp = Math.cos(tilt),
      sp = Math.sin(tilt),
      b = Math.min(W, H * 1.25) / (R * 2.3),
      pr = ([x, y, z]) => {
        const X = x * co - y * si,
          Y = x * si + y * co,
          d = Y * cp - z * sp,
          e = flat ? 1 : (7 * R) / (7 * R + d);
        return [W / 2 + X * e * b, H / 2 - (z * cp + Y * sp) * e * b, d, e];
      },
      w = env(),
      S = [];
    for (const m of items)
      if (m.kind !== "body") {
        let o = cache.get(m);
        if (!o) {
          o = shapes(m, { ...w });
          if (!dyn.get(m)) cache.set(m, o);
        }
        S.push(...o);
      }
    for (const m of bodies) {
      const o = B[m.id],
        c = calc(m.color ?? "1", w);
      if (o.trail.length > 1) S.push({ k: "line", q: o.trail, c, l: 3, fade: 1 });
      if (m.r !== "0") S.push({ k: "ball", q: [o.s.slice(0, 3)], r: calc(m.r ?? ".14", w), c, t: m.text });
    }
    const P = [],
      color = (c) => col(c);
    for (const s of S) {
      const q = s.q.map(pr);
      if (q.some((x) => !Number.isFinite(x[0] + x[1]))) continue;
      if (s.k === "line" || s.k === "flow") {
        for (let i = 1; i < q.length; i++)
          P.push({
            d: (q[i][2] + q[i - 1][2]) / 2,
            f() {
              g.globalAlpha =
                (s.fade ? i / q.length : 1) * (s.k === "flow" ? 0.55 : 1) * Math.max(0.35, Math.min(1, 1 - q[i][2] / (R * 3.2)));
              g.strokeStyle = color(s.c);
              g.lineWidth = (s.l || 2) * q[i][3];
              g.lineCap = "round";
              g.beginPath();
              g.moveTo(q[i - 1][0], q[i - 1][1]);
              g.lineTo(q[i][0], q[i][1]);
              g.stroke();
            },
          });
        if (s.k === "flow")
          for (let i = 2 + Math.floor(flow % 22); i < q.length; i += 22) {
            const A = q[i - 1],
              Z = q[i],
              a = Math.atan2(Z[1] - A[1], Z[0] - A[0]),
              z = 6.5 * Z[3];
            P.push({
              d: Z[2] - 0.02,
              f() {
                g.globalAlpha = Math.max(0.45, Math.min(1, 1 - Z[2] / (R * 3.2)));
                tip(Z[0], Z[1], a, z, color(s.c));
              },
            });
          }
      } else if (s.k === "face")
        P.push({
          d: q.reduce((a, x) => a + x[2], 0) / q.length,
          f() {
            g.globalAlpha = s.a ?? 1;
            g.beginPath();
            q.forEach((x, i) => (i ? g.lineTo(x[0], x[1]) : g.moveTo(x[0], x[1])));
            g.closePath();
            g.fillStyle = color(s.c);
            g.fill();
            if (s.s) {
              g.fillStyle = s.s > 0 ? `rgba(255,255,255,${s.s})` : `rgba(0,0,0,${-s.s})`;
              g.fill();
            }
            g.strokeStyle = s.thin ? "rgba(0,0,0,.12)" : "rgba(0,0,0,.3)";
            g.lineWidth = 0.7;
            g.stroke();
          },
        });
      else if (s.k === "arrow") {
        const [A, Z] = q,
          L = Math.hypot(Z[0] - A[0], Z[1] - A[1]),
          a = Math.atan2(Z[1] - A[1], Z[0] - A[0]),
          z = Math.min(15, L * 0.6) * Z[3];
        if (L < 3) continue;
        P.push({
          d: Math.min(A[2], Z[2]) - 0.3,
          f() {
            g.globalAlpha = 1;
            g.strokeStyle = color(s.c);
            g.lineWidth = s.l;
            g.lineCap = "butt";
            g.beginPath();
            g.moveTo(A[0], A[1]);
            g.lineTo(Z[0] - Math.cos(a) * z * 0.8, Z[1] - Math.sin(a) * z * 0.8);
            g.stroke();
            tip(Z[0], Z[1], a, z, color(s.c));
          },
        });
        if (s.t)
          P.push({
            d: -1e9,
            f() {
              say(
                s.t,
                Z[0] + Math.cos(a) * 16,
                Z[1] + Math.sin(a) * 16 + 5,
                Math.cos(a) > 0.35 ? "left" : Math.cos(a) < -0.35 ? "right" : "center",
              );
            },
          });
      } else if (s.k === "ball") {
        const [x, y, d, e] = q[0],
          z = Math.max(3, s.r * b * e);
        P.push({
          d: d - s.r,
          f() {
            g.globalAlpha = 1;
            g.fillStyle = color(s.c);
            g.beginPath();
            g.arc(x, y, z, 0, 7);
            g.fill();
            const G = g.createRadialGradient(x - z * 0.35, y - z * 0.4, z * 0.1, x, y, z);
            G.addColorStop(0, "rgba(255,255,255,.55)");
            G.addColorStop(0.6, "rgba(255,255,255,0)");
            G.addColorStop(1, "rgba(0,0,0,.25)");
            g.fillStyle = G;
            g.fill();
          },
        });
        if (s.t)
          P.push({
            d: -1e9,
            f() {
              if (z > 8 && s.t.length < 3) {
                g.fillStyle = "#fff";
                g.textAlign = "center";
                g.font = `800 ${z * 1.1}px Figtree,Inter,system-ui,sans-serif`;
                g.fillText(s.t, x, y + z * 0.38);
              } else say(s.t, x, y + z + 17, "center");
            },
          });
      } else if (s.k === "text")
        P.push({
          d: -1e9,
          f() {
            say(s.t, q[0][0], q[0][1], "center");
          },
        });
    }
    function tip(x, y, a, z, c) {
      g.fillStyle = c;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x - Math.cos(a - 0.45) * z * 1.25, y - Math.sin(a - 0.45) * z * 1.25);
      g.lineTo(x - Math.cos(a + 0.45) * z * 1.25, y - Math.sin(a + 0.45) * z * 1.25);
      g.closePath();
      g.fill();
    }
    function say(s, x, y, al) {
      g.globalAlpha = 1;
      g.textAlign = al;
      g.font = "650 14px Figtree,Inter,system-ui,sans-serif";
      const n = g.measureText(s).width,
        l = al === "center" ? n / 2 : al === "right" ? n : 0;
      x = Math.max(l + 4, Math.min(W - (n - l) - 4, x));
      y = Math.max(15, Math.min(H - 5, y));
      g.lineWidth = 5;
      g.lineJoin = "round";
      g.strokeStyle = bg;
      g.strokeText(s, x, y);
      g.fillStyle = tx;
      g.fillText(s, x, y);
    }
    P.sort((a, b) => b.d - a.d).forEach((p) => p.f());
    g.globalAlpha = 1;
    const now = performance.now();
    if (!play || now - shownAt > 120) {
      shownAt = now;
      leg.innerHTML = (E.values || [])
        .map((x) => `<span><strong>${esc(x.text)}:</strong> ${num(calc(x.expr, w))}</span>`)
        .join("");
    }
  }
  function loop(now) {
    raf = 0;
    if (!cv.isConnected) return;
    const dt = Math.min(0.04, (now - (last || now)) / 1000) * (E.speed || 1);
    last = now;
    if (play) {
      t += dt;
      flow += dt * 14;
      for (const b of bodies) move(b, dt);
    }
    paint();
    if (play && moves && seen) raf = requestAnimationFrame(loop);
  }
  const ask = () => {
      if (!raf) {
        last = 0;
        raf = requestAnimationFrame(loop);
      }
    },
    label = () => {
      const b = $("[data-play]", el);
      if (b) b.textContent = play ? tr("Pause") : tr("Play");
    };
  el.oninput = (e) => {
    const k = e.target.dataset.c;
    if (!k) return;
    v[k] = +e.target.value;
    const o = e.target.nextElementSibling;
    if (o) o.textContent = num(v[k]);
    restart();
    ask();
  };
  el.onclick = (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    if ("play" in b.dataset) {
      play = !play;
      label();
    }
    if ("again" in b.dataset) {
      restart();
      play = true;
      label();
    }
    ask();
  };
  if (!flat) {
    let u = null;
    cv.onpointerdown = (e) => {
      u = [e.clientX, e.clientY];
      cv.setPointerCapture(e.pointerId);
    };
    cv.onpointermove = (e) => {
      if (!u) return;
      ya -= (e.clientX - u[0]) * -0.01;
      tilt = Math.max(-1.45, Math.min(1.45, tilt + (e.clientY - u[1]) * 0.01));
      u = [e.clientX, e.clientY];
      ask();
    };
    cv.onpointerup = cv.onpointercancel = () => (u = null);
    cv.onkeydown = (e) => {
      const d = { ArrowLeft: [-0.12, 0], ArrowRight: [0.12, 0], ArrowUp: [0, 0.1], ArrowDown: [0, -0.1] }[e.key];
      if (!d) return;
      e.preventDefault();
      ya += d[0];
      tilt = Math.max(-1.45, Math.min(1.45, tilt + d[1]));
      ask();
    };
  }
  new IntersectionObserver((x) => {
    seen = x[x.length - 1].isIntersecting;
    if (seen) ask();
  }).observe(cv);
  new ResizeObserver(ask).observe(cv);
  el.scene = {
    at(s, yaw = ya) {
      restart();
      ya = yaw;
      play = false;
      label();
      flow = s * 14;
      for (let k = 0; k < s * 60; k++) {
        t += 1 / 60;
        for (const b of bodies) move(b, 1 / 60);
      }
      paint();
      return { t, B };
    },
  };
  restart();
  label();
  paint();
}
/* Short videos: shots with a line of narration over a widget that moves by itself, or over a text or formula */
const shotTime = (s) =>
    Math.max(s.seconds || 0, s.audio ? s.audio[1] + 0.7 : 1.3 + s.say.length / 14, 7 * (s.press || []).length),
  videoLength = (x) => Math.round(x.shots.reduce((a, s) => a + shotTime(s), 0));
let playing = false;
const sound = new Audio();
/* A video is a list of shots over live drawings: a camera, a voice (recorded with scripts/voice.py, or the browser's), subtitles and formulas on top */
function video(el) {
  const X = C.videos.find((x) => x.id === el.dataset.video),
    Q = X.shots,
    syn = window.speechSynthesis,
    recorded = Q.some((s) => s.audio),
    wid = (s) => (s.card ? s.card + (s.lead ? ":lead" : "") : ""),
    all = videoLength(X);
  let i = 0,
    on = false,
    t = 0,
    last = 0,
    spoken = true,
    pressed = 0,
    cur = 0,
    mounted = -1,
    ended = false,
    token = 0,
    beat = 0;
  playing = false;
  syn?.cancel();
  sound.pause();
  el.innerHTML = `<div class="screen"><div class="shot"></div><div class="cap" hidden></div><button class="start" data-play aria-label="${tr("Play")}"><svg viewBox="0 0 24 24"><path d="M5 2l17 10L5 22z"/></svg></button></div><p class="sub" aria-live="polite"></p><div class="cut">${Q.map((s, n) => `<button data-cut="${n}" style="flex-grow:${shotTime(s).toFixed(1)}" aria-label="${n + 1}/${Q.length}"><i><b></b></i></button>`).join("")}</div><div class="row"><button class="p" data-play data-label></button><span class="time sec small"></span><span class="gap"></span>${recorded ? `<button data-mute></button>` : `<label class="small">${tr("Voice")} <select data-voice></select></label>`}<button data-full>${tr("Full screen")}</button></div>`;
  const box = $(".shot", el),
    scr = $(".screen", el),
    cap = $(".cap", el),
    W = () => $(".wid", box),
    set = (id, v) => {
      const c = $(`[data-c="${id}"]`, box);
      if (c && +c.value !== v) {
        c.value = v;
        c.dispatchEvent(new Event("input", { bubbles: true }));
      }
    },
    press = (p) => W().machine?.press(parseInt(p), p.endsWith("w") ? 1 : 0),
    turn = (n) => {
      while (cur < n - 1) {
        $('[data-p="1"]', box).click();
        cur++;
      }
      while (cur > n - 1) {
        $('[data-p="-1"]', box).click();
        cur--;
      }
    };
  /* The camera moves over a drawing that knows where its things are; the rest is only made to fit */
  const fit = () => {
    const w = W(),
      cv = w?.where && $("canvas", w);
    box.classList.toggle("flat", !!cv);
    box.style.zoom = 1;
    if (!cv) {
      const z = Math.min(1.35, scr.clientHeight / box.scrollHeight);
      if (z < 1 || box.classList.contains("words")) box.style.zoom = z;
      return;
    }
    const z = Q[i].zoom,
      at = z && w.where(z.on),
      cw = cv.clientWidth,
      ch = cv.clientHeight,
      k = Math.min(1, scr.clientHeight / (ch || 1)) * (at ? z.by : 1),
      [x, y] = at || [cw / 2, ch / 2];
    const sw = scr.clientWidth,
      over = sw - k * cw,
      left = over > 0 ? over / 2 : Math.max(over, Math.min(0, sw / 2 - k * x));
    cv.style.transform = `translate(${left}px,${scr.clientHeight / 2 - k * y}px) scale(${k})`;
  };
  const seek = (f) => {
    const s = Q[i],
      w = W();
    if (w?.trace && (s.t || s.mark)) {
      const a = s.t || w.at0 || [0, 0];
      w.trace.seek(a[0] + (a[1] - a[0]) * Math.max(0, Math.min(1, (f - 0.04) / 0.86)), s.mark, beat);
      w.at0 = [a[1], a[1]];
    }
  };
  const enter = (s) => {
      for (const k in s.set || {}) set(k, s.set[k]);
      if (s.step) turn(s.step);
    },
    leave = (s) => {
      for (const k in s.to || {}) set(k, s.to[k]);
      (s.press || []).forEach(press);
      if (s.t) W().at0 = [s.t[1], s.t[1]];
    };
  function show(n) {
    const s = Q[n],
      same = mounted === n - 1 && n && s.card && wid(Q[n - 1]) === wid(s);
    i = n;
    t = 0;
    pressed = 0;
    if (!same) {
      cur = 0;
      box.className = "shot" + (s.card ? "" : " words");
      void box.offsetWidth;
      box.classList.add("in");
      if (s.card) {
        box.innerHTML = `<div class="wid" data-wid="${esc(wid(s))}"></div>`;
        widget(box.firstChild);
        let a = n;
        while (a && wid(Q[a - 1]) === wid(s)) a--;
        for (; a < n; a++) {
          enter(Q[a]);
          leave(Q[a]);
        }
      } else box.innerHTML = md(s.show || "");
    }
    enter(s);
    mounted = n;
    const w = W();
    if (w?.trace && !s.t) w.trace.seek((w.at0 || [0, 0])[1], s.mark, 0);
    seek(0);
    cap.hidden = !s.note;
    if (s.note) {
      cap.innerHTML = md(s.note);
      cap.classList.remove("in");
      void cap.offsetWidth;
      cap.classList.add("in");
    }
    $(".sub", el).textContent = s.say;
    fit();
    requestAnimationFrame(fit);
    const cv = !same && w?.where && $("canvas", w);
    if (cv) new ResizeObserver(fit).observe(cv);
    bars();
  }
  const clock = (x) => Math.floor(x / 60) + ":" + String(Math.floor(x % 60)).padStart(2, "0"),
    bars = () => {
      $$(".cut b", el).forEach(
        (b, n) => (b.style.width = (n < i || ended ? 100 : n === i ? Math.min(100, (t / shotTime(Q[i])) * 100) : 0) + "%"),
      );
      const past = Q.slice(0, i).reduce((a, s) => a + shotTime(s), 0) + Math.min(t, shotTime(Q[i]));
      $(".time", el).textContent = clock(ended ? all : past) + " / " + clock(all);
    },
    label = () => {
      $("[data-label]", el).textContent = on ? tr("Pause") : ended ? tr("Watch again") : tr("Play");
      $(".start", el).hidden = on;
      const m = $("[data-mute]", el);
      if (m) m.textContent = S.mute ? tr("Turn sound on") : tr("Turn sound off");
      sound.muted = !!S.mute;
    };
  /* Voices that use the internet are never chosen by default */
  const voices = () =>
      (syn?.getVoices() || [])
        .filter((v) => v.lang.replace("_", "-").toLowerCase().split("-")[0] === LANG.toLowerCase().split("-")[0])
        .sort((a, b) => b.localService - a.localService),
    voice = () => (S.voice === "-" ? null : voices().find((v) => v.voiceURI === S.voice) || voices().find((v) => v.localService));
  const list = () => {
    const w = voice(),
      c = $("[data-voice]", el);
    if (c)
      c.innerHTML =
        `<option value="-">${tr("No voice")}</option>` +
        voices()
          .slice(0, 60)
          .map(
            (v) =>
              `<option value="${esc(v.voiceURI)}" ${v === w ? "selected" : ""}>${esc(v.localService ? v.name : tr("{0} (uses the internet)", v.name))}</option>`,
          )
          .join("");
  };
  function speak() {
    syn?.cancel();
    sound.pause();
    const s = Q[i],
      k = ++token,
      done = () => {
        if (k === token) spoken = true;
      };
    spoken = true;
    if (s.audio) {
      spoken = false;
      sound.src = s.audio[0];
      sound.onended = sound.onerror = done;
      sound.play().catch(done);
      return;
    }
    if (recorded) return;
    const v = voice();
    if (!v) return;
    const u = new SpeechSynthesisUtterance(s.voice || s.say);
    u.voice = v;
    u.lang = v.lang;
    spoken = false;
    u.onend = u.onerror = done;
    syn.speak(u);
  }
  function stop() {
    on = playing = false;
    if (!recorded) token++;
    syn?.cancel();
    sound.pause();
  }
  function start() {
    on = playing = true;
    last = 0;
    if (ended) {
      ended = false;
      mounted = -1;
      show(0);
      speak();
    } else if (t && Q[i].audio) {
      if (!spoken) sound.play().catch(() => (spoken = true));
    } else {
      if (t) {
        mounted = -1;
        show(i);
      }
      speak();
    }
    label();
    requestAnimationFrame(loop);
  }
  function advance(dt) {
    const s = Q[i],
      T = shotTime(s);
    beat += dt;
    t += dt;
    /* The picture follows the voice */ if (
      on &&
      s.audio &&
      !spoken &&
      sound.currentTime &&
      Math.abs(sound.currentTime - t) > 0.15
    )
      t = sound.currentTime;
    const f = Math.min(1, t / T);
    for (const k in s.to || {}) {
      const c = $(`[data-c="${k}"]`, box),
        a = s.set?.[k] ?? (s.from ??= {})[k] ?? (s.from[k] = +c.value),
        st = +c.step || 1,
        e = Math.max(0, Math.min(1, (f - 0.15) / 0.7));
      set(k, +(a + Math.round(((s.to[k] - a) * e) / st) * st).toFixed(6));
      fit();
    }
    seek(f);
    while (s.press && pressed < s.press.length && f >= 0.08 + (pressed / s.press.length) * 0.92) {
      press(s.press[pressed++]);
      fit();
    }
    if (t >= T && (spoken || t > T * 2.5 + 3)) {
      if (i === Q.length - 1) {
        ended = true;
        stop();
        bars();
        label();
        return false;
      }
      show(i + 1);
      if (on) speak();
    }
    bars();
    return true;
  }
  function loop(now) {
    if (!el.isConnected) {
      stop();
      return;
    }
    if (!on) return;
    const dt = Math.min(0.1, (now - (last || now)) / 1000);
    last = now;
    if (advance(dt)) requestAnimationFrame(loop);
  }
  el.onclick = (e) => {
    const b = e.target.closest("button");
    if (!b || b.closest(".shot")) return;
    const D = b.dataset;
    if ("play" in D) {
      if (on) {
        stop();
        label();
      } else start();
    } else if ("mute" in D) {
      S.mute = !S.mute;
      save();
      label();
    } else if (D.cut) {
      ended = false;
      mounted = -1;
      show(+D.cut);
      on ? speak() : label();
    } else if ("full" in D) document.fullscreenElement ? document.exitFullscreen() : el.requestFullscreen?.();
  };
  const pickVoice = $("[data-voice]", el);
  if (pickVoice)
    pickVoice.onchange = (e) => {
      S.voice = e.target.value;
      save();
      if (on) speak();
    };
  if (syn)
    syn.onvoiceschanged = () => {
      if (el.isConnected) list();
    };
  new ResizeObserver(fit).observe(scr);
  el.video = {
    advance,
    show,
    get i() {
      return i;
    },
    get t() {
      return t;
    },
    get on() {
      return on;
    },
  };
  show(0);
  list();
  label();
}
addEventListener("pagehide", () => window.speechSynthesis?.cancel());
/* 3D map */
function graph(cv, focusId) {
  const pan = document.getElementById("pan"),
    N = [],
    E = [],
    shown = { idea: 1, drill: 1, exercise: 1 },
    fib = (i, n) => {
      const y = n < 2 ? 0 : 1 - (2 * (i + 0.5)) / n,
        r = Math.sqrt(1 - y * y),
        a = i * 2.39996;
      return [Math.cos(a) * r, y, Math.sin(a) * r];
    };
  N.push({ k: "root", id: "_", t: C.course, p: [0, 0, 0], r: 17, c: null });
  TOPICS.forEach((t, i) => {
    const u = fib(i, TOPICS.length),
      L = steps(t.id),
      q = u.map((x) => x * 300),
      T = { k: "topic", id: t.id, t: t.name, p: q, r: 15, c: topicColor(t.id), h: L.length && L.every((x) => x.h), tm: t.id };
    N.push(T);
    E.push([N[0], T, 1]);
    const Z = L.map((x, n) => ({ ...x, n })).filter((x) => x.f !== "quiz");
    Z.forEach((x, j) => {
      const v = fib(j, Z.length),
        m = { k: x.f, id: x.id, t: x.t, n: x.n, h: x.h, tm: t.id, c: T.c, r: 7.5, p: q.map((a, d) => a + v[d] * 92) };
      N.push(m);
      E.push([T, m, 1]);
    });
  });
  for (const k of IDEAS)
    for (const e of k.links || []) {
      const a = N.find((n) => n.id === k.id),
        b = N.find((n) => n.id === e);
      if (a && b && !E.some((x) => x[0] === b && x[1] === a)) E.push([a, b, 0]);
    }
  let ya = 0.5,
    pi = 0.28,
    zo = 1,
    ce = [0, 0, 0],
    me = { zo: 1, ce: [0, 0, 0] },
    sel = null,
    spin = !matchMedia("(prefers-reduced-motion:reduce)").matches,
    frame = 0,
    pos = new Map(),
    dn = new Map(),
    moved = 0,
    pz = 0;
  const g = cv.getContext("2d");
  {
    /* Start from the angle where topics overlap the least */ let m = -1;
    const t = N.filter((n) => n.k !== "exercise" && n.k !== "drill" && n.k !== "idea");
    for (let a = 0; a < 6.28; a += 0.1) {
      const q = t.map(({ p: [x, y, z] }) => [
        x * Math.cos(a) - z * Math.sin(a),
        y * Math.cos(pi) - (x * Math.sin(a) + z * Math.cos(a)) * Math.sin(pi),
      ]);
      let d = 1e9;
      q.forEach((u, i) => q.slice(i + 1).forEach((v) => (d = Math.min(d, Math.hypot(u[0] - v[0], u[1] - v[1])))));
      if (d > m) {
        m = d;
        ya = a;
      }
    }
  }
  const visible = (n) => n.k === "root" || n.k === "topic" || shown[n.k];
  function draw3d() {
    const D = devicePixelRatio || 1,
      W = cv.clientWidth,
      H = cv.clientHeight,
      st = getComputedStyle(document.documentElement),
      tx = st.getPropertyValue("--tx").trim(),
      bg = st.getPropertyValue("--cod").trim();
    if (cv.width !== Math.round(W * D) || cv.height !== Math.round(H * D)) {
      cv.width = Math.round(W * D);
      cv.height = Math.round(H * D);
    }
    g.setTransform(D, 0, 0, D, 0, 0);
    g.clearRect(0, 0, W, H);
    const co = Math.cos(ya),
      si = Math.sin(ya),
      cp = Math.cos(pi),
      sp = Math.sin(pi),
      b = (Math.min(W, H * 1.15) / 840) * zo;
    pos.clear();
    for (const n of N) {
      const x = n.p[0] - ce[0],
        y = n.p[1] - ce[1],
        z = n.p[2] - ce[2],
        X = x * co - z * si,
        z1 = x * si + z * co,
        Y = y * cp - z1 * sp,
        Z = y * sp + z1 * cp,
        e = (900 / (900 + Z)) * b;
      pos.set(n, { x: W / 2 + X * e, y: H / 2 + Y * e, z: Z, e });
    }
    const tm = sel?.tm,
      cl = (n) =>
        !tm ||
        n.tm === tm ||
        n.k === "root" ||
        n.k === "topic" ||
        (sel.id && E.some((x) => !x[2] && ((x[0] === sel && x[1] === n) || (x[1] === sel && x[0] === n))));
    for (const [a, c, t] of E) {
      if (!visible(a) || !visible(c)) continue;
      const A = pos.get(a),
        B = pos.get(c),
        on = sel && (a === sel || c === sel);
      g.globalAlpha = (cl(a) && cl(c) ? 1 : 0.18) * (t ? 0.5 : on ? 0.95 : 0.22);
      g.strokeStyle = t && c.c ? c.c : tx;
      g.lineWidth = t ? 2 : on ? 2.5 : 1;
      g.setLineDash(t ? [] : [5, 5]);
      g.beginPath();
      g.moveTo(A.x, A.y);
      g.lineTo(B.x, B.y);
      g.stroke();
    }
    g.setLineDash([]);
    for (const n of [...N].filter(visible).sort((a, b) => pos.get(b).z - pos.get(a).z)) {
      const q = pos.get(n),
        r = n.r * Math.max(0.55, q.e),
        c = n.c || tx;
      g.globalAlpha = (cl(n) ? 1 : 0.25) * Math.max(0.5, Math.min(1, 1 - q.z / 900));
      g.beginPath();
      if (n.k === "exercise") g.rect(q.x - r, q.y - r, 2 * r, 2 * r);
      else if (n.k === "drill") {
        g.moveTo(q.x, q.y - r * 1.25);
        g.lineTo(q.x + r * 1.2, q.y + r);
        g.lineTo(q.x - r * 1.2, q.y + r);
        g.closePath();
      } else g.arc(q.x, q.y, r, 0, 7);
      g.fillStyle = n.k === "topic" || n.k === "root" || n.h ? c : bg;
      g.fill();
      g.lineWidth = n === sel ? 5 : 2.5;
      g.strokeStyle = n === sel ? tx : c;
      g.stroke();
    }
    const boxes = [];
    g.textAlign = "center";
    for (const n of N.filter(visible)
      .filter((n) => n === sel || n.k === "topic" || n.k === "root" || (tm && n.tm === tm))
      .sort((a, b) => (b === sel) - (a === sel) || (b.k === "topic") - (a.k === "topic") || pos.get(a).z - pos.get(b).z)) {
      const q = pos.get(n),
        gr = n.k === "topic" || n.k === "root";
      g.font = `${gr || n === sel ? 700 : 500} ${gr ? 16 : 13.5}px Figtree,Inter,system-ui,sans-serif`;
      let t = n.t.length > 32 && n !== sel ? n.t.slice(0, 30) + "…" : n.t;
      const w = g.measureText(t).width + 8,
        y = q.y + n.r * Math.max(0.55, q.e) + (gr ? 19 : 16),
        x = Math.max(w / 2 + 4, Math.min(W - w / 2 - 4, q.x)),
        k = [x - w / 2, y - 14, x + w / 2, y + 5];
      if (
        y > H - 3 ||
        y < 12 ||
        q.x < 0 ||
        q.x > W ||
        boxes.some((j) => k[0] < j[2] && k[2] > j[0] && k[1] < j[3] && k[3] > j[1])
      )
        continue;
      boxes.push(k);
      g.globalAlpha = cl(n) ? 1 : 0.45;
      g.lineWidth = 5;
      g.lineJoin = "round";
      g.strokeStyle = bg;
      g.strokeText(t, x, y);
      g.fillStyle = tx;
      g.fillText(t, x, y);
    }
    g.globalAlpha = 1;
  }
  function loop() {
    frame = 0;
    if (!cv.isConnected) return;
    let q = Math.abs(me.zo - zo) > 0.003;
    zo += (me.zo - zo) * 0.13;
    ce = ce.map((x, i) => {
      const d = me.ce[i] - x;
      if (Math.abs(d) > 0.3) q = true;
      return x + d * 0.13;
    });
    if (spin) {
      ya += 0.0022;
      q = true;
    }
    draw3d();
    if (q) request();
  }
  const request = () => {
    if (!frame) frame = requestAnimationFrame(loop);
  };
  function pick(n) {
    sel = n && n.k !== "root" ? n : null;
    const T = sel && N.find((x) => x.k === "topic" && x.id === sel.tm);
    me = sel ? { zo: 2.3, ce: T.p } : { zo: 1, ce: [0, 0, 0] };
    if (n) spin = false;
    if (!sel)
      pan.innerHTML = `<h2>${esc(C.course)}</h2><p>${tr("Each big ball is a topic, surrounded by its ideas and exercises. Dotted lines join related ideas.")}</p>${TOPICS.map((t) => `<button data-n="${esc(t.id)}" style="display:block;width:100%;text-align:start;margin:0 0 6px;border-left:10px solid ${topicColor(t.id)}">${esc(t.name)}</button>`).join("")}`;
    else {
      const t = topic(sel.tm);
      if (sel.k === "topic") {
        const { L, i } = firstTodo(sel.id);
        pan.innerHTML = `<h2>${esc(t.name)}</h2><p>${esc(t.why)}</p><p class="sec">${tr("{0} of {1} steps done", L.filter((x) => x.h).length, L.length)}</p><div class="row"><button class="p" data-go="step/${esc(sel.id)}/${Math.max(0, i)}">${tr("Study")}</button>${t.summary ? `<button data-go="theory/topic-${esc(sel.id)}">${tr("Summary")}</button>` : ""}</div>`;
      } else {
        const k = sel.k === "idea" ? note(sel.id) : null,
          x = k ? null : exercise(sel.id) || drill(sel.id),
          de = k?.text?.match(/```diagram[^]*?```|\$\$.+\$\$/)?.[0];
        pan.innerHTML = `<span class="sec small">${esc(t.name)}</span><h2>${esc(sel.t)}</h2>${k ? `<p>${esc(k.short || "")}</p>${de ? md(de).replace("<math", "<math style='font-size:1.15rem'") : ""}` : `<p class="sec">${esc(x.why || (x.based_on ? tr("Based on: {0}", x.based_on) : ""))}</p>`}<button class="p" data-go="step/${esc(sel.tm)}/${sel.n}">${k ? tr("See it in full") : tr("Do it")}</button>${k?.links?.length ? `<h3 style="margin-top:18px">${tr("Related to")}</h3>${k.links.map((e) => `<button data-n="${esc(e)}" style="margin:0 6px 6px 0">${esc(note(e).title)}</button>`).join("")}` : ""}`;
        pan.style.setProperty("--tc", topicColor(sel.tm));
        fitFormulas(pan);
      }
    }
    request();
  }
  pan.onclick = (e) => {
    const b = e.target.closest("[data-n]");
    if (b) pick(N.find((n) => n.id === b.dataset.n));
  };
  cv.onpointerdown = (e) => {
    cv.setPointerCapture(e.pointerId);
    dn.set(e.pointerId, [e.clientX, e.clientY]);
    if (dn.size === 1) moved = 0;
    pz = 0;
    spin = false;
  };
  cv.onpointermove = (e) => {
    const u = dn.get(e.pointerId);
    if (!u) return;
    const dx = e.clientX - u[0],
      dy = e.clientY - u[1];
    dn.set(e.pointerId, [e.clientX, e.clientY]);
    moved += Math.abs(dx) + Math.abs(dy);
    if (dn.size === 2) {
      const [a, b] = [...dn.values()],
        d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (pz) me.zo = zo = Math.max(0.5, Math.min(5, (zo * d) / pz));
      pz = d;
    } else {
      ya -= dx * 0.008;
      pi = Math.max(-1.4, Math.min(1.4, pi - dy * 0.008));
    }
    request();
  };
  cv.onpointerup = (e) => {
    dn.delete(e.pointerId);
    pz = 0;
    if (moved > 7) return;
    const R = cv.getBoundingClientRect(),
      x = e.clientX - R.left,
      y = e.clientY - R.top;
    let b = null,
      d = 1e9;
    for (const n of N.filter(visible)) {
      const q = pos.get(n),
        z = Math.hypot(q.x - x, q.y - y);
      if (z < n.r * Math.max(0.55, q.e) + 9 && z < d) {
        b = n;
        d = z;
      }
    }
    if (b || sel) pick(b);
  };
  cv.onpointercancel = (e) => {
    dn.delete(e.pointerId);
    pz = 0;
  };
  cv.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      spin = false;
      me.zo = Math.max(0.5, Math.min(5, me.zo * Math.exp(-e.deltaY * 0.0012)));
      request();
    },
    { passive: false },
  );
  cv.onkeydown = (e) => {
    const k = { ArrowLeft: [0.12, 0], ArrowRight: [-0.12, 0], ArrowUp: [0, 0.1], ArrowDown: [0, -0.1] }[e.key];
    if (k) {
      ya += k[0];
      pi = Math.max(-1.4, Math.min(1.4, pi + k[1]));
      spin = false;
    } else if (e.key === "+" || e.key === "-") me.zo = Math.max(0.5, Math.min(5, me.zo * (e.key === "+" ? 1.2 : 0.83)));
    else return;
    e.preventDefault();
    request();
  };
  $(".filters").onclick = (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.f) {
      shown[b.dataset.f] ^= 1;
      b.setAttribute("aria-pressed", !!shown[b.dataset.f]);
      request();
    } else pick(null);
  };
  const ro = new ResizeObserver(request);
  ro.observe(cv);
  cv.graph = { N, pick, pos };
  pick(focusId ? N.find((n) => n.id === focusId) || null : null);
}
let P = null;
const az = (l) => l[Math.floor(Math.random() * l.length)];
function fresh(p) {
  const v = {};
  for (const k in p.vars) v[k] = az(p.vars[k]);
  for (const k in p.calc || {}) v[k] = calc(p.calc[k], v);
  P = {
    id: p.id,
    v,
    done: false,
    ord: p.fields.map((c) =>
      c.options
        ? c.options
            .map((_, i) => [Math.random(), i])
            .sort((a, b) => a[0] - b[0])
            .map((x) => x[1])
        : 0,
    ),
  };
}
const near = (a, b) => Math.abs(a - b) <= Math.max(0.011, Math.abs(b) * 0.001);
function check(p) {
  const f = (t) => String(t || "").replace(/\{(\w+)\}/g, (_, k) => num(P.v[k]));
  let good = 0,
    empty = 0;
  const r = p.fields.map((c, i) => {
    const s = $("#c" + i).value;
    if (s === "") {
      empty++;
      return null;
    }
    if (c.options) return { ok: +s === c.correct, say: "", hit: c.wrong?.[s], sol: c.options[c.correct] };
    const x = toNumber(s);
    if (Number.isNaN(x)) return { odd: 1 };
    const b = calc(c.answer, P.v),
      ok = [c.answer, ...(c.also || [])].some((e) => near(x, calc(e, P.v)));
    const e = ok ? null : (c.mistakes || []).find((e) => near(x, calc(e.when, P.v)));
    return { ok, say: e ? e.say : "", hit: e?.confusion, sol: num(b) };
  });
  if (empty) {
    toast(tr("Answer everything before checking, even if you guess"));
    return;
  }
  if (r.some((x) => x.odd)) {
    toast(tr("Write just a number in each box"));
    return;
  }
  r.forEach((x, i) => {
    const c = p.fields[i];
    good += x.ok;
    $("#r" + i).innerHTML = x.ok
      ? `<div class="av ok">${tr("Correct")}</div>`
      : `<div class="av bad">${x.say ? "<strong>" + esc(f(x.say)) + "</strong>" : ""}<p>${tr("It was {0}. {1}", "<strong>" + esc(x.sol) + "</strong>", md(f(c.explain)).replace(/^<p>|<\/p>$/g, ""))}</p>${whyButton(x.hit)}</div>`;
    if (!P.done) signs([...Object.values(c.wrong || {}), ...(c.mistakes || []).map((m) => m.confusion)], x.hit, x.ok, p.title);
    if (!x.ok && !P.done && x.say && !mistakes().some((e) => !e.ok && e.mistake === x.say))
      logMistake(p.topic, x.say, f(c.explain));
  });
  if (!P.done) {
    tell({
      do: "drill",
      id: p.id,
      values: P.v,
      fields: r.map((x, i) => {
        const c = p.fields[i],
          g = $("#c" + i).value;
        return { ask: f(c.text), given: c.options ? c.options[g] : g, right: x.sol, good: !!x.ok, why: f(x.say) };
      }),
    });
    const a = S.drill[p.id] || [0, 0];
    S.drill[p.id] = [a[0] + (good === r.length ? 1 : 0), a[1] + 1];
    P.done = true;
    save();
  }
}
function renderGrade() {
  const E = C.grading,
    X = E.max || 10,
    v = {};
  for (const x of E.variables) v[x.id] = x.id === E.target ? 0 : Math.min(X, Math.max(0, toNumber($("#v-" + x.id).value) || 0));
  const fin = (o) => {
    const w = { ...v, [E.target]: o };
    for (const f of E.formulas) w[f.id] = calc(f.expr, w);
    return w;
  };
  const need = (m) => {
    for (let i = 0; i <= 100; i++) if (fin((i * X) / 100)[E.final] >= m - 1e-9) return (i * X) / 100;
    return null;
  };
  const n = need(E.pass),
    ob = E.variables.find((x) => x.id === E.target).name;
  $("#res").innerHTML =
    `<p>${tr("{0}: to pass you need", esc(ob))}</p><div class="big">${n === null ? tr("Out of reach") : num(n)}</div><p class="sec" style="margin-top:10px">${[
      0.6, 0.7, 0.8, 0.9,
    ]
      .map((k) => k * X)
      .filter((k) => k > E.pass)
      .map((m) => [m, need(m)])
      .filter((x) => x[1] !== null)
      .map((x) => tr("For a {0}: {1}", x[0], num(x[1])))
      .join(". ")}</p>${E.formulas
      .filter((f) => f.id !== E.final)
      .map((f) => {
        const a = fin(0)[f.id],
          b = fin(X)[f.id];
        return a === b ? `<p class="sec small">${esc(f.name)}: ${num(a)}</p>` : "";
      })
      .join("")}`;
}
const answerText = (x, a, k) =>
  [
    tr("Check my answer (exam-path skill)."),
    tr("Course: {0}", C.course),
    tr("Exercise: {0}", a.id === "_" ? x.title : tr("{0}, part {1}", x.title, a.id)),
    tr("Source: {0}", x.file ? (x.page ? tr("{0}, page {1}", x.file, x.page) : x.file) : "-"),
    tr("Hints used: {0}", Math.min(S.hint[k] || 0, (a.hints || []).length)),
    "",
    tr("My answer:"),
    S.answers[k] || tr("(empty)"),
  ].join("\n");
function progressText() {
  const li = (l) => l.map((x) => "- " + x).join("\n") || tr("- none");
  return [
    tr("My progress (exam-path skill). Update the progress file and tell me what to do next."),
    tr("Course: {0}", C.course),
    tr("Date: {0}", today()),
    "",
    tr("Exercises:"),
    li(
      C.exercises
        .filter((x) => statusOf(x)[2])
        .map(
          (x) =>
            x.title +
            ": " +
            sections(x)
              .map((a) => (a.id === "_" ? "" : a.id + " ") + (MARKS[S.marks[x.id + "." + a.id]]?.[1] || tr("not done")))
              .join(", "),
        ),
    ),
    "",
    tr("Practice:"),
    li((C.drills || []).filter((p) => S.drill[p.id]).map((p) => p.title + ": " + tr("{0} of {1} right", ...S.drill[p.id]))),
    "",
    tr("Pending mistakes:"),
    li(
      mistakes()
        .filter((e) => !e.ok)
        .map((e) => e.mistake),
    ),
    "",
    ...((C.confusions || []).some((x) => signsOf(x.id) > 0)
      ? [
          tr("Possible confusions:"),
          li(
            C.confusions
              .filter((x) => signsOf(x.id) > 0)
              .map((x) => x.name + ": " + [...seenInChat(x.id).map((e) => e.mistake), ...(S.signs[x.id]?.from || [])].join("; ")),
          ),
          "",
        ]
      : []),
    tr("Plan tasks done: {0} of {1}", Object.values(S.tasks).filter(Boolean).length, C.plan.flatMap((d) => d.tasks).length),
  ].join("\n");
}
let timer;
function tick() {
  clearInterval(timer);
  if (!S.mockStart) return;
  const f = () => {
    const e = document.getElementById("clock");
    if (!e) return clearInterval(timer);
    const s = C.mock.minutes * 60 - Math.floor((Date.now() - S.mockStart) / 1000);
    e.textContent = s > 0 ? Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0") : tr("Time is up");
    if (s <= 0) clearInterval(timer);
  };
  f();
  timer = setInterval(f, 1000);
}
/* Shrink a long formula until it fits */
function fitFormulas(r = M) {
  for (const f of $$(".formula", r)) {
    const m = $("math", f);
    let z = parseFloat(getComputedStyle(m).fontSize);
    while (f.scrollWidth > f.clientWidth + 1 && z > 14) {
      z -= 1;
      m.style.fontSize = z + "px";
    }
  }
}
function render() {
  const here = decodeURIComponent(location.hash.slice(1)) || "guide";
  if (here !== render.was) {
    render.was = here;
    tell({ do: "screen", where: here });
  }
  let [s, id, n] = decodeURIComponent(location.hash.slice(1)).split("/");
  if (!SECTIONS[s] && !["step", "idea"].includes(s)) s = "guide";
  const q = C.exam.date ? daysBetween(today(), C.exam.date) : null;
  document.getElementById("courseName").textContent = C.course;
  document.getElementById("countdown").textContent =
    q === null
      ? tr("Exam date to be confirmed")
      : q > 1
        ? tr("{0} days left", q)
        : q === 1
          ? tr("The exam is tomorrow")
          : q === 0
            ? tr("The exam is today")
            : tr("The exam is over");
  document.getElementById("menu").innerHTML =
    ["guide", "map"]
      .map(
        (k) =>
          `<button class="sec1" data-go="${k}" ${k === s || (k === "guide" && s === "step") ? 'aria-current="page"' : ""}>${SECTIONS[k]}</button>`,
      )
      .join("") +
    `<details><summary class="${SECTIONS[s] && !["guide", "map"].includes(s) ? "on" : ""}">${tr("More")}</summary><div>${Object.entries(
      SECTIONS,
    )
      .slice(2)
      .map(([k, n]) => `<button data-go="${k}">${n}</button>`)
      .join(
        "",
      )}<p class="small sec" id="live" style="margin:6px 12px;max-width:220px" ${live ? "" : "hidden"}>${tr("Your AI can see what you do here. It is saved only on this computer.")}</p></div></details>`;
  M.className = s === "map" ? "wide" : "";
  M.innerHTML = V[s](id, n);
  if (s === "map") graph(document.getElementById("g3"), id);
  if (s === "grade") renderGrade();
  if (s === "mock") tick();
  const pl = $("[data-video]");
  $$("[data-wid]").forEach(widget);
  if (pl) video(pl);
  fitFormulas();
}
document.title = C.course;
/* When the AI rebuilds the app this tab refreshes itself, unless you are in the middle of a round, an exercise or the mock exam */
const VERSION = "__VERSION__",
  STARTED = Date.now();
let visible = 0;
function poll() {
  /* On a web page, like the online demo, there is no AI next to it */
  if (document.hidden || location.protocol !== "file:") return;
  findRecorder();
  const s = document.createElement("script");
  s.src = ".version.js?" + Date.now();
  s.onload = () => {
    s.remove();
    const o = window.APP_GOTO;
    if (o && o.t > STARTED - 15000 && o.t > (S.order || 0)) {
      S.order = o.t;
      save();
      go(o.a);
      focus();
    }
    if (!window.APP_VERSION || APP_VERSION === VERSION || visible === APP_VERSION) return;
    if (
      (P && !P.done && $$("input,select").some((i) => i.value)) ||
      (G && G.i < G.l.length) ||
      S.mockStart ||
      playing ||
      document.activeElement.matches("textarea,input")
    ) {
      visible = APP_VERSION;
      const b = document.createElement("button");
      b.id = "update";
      b.className = "p";
      b.textContent = tr("New version: refresh");
      b.onclick = () => location.reload();
      document.getElementById("update")?.remove();
      document.querySelector("nav").append(b);
    } else location.reload();
  };
  s.onerror = () => s.remove();
  document.head.append(s);
}
setInterval(poll, 2000);
poll();
addEventListener("hashchange", () => {
  P = G = null;
  if (playing) {
    playing = false;
    speechSynthesis?.cancel();
  }
  sound.pause();
  render();
  scrollTo(0, 0);
});
document.addEventListener("input", (e) => {
  const k = e.target.closest("[data-k]");
  if (k && e.target.matches("textarea")) {
    S.answers[k.dataset.k] = e.target.value;
    save();
    noteAnswer(k.dataset.k);
  }
  if (e.target.id.startsWith("v-")) {
    S.grades[e.target.id.slice(2)] = e.target.value;
    save();
    renderGrade();
  }
});
document.addEventListener("change", (e) => {
  if (e.target.dataset.t) {
    S.tasks[e.target.dataset.t] = e.target.checked;
    save();
    e.target.closest(".task").classList.toggle("h", e.target.checked);
  }
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && e.target.matches(".blank")) $('[data-a="blank"]')?.click();
});
document.addEventListener("click", (e) => {
  const mn = document.querySelector("nav details");
  if (mn?.open && !mn.contains(e.target)) mn.open = false;
  const b = e.target.closest("button");
  if (!b) return;
  const D = b.dataset;
  if ("back" in D) return history.length > 1 ? history.back() : go("video");
  if (D.seen) {
    const s = (S.signs[D.seen] = S.signs[D.seen] || { n: 0, from: [] });
    s.seen = true;
    save();
  }
  if (D.go) return go(D.go);
  if (D.sig) {
    if (D.known) {
      S.known[D.known] = true;
      save();
    }
    return go(D.sig);
  }
  if (D.e) {
    const x = mistakes().find((x) => x.k === D.e);
    S.mistakesDone[D.e] = !x.ok;
    save();
    return render();
  }
  const k = b.closest("[data-k]")?.dataset.k,
    [xi, ai] = k ? [k.slice(0, k.lastIndexOf(".")), k.slice(k.lastIndexOf(".") + 1)] : [],
    x = exercise(xi),
    a = x && sections(x).find((a) => a.id === ai);
  const re = () => {
    const y = scrollY;
    render();
    scrollTo(0, y);
  };
  if (D.n) {
    S.marks[k] = D.n;
    save();
    tell({ do: "marked itself", part: k, value: D.n });
    re();
    if (D.n !== "good") {
      const f = $$("[data-k]")
        .find((n) => n.dataset.k === k)
        .querySelector(".mistake");
      f.hidden = false;
      f.querySelector("input").focus({ preventScroll: true });
    }
    return;
  }
  if (D.o !== undefined) {
    if (G.done) return;
    const x = G.l[G.i];
    $$("[data-o]").forEach((o) => {
      o.disabled = true;
      if (+o.dataset.o === x.correct) o.classList.add("good");
      else if (o === b) o.classList.add("mistake");
    });
    G.given = x.options[D.o];
    G.right = x.options[x.correct];
    return answerQuiz(+D.o === x.correct, x.wrong?.[D.o]);
  }
  switch (D.a) {
    case "newRound": {
      const [s, t] = decodeURIComponent(location.hash.slice(1)).split("/");
      newRound(s === "step" ? t : 0);
      return render();
    }
    case "next":
      G.i++;
      shuffle();
      if (G.i >= G.l.length && G.pts > (S.record || 0)) {
        S.record = G.pts;
        G.isRecord = 1;
        save();
      }
      render();
      return scrollTo(0, 0);
    case "blank": {
      const x = G.l[G.i],
        a = [...x.text.matchAll(/\[\[(.+?)\]\]/g)].map((m) => m[1].split("|")),
        n = $$(".blank");
      if (n.some((i) => !i.value.trim())) return toast(tr("Fill in all the blanks"));
      let ok = true;
      n.forEach((i, j) => {
        const b = a[j].some((t) => clean(t) === clean(i.value));
        i.style.borderColor = b ? "var(--ok)" : "var(--bad)";
        i.readOnly = true;
        if (!b) {
          ok = false;
          i.insertAdjacentHTML("afterend", ` <strong style="color:var(--ok)">${esc(a[j][0])}</strong>`);
        }
      });
      b.remove();
      G.given = n.map((i) => i.value).join(" / ");
      G.right = a.map((t) => t[0]).join(" / ");
      return answerQuiz(ok);
    }
    case "hint":
      S.hint[k] = (S.hint[k] || 0) + 1;
      save();
      tell({ do: "asked for a hint in", part: k, value: S.hint[k] });
      return re();
    case "sol":
      if ((S.answers[k] || "").trim().length < 15) return toast(tr("Try something first, even if it is incomplete"));
      S.hint[k] = (a.hints || []).length + 1;
      save();
      tell({ do: "looked at the solution of", part: k });
      return re();
    case "copyText":
      return copyText(answerText(x, a, k));
    case "see":
      if (!SEE.has(k) && (S.answers[k] || "").trim().length < 15)
        return toast(tr("Try something first, even if it is incomplete"));
      SEE.has(k) ? SEE.delete(k) : (SEE.add(k), tell({ do: "opened the drawing of", part: k }));
      return re();
    case "mistake": {
      const t = b.closest(".mistake").querySelector("input").value.trim();
      if (!t) return toast(tr("Write what you got wrong"));
      logMistake(x.topic, t, ai === "_" ? x.title : tr("{0}, part {1}", x.title, ai));
      toast(tr("Saved to My mistakes"));
      b.closest(".mistake").hidden = true;
      return;
    }
    case "check":
      return check(drill(P.id));
    case "another":
      P = null;
      return re();
    case "prog":
      return copyText(progressText());
    case "mockstart":
      S.mockStart = Date.now();
      save();
      return re();
    case "mockstop":
      S.mockStart = null;
      save();
      clearInterval(timer);
      return re();
    case "mockcopy":
      return copyText(
        [
          tr("Check my mock exam (exam-path skill)."),
          tr("Course: {0}", C.course),
          tr("Exam: {0}", C.mock.title),
          tr("Source: {0}", C.mock.file),
          ...C.mock.sections.map((p, i) => `\n## ${p}\n${S.answers["mock." + i] || tr("(empty)")}`),
        ].join("\n"),
      );
  }
});
render();
