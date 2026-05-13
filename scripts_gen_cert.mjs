import { jsPDF } from "jspdf";
import fs from "fs";

const t = {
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
const inscrito = { nome: "Maria da Silva", cpf: "000.000.000-00" };

const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
const pageW = doc.internal.pageSize.getWidth();
const pageH = doc.internal.pageSize.getHeight();
const font = t.fonte, scale = t.escala, mH = t.margemH, mV = t.margemV;
const fs_ = (n) => Math.max(6, Math.round(n * scale));

doc.setFillColor(248,250,252); doc.rect(0,0,pageW,pageH,"F");
doc.setDrawColor(15,42,92); doc.setLineWidth(2); doc.rect(mH,mV,pageW-mH*2,pageH-mV*2);
doc.setDrawColor(99,179,130); doc.setLineWidth(0.4); doc.rect(mH+4,mV+4,pageW-(mH+4)*2,pageH-(mV+4)*2);

const top = mV+30, bottom = pageH-mV-7;
doc.setTextColor(15,42,92); doc.setFont(font,"bold"); doc.setFontSize(fs_(28));
doc.text(t.eventoTitulo, pageW/2, top, {align:"center"});
doc.setFontSize(fs_(16)); doc.setFont(font,"normal"); doc.setTextColor(99,179,130);
doc.text(t.eventoSubtitulo.toUpperCase(), pageW/2, top+12, {align:"center"});

doc.setFont(font,"bold"); doc.setFontSize(fs_(34)); doc.setTextColor(15,42,92);
const nameY = top+42;
doc.text(inscrito.nome, pageW/2, nameY, {align:"center"});
doc.setDrawColor(15,42,92); doc.setLineWidth(0.5);
const nw = doc.getTextWidth(inscrito.nome);
doc.line(pageW/2-nw/2-5, nameY+4, pageW/2+nw/2+5, nameY+4);

const body = t.textoCorpo.replace(/{{nome}}/g, inscrito.nome).replace(/{{cargaHoraria}}/g, t.cargaHoraria);
doc.setFont(font,"normal"); doc.setFontSize(fs_(13)); doc.setTextColor(40,40,40);
const lines = doc.splitTextToSize(body, pageW-(mH+22)*2);
doc.text(lines, pageW/2, nameY+25, {align:"center"});

doc.setFontSize(fs_(11)); doc.setTextColor(80,80,80);
doc.text(t.cidadeData, pageW/2, bottom-43, {align:"center"});
doc.setDrawColor(40,40,40); doc.setLineWidth(0.3); doc.line(pageW/2-50, bottom-28, pageW/2+50, bottom-28);
doc.setFont(font,"bold"); doc.setFontSize(fs_(12)); doc.setTextColor(15,42,92);
doc.text(t.assinatura, pageW/2, bottom-23, {align:"center"});
doc.setFont(font,"normal"); doc.setFontSize(fs_(10)); doc.setTextColor(80,80,80);
doc.text(t.cargo, pageW/2, bottom-18, {align:"center"});
doc.setFontSize(fs_(8)); doc.setTextColor(120,120,120);
doc.text(`Documento: CPF ${inscrito.cpf}`, pageW/2, bottom-8, {align:"center"});

fs.writeFileSync("/mnt/documents/certificado_preview.pdf", Buffer.from(doc.output("arraybuffer")));
console.log("ok");
