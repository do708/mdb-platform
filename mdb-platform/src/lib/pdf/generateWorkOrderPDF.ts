import puppeteer from "puppeteer";
import QRCode from "qrcode";
import { formatDate, formatDateTime, formatNumber } from "@/lib/utils";

interface WorkOrderPDFData {
  orderNumber: string;
  projectName: string;
  projectLocation: string | null;
  projectAddress: string | null;
  projectCity: string | null;
  description: string | null;
  scheduledDate: Date | null;
  completedAt: Date | null;
  status: string;
  contactName: string | null;
  contactPhone: string | null;
  contactEmail: string | null;
  clientSignature: string | null;
  engineerSignature: string | null;
  signedAt: Date | null;
  hasExtraWork: boolean;
  extraWorkDescription: string | null;
  customer: { displayName: string; address: string | null; city: string | null; phone: string | null; email: string | null };
  createdBy: { name: string | null };
  engineers: { isPrimary: boolean; user: { name: string | null } }[];
  hours: { date: Date; hoursWorked: number; travelTime: number; kilometers: number; hotel: boolean; notes: string | null }[];
  hardware: { name: string; brand: string | null; model: string | null; serialNumber: string | null; quantity: number; location: string | null; isInstalled: boolean; isReplaced: boolean }[];
  materials: { name: string; articleCode: string | null; quantity: number; unit: string }[];
  createdAt: Date;
}

function generateHtml(data: WorkOrderPDFData, qrDataUrl: string): string {
  const totalHours = data.hours.reduce((s, h) => s + Number(h.hoursWorked), 0);
  const totalKm = data.hours.reduce((s, h) => s + Number(h.kilometers), 0);
  const totalTravel = data.hours.reduce((s, h) => s + Number(h.travelTime), 0);
  const primaryEngineer = data.engineers.find((e) => e.isPrimary) ?? data.engineers[0];

  return `<!DOCTYPE html>
<html lang="nl">
<head>
<meta charset="UTF-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    font-family: 'Helvetica Neue', Arial, sans-serif;
    font-size: 10px;
    color: #1e293b;
    line-height: 1.4;
    background: #fff;
  }
  .page { width: 210mm; min-height: 297mm; padding: 16mm 14mm; }
  /* Header */
  .header { display: flex; justify-content: space-between; align-items: flex-start; padding-bottom: 12px; border-bottom: 2.5px solid #1a4fff; margin-bottom: 16px; }
  .logo-block { display: flex; align-items: center; gap: 10px; }
  .logo-box { width: 36px; height: 36px; background: #1a4fff; border-radius: 8px; display: flex; align-items: center; justify-content: center; }
  .logo-text { color: #fff; font-weight: 800; font-size: 16px; }
  .company-name { font-weight: 700; font-size: 14px; color: #0f172a; }
  .company-sub { font-size: 9px; color: #64748b; }
  .order-number { text-align: right; }
  .order-number-value { font-size: 18px; font-weight: 800; color: #1a4fff; letter-spacing: -0.5px; }
  .order-meta { font-size: 9px; color: #64748b; margin-top: 2px; }
  /* Status badge */
  .status-badge { display: inline-block; padding: 2px 8px; border-radius: 999px; font-size: 9px; font-weight: 600; background: #dce6ff; color: #1a4fff; }
  /* Sections */
  .section { margin-bottom: 14px; }
  .section-title { font-size: 9px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.8px; color: #64748b; margin-bottom: 8px; padding-bottom: 4px; border-bottom: 1px solid #e2e8f0; }
  .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  .grid-3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 8px; }
  /* Info box */
  .info-box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 10px; }
  .info-label { font-size: 8px; font-weight: 600; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.5px; }
  .info-value { font-size: 10px; color: #1e293b; margin-top: 2px; font-weight: 500; }
  /* Table */
  table { width: 100%; border-collapse: collapse; font-size: 9px; }
  thead tr { background: #1e2a5e; color: #fff; }
  thead th { padding: 6px 8px; text-align: left; font-weight: 600; letter-spacing: 0.3px; }
  tbody tr:nth-child(even) { background: #f8fafc; }
  tbody td { padding: 5px 8px; border-bottom: 1px solid #e2e8f0; color: #334155; }
  tfoot tr { background: #1e2a5e; color: #fff; }
  tfoot td { padding: 6px 8px; font-weight: 700; }
  /* Signature box */
  .sig-box { border: 1px solid #e2e8f0; border-radius: 6px; padding: 8px; min-height: 70px; }
  .sig-img { max-height: 60px; max-width: 100%; }
  .sig-line { border-top: 1px dashed #cbd5e1; margin-top: 40px; padding-top: 4px; font-size: 8px; color: #94a3b8; }
  /* QR + footer */
  .footer { margin-top: auto; padding-top: 12px; border-top: 1px solid #e2e8f0; display: flex; justify-content: space-between; align-items: flex-end; }
  .footer-meta { font-size: 8px; color: #94a3b8; line-height: 1.8; }
  .qr-img { width: 56px; height: 56px; }
  .description-box { background: #f8fafc; border-left: 3px solid #1a4fff; padding: 8px 10px; border-radius: 0 4px 4px 0; font-size: 9px; color: #334155; line-height: 1.5; }
  .extra-work-box { background: #fffbeb; border-left: 3px solid #f59e0b; padding: 8px 10px; border-radius: 0 4px 4px 0; }
</style>
</head>
<body>
<div class="page">

  <!-- HEADER -->
  <div class="header">
    <div class="logo-block">
      <div class="logo-box"><span class="logo-text">M</span></div>
      <div>
        <div class="company-name">MDB Networks B.V.</div>
        <div class="company-sub">Digital Signage &amp; Narrowcasting Installaties</div>
      </div>
    </div>
    <div class="order-number">
      <div class="order-number-value">${data.orderNumber}</div>
      <div class="order-meta">Werkbon · ${formatDate(data.createdAt)}</div>
      <div style="margin-top:4px"><span class="status-badge">${data.status}</span></div>
    </div>
  </div>

  <!-- PROJECT + CUSTOMER -->
  <div class="section">
    <div class="section-title">Projectinformatie</div>
    <div class="grid-2" style="gap:10px">
      <div class="info-box">
        <div class="info-label">Projectnaam</div>
        <div class="info-value" style="font-size:12px;font-weight:700">${data.projectName}</div>
        ${data.projectLocation ? `<div class="info-value" style="font-size:9px;color:#64748b;margin-top:2px">${data.projectLocation}</div>` : ""}
        ${data.projectAddress ? `<div class="info-value" style="font-size:9px;color:#64748b">${data.projectAddress}${data.projectCity ? `, ${data.projectCity}` : ""}</div>` : ""}
      </div>
      <div class="info-box">
        <div class="info-label">Klant</div>
        <div class="info-value" style="font-size:11px;font-weight:700">${data.customer.displayName}</div>
        ${data.customer.address ? `<div class="info-value" style="font-size:9px;color:#64748b">${data.customer.address}</div>` : ""}
        ${data.customer.phone ? `<div class="info-value" style="font-size:9px;color:#64748b">${data.customer.phone}</div>` : ""}
      </div>
    </div>
  </div>

  <!-- META ROW -->
  <div class="section">
    <div class="grid-3">
      <div class="info-box">
        <div class="info-label">Monteur(s)</div>
        <div class="info-value">${data.engineers.map((e) => e.user.name ?? "—").join(", ")}</div>
      </div>
      <div class="info-box">
        <div class="info-label">Geplande datum</div>
        <div class="info-value">${formatDate(data.scheduledDate)}</div>
      </div>
      <div class="info-box">
        <div class="info-label">Contactpersoon ter plaatse</div>
        <div class="info-value">${data.contactName ?? "—"}</div>
        ${data.contactPhone ? `<div class="info-value" style="font-size:9px;color:#64748b">${data.contactPhone}</div>` : ""}
      </div>
    </div>
  </div>

  <!-- DESCRIPTION -->
  ${data.description ? `
  <div class="section">
    <div class="section-title">Omschrijving werkzaamheden</div>
    <div class="description-box">${data.description}</div>
  </div>` : ""}

  <!-- HOURS -->
  ${data.hours.length > 0 ? `
  <div class="section">
    <div class="section-title">Uren &amp; reiskosten</div>
    <table>
      <thead><tr>
        <th>Datum</th><th>Uren</th><th>Reistijd (u)</th><th>KM</th><th>Hotel</th><th>Notities</th>
      </tr></thead>
      <tbody>
        ${data.hours.map((h) => `<tr>
          <td>${formatDate(h.date)}</td>
          <td>${formatNumber(Number(h.hoursWorked), 1)}</td>
          <td>${formatNumber(Number(h.travelTime), 1)}</td>
          <td>${formatNumber(Number(h.kilometers), 0)}</td>
          <td>${h.hotel ? "✓" : "—"}</td>
          <td>${h.notes ?? "—"}</td>
        </tr>`).join("")}
      </tbody>
      <tfoot><tr>
        <td>Totaal</td>
        <td>${formatNumber(totalHours, 1)}</td>
        <td>${formatNumber(totalTravel, 1)}</td>
        <td>${formatNumber(totalKm, 0)}</td>
        <td colspan="2"></td>
      </tr></tfoot>
    </table>
  </div>` : ""}

  <!-- HARDWARE -->
  ${data.hardware.length > 0 ? `
  <div class="section">
    <div class="section-title">Hardware</div>
    <table>
      <thead><tr>
        <th>Naam</th><th>Merk</th><th>Model</th><th>Serienummer</th><th>Aantal</th><th>Locatie</th><th>Status</th>
      </tr></thead>
      <tbody>
        ${data.hardware.map((hw) => `<tr>
          <td>${hw.name}</td>
          <td>${hw.brand ?? "—"}</td>
          <td>${hw.model ?? "—"}</td>
          <td style="font-family:monospace">${hw.serialNumber ?? "—"}</td>
          <td>${hw.quantity}</td>
          <td>${hw.location ?? "—"}</td>
          <td>${[hw.isInstalled ? "Geïnst." : "", hw.isReplaced ? "Verv." : ""].filter(Boolean).join(" / ") || "—"}</td>
        </tr>`).join("")}
      </tbody>
    </table>
  </div>` : ""}

  <!-- MATERIALS -->
  ${data.materials.length > 0 ? `
  <div class="section">
    <div class="section-title">Materialen</div>
    <table>
      <thead><tr><th>Materiaal</th><th>Artikelcode</th><th>Aantal</th><th>Eenheid</th></tr></thead>
      <tbody>
        ${data.materials.map((m) => `<tr>
          <td>${m.name}</td>
          <td style="font-family:monospace">${m.articleCode ?? "—"}</td>
          <td>${formatNumber(Number(m.quantity), 2)}</td>
          <td>${m.unit}</td>
        </tr>`).join("")}
      </tbody>
    </table>
  </div>` : ""}

  <!-- EXTRA WORK -->
  ${data.hasExtraWork ? `
  <div class="section">
    <div class="section-title">Meerwerk</div>
    <div class="extra-work-box">
      <div style="font-size:9px;font-weight:700;color:#92400e;margin-bottom:4px">⚠ Meerwerk uitgevoerd</div>
      <div style="font-size:9px;color:#78350f">${data.extraWorkDescription ?? ""}</div>
    </div>
  </div>` : ""}

  <!-- SIGNATURES -->
  <div class="section">
    <div class="section-title">Handtekeningen</div>
    <div class="grid-2">
      <div>
        <div class="info-label" style="margin-bottom:4px">Handtekening klant</div>
        <div class="sig-box">
          ${data.clientSignature ? `<img src="${data.clientSignature}" class="sig-img" alt="Handtekening klant" />` : ""}
          <div class="sig-line">Naam: _________________________________</div>
        </div>
      </div>
      <div>
        <div class="info-label" style="margin-bottom:4px">Handtekening monteur</div>
        <div class="sig-box">
          ${data.engineerSignature ? `<img src="${data.engineerSignature}" class="sig-img" alt="Handtekening monteur" />` : ""}
          <div class="sig-line">${primaryEngineer?.user.name ?? data.createdBy.name ?? ""}</div>
        </div>
      </div>
    </div>
    ${data.signedAt ? `<div style="margin-top:6px;font-size:8px;color:#94a3b8">Ondertekend: ${formatDateTime(data.signedAt)}</div>` : ""}
  </div>

  <!-- FOOTER -->
  <div class="footer">
    <div class="footer-meta">
      <div style="font-weight:700;color:#1e293b;margin-bottom:2px">MDB Networks B.V.</div>
      <div>Werkbon: ${data.orderNumber}</div>
      <div>Gegenereerd: ${formatDateTime(new Date())}</div>
      <div style="margin-top:4px;color:#cbd5e1">Dit is een automatisch gegenereerd document</div>
    </div>
    <img src="${qrDataUrl}" class="qr-img" alt="QR Code" />
  </div>

</div>
</body>
</html>`;
}

export async function generateWorkOrderPDF(
  data: WorkOrderPDFData,
  appUrl: string
): Promise<Buffer> {
  const qrDataUrl = await QRCode.toDataURL(
    `${appUrl}/workorders/${data.orderNumber}`,
    {
      width: 120,
      margin: 1,
      color: { dark: "#1e2a5e", light: "#ffffff" },
    }
  );

  const html = generateHtml(data, qrDataUrl);

  const browser = await puppeteer.launch({
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox", "--disable-dev-shm-usage"],
    executablePath: process.env.PUPPETEER_EXECUTABLE_PATH,
  });

  try {
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: "networkidle0" });

    const pdf = await page.pdf({
      format: "A4",
      margin: { top: "0", right: "0", bottom: "0", left: "0" },
      printBackground: true,
    });

    return Buffer.from(pdf);
  } finally {
    await browser.close();
  }
}
