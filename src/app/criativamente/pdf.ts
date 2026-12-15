import { PDF_COLORS, PremiumPdf } from "@/lib/pdf/pdf-kit";
import { decisionSections, evidence, proposalLabels, type DecisionDocument } from "./decision";
import { decisionLabels, executionLabels, type FollowUpPlan } from "./follow-up";
import type { ListeningPlan } from "./next-listening";

export const vitalosPdfLogo = "/brand/vitalos/vitalos-logo-horizontal-on-dark.png";

function addCard(kit: PremiumPdf, title: string, fields: { label?: string; body: string }[]) {
  const { pdf, marginMm, contentWidth } = kit;
  const width = contentWidth - 16;
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(10);
  const blocks = fields.map((field) => ({
    ...field,
    lines: pdf.splitTextToSize(field.body, width) as string[],
  }));
  const height =
    20 +
    blocks.reduce(
      (total, field) => total + (field.label ? 5 : 0) + field.lines.length * 4.5 + 2,
      0,
    );
  kit.ensureSpace(height + 5);
  const top = kit.currentY();
  pdf.setFillColor(...PDF_COLORS.surface);
  pdf.setDrawColor(...PDF_COLORS.border);
  pdf.roundedRect(marginMm, top, contentWidth, height, 3, 3, "FD");
  pdf.setFillColor(...PDF_COLORS.accent);
  pdf.roundedRect(marginMm + 4, top + 6, 1.2, 6, 0.6, 0.6, "F");
  pdf.setFont("times", "bold");
  pdf.setFontSize(15);
  pdf.setTextColor(...PDF_COLORS.primary);
  pdf.text(title, marginMm + 8, top + 11);
  let y = top + 19;
  for (const field of blocks) {
    if (field.label) {
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(9);
      pdf.text(field.label, marginMm + 8, y);
      y += 5;
    }
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(10);
    pdf.setTextColor(...PDF_COLORS.ink);
    for (const line of field.lines) {
      pdf.text(line, marginMm + 8, y);
      y += 4.5;
    }
    y += 2;
  }
  kit.addGap(height + 5);
}

export function renderCriativamentePdf(document: DecisionDocument, logo?: Uint8Array) {
  const date = new Date(document.approvedOn);
  const kit = new PremiumPdf({
    kicker: "Laboratório Criativamente · Demonstração",
    title: "Decisão revisada",
    subtitle: "VitalOS · Instituto Felicidade para Todos",
    documentId: "Criativamente",
    generatedAtLabel: date.toLocaleDateString("pt-BR"),
  });
  const { pdf, marginMm, contentWidth } = kit;

  if (logo) {
    const image = pdf.getImageProperties(logo);
    const width = Math.min(49, (image.width / image.height) * 15);
    pdf.addImage(
      logo,
      "PNG",
      marginMm + contentWidth - width,
      11,
      width,
      (width * image.height) / image.width,
    );
  }

  kit.addParagraph(document.proposal.title, { size: 19, bold: true, gapAfter: 1 });
  kit.addParagraph(proposalLabels[document.proposal.kind], {
    size: 9,
    color: PDF_COLORS.muted,
    gapAfter: 5,
  });

  const sections = decisionSections(document);
  const field = (index: number) => sections[index];
  const access = sections.find((section) => section.label === "Condição informada na comparação");
  addCard(kit, "Da escuta à decisão", [field(0), field(1), ...(access ? [access] : [])]);
  addCard(kit, "Quem participa e em que condições", [field(2), field(3), field(5), field(6)]);
  // In the standard case, keep the follow-up and its supporting study on one page.
  if (document.theme === "voice") kit.ensureSpace(135);
  addCard(kit, "Como acompanhar", [field(4), { body: field(7).body }]);

  if (document.theme === "voice") {
    kit.ensureSpace(90);
    addCard(kit, "Evidência científica", [
      { label: "Edmondson · Administrative Science Quarterly, 1999", body: evidence.finding },
      { label: "O que ainda precisa ser verificado", body: evidence.limit },
    ]);
    const top = kit.currentY();
    const x = marginMm;
    const buttonWidth = 90;
    pdf.setFillColor(...PDF_COLORS.primary);
    pdf.roundedRect(x, top, buttonWidth, 11, 2, 2, "F");
    pdf.setDrawColor(...PDF_COLORS.accent);
    pdf.setLineWidth(0.5);
    pdf.rect(x + 5, top + 4, 3.5, 3.5);
    pdf.line(x + 6.7, top + 5.8, x + 10.2, top + 2.3);
    pdf.line(x + 8, top + 2.3, x + 10.2, top + 2.3);
    pdf.line(x + 10.2, top + 2.3, x + 10.2, top + 4.5);
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(10);
    pdf.setTextColor(255, 255, 255);
    pdf.text("Clique aqui para ver o artigo científico", x + 14, top + 7);
    pdf.link(x, top, buttonWidth, 11, { url: evidence.url });
    kit.addGap(15);
    kit.addParagraph("DOI 10.2307/2666999", { size: 9, color: PDF_COLORS.muted });
  } else {
    addCard(kit, "O que ainda precisa ser verificado", [{ body: field(8).body }]);
  }
  return kit.finalize();
}

export function renderNextListeningPdf(
  context: FollowUpPlan & { review: NonNullable<FollowUpPlan["review"]> },
  listening: ListeningPlan,
  logo?: Uint8Array,
) {
  const kit = new PremiumPdf({
    kicker: "Criativamente · Próxima escuta · Demonstração",
    title: "Da devolutiva à próxima conversa",
    subtitle: "VitalOS · Instituto Felicidade para Todos",
    documentId: "Escuta complementar",
    generatedAtLabel: new Date().toLocaleDateString("pt-BR"),
  });
  const { pdf, marginMm, contentWidth } = kit;

  if (logo) {
    const image = pdf.getImageProperties(logo);
    const width = Math.min(49, (image.width / image.height) * 15);
    pdf.addImage(
      logo,
      "PNG",
      marginMm + contentWidth - width,
      11,
      width,
      (width * image.height) / image.width,
    );
  }

  kit.addParagraph(context.draft.title, { size: 17, bold: true, gapAfter: 5 });
  kit.addSectionTitle("O que veio do ciclo anterior");
  kit.addParagraph("Execução relatada · " + executionLabels[context.review.execution], {
    bold: true,
  });
  kit.addParagraph(context.review.executionNote);
  kit.addParagraph(
    "Decisão da equipe · " +
      decisionLabels[context.review.nextDecision] +
      " · " +
      context.review.rationale,
  );
  kit.addSectionTitle("Preparação da conversa");
  kit.addParagraph("Pergunta para a equipe", { bold: true });
  kit.addParagraph(listening.question);
  kit.addParagraph("Quem ouvir", { bold: true });
  kit.addParagraph(listening.participants);
  kit.addParagraph("Critério para decidir depois da escuta", { bold: true });
  kit.addParagraph(listening.decisionCriterion);
  kit.addSectionTitle("Como usar esta ficha");
  kit.addParagraph(
    "Roteiro qualitativo complementar para apoiar a conversa com a equipe. Os relatos não avaliam, por si só, a eficácia da intervenção e não substituem os instrumentos institucionais.",
    { size: 9, color: PDF_COLORS.muted },
  );
  return kit.finalize();
}
