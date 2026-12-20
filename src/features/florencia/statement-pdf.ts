import { earnedCollection } from "./cine-progress";
import fonts from "./statement-fonts/latin.json";
import { jsPDF } from "jspdf";
import { themes } from "./discoveries";

export function statementPdf(
  done: readonly string[],
  name: string,
  logos: { ift: Uint8Array; vitalos: Uint8Array },
  batch?: number,
) {
  const groups = themes
    .map((t) => ({ ...t, items: t.items.filter((x) => done.includes(x.id)) }))
    .filter((t) => t.items.length);
  const collection = batch === undefined ? undefined : earnedCollection(batch, new Set(done));
  if (batch !== undefined && !collection) throw Error("Coleção incompleta");
  const total = collection ? 5 : 9;
  const count = collection ? 5 : groups.reduce((n, t) => n + t.items.length, 0);
  if (!count) throw Error("Sem práticas");
  const doc = new jsPDF({
    orientation: "landscape",
    unit: "pt",
    format: "a4",
    compress: true,
    putOnlyUsedFonts: true,
  });
  for (const [face, data] of Object.entries(fonts)) {
    const [family, style] = face.split("-");
    doc.addFileToVFS(face + ".ttf", data);
    doc.addFont(face + ".ttf", family, style === "Regular" ? "normal" : style.toLowerCase());
  }
  const w = doc.internal.pageSize.width,
    h = doc.internal.pageSize.height;
  const ink = "#103D34",
    gold = "#976925",
    paper = "#FCF9EF",
    foil = "#E9C47C",
    muted = "#46665E",
    left = 53,
    cx = 710,
    cy = 285;
  doc.setProperties({ title: "VitalOS | Declaração demonstrativa de participação" });
  const text = (
    s: string,
    x: number,
    y: number,
    size: number,
    color = ink,
    style = "normal",
    font = "Sans",
    center = false,
    space = 0,
  ) => {
    doc.setFont(font, style).setFontSize(size).setTextColor(color).setCharSpace(space);
    doc.text(s, x, y, { align: center ? "center" : "left" });
    doc.setCharSpace(0);
  };
  function line(x: number, y: number, x2: number, y2: number, c: string, l = 0.5) {
    doc.setDrawColor(c).setLineWidth(l).line(x, y, x2, y2);
  }
  doc.setFillColor(paper).rect(0, 0, w, h, "F");
  doc.setFillColor("#07352E").rect(578, 0, w - 578, h, "F");
  // Fine engraved waves, drawn as vectors so the page stays sharp on paper.
  for (let i = 0; i < 48; i++) {
    doc.setDrawColor("#296354").setLineWidth(0.35);
    doc.lines([[43, 60, 151, 14, 264, 135]], 578, -90 + i * 4);
    doc.lines([[70, -118, 205, -18, 264, -135]], 578, h + 65 - i * 3.1);
  }
  line(576, 0, 576, h, "#CCA458", 2);
  doc
    .setDrawColor("#BB995A")
    .setLineWidth(0.65)
    .rect(15, 15, w - 30, h - 30);
  doc.setLineWidth(0.22).rect(19, 19, w - 38, h - 38);
  for (const x of [15, w - 15])
    for (const y of [15, h - 15]) doc.setFillColor("#C69D52").circle(x, y, 3, "F");
  const centered = (s: string, y: number, size: number, color = foil, space = 0) =>
    text(s, cx, y, size, color, "bold", "Sans", true, space);
  doc.addImage(logos.ift, "PNG", cx - 80, 28, 160, (160 * 877) / 2400, "ift", "FAST");
  centered("PASSAPORTE DE APRENDIZAGEM", 100, 8, paper, 0.8);
  // Rosette of interlaced diamonds, with a nine-position outer ring.
  for (let i = 0; i < 54; i++) {
    const a = (i * Math.PI) / 27,
      co = Math.cos(a),
      si = Math.sin(a);
    const rot = (x: number, y: number) => [x * co - y * si, x * si + y * co];
    doc.setDrawColor(i % 3 === 0 ? foil : "#9D955B").setLineWidth(0.44);
    doc.lines(
      [rot(39, -31), rot(68, 0), rot(39, 31), rot(0, 0)].map((pt, k) => {
        const last = [rot(0, 0), rot(39, -31), rot(68, 0), rot(39, 31)][k];
        return [pt[0] - last[0], pt[1] - last[1]];
      }),
      cx + 31 * co,
      cy + 31 * si,
    );
  }
  doc.setDrawColor(foil).setLineWidth(0.55).circle(cx, cy, 109);
  for (let i = 0; i < total; i++) {
    const a = (i * Math.PI * 2) / total - Math.PI / 2;
    doc
      .setFillColor(i < count ? foil : "#07352E")
      .circle(cx + 109 * Math.cos(a), cy + 109 * Math.sin(a), 3.6, "FD");
  }
  doc.setFillColor(ink).circle(cx, cy, 51, "FD");
  doc.circle(cx, cy, 47);
  text(String(count).padStart(2, "0"), cx, cy + 7, 39, paper, "normal", "Serif", true);
  centered(collection ? "DE  05" : "DE  09", cy + 25, 8, foil, 1);
  centered(
    collection ? "REFLEXÕES MARCADAS" : count === 1 ? "PRÁTICA MARCADA" : "PRÁTICAS MARCADAS",
    443,
    8.5,
    paper,
    1.2,
  );
  centered("D E M O N S T R A Ç Ã O", 534, 9);
  doc.addImage(logos.vitalos, "PNG", left, 36, 172, (172 * 299) / 1200, "vitalos", "FAST");
  line(245, 41, 245, 75, gold, 1);
  text("Academia Felicidade para Todos", 265, 63, 17, ink, "normal", "Serif");
  line(left, 92, 533, 92, "#BFA46E");
  text("Declaração", left, 157, 55, ink, "normal", "Serif");
  text("de participação", left, 205, 49, gold, "italic", "Serif");
  text(
    "REGISTRO PESSOAL  /  EDIÇÃO DEMONSTRATIVA",
    left,
    239,
    8,
    gold,
    "bold",
    "Sans",
    false,
    1.25,
  );
  const label = name.trim() || "Participante da Academia";
  doc.setFont("Serif", "normal").setFontSize(27);
  text(
    label,
    left,
    288,
    Math.min(27, (27 * 475) / doc.getTextWidth(label)),
    ink,
    "normal",
    "Serif",
  );
  line(left, 302, 533, 302, "#CCB889");
  if (collection) {
    text("CINE TED  /  COLEÇÃO 0" + collection.batch, left, 327, 9, gold, "bold", "Sans", false, 1);
    text(collection.title, left, 354, 21, ink, "italic", "Serif");
    collection.films.forEach((film, i) => {
      const y = 381 + 21 * i;
      text(film.id, left, y, 9, gold, "bold");
      doc.setFont("Sans", "normal").setFontSize(11);
      text(film.title, left + 54, y, Math.min(11, (11 * 420) / doc.getTextWidth(film.title)), ink);
    });
  } else {
    text("Práticas marcadas como realizadas nesta visita à Academia", left, 329, 12, muted);
    groups.forEach((g, i) => {
      const x = left + 165 * i;
      text(g.name, x, 373, 19, ink, "italic", "Serif");
      line(x, 385, x + 140, 385, "#BC9356", 0.8);
      g.items.forEach((it, j) => {
        const y = 408 + 22 * j;
        doc.setFillColor(gold).circle(x + 3, y - 4, 2.3, "F");
        text(it.topic, x + 14, y, 12, ink);
      });
    });
  }
  line(left, 488, 533, 488, "#BFA46E");
  text("DOCUMENTO DEMONSTRATIVO", left, 512, 8.5, gold, "bold", "Sans", false, 1);
  text(
    "As marcações são autodeclaradas. Este documento não tem validade institucional,",
    left,
    532,
    10.8,
    muted,
  );
  text(
    "não comprova carga horária e não certifica conhecimentos ou competências.",
    left,
    547,
    10.8,
    muted,
  );
  return doc;
}
