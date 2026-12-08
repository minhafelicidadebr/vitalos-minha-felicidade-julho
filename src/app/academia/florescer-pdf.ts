import { jsPDF } from "jspdf";

export interface FlorescerDocument {
  participant: string;
  title: string;
  speaker: string;
  date: string;
  activities: string[];
  logos: readonly [Uint8Array, Uint8Array];
  practice?: boolean;
}

export function createFlorescerPdf({ participant, title, speaker, date, activities, logos, practice = false }: FlorescerDocument) {
  const pdf = new jsPDF({ orientation: "landscape", format: "a4", unit: "mm", compress: true });
  pdf.setProperties({ title: "Diplominha Florescer", creator: "VitalOS · Instituto Felicidade para Todos" });
  const green = "#174337";
  const gold = "#9b7322";
  pdf.setFillColor("#fcfaf4");
  pdf.rect(0, 0, 297, 210, "F");
  pdf.setDrawColor(gold).setLineWidth(0.5);
  pdf.roundedRect(10, 10, 277, 190, 3, 3);
  pdf.setLineWidth(0.18).roundedRect(13, 13, 271, 184, 2, 2);
  logos.forEach((logo, index) => {
    const { width, height } = pdf.getImageProperties(logo);
    const scale = Math.min(42 / width, 14 / height);
    const center = index === 0 ? 117 : 180;
    pdf.addImage(logo, "PNG", center - width * scale / 2, 25 - height * scale / 2, width * scale, height * scale);
  });

  const centered = (value: string, y: number, size: number, font = "helvetica", color = green, maxWidth = 210) => {
    pdf.setFont(font, "normal").setFontSize(size).setTextColor(color);
    const lines: string[] = pdf.splitTextToSize(value, maxWidth);
    pdf.text(lines, 148.5, y, { align: "center" });
    return y + lines.length * size * 0.42;
  };
  centered(practice ? "ACADEMIA VIVA / LABORATÓRIO DE DECISÕES" : "A C A D E M I A   V I V A   /   B E M - E S T A R   T V", 42, 9, "helvetica", gold);
  centered("Diplominha Florescer", 60, 34, "times");
  centered("Mais um passo para o florescimento", 71, 13, "times", gold);
  centered("Reconhecimento de aprendizagem para", 83, 10);
  const nameEnd = centered(participant, 95, 24, "times");
  const titleEnd = centered(title, nameEnd + 1, 15, "times");
  const speakerEnd = centered(speaker, titleEnd, 10);
  pdf.setDrawColor(gold).line(123, speakerEnd + 1, 174, speakerEnd + 1);
  const recapEnd = centered(activities.join("  ·  "), speakerEnd + 8, 10, "helvetica", green, 224);
  centered(practice ? "Reconhecimento pela conclusão de uma prática com caso fictício." : "A visualização da palestra foi declarada pela pessoa participante.", recapEnd + 3, 9);
  const signaturesY = 174;
  pdf.setDrawColor(gold).line(43, signaturesY, 128, signaturesY).line(169, signaturesY, 254, signaturesY);
  pdf.setFont("helvetica", "normal").setFontSize(9).setTextColor(green);
  pdf.text("Instituto Felicidade para Todos", 85.5, 179, { align: "center" });
  pdf.text("Representante da organização participante", 211.5, 179, { align: "center" });
  centered(`${date}  ·  AMOSTRA DEMONSTRATIVA  ·  CAMPOS DE ASSINATURA`, 191, 8, "helvetica", gold);
  return pdf;
}

export function createFlorescerGiftPdf({ title, destination, activity, message }: {
  title: string;
  destination: string;
  activity?: string;
  message: string;
}) {
  const pdf = new jsPDF({ orientation: "portrait", format: "a5", unit: "mm", compress: true });
  const green = "#174337";
  const gold = "#88651f";
  pdf.setProperties({ title, creator: "VitalOS · Game da Felicidade" });
  pdf.setFillColor("#fcfaf4").rect(0, 0, 148, 210, "F");
  pdf.setDrawColor(gold).setLineWidth(0.4).roundedRect(8, 8, 132, 194, 3, 3);
  pdf.setTextColor(green).setFont("helvetica", "bold").setFontSize(9);
  pdf.text("VITALOS  /  GAME DA FELICIDADE", 74, 25, { align: "center" });
  pdf.setTextColor(gold).setFontSize(10).text(destination, 74, 36, { align: "center" });
  pdf.setTextColor(green).setFont("times", "bold").setFontSize(22);
  pdf.text(title, 74, 52, { align: "center" });
  pdf.setDrawColor(gold).line(58, 62, 69, 62).line(79, 62, 90, 62);
  pdf.setFillColor(gold).circle(74, 62, 0.85, "F");
  pdf.setFillColor("#f4f5ed").setDrawColor("#d8d9c8").setLineWidth(0.2);
  pdf.roundedRect(17, 72, 114, 87, 3, 3, "FD");
  const paragraphs = message.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  const text = paragraphs.length > 12 ? paragraphs.join(" ") : paragraphs.join("\n");
  const lineHeightFactor = 1.35;
  pdf.setFont("times", "normal").setFontSize(14);
  let lines: string[] = pdf.splitTextToSize(text, 96);
  let lineHeight = pdf.getFontSize() * (25.4 / 72) * lineHeightFactor;
  while (lines.length * lineHeight > 70 && pdf.getFontSize() > 9) {
    pdf.setFontSize(pdf.getFontSize() - 0.5);
    lines = pdf.splitTextToSize(text, 96);
    lineHeight = pdf.getFontSize() * (25.4 / 72) * lineHeightFactor;
  }
  const firstLine = 115 - ((lines.length - 1) * lineHeight) / 2 + lineHeight * 0.25;
  pdf.text(lines, 26, firstLine, { lineHeightFactor });
  if (activity) {
    pdf.setFont("helvetica", "normal").setFontSize(9);
    pdf.text(pdf.splitTextToSize(`Aprendizagem de origem · ${activity}`, 106), 21, 177);
  }
  pdf.setTextColor(gold).setFont("helvetica", "normal").setFontSize(8);
  pdf.text("INSTITUTO FELICIDADE PARA TODOS  /  UM GESTO DE APRENDIZAGEM", 74, 194, { align: "center" });
  return pdf;
}
