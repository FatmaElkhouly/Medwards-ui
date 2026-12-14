import { useState } from 'react';
import { useStore } from '../../store.jsx';
import { Badge, Empty, Kpi, Page } from '../../components/ui.jsx';
import { branchName } from '../../company.js';
import { ScopePicker, useCompany, useScopeLabel } from './shared.jsx';

export default function GeneralPurchaseOrders() {
  const { t, L, fmtMoney, fmtDate } = useStore();
  const c = useCompany();
  const label = useScopeLabel();
  const [repId, setRepId] = useState('all');
  const unitOf = (id) => c.all.find((u) => u.id === id);
  const list = c.pos.filter((p) => repId === 'all' || p.rep === repId);
  const value = list.reduce((a, p) => a + (p.value || 0), 0);
  const avg = list.filter((p) => !p.awaiting).length ? value / list.filter((p) => !p.awaiting).length : 0;

  return (
    <Page title={t('navPurchaseOrders')}>
      <ScopePicker />
      <span className="muted">{label} · {t('last30Days')}</span>
      <div className="kpis">
        <Kpi label={t('totalSales')} value={fmtMoney(value)} sub={t('ofTargetX', { x: fmtMoney(c.target) })} meter={c.target ? Math.round((value / c.target) * 100) : 0} tone="brand" />
        <Kpi label={t('purchaseOrders')} value={list.filter((p) => !p.awaiting).length} sub={list.some((p) => p.awaiting) ? t('nAwaitingValue', { n: list.filter((p) => p.awaiting).length }) : t('allValuesRecorded')} />
        <Kpi label={t('averagePo')} value={fmtMoney(avg)} />
      </div>
      <div className="card">
        <div className="card-head">
          <h2>{t('purchaseOrders')}</h2>
          <select className="select" style={{ width: 200 }} value={repId} onChange={(e) => setRepId(e.target.value)} aria-label={t('salesRep')}>
            <option value="all">{t('allSalesReps')}</option>
            {c.reps.map((r) => <option key={r.id} value={r.id}>{L(r.name)}</option>)}
          </select>
        </div>
        <div className="table-wrap">
          <table className="table responsive">
            <thead><tr><th>{t('hospital')}</th><th>{t('item')}</th><th>{t('salesRep')}</th><th>{t('unit')}</th><th>{t('date')}</th><th>{t('dealValue')}</th></tr></thead>
            <tbody>
              {list.map((p) => (
                <tr key={p.id}>
                  <td><strong>{L(p.hospital)}</strong><div className="small muted">{p.poNumber}</div><div className="small muted only-mobile">{c.repName(p.rep)} · {fmtDate(p.date)}</div></td>
                  <td data-hide-sm>{L(p.title)}</td>
                  <td data-hide-sm>{c.repName(p.rep)}</td>
                  <td data-hide-sm>{L(unitOf(p.unit)?.name || { en: '', ar: '' })}<div className="small muted">{L(branchName(p.branch))}</div></td>
                  <td data-hide-sm>{fmtDate(p.date)}</td>
                  <td>{p.awaiting ? <Badge tone="orange">{t('awaitingValue')}</Badge> : <strong className="num">{fmtMoney(p.value)}</strong>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {list.length === 0 && <Empty>{t('noResults')}</Empty>}
        <p className="small muted" style={{ marginTop: 12 }}>{t('gmPoNote')}</p>
      </div>
    </Page>
  );
}
