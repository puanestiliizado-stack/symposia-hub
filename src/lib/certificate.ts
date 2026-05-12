import jsPDF from "jspdf";

export interface CertificateData {
  nome: string;
  cpf?: string | null;
  perfil?: string;
  ingresso?: string;
}

export interface CertificateTemplate {
  eventoTitulo: string;
  eventoSubtitulo: string;
  cidadeData: string;
  cargaHoraria: string;
  textoCorpo: string; // use {{nome}} placeholder
  assinatura: string;
  cargo: string;
}

export const DEFAULT_TEMPLATE: CertificateTemplate = {
  eventoTitulo: "II Simpósio Piauiense de TEA & TDAH",
  eventoSubtitulo: "Certificado de Participação",
  cidadeData: "Teresina-PI, 19 de abril de 2026",
  cargaHoraria: "8 horas",
  textoCorpo:
    "Certificamos que {{nome}} participou do II Simpósio Piauiense de TEA & TDAH, com carga horária total de {{cargaHoraria}}, abordando temas de aprendizado, orientação, troca de experiências e reflexões importantes para pais, educadores, estudantes e profissionais.",
  assinatura: "Comissão Organizadora",
  cargo: "Simpósio Piauiense TEA & TDAH",
};

export function generateCertificatePDF(
  inscrito: CertificateData,
  template: CertificateTemplate = DEFAULT_TEMPLATE
): jsPDF {
  const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();

  // Background
  doc.setFillColor(248, 250, 252);
  doc.rect(0, 0, pageW, pageH, "F");

  // Outer border (dark blue)
  doc.setDrawColor(15, 42, 92);
  doc.setLineWidth(2);
  doc.rect(8, 8, pageW - 16, pageH - 16);

  // Inner border (soft green)
  doc.setDrawColor(99, 179, 130);
  doc.setLineWidth(0.4);
  doc.rect(12, 12, pageW - 24, pageH - 24);

  // Title
  doc.setTextColor(15, 42, 92);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(28);
  doc.text(template.eventoTitulo, pageW / 2, 38, { align: "center" });

  doc.setFontSize(16);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(99, 179, 130);
  doc.text(template.eventoSubtitulo.toUpperCase(), pageW / 2, 50, { align: "center" });

  // Name
  doc.setFont("helvetica", "bold");
  doc.setFontSize(34);
  doc.setTextColor(15, 42, 92);
  doc.text(inscrito.nome, pageW / 2, 80, { align: "center" });

  // Underline name
  doc.setDrawColor(15, 42, 92);
  doc.setLineWidth(0.5);
  const nameWidth = doc.getTextWidth(inscrito.nome);
  doc.line(pageW / 2 - nameWidth / 2 - 5, 84, pageW / 2 + nameWidth / 2 + 5, 84);

  // Body
  const body = template.textoCorpo
    .replace(/{{nome}}/g, inscrito.nome)
    .replace(/{{cargaHoraria}}/g, template.cargaHoraria);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(13);
  doc.setTextColor(40, 40, 40);
  const bodyLines = doc.splitTextToSize(body, pageW - 60);
  doc.text(bodyLines, pageW / 2, 105, { align: "center" });

  // Footer details
  doc.setFontSize(11);
  doc.setTextColor(80, 80, 80);
  doc.text(template.cidadeData, pageW / 2, pageH - 50, { align: "center" });

  // Signature
  doc.setDrawColor(40, 40, 40);
  doc.setLineWidth(0.3);
  doc.line(pageW / 2 - 50, pageH - 35, pageW / 2 + 50, pageH - 35);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(15, 42, 92);
  doc.text(template.assinatura, pageW / 2, pageH - 30, { align: "center" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(80, 80, 80);
  doc.text(template.cargo, pageW / 2, pageH - 25, { align: "center" });

  // Verification footer
  doc.setFontSize(8);
  doc.setTextColor(120, 120, 120);
  const verif = inscrito.cpf
    ? `Documento: CPF ${inscrito.cpf}`
    : "Certificado emitido pela organização do evento";
  doc.text(verif, pageW / 2, pageH - 15, { align: "center" });

  return doc;
}

export function downloadCertificate(inscrito: CertificateData, template?: CertificateTemplate) {
  const doc = generateCertificatePDF(inscrito, template);
  const safe = inscrito.nome.replace(/[^a-z0-9]+/gi, "_").toLowerCase();
  doc.save(`certificado_${safe}.pdf`);
}
