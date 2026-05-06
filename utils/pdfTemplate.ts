import { Invoice, CompanySettings } from '../types';
import { formatCurrency, formatDate } from './numberFormat';
import { lineItemTotal } from './calculations';

const PAYMENT_LABELS: Record<string, string> = {
  cash: 'Hotovost',
  card: 'Platební karta',
  bank: 'Bankovní převod',
  qr: 'QR platba',
};

function spaydQr(invoice: Invoice, settings: CompanySettings): string {
  if (!settings.iban && !settings.bankAccount) return '';
  const iban =
    settings.iban ||
    `CZ${settings.bankAccount.replace(/[^0-9]/g, '')}`.padEnd(24, '0');
  const amount = invoice.total.toFixed(2);
  const msg = encodeURIComponent(`Faktura ${invoice.number}`);
  return `SPD*1.0*ACC:${iban}*AM:${amount}*CC:CZK*MSG:${msg}*X-VS:${invoice.variableSymbol}`;
}

function vatRows(invoice: Invoice): string {
  if (invoice.vatBreakdowns.length === 0) return '';
  return invoice.vatBreakdowns
    .map(
      (b) => `
      <tr>
        <td>DPH ${b.rate}%</td>
        <td>${formatCurrency(b.base)}</td>
        <td>${formatCurrency(b.vat)}</td>
        <td>${formatCurrency(b.total)}</td>
      </tr>`,
    )
    .join('');
}

export function generateInvoiceHtml(
  invoice: Invoice,
  settings: CompanySettings,
): string {
  const isReceipt = invoice.type === 'receipt';
  const title = isReceipt ? 'PARAGON' : 'FAKTURA – DAŇOVÝ DOKLAD';
  const qr = spaydQr(invoice, settings);

  const itemRows = invoice.items
    .map((item) => {
      const { base, vat, total } = lineItemTotal(item);
      return `
      <tr>
        <td>${item.name}${item.description ? `<br><small>${item.description}</small>` : ''}</td>
        <td class="center">${item.quantity} ${item.unit}</td>
        <td class="right">${formatCurrency(item.unitPrice)}</td>
        ${settings.vatPayer ? `<td class="center">${item.vatRate}%</td>` : ''}
        ${item.discount > 0 ? `<td class="center">${item.discount}%</td>` : settings.vatPayer ? '<td class="center">—</td>' : ''}
        <td class="right">${formatCurrency(settings.vatPayer ? base : total)}</td>
        ${settings.vatPayer ? `<td class="right">${formatCurrency(total)}</td>` : ''}
      </tr>`;
    })
    .join('');

  return `<!DOCTYPE html>
<html lang="cs">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: 'Helvetica Neue', Arial, sans-serif; font-size: 13px; color: #1a1a2e; background: #fff; padding: 32px; }
  h1 { font-size: 28px; font-weight: 800; color: #667eea; letter-spacing: -1px; }
  .subtitle { font-size: 12px; color: #666; margin-top: 2px; }
  .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 32px; }
  .doc-info { text-align: right; }
  .doc-number { font-size: 18px; font-weight: 700; color: #1a1a2e; }
  .doc-date { font-size: 12px; color: #555; margin-top: 4px; }
  .parties { display: flex; gap: 32px; margin-bottom: 28px; }
  .party { flex: 1; background: #f8f8fc; border-radius: 10px; padding: 16px; }
  .party-label { font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; color: #667eea; margin-bottom: 8px; }
  .party-name { font-size: 15px; font-weight: 700; margin-bottom: 4px; }
  .party-detail { font-size: 12px; color: #444; line-height: 1.6; }
  .meta-grid { display: flex; gap: 12px; margin-bottom: 24px; flex-wrap: wrap; }
  .meta-box { background: #f0f0fa; border-radius: 8px; padding: 10px 14px; flex: 1; min-width: 120px; }
  .meta-label { font-size: 10px; color: #666; text-transform: uppercase; letter-spacing: 0.5px; }
  .meta-value { font-size: 13px; font-weight: 600; margin-top: 2px; color: #1a1a2e; }
  table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
  thead tr { background: #667eea; color: #fff; }
  thead th { padding: 10px 8px; text-align: left; font-size: 11px; text-transform: uppercase; letter-spacing: 0.5px; }
  tbody tr:nth-child(even) { background: #f8f8fc; }
  tbody td { padding: 9px 8px; border-bottom: 1px solid #e8e8f0; font-size: 12px; }
  .center { text-align: center; }
  .right { text-align: right; }
  .totals { display: flex; justify-content: flex-end; margin-bottom: 24px; }
  .totals-box { min-width: 280px; }
  .totals-row { display: flex; justify-content: space-between; padding: 5px 0; font-size: 13px; color: #444; border-bottom: 1px solid #eee; }
  .totals-row.grand { font-size: 17px; font-weight: 800; color: #1a1a2e; border-bottom: none; padding-top: 10px; }
  .totals-row.grand span:last-child { color: #667eea; }
  .bank-info { background: #f0f0fa; border-radius: 10px; padding: 14px 18px; margin-bottom: 20px; display: flex; justify-content: space-between; align-items: center; }
  .bank-detail { font-size: 12px; color: #333; }
  .bank-detail strong { display: block; font-size: 14px; margin-bottom: 2px; }
  .notes { font-size: 12px; color: #555; margin-bottom: 20px; line-height: 1.5; }
  .footer { font-size: 11px; color: #888; text-align: center; padding-top: 16px; border-top: 1px solid #e8e8f0; }
  .eet-badge { background: #f0f0fa; border: 1px dashed #667eea; border-radius: 6px; padding: 8px 12px; font-size: 10px; color: #667eea; margin-bottom: 16px; }
  @media print { body { padding: 16px; } }
</style>
</head>
<body>

<div class="header">
  <div>
    <h1>${settings.name || 'SimpleEET'}</h1>
    <div class="subtitle">${title}</div>
  </div>
  <div class="doc-info">
    <div class="doc-number">${invoice.number}</div>
    <div class="doc-date">Datum vystavení: ${formatDate(invoice.issueDate)}</div>
    ${!isReceipt ? `<div class="doc-date">Datum splatnosti: <strong>${formatDate(invoice.dueDate)}</strong></div>` : ''}
    <div class="doc-date">DUZP: ${formatDate(invoice.taxableDate)}</div>
  </div>
</div>

<div class="parties">
  <div class="party">
    <div class="party-label">Dodavatel</div>
    <div class="party-name">${settings.name}</div>
    <div class="party-detail">
      ${settings.address}<br>
      ${settings.zip} ${settings.city}<br>
      ${settings.ico ? `IČO: ${settings.ico}<br>` : ''}
      ${settings.dic && settings.vatPayer ? `DIČ: ${settings.dic}<br>` : ''}
      ${settings.email ? `${settings.email}<br>` : ''}
      ${settings.phone ? `${settings.phone}` : ''}
    </div>
    ${!settings.vatPayer ? '<div class="party-detail" style="margin-top:6px;color:#e67e22;font-size:11px;">Neplátce DPH</div>' : ''}
  </div>
  <div class="party">
    <div class="party-label">Odběratel</div>
    <div class="party-name">${invoice.clientName}</div>
    <div class="party-detail">
      ${invoice.clientAddress ? `${invoice.clientAddress}<br>` : ''}
      ${invoice.clientZip || invoice.clientCity ? `${invoice.clientZip} ${invoice.clientCity}<br>` : ''}
      ${invoice.clientIco ? `IČO: ${invoice.clientIco}<br>` : ''}
      ${invoice.clientDic ? `DIČ: ${invoice.clientDic}` : ''}
    </div>
  </div>
</div>

<div class="meta-grid">
  <div class="meta-box">
    <div class="meta-label">Způsob platby</div>
    <div class="meta-value">${PAYMENT_LABELS[invoice.paymentMethod] || invoice.paymentMethod}</div>
  </div>
  ${invoice.variableSymbol ? `<div class="meta-box">
    <div class="meta-label">Variabilní symbol</div>
    <div class="meta-value">${invoice.variableSymbol}</div>
  </div>` : ''}
  <div class="meta-box">
    <div class="meta-label">Celkem k úhradě</div>
    <div class="meta-value" style="color:#667eea">${formatCurrency(invoice.total)}</div>
  </div>
</div>

<table>
  <thead>
    <tr>
      <th>Položka</th>
      <th class="center">Množství</th>
      <th class="right">Cena/MJ</th>
      ${settings.vatPayer ? '<th class="center">DPH</th>' : ''}
      ${settings.vatPayer ? '<th class="center">Sleva</th>' : ''}
      <th class="right">${settings.vatPayer ? 'Základ' : 'Celkem'}</th>
      ${settings.vatPayer ? '<th class="right">S DPH</th>' : ''}
    </tr>
  </thead>
  <tbody>
    ${itemRows}
  </tbody>
</table>

<div class="totals">
  <div class="totals-box">
    ${settings.vatPayer ? `
    ${invoice.vatBreakdowns.map(b => `
      <div class="totals-row">
        <span>Základ DPH ${b.rate}%</span>
        <span>${formatCurrency(b.base)}</span>
      </div>
      <div class="totals-row">
        <span>DPH ${b.rate}%</span>
        <span>${formatCurrency(b.vat)}</span>
      </div>
    `).join('')}
    <div class="totals-row">
      <span>DPH celkem</span>
      <span>${formatCurrency(invoice.vatTotal)}</span>
    </div>` : ''}
    <div class="totals-row grand">
      <span>Celkem k úhradě</span>
      <span>${formatCurrency(invoice.total)}</span>
    </div>
  </div>
</div>

${invoice.paymentMethod === 'bank' || invoice.paymentMethod === 'qr' ? `
<div class="bank-info">
  <div class="bank-detail">
    <strong>Bankovní spojení</strong>
    ${settings.bankAccount}${settings.bankCode ? `/${settings.bankCode}` : ''}
    ${settings.iban ? `<br>IBAN: ${settings.iban}` : ''}
    ${settings.bic ? ` | BIC: ${settings.bic}` : ''}
  </div>
  ${invoice.variableSymbol ? `<div class="bank-detail"><strong>VS</strong>${invoice.variableSymbol}</div>` : ''}
</div>` : ''}

${invoice.eetEnabled && invoice.fik ? `
<div class="eet-badge">
  EET – FIK: ${invoice.fik}<br>
  BKP: ${invoice.bkp || '—'}&nbsp;&nbsp;PKP: ${invoice.pkp || '—'}
</div>` : ''}

${invoice.notes ? `<div class="notes"><strong>Poznámka:</strong> ${invoice.notes}</div>` : ''}

<div class="footer">${settings.invoiceFooter}</div>

</body>
</html>`;
}
