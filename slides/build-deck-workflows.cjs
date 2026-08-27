const pptxgen = require("pptxgenjs");

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE";            // 13.333 x 7.5
pres.author = "Kevin";
pres.title = "Git Beyond the Basics II — Workflows";

const W = 13.333, H = 7.5;
const M = 0.65;                          // side margin
const CW = W - 2 * M;                    // content width = 12.033

// ── palette ───────────────────────────────────────────────────────────
const INK   = "0E1622";   // blue-black  (dominant on dark slides)
const PAPER = "FFFFFF";
const TEAL  = "0B6E75";   // accent, on light
const TEALL = "4FB3B8";   // accent, on dark
const MUTED = "59677A";
const FAINT = "8FA0B0";
const AMBER = "A8560A";
const AMBERL= "E0A55F";
const CODEBG= "111C24";
const CODEFG= "D7E3E8";
const CODEDIM="7B8D99";
const TINT  = "EEF3F4";   // subtle card fill on white
const TINTA = "FAF0E4";   // subtle amber card fill
const RULE  = "D6DDE3";

const F_TITLE = "Cambria";
const F_BODY  = "Calibri";
const F_CODE  = "Courier New";

// ── helpers ───────────────────────────────────────────────────────────
const sh = (o) => Object.assign({ isTextBox: true, margin: 0 }, o);

// Courier New advance width = 0.6em
const codeW = (chars, size) => chars * size * 0.6 / 72;
const codeH = (lines, size) => lines * size * 1.25 / 72;

function darkSlide() {
  const s = pres.addSlide();
  s.background = { color: INK };
  return s;
}
function lightSlide() {
  const s = pres.addSlide();
  s.background = { color: PAPER };
  return s;
}

// stop marker: the repeated motif — a numbered circle
function stopMark(s, x, y, n, onDark) {
  const d = 0.42;
  s.addShape(pres.ShapeType.ellipse, {
    x, y, w: d, h: d,
    fill: { color: onDark ? TEALL : TEAL },
  });
  s.addText(n, sh({
    x, y: y + 0.045, w: d, h: d - 0.09,
    fontFace: F_CODE, fontSize: 12, bold: true,
    color: onDark ? INK : PAPER, align: "center", valign: "middle",
  }));
}

// slide title on a light slide, with the stop motif
function title(s, n, text, sub) {
  if (n) stopMark(s, M, 0.52, n, false);
  s.addText(text, sh({
    x: n ? M + 0.62 : M, y: 0.44, w: CW - (n ? 0.62 : 0), h: 0.62,
    fontFace: F_TITLE, fontSize: 32, bold: true, color: INK, valign: "middle",
  }));
  if (sub) {
    s.addText(sub, sh({
      x: n ? M + 0.62 : M, y: 1.12, w: CW - (n ? 0.62 : 0), h: 0.42,
      fontFace: F_BODY, fontSize: 15, color: MUTED, valign: "top",
    }));
  }
}

// code block. `lines` = array of [text, kind] where kind: "" | "c" (comment) | "k" (key)
function code(s, x, y, w, lines, size) {
  const pad = 0.16;
  const h = codeH(lines.length, size) + pad * 2;
  s.addShape(pres.ShapeType.rect, { x, y, w, h, fill: { color: CODEBG } });
  const runs = [];
  lines.forEach((ln, i) => {
    const [txt, kind] = Array.isArray(ln) ? ln : [ln, ""];
    runs.push({
      text: txt === "" ? " " : txt,
      options: {
        fontFace: F_CODE, fontSize: size,
        color: kind === "c" ? CODEDIM : kind === "k" ? TEALL : CODEFG,
        breakLine: i < lines.length - 1,
      },
    });
  });
  s.addText(runs, sh({ x: x + pad, y: y + pad, w: w - pad * 2, h: h - pad * 2, valign: "top" }));
  return h;
}

// tinted card with a label + body
function card(s, x, y, w, h, label, body, opts) {
  const o = opts || {};
  s.addShape(pres.ShapeType.rect, { x, y, w, h, fill: { color: o.amber ? TINTA : TINT } });
  s.addText(label, sh({
    x: x + 0.22, y: y + 0.18, w: w - 0.44, h: 0.26,
    fontFace: F_CODE, fontSize: 10, bold: true, charSpacing: 1.2,
    color: o.amber ? AMBER : TEAL,
  }));
  s.addText(body, sh({
    x: x + 0.22, y: y + 0.5, w: w - 0.44, h: h - 0.7,
    fontFace: F_BODY, fontSize: o.size || 13.5, color: INK, valign: "top", lineSpacingMultiple: 1.05,
  }));
}

function bullets(s, x, y, w, h, items, size) {
  const runs = items.map((t, i) => ({
    text: t,
    options: {
      fontFace: F_BODY, fontSize: size || 14.5, color: INK,
      bullet: true, paraSpaceAfter: 7, breakLine: i < items.length - 1,
    },
  }));
  s.addText(runs, sh({ x, y, w, h, valign: "top" }));
}


// horizontal chain: boxes joined by arrows, for the automation pipeline slide
function chain(s, x, y, w, steps, onDark) {
  const gap = 0.42;
  const bw = (w - gap * (steps.length - 1)) / steps.length;
  steps.forEach(([label, sub, actor], i) => {
    const bx = x + i * (bw + gap);
    const auto = actor === "auto";
    s.addShape(pres.ShapeType.rect, {
      x: bx, y, w: bw, h: 1.35,
      fill: { color: onDark ? (auto ? "16323A" : "16222C") : (auto ? "E3EEEF" : TINT) },
    });
    s.addText(auto ? "AUTOMATIC" : "YOU", sh({
      x: bx + 0.16, y: y + 0.14, w: bw - 0.32, h: 0.22,
      fontFace: F_CODE, fontSize: 9, bold: true, charSpacing: 1.1,
      color: auto ? (onDark ? TEALL : TEAL) : (onDark ? FAINT : MUTED),
    }));
    s.addText(label, sh({
      x: bx + 0.16, y: y + 0.4, w: bw - 0.32, h: 0.38,
      fontFace: F_TITLE, fontSize: 15, bold: true,
      color: onDark ? PAPER : INK, valign: "top",
    }));
    s.addText(sub, sh({
      x: bx + 0.16, y: y + 0.8, w: bw - 0.32, h: 0.45,
      fontFace: F_CODE, fontSize: 9.5,
      color: onDark ? FAINT : MUTED, valign: "top", lineSpacingMultiple: 1.1,
    }));
    if (i < steps.length - 1) {
      s.addText("\u2192", sh({
        x: bx + bw, y, w: gap, h: 1.35,
        fontFace: F_BODY, fontSize: 18, color: onDark ? TEALL : TEAL,
        align: "center", valign: "middle",
      }));
    }
  });
}

/* ═══ 1 · TITLE ═══ */
{
  const s = darkSlide();
  s.addText("WORKSHOP  ·  INTERMEDIATE-TO-ADVANCED", sh({
    x: M, y: 1.6, w: CW, h: 0.3, fontFace: F_CODE, fontSize: 12, color: TEALL, charSpacing: 2,
  }));
  s.addText([
    { text: "Git Beyond the Basics ", options: { color: PAPER } },
    { text: "II", options: { color: TEALL } },
  ], sh({ x: M, y: 2.05, w: CW, h: 1.1, fontFace: F_TITLE, fontSize: 52, bold: true, valign: "middle" }));
  s.addText("Automating the life of a change", sh({
    x: M, y: 3.2, w: CW, h: 0.5, fontFace: F_TITLE, fontSize: 26, color: FAINT, valign: "middle",
  }));
  s.addText(
    "Most of what your team does by hand between “it works on my machine” and “it is\nreleased” is 30 lines of YAML. Today we write those 30 lines.",
    sh({ x: M, y: 4.0, w: 9.4, h: 0.95, fontFace: F_BODY, fontSize: 16, color: FAINT, valign: "top", lineSpacingMultiple: 1.15 }));
  s.addText("Everything you see today runs live at github.com/KevinMatamoros/checkout-kit", sh({
    x: M, y: 5.2, w: 10.5, h: 0.4, fontFace: F_CODE, fontSize: 13, color: TEALL, valign: "middle",
  }));
  s.addNotes("Levanten la mano: ¿quién tiene hoy un workflow de Actions corriendo en su repo principal? (pausa) ¿Y quién ha abierto alguna vez la pestaña Settings de ese repo? (pausa)\n\nEsa diferencia entre las dos manos es este taller.\n\nVamos a seguir un solo cambio desde tu editor hasta un release publicado. En el camino quiero que vayan notando cuánto de esto no debería estar haciéndolo una persona. Todo lo que van a ver está corriendo ahora mismo en un repositorio real que pueden clonar.\n\n20 segundos para presentarte. Establece el pacto: preguntas al final — en 30 minutos una interrupción larga se come un bloque entero.");
}

/* ═══ 2 · THE MAP ═══ */
{
  const s = darkSlide();
  s.addText("Where the manual work actually is", sh({
    x: M, y: 0.55, w: CW, h: 0.68, fontFace: F_TITLE, fontSize: 32, bold: true, color: PAPER, valign: "middle",
  }));
  s.addText("Six stops in the life of a change. Look at how much of it is you, versus how much could be a workflow.", sh({
    x: M, y: 1.25, w: CW, h: 0.4, fontFace: F_BODY, fontSize: 15, color: FAINT, valign: "middle",
  }));

  const stops = [
    ["01", "Undo",     "you", "reset · revert\nreflog"],
    ["02", "Merge",    "you", "squash\n+ CI as a gate"],
    ["03", "Tag",      "you", "npm version\n--follow-tags"],
    ["04", "Ship",     "auto", "the release\nwrites itself"],
    ["05", "Automate", "auto", "tests · labels\nchecks · sweeps"],
    ["06", "Document", "you", "wiki · /docs\ngist"],
  ];
  const colW = CW / 6, lineY = 2.3;
  s.addShape(pres.ShapeType.rect, { x: M + colW/2, y: lineY, w: CW - colW, h: 0.025, fill: { color: "2A3B49" } });
  stops.forEach(([n, label, who, detail], i) => {
    const cx = M + colW * i + colW / 2;
    const auto = who === "auto";
    s.addShape(pres.ShapeType.ellipse, {
      x: cx - 0.23, y: lineY - 0.21, w: 0.46, h: 0.46,
      fill: { color: auto ? TEALL : INK }, line: { color: TEALL, width: 2 },
    });
    s.addText(n, sh({
      x: cx - 0.23, y: lineY - 0.165, w: 0.46, h: 0.37,
      fontFace: F_CODE, fontSize: 11, bold: true, color: auto ? INK : TEALL, align: "center", valign: "middle",
    }));
    s.addText(label, sh({
      x: cx - colW/2 + 0.1, y: lineY + 0.42, w: colW - 0.2, h: 0.34,
      fontFace: F_TITLE, fontSize: 17, bold: true, color: PAPER, align: "center", valign: "middle",
    }));
    s.addText(auto ? "AUTOMATIC" : "BY HAND", sh({
      x: cx - colW/2 + 0.1, y: lineY + 0.78, w: colW - 0.2, h: 0.24,
      fontFace: F_CODE, fontSize: 8.5, bold: true, charSpacing: 1,
      color: auto ? TEALL : "5A6A78", align: "center", valign: "middle",
    }));
    s.addText(detail, sh({
      x: cx - colW/2 + 0.1, y: lineY + 1.04, w: colW - 0.2, h: 0.75,
      fontFace: F_BODY, fontSize: 11.5, color: FAINT, align: "center", valign: "top", lineSpacingMultiple: 1.1,
    }));
  });

  s.addShape(pres.ShapeType.rect, { x: M, y: 4.6, w: CW, h: 1.5, fill: { color: "16222C" } });
  s.addText("HALF THE TALK IS STOPS 04 AND 05", sh({
    x: M + 0.35, y: 4.82, w: CW - 0.7, h: 0.26,
    fontFace: F_CODE, fontSize: 10.5, bold: true, charSpacing: 1.6, color: TEALL,
  }));
  s.addText(
    "Undo, merge and tag are the on-ramp — you need them to have something worth automating. The payoff is everything after.",
    sh({ x: M + 0.35, y: 5.16, w: CW - 0.7, h: 0.8, fontFace: F_TITLE, fontSize: 18, color: PAPER, valign: "top", lineSpacingMultiple: 1.05 }));

  s.addText("Private history you rewrite  ·  public history you correct by adding  ·  repetitive work you automate", sh({
    x: M, y: 6.35, w: CW, h: 0.4, fontFace: F_BODY, fontSize: 14, italic: true, color: TEALL, valign: "middle",
  }));
  s.addNotes("Seis paradas. Fíjense en las etiquetas: cuatro dicen A MANO y dos dicen AUTOMÁTICO — y al terminar el día tres de las manuales van a haber encogido.\n\nDeshacer, fusionar y etiquetar son la rampa de entrada. Necesitas historia limpia y tags honestos antes de que automatizar valga algo. Pero el premio está en las paradas 04 y 05, y ahí es donde se va la mitad del tiempo.\n\nUna regla para sostener todo el taller: lo privado se reescribe, lo público se corrige agregando, y lo repetitivo no se corrige — se automatiza.");
}

/* ═══ 3 · RESET ═══ */
{
  const s = lightSlide();
  title(s, "01", "reset: rewrite what nobody else has",
    "It moves the branch pointer backwards. All that changes between modes is how far it drags the other areas.");

  s.addTable([
    [ {text:"MODE",options:{bold:true,fontFace:F_CODE,fontSize:11,color:MUTED,charSpacing:1}},
      {text:"HEAD",options:{bold:true,fontFace:F_CODE,fontSize:11,color:MUTED,charSpacing:1,align:"center"}},
      {text:"STAGING",options:{bold:true,fontFace:F_CODE,fontSize:11,color:MUTED,charSpacing:1,align:"center"}},
      {text:"FILES",options:{bold:true,fontFace:F_CODE,fontSize:11,color:MUTED,charSpacing:1,align:"center"}},
      {text:"WHAT IT IS FOR",options:{bold:true,fontFace:F_CODE,fontSize:11,color:MUTED,charSpacing:1}} ],
    [ {text:"--soft",options:{fontFace:F_CODE,fontSize:14,color:INK,bold:true}},
      {text:"moves",options:{fontFace:F_BODY,fontSize:13,color:TEAL,bold:true,align:"center"}},
      {text:"—",options:{fontFace:F_BODY,fontSize:13,color:FAINT,align:"center"}},
      {text:"—",options:{fontFace:F_BODY,fontSize:13,color:FAINT,align:"center"}},
      {text:"Redo the last N commits — everything lands staged",options:{fontFace:F_BODY,fontSize:13,color:INK}} ],
    [ {text:"--mixed  (default)",options:{fontFace:F_CODE,fontSize:14,color:INK,bold:true}},
      {text:"moves",options:{fontFace:F_BODY,fontSize:13,color:TEAL,bold:true,align:"center"}},
      {text:"clears",options:{fontFace:F_BODY,fontSize:13,color:TEAL,bold:true,align:"center"}},
      {text:"—",options:{fontFace:F_BODY,fontSize:13,color:FAINT,align:"center"}},
      {text:"Undo commits and rebuild them from scratch",options:{fontFace:F_BODY,fontSize:13,color:INK}} ],
    [ {text:"--hard",options:{fontFace:F_CODE,fontSize:14,color:AMBER,bold:true}},
      {text:"moves",options:{fontFace:F_BODY,fontSize:13,color:TEAL,bold:true,align:"center"}},
      {text:"clears",options:{fontFace:F_BODY,fontSize:13,color:TEAL,bold:true,align:"center"}},
      {text:"OVERWRITES",options:{fontFace:F_BODY,fontSize:12,color:AMBER,bold:true,align:"center"}},
      {text:"Clean slate — the only one that can lose work",options:{fontFace:F_BODY,fontSize:13,color:INK}} ],
  ], { x: M, y: 1.85, w: CW, colW: [2.5,1.25,1.35,1.75,5.183], rowH: [0.34,0.5,0.5,0.5],
       border: { type:"solid", color: RULE, pt: 0.75 }, fill: { color: PAPER }, valign: "middle", margin: [4,10,4,10] });

  code(s, M, 4.0, 7.3, [
    ["git reset --soft HEAD~3", ""],
    ["  # three wip commits vanish, their changes stay staged", "c"],
    ["git commit -m \"feat(discounts): add LOYALTY15 code\"", ""],
  ], 13);
  card(s, M + 7.6, 4.0, CW - 7.6, 1.75, "CAREFUL",
    "--hard is the only one that can lose work. The reflog saves commits, not a dirty working directory. When in doubt: git stash -u first.",
    { amber: true, size: 12.5 });
  s.addText("Live on the feature/loyalty-discount branch — three real wip commits, and the tests already pass.", sh({
    x: M, y: 6.1, w: CW, h: 0.4, fontFace: F_BODY, fontSize: 13.5, italic: true, color: MUTED, valign: "middle",
  }));
  s.addNotes("reset mueve el puntero de tu rama hacia atrás. Soft mueve solo la rama; mixed además limpia el staging; hard además pisa tus archivos.\n\nESCRÍBELO EN VIVO en feature/loyalty-discount. Tres commits que dicen wip, wip 2 forgot the label, ok now. El código está bien — los tests pasan. El problema es la HISTORIA. reset --soft, un commit, diez segundos.\n\nPREGUNTA: ¿quién había usado --soft antes? Normalmente se levantan muy pocas manos, y es el mejor regalo que das en este bloque.");
}

/* ═══ 4 · REVERT + REFLOG ═══ */
{
  const s = lightSlide();
  title(s, "01", "revert: correct what everyone already has",
    "It deletes nothing. It creates a new commit whose content is the inverse of the original.");

  const ry = 1.85, rh = 0.68;
  s.addShape(pres.ShapeType.rect, { x: M, y: ry, w: CW, h: rh, fill: { color: TINT } });
  s.addText([
    { text: "reset", options: { fontFace: F_CODE, bold: true, color: TEAL, fontSize: 18 } },
    { text: "  rewrites  →  only for history nobody else has", options: { fontFace: F_TITLE, fontSize: 18, color: INK } },
  ], sh({ x: M + 0.3, y: ry, w: CW - 0.6, h: rh, valign: "middle" }));
  s.addShape(pres.ShapeType.rect, { x: M, y: ry + rh + 0.12, w: CW, h: rh, fill: { color: TINT } });
  s.addText([
    { text: "revert", options: { fontFace: F_CODE, bold: true, color: TEAL, fontSize: 18 } },
    { text: "  adds  →  for anything already on main", options: { fontFace: F_TITLE, fontSize: 18, color: INK } },
  ], sh({ x: M + 0.3, y: ry + rh + 0.12, w: CW - 0.6, h: rh, valign: "middle" }));

  const colw = (CW - 0.5) / 2;
  code(s, M, 3.5, colw, [
    "git revert <sha>",
    "git revert -m 1 <merge-sha>",
    ["  # -m 1 = keep main's side", "c"],
    "",
    "git branch -r --contains <sha>",
    ["  # on a remote? then it is public", "c"],
  ], 13);

  s.addText("reflog — the safety net", sh({
    x: M + colw + 0.5, y: 3.5, w: colw, h: 0.3, fontFace: F_TITLE, fontSize: 17, bold: true, color: INK,
  }));
  code(s, M + colw + 0.5, 3.88, colw, [
    ["9f8e7d6 HEAD@{1}: commit: ...", "c"],
    "git reset --hard HEAD@{1}",
  ], 12.5);
  s.addText("Every move of HEAD for ~90 days, including commits no branch points at any more.", sh({
    x: M + colw + 0.5, y: 4.85, w: colw, h: 0.55, fontFace: F_BODY, fontSize: 13.5, color: INK, valign: "top",
  }));

  card(s, M, 5.5, CW, 1.05, "THE ONLY GIT RULE WORTH MEMORIZING",
    "If it was ever committed, it is almost never lost — it is unreferenced, which is a very different thing.",
    { size: 15 });
  s.addNotes("DEMO: rompe la línea del impuesto en src/cart.js, commitea, corre los tests, y revierte.\n\nDos tests se ponen rojos, y el segundo es el interesante: en una orden totalmente descontada el cliente termina pagando impuesto sobre algo que le salió gratis. Un operando mal, dos formas distintas de estar mal.\n\nrevert no borra nada. La historia conserva el error Y su corrección — que es exactamente por qué es la única opción segura en una rama que otros ya bajaron.\n\nAlguien va a pensar: entonces el error queda ahí para siempre, feo. Sí. Eso es un main que dice la verdad. La alternativa es reescribir historia bajo los pies de ocho personas que ya la clonaron, y eso no es limpiar: es un incidente.\n\n-m 1 conserva el padre número 1, que en un merge commit siempre es la rama a la que se fusionó.");
}

/* ═══ 5 · MERGE + CI AS A GATE ═══ */
{
  const s = lightSlide();
  title(s, "02", "Merge: pick one, then make CI the gate",
    "Three buttons, three different histories on main — and one setting that decides whether CI actually matters.");

  const cw2 = (CW - 0.6) / 3, cy = 1.85, ch = 2.1;
  const cols = [
    ["MERGE COMMIT", "Every commit + a merge", "Faithful history, noisy main"],
    ["SQUASH  ★", "1 commit per PR", "Main reads like a changelog; revert a feature in one command"],
    ["REBASE-MERGE", "Every commit, linear", "Demands that every commit be good"],
  ];
  cols.forEach(([label, lands, note], i) => {
    const x = M + i * (cw2 + 0.3);
    s.addShape(pres.ShapeType.rect, { x, y: cy, w: cw2, h: ch, fill: { color: i === 1 ? "E3EEEF" : TINT } });
    s.addText(label, sh({ x: x + 0.22, y: cy + 0.2, w: cw2 - 0.44, h: 0.26,
      fontFace: F_CODE, fontSize: 11, bold: true, charSpacing: 1.1, color: TEAL }));
    s.addText(lands, sh({ x: x + 0.22, y: cy + 0.54, w: cw2 - 0.44, h: 0.6,
      fontFace: F_TITLE, fontSize: 17, bold: true, color: INK, valign: "top", lineSpacingMultiple: 1.0 }));
    s.addText(note, sh({ x: x + 0.22, y: cy + 1.18, w: cw2 - 0.44, h: 0.8,
      fontFace: F_BODY, fontSize: 12.5, color: MUTED, valign: "top", lineSpacingMultiple: 1.08 }));
  });

  s.addText("And the setting that makes CI mean something", sh({
    x: M, y: 4.2, w: CW, h: 0.34, fontFace: F_TITLE, fontSize: 18, bold: true, color: INK,
  }));
  const rows = [
    ["Settings → General → Pull Requests", "Leave exactly one merge button enabled"],
    ["Rules → Rulesets", "Require status checks to pass — without this, CI is only a suggestion"],
    ["Rules → Rulesets", "Require linear history, if you chose squash or rebase"],
  ];
  rows.forEach(([where, what], i) => {
    const y = 4.62 + i * 0.62;
    s.addShape(pres.ShapeType.rect, { x: M, y, w: CW, h: 0.54, fill: { color: i % 2 ? PAPER : TINT } });
    s.addText("✓", sh({ x: M + 0.2, y, w: 0.32, h: 0.54, fontFace: F_BODY, fontSize: 16, bold: true, color: TEAL, valign: "middle" }));
    s.addText(where, sh({ x: M + 0.62, y, w: 3.9, h: 0.54, fontFace: F_CODE, fontSize: 11.5, color: MUTED, valign: "middle" }));
    s.addText(what, sh({ x: M + 4.6, y, w: CW - 4.85, h: 0.54, fontFace: F_BODY, fontSize: 14, color: INK, valign: "middle" }));
  });
  s.addNotes("Tres botones, y la mayoría pulsa el que viene por defecto sin pensarlo. Cambian lo que puedes hacer después.\n\nMi recomendación, y la asumo: equipo de producto con PRs de uno a tres días, squash. Main se lee como un changelog y revertir un feature completo es un solo git revert.\n\nPero la línea que importa hoy es el segundo checkbox. TU CI PUEDE SER PERFECTO Y SEGUIR SIENDO DECORACIÓN. Hasta que actives \"Require status checks to pass\", cualquiera puede mergear en rojo. Ese ruleset es lo que convierte un workflow de reporte en compuerta.\n\nMUÉSTRALO EN VIVO — son tres checkboxes.");
}

/* ═══ 6 · TAG → RELEASE ═══ */
{
  const s = lightSlide();
  title(s, "03", "Tag: the trigger you already know how to press",
    "A tag is not bookkeeping. It is the event that starts the release — which is why it has to be honest.");

  const colw = (CW - 0.5) / 2;
  code(s, M, 1.9, colw, [
    ["npm version minor", ""],
    ["  # bumps package.json AND", "c"],
    ["  # creates the annotated tag", "c"],
    "",
    ["git push --follow-tags", ""],
    ["  # plain git push does NOT", "c"],
    ["  # send your tags", "c"],
  ], 13);

  s.addText("That is the whole release process", sh({
    x: M + colw + 0.5, y: 1.9, w: colw, h: 0.34, fontFace: F_TITLE, fontSize: 18, bold: true, color: INK,
  }));
  s.addText(
    "Two commands. Everything after them is a workflow — tests, version check, release notes, the published Release.",
    sh({ x: M + colw + 0.5, y: 2.32, w: colw, h: 0.8, fontFace: F_BODY, fontSize: 14.5, color: INK, valign: "top", lineSpacingMultiple: 1.1 }));
  card(s, M + colw + 0.5, 3.2, colw, 1.28, "WHY npm version AND NOT git tag",
    "It bumps package.json and tags in one step, so the two cannot drift — which lets the workflow assert they match.",
    { size: 12.5 });

  s.addText([
    { text: "Annotated ", options: { fontFace: F_BODY, fontSize: 15, bold: true, color: INK } },
    { text: "(-a) carries author, date, message and a signature.   ", options: { fontFace: F_BODY, fontSize: 15, color: MUTED } },
    { text: "Lightweight ", options: { fontFace: F_BODY, fontSize: 15, bold: true, color: INK } },
    { text: "is just a pointer.", options: { fontFace: F_BODY, fontSize: 15, color: MUTED } },
  ], sh({ x: M, y: 4.85, w: CW, h: 0.4, valign: "middle" }));

  card(s, M, 5.4, CW, 1.15, "CAREFUL",
    "Never move a published tag. Whoever already fetched it keeps the old one and never finds out. If you got it wrong, ship v1.2.1 — tags are immutable by social contract, not by enforcement.",
    { amber: true, size: 13.5 });
  s.addNotes("Reencuadra el tag: no es papeleo, es el EVENTO que arranca el release.\n\nPor eso usamos npm version y no git tag a mano: bumpea package.json y etiqueta en un solo paso, así los dos no se pueden desincronizar. Eso es justo lo que le permite al workflow verificar que coinciden. Si etiquetas a mano se desfasan, y entonces tu release dice 1.2.0 mientras el paquete dice 1.1.0.\n\nY el tropiezo clásico: git push no sube tus tags. Etiquetas, pusheas, te vas por un café, y el tag sigue en tu laptop.");
}

/* ═══ 7 · ANATOMY ═══ */
{
  const s = lightSlide();
  title(s, "05", "Anatomy: three levels, two keywords",
    "Once you can read this, you can read every workflow in every repository you will ever open.");

  const cwL = 6.9;
  code(s, M, 1.9, cwL, [
    ["name: CI", "k"],
    "",
    ["on:", "k"],
    ["  pull_request:", "k"],
    ["  push: { branches: [main] }", "k"],
    "",
    ["jobs:", "k"],
    ["  test:", "k"],
    ["    runs-on: ubuntu-latest", ""],
    ["    strategy:", "k"],
    ["      matrix:", "k"],
    ["        node: ['20', '22']", ""],
    ["    steps:", "k"],
    ["      - uses: actions/checkout@v4", ""],
    ["      - run: npm ci && npm test", ""],
  ], 13);

  const xR = M + cwL + 0.45, wR = CW - cwL - 0.45;
  const levels = [
    ["WORKFLOW", "One .yml file in .github/workflows/. Owns the triggers."],
    ["JOB", "Runs on its own clean VM. Jobs run IN PARALLEL and cannot see each other's files."],
    ["STEP", "Runs in sequence, inside that VM, sharing its filesystem."],
  ];
  levels.forEach(([lab, body], i) => {
    const y = 1.9 + i * 1.12;
    s.addShape(pres.ShapeType.rect, { x: xR, y, w: wR, h: 0.98, fill: { color: TINT } });
    s.addText(lab, sh({ x: xR + 0.2, y: y + 0.14, w: wR - 0.4, h: 0.24,
      fontFace: F_CODE, fontSize: 10.5, bold: true, charSpacing: 1.2, color: TEAL }));
    s.addText(body, sh({ x: xR + 0.2, y: y + 0.42, w: wR - 0.4, h: 0.5,
      fontFace: F_BODY, fontSize: 12.5, color: INK, valign: "top", lineSpacingMultiple: 1.06 }));
  });
  card(s, xR, 5.28, wR, 1.62, "THE TWO KEYWORDS",
    "uses = an action somebody already wrote\nrun  = a shell command\n\nThat is genuinely all of it.",
    { size: 13 });

  s.addText("The matrix here produces TWO jobs — Node 20 and Node 22 — on two separate machines at the same time.", sh({
    x: M, y: 6.15, w: cwL, h: 0.55, fontFace: F_BODY, fontSize: 13, italic: true, color: TEAL, valign: "top", lineSpacingMultiple: 1.06,
  }));
  s.addNotes("Tres niveles, ni uno más: workflow, jobs, steps. Los jobs corren en paralelo, cada uno en su propia máquina virtual limpia, y no ven el sistema de archivos del otro. Los steps corren en secuencia dentro de una misma máquina y la comparten.\n\nDos palabras y ya puedes leer cualquier workflow del mundo: uses es una acción que alguien ya escribió, run es un comando de shell. Todo lo demás es configuración.\n\nSeñala físicamente cada nivel mientras lo nombras. Después la matriz: esas dos líneas producen dos jobs. Abre la pestaña Actions de checkout-kit y se ven las dos cajas corriendo lado a lado.");
}

/* ═══ 8 · TRIGGERS ═══ */
{
  const s = lightSlide();
  title(s, "05", "The five triggers that cover everything",
    "Choosing the trigger is the actual design decision. The rest of the file is plumbing.");

  const rows = [
    ["pull_request", "Someone proposes a change", "Tests and lint — the quality gate", "ci.yml"],
    ["push: branches", "A merge lands on main", "Confirm main itself is green; deploy to staging", "ci.yml"],
    ["push: tags", "You publish a tag", "The release", "release.yml"],
    ["schedule: cron", "A clock", "Work everyone forgets: sweeps, reports, audits", "stale.yml"],
    ["workflow_dispatch", "Someone presses a button", "Manual jobs, made auditable", "stale.yml"],
  ];
  s.addTable([
    [ {text:"TRIGGER",options:{bold:true,fontFace:F_CODE,fontSize:10.5,color:MUTED,charSpacing:1}},
      {text:"FIRES WHEN",options:{bold:true,fontFace:F_CODE,fontSize:10.5,color:MUTED,charSpacing:1}},
      {text:"WHAT YOU PUT THERE",options:{bold:true,fontFace:F_CODE,fontSize:10.5,color:MUTED,charSpacing:1}},
      {text:"IN THE DEMO REPO",options:{bold:true,fontFace:F_CODE,fontSize:10.5,color:MUTED,charSpacing:1}} ],
    ...rows.map(([t,w,u,f]) => ([
      {text:t,options:{fontFace:F_CODE,fontSize:12.5,color:TEAL,bold:true}},
      {text:w,options:{fontFace:F_BODY,fontSize:13,color:MUTED}},
      {text:u,options:{fontFace:F_BODY,fontSize:13,color:INK}},
      {text:f,options:{fontFace:F_CODE,fontSize:11.5,color:MUTED}},
    ])),
  ], { x: M, y: 1.9, w: CW, colW: [2.85, 2.75, 4.6, 1.833], rowH: [0.34,0.56,0.56,0.56,0.56,0.56],
       border: { type:"solid", color: RULE, pt: 0.75 }, fill: { color: PAPER }, valign: "middle", margin: [4,10,4,10] });

  card(s, M, 5.05, (CW - 0.4)/2, 1.45, "THE UNDERRATED ONE",
    "workflow_dispatch turns a script that runs “from whoever's laptop knows how” into a button anyone can press — with a log of who pressed it and what happened.",
    { size: 13 });
  card(s, M + (CW - 0.4)/2 + 0.4, 5.05, (CW - 0.4)/2, 1.45, "A CRON GOTCHA",
    "Scheduled workflows run on the DEFAULT BRANCH only, and GitHub queues them under load. 06:00 means “at or after 06:00”.",
    { amber: true, size: 13 });
  s.addNotes("Elegir el trigger ES la decisión de diseño. El resto del archivo es plomería.\n\nCuéntalos con los dedos. pull_request es la compuerta de calidad. push a main confirma que main quedó verde. push de un tag es el release. cron es el trabajo que todos olvidan. Y workflow_dispatch es un botón.\n\nworkflow_dispatch es lo más infravalorado de Actions. Todo equipo tiene un script que solo una persona sabe correr. Ponlo detrás de un dispatch y se vuelve un botón auditable, con registro de quién lo pulsó y qué pasó.");
}

/* ═══ 9 · READING A RUN ═══ */
{
  const s = lightSlide();
  title(s, "05", "Make the run explain itself",
    "The Actions tab is where your team meets your workflow. Most workflows are unreadable there — and that is fixable.");

  const colw = (CW - 0.5) / 2;
  s.addText("Name every step", sh({ x: M, y: 1.9, w: colw, h: 0.3, fontFace: F_TITLE, fontSize: 17, bold: true, color: INK }));
  code(s, M, 2.28, colw, [
    ["- name: Guardrail 2 — the tag must", ""],
    ["        match package.json", ""],
    ["  run: ...", ""],
    "",
    ["# without `name:` the UI shows the", "c"],
    ["# whole shell command as the title", "c"],
  ], 12);

  s.addText("Write a summary the run keeps", sh({ x: M + colw + 0.5, y: 1.9, w: colw, h: 0.3, fontFace: F_TITLE, fontSize: 17, bold: true, color: INK }));
  code(s, M + colw + 0.5, 2.28, colw, [
    ["- name: Explain this run", ""],
    ["  if: always()", ""],
    ["  run: |", ""],
    ["    echo \"## CI · Node ${{ matrix.node }}\" \\", ""],
    ["      >> \"$GITHUB_STEP_SUMMARY\"", ""],
    ["# markdown, rendered on the run page", "c"],
  ], 12);

  s.addText("What that buys you", sh({ x: M, y: 4.35, w: CW, h: 0.3, fontFace: F_TITLE, fontSize: 17, bold: true, color: INK }));
  bullets(s, M, 4.75, CW, 1.6, [
    "Someone whose PR went red can see why without reading YAML or scrolling logs",
    "run-name: turns “Release” in the runs list into “Release v1.2.0”",
    "The summary is the right place to record what a guardrail was actually checking",
    "You are documenting the automation where people meet it — not in a file they will not open",
  ], 13.5);
  s.addNotes("Este es el slide que casi todas las charlas de Actions se saltan, y es el que decide si tu equipo adopta algo de esto.\n\nLa pestaña Actions es donde tu equipo se va a encontrar con tu workflow. Si cada paso se titula con un comando de shell crudo y la corrida se llama \"Release\", nadie aprende nada de ahí: solo ve rojo o verde.\n\nNombra cada paso. Usa run-name para que la lista de corridas se pueda leer. Y escribe un job summary: es markdown que agregas a $GITHUB_STEP_SUMMARY, y se renderiza arriba de la página del run.\n\nDEMO: abre cualquier run en checkout-kit. Cada paso tiene nombre, y el resumen explica el trigger, la ref, la versión de Node y para qué servía cada guardarraíl.");
}

/* ═══ 10 · THE CHAIN  (the centrepiece) ═══ */
{
  const s = darkSlide();
  s.addText("The chain: nobody writes a changelog", sh({
    x: M, y: 0.55, w: CW, h: 0.66, fontFace: F_TITLE, fontSize: 32, bold: true, color: PAPER, valign: "middle",
  }));
  s.addText("Four small pieces of configuration that hand off to each other. This is the point of the whole talk.", sh({
    x: M, y: 1.24, w: CW, h: 0.38, fontFace: F_BODY, fontSize: 15, color: FAINT, valign: "middle",
  }));

  chain(s, M, 1.85, CW, [
    ["Open a PR", "touches src/", "you"],
    ["Labelled", "labeler.yml\n→ 'feature'", "auto"],
    ["Squash-merge", "PR title becomes\nthe commit", "you"],
    ["Push a tag", "npm version\n--follow-tags", "you"],
    ["Release", "release.yml groups\nby label", "auto"],
  ], true);

  s.addShape(pres.ShapeType.rect, { x: M, y: 3.6, w: CW, h: 1.5, fill: { color: "16222C" } });
  s.addText("WHAT MAKES IT WORK", sh({
    x: M + 0.32, y: 3.8, w: CW - 0.64, h: 0.24, fontFace: F_CODE, fontSize: 10.5, bold: true, charSpacing: 1.5, color: TEALL,
  }));
  s.addText(
    "Squash merging makes the PR title the commit message. Generated notes read PR titles. Labels decide the section. So a well-titled, correctly-labelled PR writes its own changelog entry — months later, without you.",
    sh({ x: M + 0.32, y: 4.12, w: CW - 0.64, h: 0.85, fontFace: F_TITLE, fontSize: 17, color: PAPER, valign: "top", lineSpacingMultiple: 1.06 }));

  const files = [
    [".github/labeler.yml", "which paths get which label"],
    [".github/workflows/labeler.yml", "applies them on every PR"],
    [".github/release.yml", "which label goes in which section"],
    [".github/workflows/release.yml", "publishes when a tag is pushed"],
  ];
  files.forEach(([f, d], i) => {
    const y = 5.35 + i * 0.42;
    s.addText(f, sh({ x: M, y, w: 4.6, h: 0.36, fontFace: F_CODE, fontSize: 12, color: TEALL, valign: "middle" }));
    s.addText(d, sh({ x: M + 4.75, y, w: CW - 4.75, h: 0.36, fontFace: F_BODY, fontSize: 13, color: FAINT, valign: "middle" }));
  });
  s.addNotes("ESTE ES EL SLIDE. Si se llevan una sola cosa del taller, que sea esta.\n\nCuatro archivos de configuración pequeños que se pasan la posta. Abres un PR que toca src/ — el labeler lo etiqueta \"feature\". Haces squash-merge, así el título del PR se vuelve el mensaje del commit. Empujas un tag. El workflow de release lee todos los PRs mergeados desde el último tag, los agrupa por etiqueta y publica las notas.\n\n(pausa)\n\nNadie escribió un changelog. Nadie se acordó de hacerlo.\n\nAsí se ve automatizar lo repetitivo de verdad. No un workflow brillante: piezas pequeñas que componen.\n\nMuestra los cuatro archivos, y después el release v1.0.0 real construido exactamente por esto.");
}

/* ═══ 11 · RELEASE.YML WALKTHROUGH ═══ */
{
  const s = lightSlide();
  title(s, "04", "release.yml, line by line",
    "Twelve meaningful lines. Two of them are the ones that will cost you half an hour if nobody tells you.");

  const cwL = 7.15;
  code(s, M, 1.9, cwL, [
    ["on:", "k"],
    ["  push:", "k"],
    ["    tags: ['v*']", ""],
    "",
    ["permissions:", "k"],
    ["  contents: write", ""],
    "",
    ["jobs:", "k"],
    ["  release:", "k"],
    ["    steps:", "k"],
    ["      - uses: actions/checkout@v4", ""],
    ["        with: { fetch-depth: 0 }", ""],
    ["      - run: npm test", ""],
    ["      - run: gh release create \\", ""],
    ["            \"$GITHUB_REF_NAME\" --generate-notes", ""],
    ["        env:", "k"],
    ["          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}", ""],
  ], 12.5);

  const xR = M + cwL + 0.45, wR = CW - cwL - 0.45;
  const notes = [
    ["fetch-depth: 0", "Generated notes walk back to the previous tag. The default shallow clone has one commit — this is the number-one reason release notes come out empty.", true],
    ["contents: write", "Without it the token cannot create a release. Declare permissions explicitly and grant only what you use.", true],
    ["npm test first", "A red suite stops the release. The guardrail belongs in the workflow, not in someone's memory.", false],
    ["tag vs package.json", "The workflow asserts they match, so a hand-made tag cannot ship the wrong version.", false],
  ];
  notes.forEach(([lab, body, warn], i) => {
    const y = 1.9 + i * 1.2;
    s.addShape(pres.ShapeType.rect, { x: xR, y, w: wR, h: 1.06, fill: { color: warn ? TINTA : TINT } });
    s.addText(lab, sh({ x: xR + 0.2, y: y + 0.14, w: wR - 0.4, h: 0.24,
      fontFace: F_CODE, fontSize: 11, bold: true, color: warn ? AMBER : TEAL }));
    s.addText(body, sh({ x: xR + 0.2, y: y + 0.42, w: wR - 0.4, h: 0.58,
      fontFace: F_BODY, fontSize: 12, color: INK, valign: "top", lineSpacingMultiple: 1.04 }));
  });
  s.addNotes("Doce líneas con contenido, y dos de ellas son puro conocimiento que se paga caro.\n\nfetch-depth: 0 — checkout trae un solo commit por defecto. Las notas generadas necesitan caminar hacia atrás hasta el tag anterior. Sin eso tus notas salen vacías y no tienes idea de por qué. Es la razón número uno de notas de release en blanco.\n\ncontents: write — sin eso el token es de solo lectura y gh release create falla. Y declarar permissions explícitamente es buena práctica igual: otorga solo lo que usas.\n\nLos dos guardarraíles son el punto de diseño: los tests deben pasar, y el tag debe coincidir con package.json. Esos chequeos viven en el workflow, no en un runbook que nadie lee a las seis de la tarde de un viernes.");
}

/* ═══ 12 · LIVE DEMO ═══ */
{
  const s = darkSlide();
  s.addText("Watch it happen", sh({
    x: M, y: 1.5, w: CW, h: 0.9, fontFace: F_TITLE, fontSize: 42, bold: true, color: PAPER, valign: "middle",
  }));
  code(s, M, 2.65, 8.2, [
    ["npm version minor", ""],
    ["git push --follow-tags", ""],
  ], 17);
  s.addText("Then switch to the Actions tab and say nothing for twenty seconds.", sh({
    x: M, y: 3.95, w: 8.2, h: 0.45, fontFace: F_BODY, fontSize: 16, italic: true, color: TEALL, valign: "middle",
  }));
  const beats = [
    "The Release workflow starts on its own",
    "Tests run · tag is checked against package.json",
    "The Release appears, with notes nobody wrote",
  ];
  beats.forEach((t, i) => {
    const y = 4.6 + i * 0.55;
    s.addShape(pres.ShapeType.ellipse, { x: M, y: y + 0.05, w: 0.32, h: 0.32, fill: { color: TEALL } });
    s.addText(String(i + 1), sh({ x: M, y: y + 0.07, w: 0.32, h: 0.28,
      fontFace: F_CODE, fontSize: 11, bold: true, color: INK, align: "center", valign: "middle" }));
    s.addText(t, sh({ x: M + 0.52, y, w: CW - 0.52, h: 0.42, fontFace: F_BODY, fontSize: 15, color: PAPER, valign: "middle" }));
  });
  s.addShape(pres.ShapeType.rect, { x: M + 8.6, y: 2.65, w: CW - 8.6, h: 1.75, fill: { color: "2A210F" } });
  s.addText("IF THE RUNNER IS SLOW", sh({ x: M + 8.8, y: 2.85, w: CW - 9.0, h: 0.24,
    fontFace: F_CODE, fontSize: 10, bold: true, charSpacing: 1.2, color: AMBERL }));
  s.addText("Have the previous release open in a second tab. Never let a queued runner eat your last five minutes.",
    sh({ x: M + 8.8, y: 3.16, w: CW - 9.0, h: 1.1, fontFace: F_BODY, fontSize: 12.5, color: FAINT, valign: "top", lineSpacingMultiple: 1.08 }));
  s.addNotes("Este es el momento memorable del taller. Hazlo en vivo.\n\nDos comandos, cambias a la pestaña Actions y TE CALLAS. Deja que lo vean arrancar solo.\n\nNarra solo los hitos: arrancó por su cuenta, están corriendo los tests, está verificando el tag contra package.json, y — ahí está el release, con notas que nadie escribió.\n\nRED DE SEGURIDAD: ten el release v1.0.0 abierto en otra pestaña. Si el runner se encola, cámbiate a ella en vez de quedarte mirando un spinner. Nunca dejes que la cola de GitHub se coma tus últimos cinco minutos.");
}

/* ═══ 13 · SECRETS ═══ */
{
  const s = lightSlide();
  title(s, "05", "Secrets in a workflow",
    "Settings → Secrets and variables → Actions.   Scope: repository · environment (with approvals) · organization.");

  code(s, M, 1.95, CW, [
    ["env:", "k"],
    ["  API_KEY:      ${{ secrets.API_KEY }}        # encrypted; masked in logs as ***", ""],
    ["  API_URL:      ${{ vars.API_URL }}           # a variable: config, not a secret", ""],
    ["  GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}   # minted at job start, dies at job end", ""],
  ], 13.5);

  const colw = (CW - 0.5) / 2;
  bullets(s, M, 3.7, colw, 2.0, [
    "GITHUB_TOKEN is created for you. Nobody stores it, nobody rotates it, it cannot leak between runs",
    "Declare permissions: explicitly and grant only what the job uses",
    "An environment adds approval rules — a human clicks before production",
  ], 13.5);

  card(s, M + colw + 0.5, 3.7, colw, 2.0, "THE ONE THAT COSTS AN AFTERNOON",
    "Secrets are NOT exposed to workflows triggered by pull requests from forks. That is deliberate — otherwise anyone could open a PR that prints your tokens.\n\nIf a fork's CI “cannot find the secret”, the workflow design has to change. Not the secret.",
    { amber: true, size: 12.5 });
  s.addNotes("Los secrets se guardan cifrados en Settings y se leen con la sintaxis de secrets. GitHub además los enmascara en los logs: si alguien hace echo del token, en la salida salen asteriscos. Es una red, no una excusa.\n\nGITHUB_TOKEN es el interesante: siempre existe, se crea al arrancar el job y se destruye al terminar. checkout-kit tiene un pipeline de release completo con CERO secretos guardados.\n\nY la regla de los forks, con la que todo equipo choca una vez: el CI de contribuciones externas no ve los secrets, a propósito. Si tu workflow \"no encuentra el secret\" en un PR desde un fork, el diseño está mal, no el secret.");
}

/* ═══ 14 · SECRET SCANNING ═══ */
{
  const s = darkSlide();
  s.addText("When a secret gets committed anyway", sh({
    x: M, y: 0.5, w: CW, h: 0.66, fontFace: F_TITLE, fontSize: 31, bold: true, color: PAPER, valign: "middle",
  }));

  const colw = (CW - 0.5) / 2;
  const layers = [
    ["PUSH PROTECTION", "Refuses the git push at the server, before the secret ever exists in the repo. Recognises patterns from known providers. This is the layer you want."],
    ["SECRET SCANNING", "Scans what is already there, alerts under Security, and with partner providers tells the provider so they can revoke it themselves."],
  ];
  layers.forEach(([lab, body], i) => {
    const x = M + i * (colw + 0.5);
    s.addShape(pres.ShapeType.rect, { x, y: 1.28, w: colw, h: 1.62, fill: { color: "16222C" } });
    s.addText(lab, sh({ x: x + 0.22, y: 1.46, w: colw - 0.44, h: 0.24,
      fontFace: F_CODE, fontSize: 11, bold: true, charSpacing: 1.2, color: TEALL }));
    s.addText(body, sh({ x: x + 0.22, y: 1.78, w: colw - 0.44, h: 1.0,
      fontFace: F_BODY, fontSize: 13, color: FAINT, valign: "top", lineSpacingMultiple: 1.08 }));
  });
  s.addText("Free on public repositories, on by default. Settings → Code security.", sh({
    x: M, y: 3.0, w: CW, h: 0.3, fontFace: F_BODY, fontSize: 12.5, color: MUTED, valign: "middle",
  }));

  s.addShape(pres.ShapeType.rect, { x: M, y: 3.45, w: CW, h: 1.12, fill: { color: "2A210F" } });
  s.addText("THIS REPOSITORY'S FIRST PUSH WAS REJECTED", sh({
    x: M + 0.3, y: 3.62, w: CW - 0.6, h: 0.26, fontFace: F_CODE, fontSize: 10.5, bold: true, charSpacing: 1.4, color: AMBERL }));
  s.addText(
    "The blocked content was the example string inside our own secret-scanning demo. The tool fired on the material written to teach it.",
    sh({ x: M + 0.3, y: 3.92, w: CW - 0.6, h: 0.55, fontFace: F_TITLE, fontSize: 16, color: PAPER, valign: "top" }));

  s.addText("If a secret leaks:  rotate first, clean up after", sh({
    x: M, y: 4.78, w: CW, h: 0.5, fontFace: F_TITLE, fontSize: 25, bold: true, color: AMBERL, valign: "middle",
  }));
  const steps = [
    ["1", "Revoke or rotate the credential at the provider.  Right now."],
    ["2", "Only then clean the history."],
    ["3", "Everyone re-clones."],
  ];
  steps.forEach(([n, t], i) => {
    const y = 5.35 + i * 0.44;
    s.addShape(pres.ShapeType.ellipse, { x: M, y: y + 0.02, w: 0.32, h: 0.32, fill: { color: AMBERL } });
    s.addText(n, sh({ x: M, y: y + 0.04, w: 0.32, h: 0.28, fontFace: F_CODE, fontSize: 11, bold: true, color: INK, align: "center", valign: "middle" }));
    s.addText(t, sh({ x: M + 0.52, y, w: CW - 0.52, h: 0.38, fontFace: F_BODY, fontSize: 15, color: PAPER, valign: "middle" }));
  });
  s.addText("Deleting the commit does not invalidate the token. Assume it was cloned, forked, cached or indexed.", sh({
    x: M, y: 6.72, w: CW, h: 0.4, fontFace: F_BODY, fontSize: 13, italic: true, color: FAINT, valign: "middle",
  }));
  s.addNotes("PAUSA. CAMBIA EL TONO. Esto es lo más importante de los 30 minutos.\n\nCuenta la historia: el primer push de este repo fue rechazado. El contenido bloqueado era el string de ejemplo dentro de nuestras propias instrucciones de la demo de secret scanning. La herramienta se disparó con el material escrito para enseñarla. Nada se filtró — los commits nunca llegaron a GitHub.\n\nY aquí la decisión que importó: el mensaje de rechazo ofrece una URL que desbloquea el push. No la usamos. La historia nunca se había empujado a ningún lado, así que era privada, así que la reescribimos. Esa es la regla del primer bloque, aplicada bajo presión.\n\nDespués la frase que salva incidentes: ROTA PRIMERO, LIMPIA DESPUÉS. Borrar el commit no invalida el token. Asume que fue clonado, forkeado, cacheado o indexado por un bot.\n\nEl postmortem completo está en la wiki del repo.");
}

/* ═══ 15 · AUTOMATIONS TOMORROW ═══ */
{
  const s = lightSlide();
  title(s, "05", "Four you can turn on tomorrow",
    "None of these require you to write a workflow from scratch. Two of them are a single config file.");

  const items = [
    ["Dependabot", ".github/dependabot.yml", "Opens PRs when your actions or dependencies move, and alerts on vulnerabilities. It opened four on this repo within a minute of it going public."],
    ["CODEOWNERS", ".github/CODEOWNERS", "Requests reviewers automatically by path. In checkout-kit, any PR touching src/money.js gets a second pair of eyes without anyone remembering to ask."],
    ["Labeler", "actions/labeler", "Labels PRs by the folders they touch — the first link in the changelog chain."],
    ["Stale", "actions/stale", "Closes abandoned issues and PRs on a schedule, so nobody has to be the person who nags."],
  ];
  const cw2 = (CW - 0.4) / 2;
  items.forEach(([name, file, body], i) => {
    const x = M + (i % 2) * (cw2 + 0.4);
    const y = 1.9 + Math.floor(i / 2) * 2.3;
    s.addShape(pres.ShapeType.rect, { x, y, w: cw2, h: 2.05, fill: { color: TINT } });
    s.addText(name, sh({ x: x + 0.24, y: y + 0.2, w: cw2 - 0.48, h: 0.34,
      fontFace: F_TITLE, fontSize: 19, bold: true, color: INK }));
    s.addText(file, sh({ x: x + 0.24, y: y + 0.58, w: cw2 - 0.48, h: 0.26,
      fontFace: F_CODE, fontSize: 11.5, color: TEAL }));
    s.addText(body, sh({ x: x + 0.24, y: y + 0.92, w: cw2 - 0.48, h: 1.0,
      fontFace: F_BODY, fontSize: 13, color: INK, valign: "top", lineSpacingMultiple: 1.08 }));
  });
  s.addText("And one setting: Rules → Ruleset → Require status checks to pass. That is what turns your CI from a report into a gate.", sh({
    x: M, y: 6.35, w: CW, h: 0.45, fontFace: F_BODY, fontSize: 14.5, italic: true, color: TEAL, valign: "middle",
  }));
  s.addNotes("Ninguna de estas necesita que escribas YAML desde cero.\n\nDependabot es un solo archivo de configuración. Abrió cuatro PRs en checkout-kit en menos de un minuto de que el repo se hizo público — y son bumps de versión mayor, así que son una buena excusa para hablar de revisar lo que un bot propone en vez de mergear a ciegas.\n\nCODEOWNERS es un archivo con patrones de ruta. Miren la línea de src/money.js: la matemática de dinero siempre lleva un segundo revisor, y nadie tiene que acordarse de pedirlo.\n\nCierra el bloque con el ruleset. Todo lo que vimos hoy es opcional hasta que \"Require status checks to pass\" esté activo.");
}

/* ═══ 16 · WIKI / DOCS / GIST ═══ */
{
  const s = lightSlide();
  title(s, "06", "Where the automation gets documented",
    "A GitHub Wiki is its own Git repository — with history and diffs, but never part of a pull request.");

  const cw3 = (CW - 0.6) / 3, cy = 1.95, ch = 2.5;
  const cols = [
    ["/docs  IN THE REPO", "What the workflows do", "Changes with the code, so it is reviewed in the same PR"],
    ["WIKI", "Release runbook, incidents, onboarding, FAQ", "Changes on another rhythm, edited by people who never open a PR"],
    ["GIST", "A failing run's log, pasted into a ticket", "Ephemeral. A mini-repo with history"],
  ];
  cols.forEach(([lab, what, why], i) => {
    const x = M + i * (cw3 + 0.3);
    s.addShape(pres.ShapeType.rect, { x, y: cy, w: cw3, h: ch, fill: { color: TINT } });
    s.addText(lab, sh({ x: x + 0.24, y: cy + 0.22, w: cw3 - 0.48, h: 0.26,
      fontFace: F_CODE, fontSize: 11, bold: true, charSpacing: 1.1, color: TEAL }));
    s.addText(what, sh({ x: x + 0.24, y: cy + 0.6, w: cw3 - 0.48, h: 0.95,
      fontFace: F_TITLE, fontSize: 16, bold: true, color: INK, valign: "top", lineSpacingMultiple: 1.05 }));
    s.addText(why, sh({ x: x + 0.24, y: cy + 1.62, w: cw3 - 0.48, h: 0.8,
      fontFace: F_BODY, fontSize: 12.5, color: MUTED, valign: "top", lineSpacingMultiple: 1.06 }));
  });

  s.addText("Applied to today: .github/README.md indexes the workflows and lives with them. The release runbook and the incident postmortem live in the wiki.", sh({
    x: M, y: 4.65, w: CW, h: 0.5, fontFace: F_BODY, fontSize: 14, italic: true, color: TEAL, valign: "top", lineSpacingMultiple: 1.06,
  }));
  card(s, M, 5.3, CW, 1.2, "AND THE MISCONCEPTION WORTH SAYING OUT LOUD",
    "A gist marked “secret” is not private. It is unlisted — anyone with the URL opens it, no account and no session. Never credentials, customer data or database dumps.",
    { amber: true, size: 13.5 });
  s.addNotes("Rápido, un minuto. Una wiki de GitHub es su propio repositorio git: clonas la URL del repo con punto wiki punto git al final.\n\nLa regla: lo que describe el código va en /docs, para que se revise en el mismo PR. El proceso y el contexto van en la wiki. Aplicado a hoy: el índice de workflows vive junto a los workflows; el runbook de release y el postmortem del incidente viven en la wiki.\n\nY después la advertencia del gist, que no es opcional: \"secret\" quiere decir no listado, no privado. Cualquiera con la URL lo abre, sin cuenta y sin sesión.");
}

/* ═══ 17 · CLOSE ═══ */
{
  const s = darkSlide();
  s.addText("Three lines", sh({
    x: M, y: 0.6, w: CW, h: 0.6, fontFace: F_TITLE, fontSize: 30, bold: true, color: PAPER, valign: "middle",
  }));
  const lines = [
    "Private history you rewrite. Public history you correct by adding.",
    "A workflow is only a gate once the ruleset says so.",
    "If you do it twice by hand, it is a workflow.",
  ];
  lines.forEach((t, i) => {
    const y = 1.4 + i * 0.66;
    s.addShape(pres.ShapeType.ellipse, { x: M, y: y + 0.06, w: 0.38, h: 0.38, fill: { color: TEALL } });
    s.addText(String(i + 1), sh({ x: M, y: y + 0.09, w: 0.38, h: 0.32,
      fontFace: F_CODE, fontSize: 12, bold: true, color: INK, align: "center", valign: "middle" }));
    s.addText(t, sh({ x: M + 0.6, y, w: CW - 0.6, h: 0.5, fontFace: F_TITLE, fontSize: 19, color: PAPER, valign: "middle" }));
  });

  const colw = (CW - 0.5) / 2;
  const doY = 3.55, doH = 2.35;
  s.addShape(pres.ShapeType.rect, { x: M, y: doY, w: colw, h: doH, fill: { color: "16222C" } });
  s.addText("DO", sh({ x: M + 0.26, y: doY + 0.18, w: colw - 0.52, h: 0.26,
    fontFace: F_CODE, fontSize: 11, bold: true, charSpacing: 1.4, color: TEALL }));
  bullets(s, M + 0.26, doY + 0.56, colw - 0.52, doH - 0.78, [
    "Name every step, and write a job summary",
    "Declare permissions: and grant only what you use",
    "fetch-depth: 0 whenever notes or history matter",
    "Require status checks to pass",
  ], 13);

  s.addShape(pres.ShapeType.rect, { x: M + colw + 0.5, y: doY, w: colw, h: doH, fill: { color: "16222C" } });
  s.addText("DON'T", sh({ x: M + colw + 0.76, y: doY + 0.18, w: colw - 0.52, h: 0.26,
    fontFace: F_CODE, fontSize: 11, bold: true, charSpacing: 1.4, color: AMBERL }));
  bullets(s, M + colw + 0.76, doY + 0.56, colw - 0.52, doH - 0.78, [
    "Assume git push sends your tags",
    "Click “allow this secret” on a blocked push",
    "Keep secrets in the .yml or a committed .env",
    "Move a tag that has already been published",
  ], 13);

  s.addText("Everything today runs at  github.com/KevinMatamoros/checkout-kit  —  clone it, break it, read the Actions tab.", sh({
    x: M, y: 6.15, w: CW, h: 0.45, fontFace: F_CODE, fontSize: 13.5, color: TEALL, valign: "middle",
  }));
  s.addNotes("Tres frases y los dejo ir.\n\nUno: lo privado se reescribe, lo público se corrige agregando.\nDos: un workflow solo es una compuerta cuando el ruleset lo dice. Todo lo demás es un reporte.\nTres: si lo haces dos veces a mano, es un workflow.\n\n(pausa)\n\nLo que me gustaría que se lleven no es ningún workflow en particular. Es que cuatro archivos de configuración pequeños, ninguno de ellos brillante, encadenados producen un release que se documenta solo. Ese es todo el truco.\n\nComparte el link del repo ANTES de abrir Q&A — la gente se empieza a ir.");
}

pres.writeFile({ fileName: "Git-Beyond-the-Basics-II-Workflows.pptx" }).then(() => {
  console.log("wrote Git-Beyond-the-Basics-II-Workflows.pptx");
});
