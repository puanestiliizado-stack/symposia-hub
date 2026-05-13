import jsPDF from "jspdf";
import QRCode from "qrcode";

export interface CertificateData {
  nome: string;
  cpf?: string | null;
  perfil?: string;
  ingresso?: string;
  /** access_token used to build the public verification URL */
  token?: string | null;
}

export type CertificateFont = "helvetica" | "times" | "courier";

export interface CertificateTemplate {
  eventoTitulo: string;
  eventoSubtitulo: string;
  cidadeData: string;
  cargaHoraria: string;
  textoCorpo: string; // use {{nome}} placeholder
  assinatura: string;
  cargo: string;
  fonte: CertificateFont;
  escala: number;
  margemH: number;
  margemV: number;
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
  fonte: "helvetica",
  escala: 1,
  margemH: 8,
  margemV: 8,
};

export function buildVerificationUrl(token?: string | null): string | null {
  if (!token) return null;
  const origin =
    typeof window !== "undefined" && window.location?.origin
      ? window.location.origin
      : "https://simposio-piteaetdah.com.br";
  return `${origin}/verificar/${encodeURIComponent(token)}`;
}

export async function generateCertificatePDF(
  inscrito: CertificateData,
  template: CertificateTemplate = DEFAULT_TEMPLATE
): Promise<jsPDF> {
  const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();

  const font = template.fonte || "helvetica";
  const scale = template.escala || 1;
  const mH = Math.max(2, Math.min(40, template.margemH ?? 8));
  const mV = Math.max(2, Math.min(40, template.margemV ?? 8));
  const fs = (n: number) => Math.max(6, Math.round(n * scale));

  // Background
  doc.setFillColor(248, 250, 252);
  doc.rect(0, 0, pageW, pageH, "F");

  // Borders
  doc.setDrawColor(15, 42, 92);
  doc.setLineWidth(2);
  doc.rect(mH, mV, pageW - mH * 2, pageH - mV * 2);
  doc.setDrawColor(99, 179, 130);
  doc.setLineWidth(0.4);
  doc.rect(mH + 4, mV + 4, pageW - (mH + 4) * 2, pageH - (mV + 4) * 2);

  const top = mV + 30;
  const bottom = pageH - mV - 7;

  // Title
  doc.setTextColor(15, 42, 92);
  doc.setFont(font, "bold");
  doc.setFontSize(fs(28));
  doc.text(template.eventoTitulo, pageW / 2, top, { align: "center" });

  doc.setFontSize(fs(16));
  doc.setFont(font, "normal");
  doc.setTextColor(99, 179, 130);
  doc.text(template.eventoSubtitulo.toUpperCase(), pageW / 2, top + 12, { align: "center" });

  // Name
  doc.setFont(font, "bold");
  doc.setFontSize(fs(34));
  doc.setTextColor(15, 42, 92);
  const nameY = top + 42;
  doc.text(inscrito.nome, pageW / 2, nameY, { align: "center" });

  doc.setDrawColor(15, 42, 92);
  doc.setLineWidth(0.5);
  const nameWidth = doc.getTextWidth(inscrito.nome);
  doc.line(pageW / 2 - nameWidth / 2 - 5, nameY + 4, pageW / 2 + nameWidth / 2 + 5, nameY + 4);

  // Body
  const body = template.textoCorpo
    .replace(/{{nome}}/g, inscrito.nome)
    .replace(/{{cargaHoraria}}/g, template.cargaHoraria);
  doc.setFont(font, "normal");
  doc.setFontSize(fs(13));
  doc.setTextColor(40, 40, 40);
  const bodyLines = doc.splitTextToSize(body, pageW - (mH + 22) * 2);
  doc.text(bodyLines, pageW / 2, nameY + 25, { align: "center" });

  // Footer
  doc.setFontSize(fs(11));
  doc.setTextColor(80, 80, 80);
  doc.text(template.cidadeData, pageW / 2, bottom - 43, { align: "center" });

  doc.setDrawColor(40, 40, 40);
  doc.setLineWidth(0.3);
  doc.line(pageW / 2 - 50, bottom - 28, pageW / 2 + 50, bottom - 28);
  doc.setFont(font, "bold");
  doc.setFontSize(fs(12));
  doc.setTextColor(15, 42, 92);
  doc.text(template.assinatura, pageW / 2, bottom - 23, { align: "center" });
  doc.setFont(font, "normal");
  doc.setFontSize(fs(10));
  doc.setTextColor(80, 80, 80);
  doc.text(template.cargo, pageW / 2, bottom - 18, { align: "center" });

  doc.setFontSize(fs(8));
  doc.setTextColor(120, 120, 120);
  const verif = inscrito.cpf
    ? `Documento: CPF ${inscrito.cpf}`
    : "Certificado emitido pela organização do evento";
  doc.text(verif, pageW / 2, bottom - 8, { align: "center" });

  // QR code (bottom-right) for public verification
  const verifyUrl = buildVerificationUrl(inscrito.token);
  if (verifyUrl) {
    try {
      const qrDataUrl = await QRCode.toDataURL(verifyUrl, {
        margin: 0,
        width: 256,
        errorCorrectionLevel: "M",
        color: { dark: "#0f2a5c", light: "#f8fafc" },
      });
      const qrSize = 28; // mm
      const qrX = pageW - mH - 6 - qrSize;
      const qrY = pageH - mV - 6 - qrSize;
      doc.addImage(qrDataUrl, "PNG", qrX, qrY, qrSize, qrSize, undefined, "FAST");
      doc.setFontSize(fs(7));
      doc.setTextColor(80, 80, 80);
      doc.text("Verifique a autenticidade", qrX + qrSize / 2, qrY - 1.5, { align: "center" });
      doc.setFontSize(fs(6));
      doc.setTextColor(120, 120, 120);
      const shortToken = (inscrito.token || "").slice(0, 8);
      doc.text(`ID: ${shortToken}`, qrX + qrSize / 2, qrY + qrSize + 3, { align: "center" });
    } catch (e) {
      console.warn("QR generation failed", e);
    }
  }

  return doc;
}

export async function downloadCertificate(
  inscrito: CertificateData,
  template?: CertificateTemplate
): Promise<void> {
  const doc = await generateCertificatePDF(inscrito, template);
  const safe = inscrito.nome.replace(/[^a-z0-9]+/gi, "_").toLowerCase();
  doc.save(`certificado_${safe}.pdf`);
}
