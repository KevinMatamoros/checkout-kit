const pptxgen = require("pptxgenjs");

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE";            // 13.333 x 7.5
pres.author = "Kevin";
pres.title = "Git Beyond the Basics II";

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

/* ══════════════════════════════════════════════════════════════════════
   1 · TITLE
   ═══════════════════════════════════════════════════════════════════ */
{
  const s = darkSlide();
  s.addText("WORKSHOP  ·  INTERMEDIATE-TO-ADVANCED", sh({
    x: M, y: 1.65, w: CW, h: 0.3,
    fontFace: F_CODE, fontSize: 12, color: TEALL, charSpacing: 2,
  }));
  s.addText([
    { text: "Git Beyond the Basics ", options: { color: PAPER } },
    { text: "II", options: { color: TEALL } },
  ], sh({
    x: M, y: 2.1, w: CW, h: 1.15,
    fontFace: F_TITLE, fontSize: 54, bold: true, valign: "middle",
  }));
  s.addText("GitHub end to end", sh({
    x: M, y: 3.25, w: CW, h: 0.5,
    fontFace: F_TITLE, fontSize: 26, color: FAINT, valign: "middle",
  }));
  s.addText(
    "Not a tour of commands. The story of one change — from the moment you write it\nto the moment it reaches production, versioned, shipped and documented.",
    sh({
      x: M, y: 4.05, w: 8.6, h: 0.9,
      fontFace: F_BODY, fontSize: 16, color: FAINT, valign: "top", lineSpacingMultiple: 1.15,
    }));
  s.addText("Along that route there are six decisions most teams make out of habit rather than judgment.", sh({
    x: M, y: 5.15, w: 9.2, h: 0.4,
    fontFace: F_BODY, fontSize: 15, italic: true, color: TEALL, valign: "middle",
  }));
  s.addNotes("Levanten la mano: ¿quién ha hecho git reset --hard y ha sentido ese silencio de dos segundos justo después?\n\nHoy no vamos a hacer un tour de comandos de Git. Vamos a seguir UN cambio desde el momento en que lo escribes hasta que llega a producción. Seis paradas en esa ruta, y en cada una hay una decisión que la mayoría de los equipos toma por costumbre en vez de por criterio. Eso es lo que venimos a arreglar.\n\nPreséntate en 20 segundos. Establece el pacto: preguntas al final — una interrupción larga se come un bloque entero.");
}

/* ══════════════════════════════════════════════════════════════════════
   2 · THE MAP
   ═══════════════════════════════════════════════════════════════════ */
{
  const s = darkSlide();
  s.addText("The map of a change", sh({
    x: M, y: 0.6, w: CW, h: 0.7,
    fontFace: F_TITLE, fontSize: 34, bold: true, color: PAPER, valign: "middle",
  }));
  s.addText("Only the first stop is Git. The other five are GitHub — and that is the point of today.", sh({
    x: M, y: 1.32, w: CW, h: 0.4,
    fontFace: F_BODY, fontSize: 16, color: FAINT, valign: "middle",
  }));

  const stops = [
    ["01", "Undo",     "checkout · switch\nreset · revert\nreflog"],
    ["02", "Merge",    "merge commit\nsquash\nrebase-merge"],
    ["03", "Tag",      "annotated tags\nSemVer\n--follow-tags"],
    ["04", "Ship",     "GitHub Releases\ngenerated notes\nrelease.yml"],
    ["05", "Automate", "Actions · triggers\nsecrets\nsecret scanning"],
    ["06", "Document", "Wiki\n/docs\nGist"],
  ];
  const colW = CW / 6;
  const lineY = 2.62;
  s.addShape(pres.ShapeType.rect, {
    x: M + colW / 2, y: lineY, w: CW - colW, h: 0.025, fill: { color: "2A3B49" },
  });
  stops.forEach(([n, label, detail], i) => {
    const cx = M + colW * i + colW / 2;
    s.addShape(pres.ShapeType.ellipse, {
      x: cx - 0.23, y: lineY - 0.21, w: 0.46, h: 0.46,
      fill: { color: INK }, line: { color: TEALL, width: 2 },
    });
    s.addText(n, sh({
      x: cx - 0.23, y: lineY - 0.165, w: 0.46, h: 0.37,
      fontFace: F_CODE, fontSize: 11, bold: true, color: TEALL,
      align: "center", valign: "middle",
    }));
    s.addText(label, sh({
      x: cx - colW / 2 + 0.1, y: lineY + 0.42, w: colW - 0.2, h: 0.38,
      fontFace: F_TITLE, fontSize: 18, bold: true, color: PAPER, align: "center", valign: "middle",
    }));
    s.addText(detail, sh({
      x: cx - colW / 2 + 0.1, y: lineY + 0.85, w: colW - 0.2, h: 1.0,
      fontFace: F_BODY, fontSize: 12, color: FAINT, align: "center",
      valign: "top", lineSpacingMultiple: 1.12,
    }));
  });

  // the golden rule
  s.addShape(pres.ShapeType.rect, { x: M, y: 5.3, w: CW, h: 1.52, fill: { color: "16222C" } });
  s.addText("THE ONE RULE WORTH MEMORIZING", sh({
    x: M + 0.35, y: 5.54, w: CW - 0.7, h: 0.26,
    fontFace: F_CODE, fontSize: 10.5, bold: true, charSpacing: 1.6, color: TEALL,
  }));
  s.addText([
    { text: "Private", options: { color: TEALL, bold: true } },
    { text: " history you rewrite.  ", options: { color: PAPER } },
    { text: "Public", options: { color: TEALL, bold: true } },
    { text: " history you correct by adding.  ", options: { color: PAPER } },
    { text: "Repetitive", options: { color: TEALL, bold: true } },
    { text: " work you automate.", options: { color: PAPER } },
  ], sh({
    x: M + 0.35, y: 5.9, w: CW - 0.7, h: 0.82,
    fontFace: F_TITLE, fontSize: 18, valign: "middle", lineSpacingMultiple: 1.05,
  }));

  s.addNotes("Seis paradas. Y fíjense en algo: solo la primera es Git. Las otras cinco son GitHub, y ahí está el punto del taller.\n\nPorque casi todos usamos GitHub como \"el lugar donde subo el código\". GitHub es en realidad el motor de integración, versionado, automatización y conocimiento del equipo. Lo que vamos a ver son, literalmente, 30 líneas de YAML y cinco casillas en Settings.\n\nPREGUNTA: ¿cuántos tienen hoy un workflow de Actions corriendo en su repo principal? ¿Y cuántos han entrado alguna vez a la pestaña Settings? La diferencia entre las dos manos es la justificación del taller.");
}

/* ══════════════════════════════════════════════════════════════════════
   3 · THREE AREAS · switch / restore
   ═══════════════════════════════════════════════════════════════════ */
{
  const s = lightSlide();
  title(s, "01", "checkout is broken by design",
    "It did two different jobs — switching branches and restoring files. Since Git 2.23 they are split.");

  // the three areas strip
  const bw = 3.5, by = 1.85, bh = 0.78;
  const areas = [["working directory", "your files"], ["staging (index)", "git add"], ["repository", "git commit"]];
  areas.forEach(([a, b], i) => {
    const x = M + i * (bw + 0.52);
    s.addShape(pres.ShapeType.rect, { x, y: by, w: bw, h: bh, fill: { color: TINT } });
    s.addText(a, sh({
      x: x + 0.18, y: by + 0.14, w: bw - 0.36, h: 0.28,
      fontFace: F_BODY, fontSize: 14.5, bold: true, color: INK,
    }));
    s.addText(b, sh({
      x: x + 0.18, y: by + 0.44, w: bw - 0.36, h: 0.24,
      fontFace: F_CODE, fontSize: 11, color: MUTED,
    }));
    if (i < 2) {
      s.addText("→", sh({
        x: x + bw + 0.02, y: by, w: 0.48, h: bh,
        fontFace: F_BODY, fontSize: 20, color: TEAL, align: "center", valign: "middle",
      }));
    }
  });
  s.addText("+  HEAD  =  the “where am I” pointer", sh({
    x: M, y: 2.72, w: CW, h: 0.3,
    fontFace: F_CODE, fontSize: 12, color: TEAL, valign: "middle",
  }));

  const colw = (CW - 0.5) / 2;
  s.addText("Branches", sh({
    x: M, y: 3.25, w: colw, h: 0.3, fontFace: F_TITLE, fontSize: 17, bold: true, color: INK,
  }));
  code(s, M, 3.62, colw, [
    "git switch branch",
    "git switch -c new",
    ["git switch -            # previous branch", ""],
    "",
    ["git switch --detach <sha>", ""],
    ["  # detached HEAD is not an error:", "c"],
    ["  # it means \"I am looking at the past\"", "c"],
  ], 12.5);

  s.addText("Files", sh({
    x: M + colw + 0.5, y: 3.25, w: colw, h: 0.3, fontFace: F_TITLE, fontSize: 17, bold: true, color: INK,
  }));
  code(s, M + colw + 0.5, 3.62, colw, [
    "git restore app.js",
    ["  # discard local changes", "c"],
    "git restore --staged app.js",
    ["  # unstage, keep the change", "c"],
    "git restore --source=HEAD~2 \\",
    "            app.js",
    ["  # pull it from 2 commits ago", "c"],
  ], 12.5);

  s.addText("If you change one habit tomorrow, make it this one: git restore --staged instead of git reset to unstage.", sh({
    x: M, y: 6.45, w: CW, h: 0.4,
    fontFace: F_BODY, fontSize: 14.5, italic: true, color: TEAL, valign: "middle",
  }));

  s.addNotes("Todo comando de deshacer se vuelve obvio cuando sabes qué área toca. Tres áreas y un puntero. Eso es Git.\n\nPrimera noticia útil del día: git checkout está roto por diseño. Hacía dos trabajos completamente distintos —cambiar de rama y restaurar archivos— y esa es la causa de la mitad de la confusión de Git en el mundo. Desde 2.23: switch para ramas, restore para archivos.\n\nDEMO: git restore --staged contra git restore sobre el mismo archivo, mostrando git status entre medio.");
}

/* ══════════════════════════════════════════════════════════════════════
   4 · RESET
   ═══════════════════════════════════════════════════════════════════ */
{
  const s = lightSlide();
  title(s, "01", "reset: the three modes",
    "It moves the branch pointer backwards. All that changes is how far it drags the other areas.");

  s.addTable([
    [
      { text: "MODE",    options: { bold: true, fontFace: F_CODE, fontSize: 11, color: MUTED, charSpacing: 1 } },
      { text: "HEAD",    options: { bold: true, fontFace: F_CODE, fontSize: 11, color: MUTED, charSpacing: 1, align: "center" } },
      { text: "STAGING", options: { bold: true, fontFace: F_CODE, fontSize: 11, color: MUTED, charSpacing: 1, align: "center" } },
      { text: "FILES",   options: { bold: true, fontFace: F_CODE, fontSize: 11, color: MUTED, charSpacing: 1, align: "center" } },
      { text: "WHAT IT IS FOR", options: { bold: true, fontFace: F_CODE, fontSize: 11, color: MUTED, charSpacing: 1 } },
    ],
    [
      { text: "--soft", options: { fontFace: F_CODE, fontSize: 14, color: INK, bold: true } },
      { text: "moves", options: { fontFace: F_BODY, fontSize: 13, color: TEAL, bold: true, align: "center" } },
      { text: "—", options: { fontFace: F_BODY, fontSize: 13, color: FAINT, align: "center" } },
      { text: "—", options: { fontFace: F_BODY, fontSize: 13, color: FAINT, align: "center" } },
      { text: "Redo the last N commits — everything lands staged", options: { fontFace: F_BODY, fontSize: 13, color: INK } },
    ],
    [
      { text: "--mixed  (default)", options: { fontFace: F_CODE, fontSize: 14, color: INK, bold: true } },
      { text: "moves", options: { fontFace: F_BODY, fontSize: 13, color: TEAL, bold: true, align: "center" } },
      { text: "clears", options: { fontFace: F_BODY, fontSize: 13, color: TEAL, bold: true, align: "center" } },
      { text: "—", options: { fontFace: F_BODY, fontSize: 13, color: FAINT, align: "center" } },
      { text: "Undo commits and rebuild them from scratch", options: { fontFace: F_BODY, fontSize: 13, color: INK } },
    ],
    [
      { text: "--hard", options: { fontFace: F_CODE, fontSize: 14, color: AMBER, bold: true } },
      { text: "moves", options: { fontFace: F_BODY, fontSize: 13, color: TEAL, bold: true, align: "center" } },
      { text: "clears", options: { fontFace: F_BODY, fontSize: 13, color: TEAL, bold: true, align: "center" } },
      { text: "OVERWRITES", options: { fontFace: F_BODY, fontSize: 12, color: AMBER, bold: true, align: "center" } },
      { text: "Clean slate — the only one that can lose work", options: { fontFace: F_BODY, fontSize: 13, color: INK } },
    ],
  ], {
    x: M, y: 1.82, w: CW,
    colW: [2.5, 1.25, 1.35, 1.75, 5.183],
    rowH: [0.34, 0.5, 0.5, 0.5],
    border: { type: "solid", color: RULE, pt: 0.75 },
    fill: { color: PAPER },
    valign: "middle",
    margin: [4, 10, 4, 10],
  });

  s.addText("The headline case — a local squash without interactive rebase", sh({
    x: M, y: 3.9, w: CW, h: 0.3, fontFace: F_TITLE, fontSize: 17, bold: true, color: INK,
  }));
  code(s, M, 4.28, 7.3, [
    ["git reset --soft HEAD~3", ""],
    ["  # the 3 commits vanish, their changes stay staged", "c"],
    ["git commit -m \"feat(profile): add profile screen\"", ""],
  ], 13);

  card(s, M + 7.6, 4.28, CW - 7.6, 1.78, "CAREFUL",
    "--hard discards uncommitted changes with no safety net. The reflog saves commits, not a dirty working directory. When in doubt: git stash -u first.",
    { amber: true, size: 12.5 });

  s.addText("Who had ever used --soft before?  Usually very few hands. It is the best gift you give in this block.", sh({
    x: M, y: 6.35, w: CW, h: 0.4,
    fontFace: F_BODY, fontSize: 13.5, italic: true, color: MUTED, valign: "middle",
  }));

  s.addNotes("reset mueve el puntero de tu rama hacia atrás. Lo único que cambia entre los modos es hasta dónde arrastra a las otras dos áreas. Soft mueve solo la rama; mixed además limpia el staging; hard además pisa tus archivos.\n\nESCRÍBELO EN VIVO: git reset --soft HEAD~3, y después git commit. Tenías tres commits que decían wip, wip 2 y \"ya sirve\". Los tres desaparecen, sus cambios quedan en el staging, y escribes un commit decente. Un squash sin tocar rebase interactivo. Diez segundos.\n\nAdvertencia: --hard es el único que puede perder trabajo de verdad. El reflog salva commits, no un working directory sucio.");
}

/* ══════════════════════════════════════════════════════════════════════
   5 · REVERT + GOLDEN RULE
   ═══════════════════════════════════════════════════════════════════ */
{
  const s = lightSlide();
  title(s, "01", "revert: undoing forwards",
    "It deletes nothing. It creates a new commit whose content is the inverse of the original.");

  // the rule, as two stacked statements
  const ry = 1.82, rh = 0.72;
  s.addShape(pres.ShapeType.rect, { x: M, y: ry, w: CW, h: rh, fill: { color: TINT } });
  s.addText([
    { text: "reset", options: { fontFace: F_CODE, bold: true, color: TEAL, fontSize: 19 } },
    { text: "  rewrites  →  only for history nobody else has", options: { fontFace: F_TITLE, fontSize: 19, color: INK } },
  ], sh({ x: M + 0.3, y: ry, w: CW - 0.6, h: rh, valign: "middle" }));

  s.addShape(pres.ShapeType.rect, { x: M, y: ry + rh + 0.12, w: CW, h: rh, fill: { color: TINT } });
  s.addText([
    { text: "revert", options: { fontFace: F_CODE, bold: true, color: TEAL, fontSize: 19 } },
    { text: "  adds  →  for anything already on main", options: { fontFace: F_TITLE, fontSize: 19, color: INK } },
  ], sh({ x: M + 0.3, y: ry + rh + 0.12, w: CW - 0.6, h: rh, valign: "middle" }));

  const colw = (CW - 0.5) / 2;
  code(s, M, 3.62, colw, [
    "git revert <sha>",
    "git revert --no-edit <sha>",
    "",
    "git revert -n <sha1>^..<sha2>",
    ["  # a range as one commit", "c"],
    "",
    "git revert -m 1 <merge-sha>",
    ["  # reverting a MERGE", "c"],
  ], 13);

  s.addText("Which side am I on?", sh({
    x: M + colw + 0.5, y: 3.62, w: colw, h: 0.3,
    fontFace: F_TITLE, fontSize: 17, bold: true, color: INK,
  }));
  code(s, M + colw + 0.5, 4.0, colw, [
    "git branch -r --contains <sha>",
  ], 13);
  s.addText("If the commit shows up on a remote, it is public. You revert it.", sh({
    x: M + colw + 0.5, y: 4.62, w: colw, h: 0.58,
    fontFace: F_BODY, fontSize: 14, color: INK, valign: "top",
  }));
  card(s, M + colw + 0.5, 5.32, colw, 1.2, "TIP",
    "-m 1 means “keep parent number 1” — and parent 1 of a merge commit is always the branch it was merged into.",
    { size: 12.5 });

  s.addNotes("revert no borra nada. Crea un commit nuevo cuyo contenido es el inverso del original. La historia queda intacta —con el error y con su corrección— y por eso es la única opción segura en una rama compartida.\n\nAlguien va a pensar: \"pero entonces el error queda ahí para siempre, feo\". Sí. Y eso es exactamente lo que quieres: un main que cuenta la verdad. La alternativa es reescribir la historia bajo los pies de ocho personas que ya la clonaron, y eso no es limpieza: es un incidente.\n\nDEMO: git revert sobre el commit \"fix: bump timeout to 300s\" del sandbox.\n\n-m 1 conserva el padre número 1, que siempre es la rama a la que se fusionó. Es la pregunta de entrevista más común sobre revert.");
}

/* ══════════════════════════════════════════════════════════════════════
   6 · REFLOG
   ═══════════════════════════════════════════════════════════════════ */
{
  const s = lightSlide();
  title(s, "01", "reflog: the safety net",
    "Every move of HEAD for the last ~90 days — including commits git log will never show you.");

  code(s, M, 1.95, 8.6, [
    ["$ git reflog", ""],
    ["a1b2c3d HEAD@{0}: reset: moving to HEAD~3", ""],
    ["9f8e7d6 HEAD@{1}: commit: feat: profile screen", ""],
    ["                                    <-- \"lost\"", "c"],
    "",
    ["$ git reset --hard HEAD@{1}", ""],
    ["                                    <-- recovered", "c"],
  ], 14);

  card(s, M + 8.9, 1.95, CW - 8.9, 2.0, "LINE FOR THE ROOM",
    "In Git, if it was ever committed, it is almost never lost. It is unreferenced — which is a very different thing.",
    { size: 13 });

  s.addText("Give that line to the next colleague you find panicking.", sh({
    x: M + 8.9, y: 4.1, w: CW - 8.9, h: 0.4,
    fontFace: F_BODY, fontSize: 13, italic: true, color: MUTED, valign: "top",
  }));

  s.addNotes("El reflog registra cada movimiento de HEAD de los últimos noventa días. Incluso de commits que ya no están en ninguna rama y que git log no te va a mostrar jamás.\n\nGuárdense esta frase y regálensela al próximo compañero en pánico: en Git, si alguna vez estuvo commiteado, casi nunca está perdido. Está desreferenciado, que es muy distinto.");
}

/* ══════════════════════════════════════════════════════════════════════
   7 · CHALLENGE  (dark)
   ═══════════════════════════════════════════════════════════════════ */
{
  const s = darkSlide();
  s.addText("Your turn", sh({
    x: M, y: 0.62, w: CW, h: 0.4,
    fontFace: F_CODE, fontSize: 13, color: TEALL, charSpacing: 2, valign: "middle",
  }));
  s.addText("Fix the mess", sh({
    x: M, y: 1.05, w: CW, h: 0.8,
    fontFace: F_TITLE, fontSize: 40, bold: true, color: PAPER, valign: "middle",
  }));

  code(s, M, 2.05, 6.2, [["bash demo/setup-demo.sh      # -> /tmp/git-demo", "c"]], 13);

  const items = [
    ["1", "Squash the 3 commits on feature-x", "into one, with a decent message"],
    ["2", "On main, undo “fix: bump timeout to 300s”", "without rewriting history"],
    ["3", "Recover what you squashed in step 1", "using the reflog"],
  ];
  items.forEach(([n, a, b], i) => {
    const y = 3.05 + i * 1.05;
    s.addShape(pres.ShapeType.ellipse, { x: M, y, w: 0.46, h: 0.46, fill: { color: TEALL } });
    s.addText(n, sh({
      x: M, y: y + 0.045, w: 0.46, h: 0.37,
      fontFace: F_CODE, fontSize: 14, bold: true, color: INK, align: "center", valign: "middle",
    }));
    s.addText(a, sh({
      x: M + 0.68, y: y - 0.02, w: 8.4, h: 0.34,
      fontFace: F_TITLE, fontSize: 19, bold: true, color: PAPER, valign: "middle",
    }));
    s.addText(b, sh({
      x: M + 0.68, y: y + 0.33, w: 8.4, h: 0.3,
      fontFace: F_BODY, fontSize: 14, color: FAINT, valign: "middle",
    }));
  });

  s.addShape(pres.ShapeType.rect, { x: M + 9.35, y: 3.05, w: CW - 9.35, h: 2.45, fill: { color: "16222C" } });
  s.addText("WATCH FOR", sh({
    x: M + 9.55, y: 3.25, w: CW - 9.75, h: 0.26,
    fontFace: F_CODE, fontSize: 10.5, bold: true, charSpacing: 1.4, color: AMBERL,
  }));
  s.addText(
    "Someone will use reset on step 2. That is the pedagogically perfect mistake — let it happen, then ask what " +
    "would have gone wrong if that branch were already on the remote.",
    sh({
      x: M + 9.55, y: 3.6, w: CW - 9.75, h: 1.75,
      fontFace: F_BODY, fontSize: 13, color: FAINT, valign: "top", lineSpacingMultiple: 1.1,
    }));

  s.addNotes("CRONÓMETRO VISIBLE. Dos minutos, ni uno más. Circula por la sala.\n\nEl error que vas a ver: reset --hard en el paso 2. Déjalo pasar — es el error pedagógicamente perfecto.\n\nDEBRIEF (30 s): \"¿Alguien usó reset en el paso 2? Levanten la mano sin vergüenza. Ahora imaginen que esa rama ya estaba en el remoto y tres personas la tenían clonada.\"\n\nESTE SLIDE ES TU AMORTIGUADOR. Si vas atrasado, hazlo tú en 45 segundos narrando en voz alta.");
}

/* ══════════════════════════════════════════════════════════════════════
   8 · THREE PR BUTTONS
   ═══════════════════════════════════════════════════════════════════ */
{
  const s = lightSlide();
  title(s, "02", "The three PR buttons",
    "They are not cosmetic. They change what you can do afterwards.");

  const cw2 = (CW - 0.6) / 3, cy = 1.9, ch = 3.45;
  const cols = [
    ["MERGE COMMIT", "Every commit + a merge commit",
      ["Gain: faithful history, the PR is visible in the graph", "Lose: noise — main's log fills with WIP", "Pick it when you need commit-level traceability"], false],
    ["SQUASH AND MERGE", "1 commit per PR",
      ["Gain: readable main; reverting a feature is one command", "Lose: intra-PR detail", "Pick it for a product team with PRs that live 1–3 days"], true],
    ["REBASE AND MERGE", "Every commit, no merge commit",
      ["Gain: linear and granular", "Lose: demands every commit be good; SHAs change", "Pick it only if atomic-commit discipline already exists"], false],
  ];
  cols.forEach(([label, lands, pts, star], i) => {
    const x = M + i * (cw2 + 0.3);
    s.addShape(pres.ShapeType.rect, { x, y: cy, w: cw2, h: ch, fill: { color: star ? "E3EEEF" : TINT } });
    s.addText(label + (star ? "   ★" : ""), sh({
      x: x + 0.24, y: cy + 0.22, w: cw2 - 0.48, h: 0.28,
      fontFace: F_CODE, fontSize: 11, bold: true, charSpacing: 1.1, color: TEAL,
    }));
    s.addText(lands, sh({
      x: x + 0.24, y: cy + 0.58, w: cw2 - 0.48, h: 0.62,
      fontFace: F_TITLE, fontSize: 18, bold: true, color: INK, valign: "top", lineSpacingMultiple: 1.0,
    }));
    bullets(s, x + 0.24, cy + 1.32, cw2 - 0.48, ch - 1.55, pts, 13);
  });

  s.addText(
    "The most common team failure is not picking the wrong strategy — it is not picking one at all.",
    sh({
      x: M, y: 5.55, w: CW, h: 0.4,
      fontFace: F_BODY, fontSize: 15, italic: true, color: TEAL, valign: "middle",
    }));
  code(s, M, 6.0, CW, [
    ["git merge --no-ff branch     # force the merge commit        git config --global merge.conflictstyle zdiff3", "c"],
  ], 12.5);

  s.addNotes("GitHub te da tres botones para cerrar un PR, y la mayoría pulsa el que está por defecto sin pensarlo. No son estéticos: cambian lo que puedes hacer después.\n\nMerge commit conserva todo: los quince commits del PR más un commit de merge. Fiel, pero el log de main se llena de \"wip\" y \"arreglo el test\".\nSquash convierte todo el PR en un commit. Main se lee como un changelog, y revertir una feature completa es un solo git revert.\nRebase-merge replica cada commit sin commit de merge. Lineal y granular, pero exige que cada commit sea bueno.\n\nMi recomendación, y la asumo: equipo de producto con PRs de uno a tres días, squash.\n\nDEMO: abre un PR real y despliega el dropdown del botón de merge. Mucha gente no sabe que existe.");
}

/* ══════════════════════════════════════════════════════════════════════
   9 · SETTINGS
   ═══════════════════════════════════════════════════════════════════ */
{
  const s = lightSlide();
  title(s, "02", "Decide it once, in Settings",
    "Everyone presses a different button, and six months later main has all three shapes mixed in.");

  const rows = [
    ["Settings → General → Pull Requests", "Leave exactly one merge button enabled — the one the team agreed on"],
    ["Same page", "Turn on Automatically delete head branches"],
    ["Rules → Rulesets", "Require linear history, if you chose squash or rebase"],
    ["Rules → Rulesets", "Require status checks to pass — no merging with CI red"],
  ];
  rows.forEach(([where, what], i) => {
    const y = 2.0 + i * 0.92;
    s.addShape(pres.ShapeType.rect, { x: M, y, w: CW, h: 0.76, fill: { color: i % 2 ? PAPER : TINT } });
    s.addText("✓", sh({
      x: M + 0.24, y, w: 0.36, h: 0.76,
      fontFace: F_BODY, fontSize: 18, bold: true, color: TEAL, valign: "middle",
    }));
    s.addText(where, sh({
      x: M + 0.7, y, w: 3.9, h: 0.76,
      fontFace: F_CODE, fontSize: 12, color: MUTED, valign: "middle",
    }));
    s.addText(what, sh({
      x: M + 4.7, y, w: CW - 4.95, h: 0.76,
      fontFace: F_BODY, fontSize: 15, color: INK, valign: "middle",
    }));
  });

  s.addText(
    "This is not bureaucracy. It is taking away a decision people should not have to make on every single PR.",
    sh({
      x: M, y: 5.95, w: CW, h: 0.45,
      fontFace: F_BODY, fontSize: 16, italic: true, color: TEAL, valign: "middle",
    }));

  s.addNotes("El error de equipo más común de este bloque no es elegir mal la estrategia: es no elegirla. Cada quien pulsa un botón distinto, y a los seis meses main tiene las tres formas mezcladas y ya nadie puede leer el historial.\n\nLa solución son dos minutos en Settings: deshabilita los botones que no acordaron.\n\nMUÉSTRALO EN VIVO. Son literalmente tres checkboxes; verlo elimina la excusa.");
}

/* ══════════════════════════════════════════════════════════════════════
   10 · TAGS
   ═══════════════════════════════════════════════════════════════════ */
{
  const s = lightSlide();
  title(s, "03", "Tags: annotated, always",
    "A lightweight tag is a pointer. An annotated tag is a real Git object — author, date, message, signature.");

  const colw = (CW - 0.5) / 2;
  code(s, M, 1.95, colw, [
    ["git tag -a v1.2.0 -m \"Release 1.2.0\"", ""],
    ["  # annotated  <-- always this one", "c"],
    "",
    ["git tag v1.2.0", ""],
    ["  # lightweight  <-- avoid", "c"],
    "",
    ["git tag -a v1.2.0 <sha>", ""],
    ["  # tag a commit from the past", "c"],
  ], 12.5);

  code(s, M + colw + 0.5, 1.95, colw, [
    ["git push origin v1.2.0", ""],
    ["  # tags do NOT travel with git push", "c"],
    "",
    ["git push --follow-tags", ""],
    ["  # commits + their annotated tags", "c"],
    "",
    ["git describe --tags", ""],
    ["  # v1.2.0-14-gabc1234", "c"],
  ], 12.5);

  s.addText([
    { text: "SemVer:   ", options: { fontFace: F_CODE, fontSize: 13, bold: true, color: TEAL, charSpacing: 1 } },
    { text: "MAJOR", options: { fontFace: F_CODE, fontSize: 15, bold: true, color: INK } },
    { text: " breaks     ", options: { fontFace: F_BODY, fontSize: 15, color: MUTED } },
    { text: "MINOR", options: { fontFace: F_CODE, fontSize: 15, bold: true, color: INK } },
    { text: " adds     ", options: { fontFace: F_BODY, fontSize: 15, color: MUTED } },
    { text: "PATCH", options: { fontFace: F_CODE, fontSize: 15, bold: true, color: INK } },
    { text: " fixes", options: { fontFace: F_BODY, fontSize: 15, color: MUTED } },
  ], sh({ x: M, y: 4.35, w: CW, h: 0.4, valign: "middle" }));

  card(s, M, 4.95, CW, 1.25, "CAREFUL",
    "Moving a published tag is the most antisocial operation in Git: whoever already fetched it keeps the old one and never finds out. If you got it wrong, ship v1.2.1. Tags are immutable by social contract.",
    { amber: true, size: 14 });

  s.addNotes("Dos tipos de tag. El ligero es un puntero y nada más: no sabes quién etiquetó ni cuándo. El anotado es un objeto de Git con autor, fecha, mensaje, y se puede firmar. Para releases: siempre anotado. El -a es la diferencia.\n\nY el tropiezo número uno de todo el ecosistema: git push no sube tus tags. Etiquetas, pusheas, te vas por un café, y el tag sigue en tu máquina.\n\nSemVer en una frase, señalando el slide: MAJOR rompe, MINOR agrega, PATCH corrige. No te extiendas, casi todos lo saben.");
}

/* ══════════════════════════════════════════════════════════════════════
   11 · RELEASES
   ═══════════════════════════════════════════════════════════════════ */
{
  const s = lightSlide();
  title(s, "04", "Releases: the changelog that writes itself",
    "A Release is a tag with presentation: notes, binaries, a pre-release flag, a feed people can follow.");

  code(s, M, 1.95, CW, [
    ["gh release create v1.2.0 --generate-notes", ""],
    ["gh release create v1.2.0 --generate-notes --title \"1.2.0\" ./dist/app.zip", ""],
    ["gh release create v1.3.0-rc.1 --prerelease --generate-notes", ""],
  ], 14);

  const colw = (CW - 0.5) / 2;
  s.addText("Generate release notes", sh({
    x: M, y: 3.3, w: colw, h: 0.32, fontFace: F_TITLE, fontSize: 18, bold: true, color: INK,
  }));
  s.addText(
    "GitHub walks every PR merged since the previous tag and writes the notes for you. Group them by label in .github/release.yml.",
    sh({
      x: M, y: 3.68, w: colw, h: 0.85,
      fontFace: F_BODY, fontSize: 14, color: INK, valign: "top", lineSpacingMultiple: 1.08,
    }));
  code(s, M, 4.6, colw, [
    ["changelog:", "k"],
    ["  categories:", "k"],
    "    - title: New features",
    "      labels: [feature, enhancement]",
    "    - title: Fixes",
    "      labels: [bug, fix]",
  ], 12);

  card(s, M + colw + 0.5, 3.3, colw, 2.9, "THIS IS WHERE IT ALL CONNECTS",
    "The notes come from PR titles.\n\nIf you squash, the PR title IS the commit.\n\nSquash + decent titles + auto notes = nobody maintains a CHANGELOG.md by hand again.",
    { size: 15 });

  s.addNotes("Un Release es un tag más presentación: notas, binarios adjuntos, marca de pre-release, y un feed que la gente puede seguir.\n\nY aquí la función que casi nadie usa y todos deberían: Generate release notes. GitHub recorre los PRs mergeados desde el tag anterior y arma las notas solo. Con .github/release.yml las agrupas por etiqueta.\n\nFíjense cómo se conecta todo: las notas salen de los títulos de los PRs. Si haces squash, el título del PR ES el commit.\n\nPREGUNTA: ¿quién mantiene un CHANGELOG.md a mano hoy? La cara de esas personas es tu mejor transición.");
}

/* ══════════════════════════════════════════════════════════════════════
   12 · WORKFLOW ANATOMY
   ═══════════════════════════════════════════════════════════════════ */
{
  const s = lightSlide();
  title(s, "05", "Anatomy of a workflow",
    "Three levels and no more. Two words and you can read any workflow in the world.");

  s.addText([
    { text: "workflow", options: { fontFace: F_CODE, fontSize: 15, bold: true, color: TEAL } },
    { text: " (the .yml)     →     ", options: { fontFace: F_BODY, fontSize: 14, color: MUTED } },
    { text: "jobs", options: { fontFace: F_CODE, fontSize: 15, bold: true, color: TEAL } },
    { text: " (parallel, own VM)     →     ", options: { fontFace: F_BODY, fontSize: 14, color: MUTED } },
    { text: "steps", options: { fontFace: F_CODE, fontSize: 15, bold: true, color: TEAL } },
    { text: " (sequential)", options: { fontFace: F_BODY, fontSize: 14, color: MUTED } },
  ], sh({ x: M, y: 1.82, w: CW, h: 0.38, valign: "middle" }));

  const cwL = 6.5;
  code(s, M, 2.35, cwL, [
    ["name: CI", "k"],
    ["on:", "k"],
    ["  pull_request:", "k"],
    ["  push: { branches: [main] }", "k"],
    ["jobs:", "k"],
    ["  test:", "k"],
    ["    runs-on: ubuntu-latest", ""],
    ["    steps:", "k"],
    ["      - uses: actions/checkout@v4", ""],
    ["        # uses = a reusable action", "c"],
    ["      - run: npm ci && npm test", ""],
    ["        # run  = shell", "c"],
  ], 13);

  const xR = M + cwL + 0.45, wR = CW - cwL - 0.45;
  s.addText("The triggers that cover 90%", sh({
    x: xR, y: 2.35, w: wR, h: 0.32, fontFace: F_TITLE, fontSize: 17, bold: true, color: INK,
  }));
  const trig = [
    ["pull_request", "Tests and lint — the quality gate"],
    ["push: branches", "Deploy to staging"],
    ["push: tags", "The release"],
    ["workflow_dispatch", "A manual button in the UI"],
    ["schedule: cron", "Reports, cleanup"],
  ];
  trig.forEach(([t, d], i) => {
    const y = 2.78 + i * 0.62;
    s.addShape(pres.ShapeType.rect, { x: xR, y, w: wR, h: 0.54, fill: { color: i % 2 ? PAPER : TINT } });
    s.addText(t, sh({
      x: xR + 0.16, y, w: 2.2, h: 0.54,
      fontFace: F_CODE, fontSize: 11.5, bold: true, color: TEAL, valign: "middle",
    }));
    s.addText(d, sh({
      x: xR + 2.45, y, w: wR - 2.6, h: 0.54,
      fontFace: F_BODY, fontSize: 12.5, color: INK, valign: "middle",
    }));
  });

  card(s, M, 5.35, cwL, 1.3, "TURN ON TOMORROW",
    "dependabot.yml  ·  CODEOWNERS  ·  actions/labeler  ·  actions/stale  ·  rulesets",
    { size: 13 });
  s.addText(
    "workflow_dispatch is the most underrated: it turns any script that runs “whoever knows how, from their laptop” into an auditable button.",
    sh({
      x: xR, y: 5.95, w: wR, h: 0.7,
      fontFace: F_BODY, fontSize: 13, italic: true, color: TEAL, valign: "top", lineSpacingMultiple: 1.08,
    }));

  s.addNotes("Un workflow es un archivo YAML en .github/workflows/. Tres niveles, ni uno más: el workflow, los jobs y los steps. Los jobs corren en paralelo, cada uno en su propia VM limpia. Los steps corren en secuencia dentro de esa VM.\n\nDos palabras y ya sabes leer cualquier workflow del mundo: uses es una acción que alguien ya escribió, run es un comando de shell.\n\nSeñala físicamente cada nivel mientras lo nombras. Menciona concurrency con cancel-in-progress: deja de quemar minutos en commits que ya nadie va a mergear.");
}

/* ══════════════════════════════════════════════════════════════════════
   13 · TAG FIRES RELEASE
   ═══════════════════════════════════════════════════════════════════ */
{
  const s = lightSlide();
  title(s, "05", "The loop closes: the tag fires the release",
    "Twelve lines, and your team's entire release process collapses into two commands.");

  const cwL = 7.4;
  code(s, M, 1.95, cwL, [
    ["name: Release", "k"],
    ["on:", "k"],
    ["  push:", "k"],
    ["    tags: ['v*']", ""],
    ["permissions:", "k"],
    ["  contents: write", ""],
    ["jobs:", "k"],
    ["  release:", "k"],
    ["    runs-on: ubuntu-latest", ""],
    ["    steps:", "k"],
    ["      - uses: actions/checkout@v4", ""],
    ["        with: { fetch-depth: 0 }", ""],
    ["      - run: gh release create \"$GITHUB_REF_NAME\" \\", ""],
    ["               --generate-notes", ""],
    ["        env:", "k"],
    ["          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}", ""],
  ], 12.5);

  const xR = M + cwL + 0.45, wR = CW - cwL - 0.45;
  s.addText("The whole release process", sh({
    x: xR, y: 1.95, w: wR, h: 0.32, fontFace: F_TITLE, fontSize: 18, bold: true, color: INK,
  }));
  code(s, xR, 2.38, wR, [
    "git tag -a v1.2.0 -m \"Release 1.2.0\"",
    "git push origin v1.2.0",
  ], 12);

  s.addText(
    "Nobody opens the UI. Nobody writes notes. Nobody forgets the binary. And nobody can do it differently next time.",
    sh({
      x: xR, y: 3.35, w: wR, h: 0.85,
      fontFace: F_BODY, fontSize: 14.5, color: INK, valign: "top", lineSpacingMultiple: 1.1,
    }));

  card(s, xR, 4.3, wR, 2.05, "TWO DETAILS THAT COST HALF AN HOUR",
    "fetch-depth: 0 — the notes need the full history; checkout brings only the last commit.\n\ncontents: write — without it the token cannot create the release.",
    { size: 13 });

  s.addNotes("Doce líneas. Léelas: \"cuando se publique un tag que empiece con v, crea el release con notas automáticas\".\n\nEso significa que el proceso completo de release del equipo se reduce a dos comandos. Nadie entra a la interfaz. Nadie escribe notas. Nadie se olvida de adjuntar el binario. Y nadie puede hacerlo distinto la próxima vez.\n\nDEMO EN VIVO: empuja un tag y cambia a la pestaña Actions. Verlo correr solo es el momento más memorable del taller. Ten un tag de repuesto por si el runner tarda.\n\nDos detalles que cuestan media hora si no los dices: fetch-depth 0, porque las notas necesitan el historial completo; y permissions contents write, porque sin eso el token no puede crear el release.");
}

/* ══════════════════════════════════════════════════════════════════════
   14 · SECRETS
   ═══════════════════════════════════════════════════════════════════ */
{
  const s = lightSlide();
  title(s, "05", "Secrets",
    "Settings → Secrets and variables → Actions.   Scope: repository · environment (with approvals) · organization.");

  code(s, M, 2.0, CW, [
    ["env:", "k"],
    ["  API_KEY:      ${{ secrets.API_KEY }}        # encrypted, masked in logs as ***", ""],
    ["  API_URL:      ${{ vars.API_URL }}           # a variable: config, not a secret", ""],
    ["  GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}   # automatic, dies when the job ends", ""],
  ], 13.5);

  const colw = (CW - 0.5) / 2;
  bullets(s, M, 3.75, colw, 1.9, [
    "Secrets are encrypted and masked in logs — a net, not an excuse",
    "Variables are the same idea, unencrypted, for non-sensitive config",
    "GITHUB_TOKEN is minted when the job starts and dies when it ends — don't create your own",
  ], 14);

  card(s, M + colw + 0.5, 3.75, colw, 1.95, "CAREFUL",
    "Secrets are NOT exposed to workflows triggered by PRs from forks. That is deliberate.\n\nIf your CI for outside contributions “cannot find the secret”, the workflow design is wrong — not the secret.",
    { amber: true, size: 13 });

  s.addNotes("Los secrets se guardan cifrados en Settings y se leen con la sintaxis de secrets. GitHub además los enmascara en los logs: si alguien hace echo del token, salen asteriscos. Es una red, no una excusa.\n\nGITHUB_TOKEN siempre existe, se crea al arrancar el job y muere al terminar. Ese no lo creas tú.\n\nY una que te ahorra una tarde de depuración: los secrets no llegan a workflows disparados por PRs desde forks. Es a propósito, no es un bug. Si tu CI de contribuciones externas \"no encuentra el secret\", el diseño del workflow está mal, no el secret.");
}

/* ══════════════════════════════════════════════════════════════════════
   15 · SECRET SCANNING  (dark — the most important slide)
   ═══════════════════════════════════════════════════════════════════ */
{
  const s = darkSlide();
  s.addText("Secret scanning", sh({
    x: M, y: 0.55, w: CW, h: 0.68,
    fontFace: F_TITLE, fontSize: 34, bold: true, color: PAPER, valign: "middle",
  }));

  const colw = (CW - 0.5) / 2;
  const layers = [
    ["PUSH PROTECTION", "Blocks the git push on the spot, before the secret ever enters the repo. It recognizes patterns from known providers — AWS, Stripe, npm, Slack, OpenAI. This is the layer you want."],
    ["SECRET SCANNING", "Reviews what is already there and alerts under the Security tab. With partner providers, GitHub notifies the provider so they can revoke the token themselves."],
  ];
  layers.forEach(([lab, body], i) => {
    const x = M + i * (colw + 0.5);
    s.addShape(pres.ShapeType.rect, { x, y: 1.4, w: colw, h: 1.85, fill: { color: "16222C" } });
    s.addText(lab, sh({
      x: x + 0.24, y: 1.6, w: colw - 0.48, h: 0.26,
      fontFace: F_CODE, fontSize: 11, bold: true, charSpacing: 1.2, color: TEALL,
    }));
    s.addText(body, sh({
      x: x + 0.24, y: 1.94, w: colw - 0.48, h: 1.2,
      fontFace: F_BODY, fontSize: 13.5, color: FAINT, valign: "top", lineSpacingMultiple: 1.1,
    }));
  });
  s.addText("Enable both under Settings → Code security.", sh({
    x: M, y: 3.35, w: CW, h: 0.3,
    fontFace: F_BODY, fontSize: 13, color: MUTED, valign: "middle",
  }));

  s.addText("If a secret already leaked:  rotate first, clean up after", sh({
    x: M, y: 3.85, w: CW, h: 0.55,
    fontFace: F_TITLE, fontSize: 27, bold: true, color: AMBERL, valign: "middle",
  }));

  const steps = [
    ["1", "Revoke or rotate the credential at the provider.  Right now."],
    ["2", "Only then clean the history with git filter-repo."],
    ["3", "Everyone on the team re-clones."],
  ];
  steps.forEach(([n, t], i) => {
    const y = 4.55 + i * 0.52;
    s.addShape(pres.ShapeType.ellipse, { x: M, y: y + 0.03, w: 0.36, h: 0.36, fill: { color: AMBERL } });
    s.addText(n, sh({
      x: M, y: y + 0.06, w: 0.36, h: 0.3,
      fontFace: F_CODE, fontSize: 12, bold: true, color: INK, align: "center", valign: "middle",
    }));
    s.addText(t, sh({
      x: M + 0.58, y, w: CW - 0.58, h: 0.42,
      fontFace: F_BODY, fontSize: 16, color: PAPER, valign: "middle",
    }));
  });

  s.addText(
    "Deleting the commit does not invalidate the token. The repo could have been cloned, forked, indexed by a bot or cached. A secret that was ever exposed is compromised forever.",
    sh({
      x: M, y: 6.25, w: CW, h: 0.7,
      fontFace: F_BODY, fontSize: 14, italic: true, color: FAINT, valign: "top", lineSpacingMultiple: 1.1,
    }));

  s.addNotes("PAUSA. CAMBIA EL TONO. Esto es lo más importante de los 30 minutos.\n\nGitHub tiene dos capas. Push protection bloquea el git push en el momento, antes de que el secreto exista en el repo: reconoce patrones de proveedores conocidos. Secret scanning revisa lo que ya está, alerta en la pestaña Security, y con proveedores partner le avisa al proveedor para que revoque el token él mismo.\n\nCuando un secreto se filtra, la reacción instintiva de todo el mundo es correr a borrar el commit. Está mal, y en ese orden es peligroso.\n\nROTA PRIMERO. LIMPIA DESPUÉS. ¿Por qué? Porque borrar el commit NO invalida el token. El repo pudo estar clonado, forkeado, indexado por un bot, cacheado por la API. Un secreto que estuvo expuesto está comprometido para siempre.\n\nSi se llevan una sola frase operativa de hoy, que sea esa.\n\nMenciona gitleaks o detect-secrets como hook de pre-commit.");
}

/* ══════════════════════════════════════════════════════════════════════
   16 · WIKI / DOCS / GIST
   ═══════════════════════════════════════════════════════════════════ */
{
  const s = lightSlide();
  title(s, "06", "Where each document lives",
    "A GitHub Wiki is an independent Git repository — but it does not live with the code and is not part of PRs.");

  const cw3 = (CW - 0.6) / 3, cy = 1.95, ch = 2.85;
  const cols = [
    ["/docs  IN THE REPO", "ADRs, API contracts, contributing guide, architecture", "Changes with the code — must be reviewed in the same PR"],
    ["WIKI", "Onboarding, runbooks, processes, team decisions, FAQ", "Changes on another rhythm — edited by people who don't open PRs"],
    ["GIST", "Snippets, long logs for a ticket, examples to embed", "A mini-repo with history — ephemeral and shareable"],
  ];
  cols.forEach(([lab, what, why], i) => {
    const x = M + i * (cw3 + 0.3);
    s.addShape(pres.ShapeType.rect, { x, y: cy, w: cw3, h: ch, fill: { color: TINT } });
    s.addText(lab, sh({
      x: x + 0.24, y: cy + 0.22, w: cw3 - 0.48, h: 0.28,
      fontFace: F_CODE, fontSize: 11, bold: true, charSpacing: 1.1, color: TEAL,
    }));
    s.addText(what, sh({
      x: x + 0.24, y: cy + 0.6, w: cw3 - 0.48, h: 1.0,
      fontFace: F_TITLE, fontSize: 16, bold: true, color: INK, valign: "top", lineSpacingMultiple: 1.05,
    }));
    s.addText(why, sh({
      x: x + 0.24, y: cy + 1.7, w: cw3 - 0.48, h: 0.95,
      fontFace: F_BODY, fontSize: 13, color: MUTED, valign: "top", lineSpacingMultiple: 1.08,
    }));
  });

  s.addText("If your Wiki documents the API, it is already out of date. What describes the code has to version with the code.", sh({
    x: M, y: 4.95, w: CW, h: 0.4,
    fontFace: F_BODY, fontSize: 15, italic: true, color: TEAL, valign: "middle",
  }));

  card(s, M, 5.45, CW, 1.4, "GITHUB'S MOST DANGEROUS MISCONCEPTION",
    "A gist marked “secret” is NOT private. It does not appear in search or on your profile, but anyone with the URL opens it — no session, no account. Never credentials, customer data or database dumps.",
    { amber: true, size: 14 });

  s.addNotes("Dato que sorprende a casi todos: la Wiki de GitHub es un repositorio Git independiente. Clonas la URL del repo con punto wiki punto git al final, y la editas desde tu editor con historial y diffs.\n\nPero no vive con el código: no entra en los PRs, no se revisa junto al cambio. Y de ahí sale la regla: lo que describe al código va en /docs, porque tiene que cambiar en el mismo PR. Lo que es contexto de equipo va en la Wiki. La señal de alarma: si tu Wiki documenta la API, ya está desactualizada.\n\nY Gist: un mini-repositorio para snippets. Tiene historial, se clona, se embebe. Sirve para pegar un log largo en un ticket sin ensuciarlo.\n\nCon una advertencia que NO es opcional: un gist marcado como secret NO es privado. Cualquiera con la URL lo abre, sin sesión y sin cuenta. Nunca credenciales, datos de clientes ni volcados de base de datos.");
}

/* ══════════════════════════════════════════════════════════════════════
   17 · CLOSE  (dark)
   ═══════════════════════════════════════════════════════════════════ */
{
  const s = darkSlide();
  s.addText("The summary in three lines", sh({
    x: M, y: 0.55, w: CW, h: 0.62,
    fontFace: F_TITLE, fontSize: 32, bold: true, color: PAPER, valign: "middle",
  }));

  const lines = [
    "Private history gets rewritten; public history gets corrected by adding.",
    "One merge strategy, decided once and enforced in Settings.",
    "If you do it twice by hand, it is a workflow.",
  ];
  lines.forEach((t, i) => {
    const y = 1.42 + i * 0.62;
    s.addShape(pres.ShapeType.ellipse, { x: M, y: y + 0.04, w: 0.38, h: 0.38, fill: { color: TEALL } });
    s.addText(String(i + 1), sh({
      x: M, y: y + 0.07, w: 0.38, h: 0.32,
      fontFace: F_CODE, fontSize: 12, bold: true, color: INK, align: "center", valign: "middle",
    }));
    s.addText(t, sh({
      x: M + 0.6, y, w: CW - 0.6, h: 0.46,
      fontFace: F_TITLE, fontSize: 20, color: PAPER, valign: "middle",
    }));
  });

  const colw = (CW - 0.5) / 2;
  const doY = 3.5, doH = 2.5;
  s.addShape(pres.ShapeType.rect, { x: M, y: doY, w: colw, h: doH, fill: { color: "16222C" } });
  s.addText("DO", sh({
    x: M + 0.26, y: doY + 0.2, w: colw - 0.52, h: 0.26,
    fontFace: F_CODE, fontSize: 11, bold: true, charSpacing: 1.4, color: TEALL,
  }));
  bullets(s, M + 0.26, doY + 0.58, colw - 0.52, doH - 0.8, [
    "revert on shared branches",
    "switch and restore instead of checkout",
    "Annotated tags + --follow-tags",
    "One merge strategy, decided in Settings",
    "Rotate the credential before cleaning history",
  ], 13);

  s.addShape(pres.ShapeType.rect, { x: M + colw + 0.5, y: doY, w: colw, h: doH, fill: { color: "16222C" } });
  s.addText("DON'T", sh({
    x: M + colw + 0.76, y: doY + 0.2, w: colw - 0.52, h: 0.26,
    fontFace: F_CODE, fontSize: 11, bold: true, charSpacing: 1.4, color: AMBERL,
  }));
  bullets(s, M + colw + 0.76, doY + 0.58, colw - 0.52, doH - 0.8, [
    "reset --hard + push --force on main",
    "Improvise the merge button PR by PR",
    "Move a published tag",
    "Credentials in a committed .env or a gist",
    "Believe deleting the commit is enough",
  ], 13);
  // recolor the don't bullets
  s.addText(
    "Everything here is 30 lines of YAML and five checkboxes in Settings. The difference between a team that fights Git and one that doesn't is almost never how much Git they know — it is how many of those decisions they wrote down.",
    sh({
      x: M, y: 6.25, w: CW, h: 0.75,
      fontFace: F_BODY, fontSize: 14.5, italic: true, color: FAINT, valign: "top", lineSpacingMultiple: 1.12,
    }));

  s.addNotes("Tres frases y los dejo ir.\n\nUno: lo privado se reescribe, lo público se corrige agregando. Reset contra revert. Es la única regla de Git que necesitan memorizar.\nDos: una estrategia de merge, decidida una vez y forzada en Settings. No es burocracia; es quitarle al equipo una decisión que no debería tomar en cada PR.\nTres: si lo hacen dos veces a mano, es un workflow.\n\n(pausa)\n\nTodo lo que vimos hoy son 30 líneas de YAML y cinco casillas en Settings. La diferencia entre un equipo que pelea con Git y uno que no casi nunca es cuánto Git saben: es cuántas de esas decisiones dejaron escritas en vez de en la costumbre de cada quien.\n\nComparte el link del material ANTES de abrir Q&A — la gente se empieza a ir.");
}

pres.writeFile({ fileName: "Git-Beyond-the-Basics-II.pptx" }).then(() => {
  console.log("wrote Git-Beyond-the-Basics-II.pptx");
});
