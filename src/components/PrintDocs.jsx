import React from 'react';
import { FlaskConical, Camera } from 'lucide-react';
import { formatDateLong, formatRpDot } from '../lib/format.js';

function Letterhead({ company, onClickLogo }) {
  return (
    <div className="flex flex-col sm:flex-row items-center gap-4 pb-3 border-b-[3px] border-black">
      <button
        type="button"
        onClick={onClickLogo}
        title="Klik untuk unggah / ganti logo"
        className="group relative w-24 h-24 rounded-full overflow-hidden shrink-0 flex items-center justify-center bg-white border border-slate-200 hover:ring-2 hover:ring-teal-500 transition"
      >
        {company.logoDataUrl ? (
          <img src={company.logoDataUrl} alt={`Logo ${company.name}`} className="w-full h-full object-contain bg-white" />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-teal-500 to-teal-700 flex items-center justify-center text-white">
            <FlaskConical className="w-11 h-11" />
          </div>
        )}
        <span className="no-print absolute inset-0 bg-slate-900/55 opacity-0 group-hover:opacity-100 flex items-center justify-center transition">
          <Camera className="w-6 h-6 text-white" />
        </span>
      </button>
      <div className="flex-1 text-center leading-snug sm:pr-12">
        <div className="text-xl sm:text-2xl font-extrabold uppercase tracking-[0.22em] text-black">{company.name}</div>
        <div className="text-xs italic text-slate-800 mt-1">{company.tagline}</div>
        <div className="text-xs text-slate-800 mt-0.5">
          {company.address}, {company.city}
        </div>
        <div className="text-xs text-slate-800 mt-0.5">HP : {company.phone}</div>
        <div className="text-xs text-slate-800 mt-0.5">
          Email : <span className="text-blue-700 underline">{company.email}</span>
        </div>
      </div>
    </div>
  );
}

export function InvoiceDocument({ sale, company, shipment, onClickLogo }) {
  const dueDateDisplay =
    sale.dueDate ||
    (() => {
      const d = new Date((sale.date || '2026-12-29') + 'T00:00:00');
      d.setDate(d.getDate() + 30);
      return d.toISOString().slice(0, 10);
    })();
  const poDisplay = sale.poNumber || shipment?.poNumber || '-';
  const quoteDisplay = sale.quoteNo || '-';
  const signatory = (shipment?.signatory || company.signatory || 'MUSTOFA').toUpperCase();

  return (
    <div id="invoice-print-doc" className="bg-white text-black px-2 sm:px-6 py-4 space-y-5">
      <Letterhead company={company} onClickLogo={onClickLogo} />
      <div className="text-center font-extrabold text-base tracking-[0.14em] uppercase text-black">FAKTUR</div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm text-black">
        <table className="w-full">
          <tbody>
            <tr>
              <td className="font-bold py-0.5 pr-2 w-32 align-top">No.</td>
              <td className="py-0.5 px-1 w-3 align-top">:</td>
              <td className="font-bold py-0.5 align-top">{sale.id}</td>
            </tr>
            <tr>
              <td className="font-bold py-0.5 pr-2 align-top">No. Penawaran</td>
              <td className="py-0.5 px-1 align-top">:</td>
              <td className="font-bold py-0.5 align-top">{quoteDisplay}</td>
            </tr>
            <tr>
              <td className="font-bold py-0.5 pr-2 align-top">PO No.</td>
              <td className="py-0.5 px-1 align-top">:</td>
              <td className="font-semibold py-0.5 align-top">{poDisplay}</td>
            </tr>
            <tr>
              <td className="font-bold py-0.5 pr-2 align-top">Tanggal</td>
              <td className="py-0.5 px-1 align-top">:</td>
              <td className="font-bold py-0.5 align-top">{formatDateLong(sale.date)}</td>
            </tr>
            <tr>
              <td className="font-bold py-0.5 pr-2 align-top">Jatuh Tempo</td>
              <td className="py-0.5 px-1 align-top">:</td>
              <td className="font-bold py-0.5 align-top">{dueDateDisplay}</td>
            </tr>
          </tbody>
        </table>
        <div className="sm:pl-8">
          <div className="font-bold">Kepada:</div>
          <div className="font-extrabold uppercase mt-1 tracking-wide">{sale.customerName}</div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse border border-black text-xs text-black">
          <thead>
            <tr className="font-bold text-center">
              <th className="border border-black px-2 py-2 w-10">No.</th>
              <th className="border border-black px-3 py-2">Nama Barang</th>
              <th className="border border-black px-2 py-2 w-24">Qty</th>
              <th className="border border-black px-3 py-2 w-28">Harga</th>
              <th className="border border-black px-3 py-2 w-28">Jumlah</th>
              <th className="border border-black px-3 py-2 w-28">Total</th>
            </tr>
          </thead>
          <tbody>
            {sale.items.map((it, idx) => (
              <tr key={idx}>
                <td className="border-x border-black px-2 py-2 text-center align-top">{idx + 1}</td>
                <td className="border-x border-black px-3 py-2 align-top font-medium">{it.name}</td>
                <td className="border-x border-black px-2 py-2 text-center whitespace-nowrap align-top">
                  {it.qty} {it.unit}
                </td>
                <td className="border-x border-black px-3 py-2 text-right whitespace-nowrap align-top">{formatRpDot(it.price)}</td>
                <td className="border-x border-black px-3 py-2 text-right whitespace-nowrap align-top">{formatRpDot(it.qty * it.price)}</td>
                {idx === 0 && (
                  <td rowSpan={sale.items.length} className="border-x border-black px-3 py-2 text-right font-bold whitespace-nowrap align-middle">
                    {formatRpDot(sale.subtotal)}
                  </td>
                )}
              </tr>
            ))}
            <tr className="border-t border-black font-bold">
              <td colSpan={5} className="px-3 py-1.5 text-right border-r border-black">SUBTOTAL</td>
              <td className="px-3 py-1.5 text-right whitespace-nowrap">{formatRpDot(sale.subtotal)}</td>
            </tr>
            {sale.includeTax && (
              <tr className="font-bold">
                <td colSpan={5} className="px-3 py-1 text-right border-r border-black">PPN +{company.taxRate}%</td>
                <td className="px-3 py-1 text-right whitespace-nowrap">{formatRpDot(sale.tax)}</td>
              </tr>
            )}
            <tr className="font-extrabold text-sm">
              <td colSpan={5} className="px-3 py-2 text-right border-r border-black">TOTAL</td>
              <td className="px-3 py-2 text-right whitespace-nowrap">{formatRpDot(sale.total)}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-3 text-xs text-black">
        <div className="font-bold leading-relaxed">Transfer {company.bank}</div>
        <div className="text-center">
          <div className="font-bold">Penerima,</div>
          <div className="h-20" />
          <div className="w-40 mx-auto border-b-2 border-black" />
        </div>
        <div className="text-center">
          <div className="font-bold">Hormat kami,</div>
          <div className="font-extrabold uppercase mt-0.5">{company.name}</div>
          <div className="h-16" />
          <div className="inline-block font-extrabold uppercase tracking-wide border-b-2 border-black px-3">{signatory}</div>
        </div>
      </div>
    </div>
  );
}

export function SuratJalanDocument({ shipment, sale, company, products, onClickLogo }) {
  const custName = sale ? sale.customerName : shipment.destination || '-';
  const items =
    sale?.items?.length > 0
      ? sale.items
      : [{ name: `Pengiriman barang sesuai faktur ${shipment.invoiceId || '-'}`, unit: '-', qty: '-' }];
  const cityOnly = (company.city || 'Gresik').split(',')[0].replace(/\.+$/, '').trim();
  const plateDisplay = (shipment.vehicle || '-').split('(')[0].trim();
  const signatory = (shipment.signatory || company.signatory || 'MUSTOFA').toUpperCase();

  return (
    <div id="sj-print-doc" className="bg-white text-black px-2 sm:px-6 py-4 space-y-6">
      <Letterhead company={company} onClickLogo={onClickLogo} />
      <div className="text-center font-extrabold text-base tracking-[0.14em] uppercase text-black">SURAT JALAN</div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm text-black">
        <table className="w-full">
          <tbody>
            <tr>
              <td className="font-bold py-0.5 pr-2 w-32 align-top">No.</td>
              <td className="py-0.5 px-1 w-3 align-top">:</td>
              <td className="font-bold py-0.5 align-top">{shipment.id}</td>
            </tr>
            <tr>
              <td className="font-bold py-0.5 pr-2 align-top">No. PO</td>
              <td className="py-0.5 px-1 align-top">:</td>
              <td className="font-semibold py-0.5 align-top">{shipment.poNumber || '-'}</td>
            </tr>
            <tr>
              <td className="font-bold py-0.5 pr-2 align-top">No. Kendaraan</td>
              <td className="py-0.5 px-1 align-top">:</td>
              <td className="font-bold py-0.5 align-top">{plateDisplay}</td>
            </tr>
          </tbody>
        </table>
        <div className="sm:pl-8">
          <div className="font-bold">Kepada:</div>
          <div className="font-extrabold uppercase mt-1 tracking-wide">{custName}</div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse border border-black text-xs sm:text-sm text-black">
          <thead>
            <tr className="font-bold text-center">
              <th className="border border-black px-2 py-2 w-12">No.</th>
              <th className="border border-black px-3 py-2">Nama Barang</th>
              <th className="border border-black px-3 py-2 w-28">Qty</th>
              <th className="border border-black px-3 py-2 w-40">Keterangan</th>
            </tr>
          </thead>
          <tbody>
            {items.map((it, idx) => {
              const prod = products.find((p) => p.id === it.productId);
              const ket =
                it.note ||
                (prod && prod.hazard && prod.hazard !== 'Non-B3'
                  ? prod.hazard.toUpperCase()
                  : shipment.b3Note
                  ? shipment.b3Note.split('—')[0].trim().toUpperCase()
                  : '-');
              return (
                <tr key={idx}>
                  <td className="border border-black px-2 py-2.5 text-center">{idx + 1}</td>
                  <td className="border border-black px-3 py-2.5">
                    {it.name} <span className="font-bold ml-1">{shipment.invoiceId || ''}</span>
                  </td>
                  <td className="border border-black px-3 py-2.5 text-center whitespace-nowrap">
                    {it.qty} {it.unit}
                  </td>
                  <td className="border border-black px-3 py-2.5 text-center italic font-bold uppercase text-xs">{ket}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="grid grid-cols-2 gap-8 pt-6 text-xs sm:text-sm text-black text-center">
        <div>
          <div className="font-semibold mt-5">Penerima,</div>
          <div className="h-20" />
          <div className="w-44 mx-auto border-b-2 border-black" />
        </div>
        <div>
          <div className="font-semibold">
            {cityOnly}, {formatDateLong(shipment.date)}
          </div>
          <div className="font-semibold">Hormat Kami,</div>
          <div className="h-20" />
          <div className="inline-block font-extrabold uppercase tracking-wide border-b-2 border-black px-3">{signatory}</div>
        </div>
      </div>
    </div>
  );
}

export function triggerPrintHtml(elementId) {
  const el = document.getElementById(elementId);
  const printArea = document.getElementById('print-area');
  if (!el || !printArea) return;
  printArea.innerHTML = el.outerHTML;
  printArea.classList.remove('hidden');
  window.print();
  setTimeout(() => printArea.classList.add('hidden'), 500);
}
