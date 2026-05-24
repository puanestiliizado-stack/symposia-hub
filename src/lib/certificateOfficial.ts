import jsPDF from "jspdf";
import QRCode from "qrcode";

export interface OfficialCertificateData {
  nome: string;
  cpf?: string | null;
  certificateToken: string;
  dataEmissao?: Date | string;
}

function formatDateBR(d?: Date | string): string {
  const date = d ? (typeof d === "string" ? new Date(d) : d) : new Date();
  if (isNaN(date.getTime())) return new Date().toLocaleDateString("pt-BR");
  return date.toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric" });
}

// Dimensões da imagem original (px)
const IMG_W = 1920;
const IMG_H = 1414;
// A4 paisagem (mm)
const PAGE_W = 297;
const PAGE_H = 210;

// Fit por altura para preservar proporção (sem cortar)
const IMG_DRAW_H = PAGE_H; // 210mm
const IMG_DRAW_W = (PAGE_H * IMG_W) / IMG_H; // ~285.2mm
const IMG_OFFSET_X = (PAGE_W - IMG_DRAW_W) / 2; // ~5.9mm
const IMG_OFFSET_Y = 0;

const MM_PER_PX_X = IMG_DRAW_W / IMG_W;
const MM_PER_PX_Y = IMG_DRAW_H / IMG_H;

function pxToMm(x: number, y: number): { x: number; y: number } {
  return { x: IMG_OFFSET_X + x * MM_PER_PX_X, y: IMG_OFFSET_Y + y * MM_PER_PX_Y };
}

function formatCpf(cpf?: string | null): string {
  if (!cpf) return "";
  const d = cpf.replace(/\D/g, "");
  if (d.length !== 11) return cpf;
  return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9)}`;
}

function buildVerifyUrl(token: string): string {
  const origin =
    typeof window !== "undefined" && window.location?.origin
      ? window.location.origin
      : "https://simposio-piteaetdah.com.br";
  return `${origin}/verificar/${encodeURIComponent(token)}`;
}

import { supabase } from "@/integrations/supabase/client";

const TEMPLATE_BUCKET = "certificate-template";
const TEMPLATE_PATH = "modelo-certificado.png";
const FALLBACK_URL = "/certificados/modelo-certificado.png";

let cachedTemplate: { url: string; dataUrl: string } | null = null;

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const fr = new FileReader();
    fr.onloadend = () => resolve(String(fr.result));
    fr.onerror = () => reject(fr.error);
    fr.readAsDataURL(blob);
  });
}

export function clearCertificateTemplateCache(): void {
  cachedTemplate = null;
}

async function loadTemplateDataUrl(): Promise<string> {
  try {
    const { data: files } = await supabase.storage
      .from(TEMPLATE_BUCKET)
      .list("", { search: TEMPLATE_PATH });
    const found = files?.find((f) => f.name === TEMPLATE_PATH);
    if (found) {
      const { data: pub } = supabase.storage.from(TEMPLATE_BUCKET).getPublicUrl(TEMPLATE_PATH);
      const version = found.updated_at || found.created_at || "";
      const url = `${pub.publicUrl}?v=${encodeURIComponent(version)}`;
      if (cachedTemplate?.url === url) return cachedTemplate.dataUrl;
      const res = await fetch(url, { cache: "no-cache" });
      if (res.ok) {
        const dataUrl = await blobToDataUrl(await res.blob());
        cachedTemplate = { url, dataUrl };
        return dataUrl;
      }
    }
  } catch (e) {
    console.warn("Falha ao carregar template do Storage, usando fallback", e);
  }

  if (cachedTemplate?.url === FALLBACK_URL) return cachedTemplate.dataUrl;
  const res = await fetch(FALLBACK_URL);
  if (!res.ok) throw new Error("Falha ao carregar modelo do certificado");
  const dataUrl = await blobToDataUrl(await res.blob());
  cachedTemplate = { url: FALLBACK_URL, dataUrl };
  return dataUrl;
}

export async function generateOfficialCertificatePdf(
  data: OfficialCertificateData
): Promise<jsPDF> {
  const doc = new jsPDF({
    orientation: "landscape",
    unit: "mm",
    format: "a4",
    compress: true,
  });

  // Fundo branco
  doc.setFillColor(255, 255, 255);
  doc.rect(0, 0, PAGE_W, PAGE_H, "F");

  // Imagem de fundo (modelo oficial), sem distorção
  const template = await loadTemplateDataUrl();
  doc.addImage(template, "PNG", IMG_OFFSET_X, IMG_OFFSET_Y, IMG_DRAW_W, IMG_DRAW_H, undefined, "SLOW");

  // Nome — sobre a linha após "certifica que, ____"
  // Linha em px: x≈430→1850, y≈515 (centro do baseline)
  const nameLine = pxToMm(430, 510);
  const nameLineEndX = pxToMm(1850, 510).x;
  const nameWidth = nameLineEndX - nameLine.x;

  doc.setFont("helvetica", "bold");
  doc.setTextColor(20, 20, 40);
  // Auto-shrink se nome muito longo
  let nameSize = 18;
  doc.setFontSize(nameSize);
  while (doc.getTextWidth(data.nome) > nameWidth && nameSize > 11) {
    nameSize -= 0.5;
    doc.setFontSize(nameSize);
  }
  doc.text(data.nome, nameLine.x + nameWidth / 2, nameLine.y, {
    align: "center",
    baseline: "alphabetic",
  });

  // CPF — sobre a linha "CPF: ____"
  // Linha em px: x≈220→720, y≈600
  const cpfLine = pxToMm(220, 595);
  const cpfLineEndX = pxToMm(720, 595).x;
  const cpfWidth = cpfLineEndX - cpfLine.x;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(14);
  doc.setTextColor(20, 20, 40);
  doc.text(formatCpf(data.cpf), cpfLine.x + cpfWidth / 2, cpfLine.y, {
    align: "center",
    baseline: "alphabetic",
  });

  // Data de emissão — abaixo do CPF
  const dateLine = pxToMm(220, 660);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(12);
  doc.setTextColor(40, 40, 60);
  doc.text(`Teresina (PI), ${formatDateBR(data.dataEmissao)}.`, dateLine.x, dateLine.y, {
    baseline: "alphabetic",
  });

  // QR Code de autenticidade — área livre acima dos logos, à direita
  const verifyUrl = buildVerifyUrl(data.certificateToken);
  try {
    const qrDataUrl = await QRCode.toDataURL(verifyUrl, {
      margin: 0,
      width: 256,
      errorCorrectionLevel: "M",
      color: { dark: "#0f2a5c", light: "#ffffff" },
    });
    const qrSizeMm = 22;
    const qrPos = pxToMm(1550, 740);
    doc.addImage(qrDataUrl, "PNG", qrPos.x, qrPos.y, qrSizeMm, qrSizeMm, undefined, "FAST");

    doc.setFont("helvetica", "normal");
    doc.setFontSize(7);
    doc.setTextColor(80, 80, 80);
    doc.text("Verifique em:", qrPos.x + qrSizeMm / 2, qrPos.y - 1, { align: "center" });
    doc.setFontSize(6);
    doc.setTextColor(110, 110, 110);
    const shortToken = data.certificateToken.slice(0, 8).toUpperCase();
    doc.text(`Código ${shortToken}`, qrPos.x + qrSizeMm / 2, qrPos.y + qrSizeMm + 3, {
      align: "center",
    });
  } catch (e) {
    console.warn("QR code generation failed", e);
  }

  return doc;
}

export async function generateOfficialCertificateBlob(
  data: OfficialCertificateData
): Promise<Blob> {
  const doc = await generateOfficialCertificatePdf(data);
  return doc.output("blob");
}
