import { jsPDF } from 'jspdf';
import QRCode from 'qrcode';
import type { CertificateRecord } from '../types/lms';

export async function downloadCertificatePdf(cert: CertificateRecord, originUrl: string): Promise<void> {
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4'
  });

  const verifyUrl = `${originUrl.replace(/\/$/, '')}/verificar/${encodeURIComponent(cert.code)}`;
  const qrDataUrl = await QRCode.toDataURL(verifyUrl, {
    width: 240,
    margin: 1,
    color: {
      dark: '#1c1d1f',
      light: '#ffffff'
    }
  });

  // Outer architectural frame
  doc.setFillColor(255, 255, 255);
  doc.rect(0, 0, 297, 210, 'F');

  doc.setDrawColor(0, 151, 161);
  doc.setLineWidth(1.5);
  doc.rect(10, 10, 277, 190);

  doc.setDrawColor(28, 29, 31);
  doc.setLineWidth(0.4);
  doc.rect(14, 14, 269, 182);

  // Header brand bar
  doc.setFillColor(28, 29, 31);
  doc.rect(14, 14, 269, 26, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('DONDZA EDUCACIONAL', 24, 28);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(209, 215, 220);
  doc.text('EDUCAÇÃO PROFISSIONAL EM MOÇAMBIQUE', 24, 34);

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text(`N.º DE ESTUDANTE: ${cert.studentNumber}`, 273, 29, { align: 'right' });

  // Title
  doc.setTextColor(0, 151, 161);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('CERTIFICADO DE CONCLUSÃO', 148.5, 56, { align: 'center' });

  doc.setTextColor(28, 29, 31);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(12);
  doc.text('Certifica-se que', 148.5, 70, { align: 'center' });

  // Student Name
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(26);
  doc.setTextColor(28, 29, 31);
  doc.text(cert.studentName, 148.5, 84, { align: 'center' });

  // Body description
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(12);
  doc.setTextColor(62, 65, 67);
  doc.text(
    `com o número de estudante ${cert.studentNumber}, concluiu com aproveitamento o curso`,
    148.5,
    97,
    { align: 'center' }
  );

  // Course Title
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(164, 53, 240);
  const titleLines = doc.splitTextToSize(cert.courseTitle, 220);
  doc.text(titleLines, 148.5, 111, { align: 'center' });

  const afterTitleY = 111 + (titleLines.length - 1) * 8 + 14;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11.5);
  doc.setTextColor(62, 65, 67);

  const issuedDate = formatCertDate(cert.issuedAt);
  doc.text(
    `Carga horária total: ${cert.durationHours} horas   ·   Classificação final: ${cert.finalScore}%   ·   Data de emissão: ${issuedDate}`,
    148.5,
    afterTitleY,
    { align: 'center' }
  );

  // Footer signatures and QR
  doc.setDrawColor(209, 215, 220);
  doc.setLineWidth(0.4);
  doc.line(30, 168, 105, 168);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(28, 29, 31);
  doc.text('Direcção Académica', 67.5, 174, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(106, 111, 115);
  doc.text('Dondza Educacional · Maputo', 67.5, 179, { align: 'center' });

  // QR Code on right
  doc.addImage(qrDataUrl, 'PNG', 238, 145, 34, 34);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(28, 29, 31);
  doc.text(`Código: ${cert.code}`, 255, 184, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(106, 111, 115);
  doc.text('Verifique a autenticidade através do QR code', 255, 189, { align: 'center' });

  doc.save(`Certificado-${cert.code}.pdf`);
}

function formatCertDate(ts: unknown): string {
  if (!ts) return new Date().toLocaleDateString('pt-MZ');
  const maybeTs = ts as { toDate?: () => Date };
  const d = typeof maybeTs.toDate === 'function' ? maybeTs.toDate() : new Date(String(ts));
  if (Number.isNaN(d.getTime())) return new Date().toLocaleDateString('pt-MZ');
  return d.toLocaleDateString('pt-MZ', { day: '2-digit', month: '2-digit', year: 'numeric' });
}
