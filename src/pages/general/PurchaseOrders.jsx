import { useState } from 'react';
import { FileText, Printer } from 'lucide-react';
import { useStore } from '../../store.jsx';
import { Badge, Empty, Kpi, Modal, Page } from '../../components/ui.jsx';
import { branchName, yearsFor } from '../../company.js';
import { ScopePicker, useCompany, useScopeLabel } from './shared.jsx';

/** The PO document, laid out like the PDF the coordinator uploaded, with print / save as PDF. */
function PoPdf({ p, repName, unitName }) {
  const { t, L, fmtMoney, fmtDate } = useStore();
  const file = p.file || `${p.poNumber}.pdf`;
  const print = () => {
    document.body.classList.add('printing-po');
    const done = () => { document.body.classList.remove('printing-po'); window.removeEventListener('afterprint', done); };
    window.addEventListener('afterprint', done);
    window.print();
    setTimeout(done, 1500);
  };
  return (
    <div className="stack">
      <div className="row between wrap">
        <span className="small muted row" style={{ gap: 6 }}><FileText size={16} />{file}</span>
        <button className="btn secondary sm" onClick={print}><Printer size={16} />{t('printSavePdf')}</button>
      </div>
      <div className="po-paper" dir="ltr">
        <div className="po-paper-head">
          <div><strong className="po-paper-title">PURCHASE ORDER</strong><span>{p.poNumber}</span></div>
          <div style={{ textAlign: 'right' }}><strong>{p.hospital.en}</strong><span>Procurement department</span></div>
        </div>
        <table>
          <tbody>
            <tr><th>Date</th><td>{fmtDate(p.date, { day: 'numeric', month: 'long', year: 'numeric' })}</td></tr>
            <tr><th>Supplier</th><td>MedPharma Egypt · {unitName.en || unitName}</td></tr>
            <tr><th>Sales representative</th><td>{repName}</td></tr>
          </tbody>
        </table>
        <table className="po-lines">
          <thead><tr><th>Item</th><th>Qty</th><th>Amount</th></tr></thead>
          <tbody>
            <tr><td>{p.title.en}</td><td>1 lot</td><td>{p.awaiting ? '—' : fmtMoney(p.value)}</td></tr>
          </tbody>
          <tfoot><tr><th colSpan={2}>Total</th><th>{p.awaiting ? '—' : fmtMoney(p.value)}</th></tr></tfoot>
        </table>
        <div className="po-sign"><span>Approved by</span><span>Hospital stamp</span></div>
      </div>
      <span className="small muted">{L(p.title)} · {t('viewOnly')}</span>
    </div>
  );
}

export default function GeneralPurchaseOrders() {
  const { t, L, fmtMoney, fmtDate, todayIso } = useStore();
  const c = useCompany();
  const label = useScopeLabel();
  const years = yearsFor(todayIso);
  const [year, setYear] = useState(years[0]);
  const [repId, setRepId] = useState('all');
  const [open, setOpen] = useState(null);
  const unitOf = (id) => c.all.find((u) => u.id === id);
  const list = c.allPos.filter((p) => p.date.startsWith(`${year}-`) && (repId === 'all' || p.rep === repId));
  const valued = list.filter((p) => !p.awaiting);
  const value = valued.reduce((a, p) => a + p.value, 0);
  const target = c.units.reduce((a, u) => a + u.reps.reduce((b, r) => b + r.monthlyTarget, 0), 0)
    * (year === years[0] ? Number(todayIso.slice(5, 7)) : 12);

  return (
    <Page title={t('navPurchaseOrders')}>
      <ScopePicker />
      <div className="row wrap between" style={{ gap: 12 }}>
        <span className="muted">{label} · {year}</span>
        <div className="segmented" role="group" aria-label={t('year')}>
          {years.map((y) => <button key={y} className={year === y ? 'on' : ''} aria-pressed={year === y} onClick={() => setYear(y)}>{y}</button>)}
        </div>
      </div>
      <div className="kpis">
        <Kpi label={t('totalSales')} value={fmtMoney(value)} sub={t('ofTargetX', { x: fmtMoney(target) })} meter={target ? Math.round((value / target) * 100) : 0} tone="brand" />
        <Kpi label={t('purchaseOrders')} value={valued.length} sub={list.length > valued.length ? t('nAwaitingValue', { n: list.length - valued.length }) : t('allValuesRecorded')} />
        <Kpi label={t('averagePo')} value={fmtMoney(valued.length ? value / valued.length : 0)} />
      </div>
      <div className="card">
        <div className="card-head">
          <h2>{t('purchaseOrders')} · {year}</h2>
          <select className="select" style={{ width: 200 }} value={repId} onChange={(e) => setRepId(e.target.value)} aria-label={t('salesRep')}>
            <option value="all">{t('allSalesReps')}</option>
            {c.reps.map((r) => <option key={r.id} value={r.id}>{L(r.name)}</option>)}
          </select>
        </div>
        <div className="table-wrap">
          <table className="table responsive">
            <thead><tr><th>{t('hospital')}</th><th>{t('item')}</th><th>{t('salesRep')}</th><th>{t('unit')}</th><th>{t('date')}</th><th>{t('dealValue')}</th><th><span className="sr-only">PDF</span></th></tr></thead>
            <tbody>
              {list.slice(0, 120).map((p) => (
                <tr key={p.id}>
                  <td><strong>{L(p.hospital)}</strong><div className="small muted">{p.poNumber}</div><div className="small muted only-mobile">{c.repName(p.rep)} · {fmtDate(p.date)}</div></td>
                  <td data-hide-sm>{L(p.title)}</td>
                  <td data-hide-sm>{c.repName(p.rep)}</td>
                  <td data-hide-sm>{L(unitOf(p.unit)?.name || { en: '', ar: '' })}<div className="small muted">{L(branchName(p.branch))}</div></td>
                  <td data-hide-sm>{fmtDate(p.date)}</td>
                  <td>{p.awaiting ? <Badge tone="orange">{t('awaitingValue')}</Badge> : <strong className="num">{fmtMoney(p.value)}</strong>}</td>
                  <td><button className="btn ghost sm" onClick={() => setOpen(p)} aria-label={`${t('viewPdf')} ${p.poNumber}`}><FileText size={16} />{t('viewPdf')}</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {list.length === 0 && <Empty>{t('noResults')}</Empty>}
        {list.length > 120 && <p className="small muted">{t('showingFirstN', { n: 120, total: list.length })}</p>}
        <p className="small muted" style={{ marginTop: 12 }}>{t('gmPoNote')}</p>
      </div>
      {open && (
        <Modal title={`${open.poNumber} · ${L(open.hospital)}`} onClose={() => setOpen(null)}>
          <PoPdf p={open} repName={c.repName(open.rep)} unitName={unitOf(open.unit)?.name || ''} />
        </Modal>
      )}
    </Page>
  );
}
