import { useState } from 'react';
import { Eye, Info } from 'lucide-react';
import { useStore } from '../../store.jsx';
import { Avatar, Empty, Field, FilterBar, Kpi, Meter, Modal, Notice, Page } from '../../components/ui.jsx';
import { PoDocument, PoValue, useManagerStats } from './shared.jsx';

export default function MgrPurchaseOrders() {
  const { t, L, data, hosp, rep, fmtDate, fmtMoney, since30, todayIso, photoOf } = useStore();
  const u = useManagerStats();
  const [repId, setRepId] = useState('all');
  const [period, setPeriod] = useState('30');
  const [selId, setSelId] = useState(null);
  const [mobileDoc, setMobileDoc] = useState(null);
  const year = todayIso.slice(0, 4);
  const all = data.proposals.filter((p) => p.status === 'po' && p.poNumber).sort((a, b) => b.poDate.localeCompare(a.poDate));
  const list = all.filter((p) => (repId === 'all' || p.rep === repId)
    && (period === 'all' || (period === '30' ? p.poDate >= since30 : p.poDate.startsWith(period))));
  const sel = list.find((p) => p.id === selId) || list[0];
  const isMobile = typeof window !== 'undefined' && window.matchMedia('(max-width: 900px)').matches;
  const open = (p) => { setSelId(p.id); if (isMobile) setMobileDoc(p); };

  return (
    <Page title={t('posAndTargets')}>
      <Notice icon={Info}>{t('poViewOnlyNotice')}</Notice>
      <div className="kpis">
        <Kpi label={t('unitSales30')} value={fmtMoney(u.sales)} sub={t('fromRecordedPos')} />
        <Kpi label={t('unitTargetLabel')} value={fmtMoney(u.unitTarget)} sub={t('pctAchieved', { n: u.target })} meter={u.target} tone="brand" />
        <Kpi label={t('posRecorded')} value={u.posCount} sub={t('last30Days')} />
        <Kpi label={t('awaitingValue')} value={u.awaitingValue} sub={t('withCoordinator')} />
      </div>

      <div className="card">
        <div className="card-head"><h2>{t('targetTracking')}</h2></div>
        <div className="table-wrap">
          <table className="table responsive">
            <thead><tr><th>{t('salesRep')}</th><th>{t('poValue')}</th><th>{t('monthlyTarget')}</th><th style={{ width: 220 }}>{t('achieved')}</th></tr></thead>
            <tbody>
              {u.rows.map(({ r, s }) => (
                <tr key={r.id}>
                  <td><div className="row" style={{ gap: 10 }}><Avatar text={L(r.initials)} photo={photoOf(r.id)} /><strong>{L(r.name)}</strong></div></td>
                  <td className="num" data-hide-sm>{fmtMoney(s.sales)}</td>
                  <td className="num" data-hide-sm>{fmtMoney(s.monthlyTarget)}</td>
                  <td><div className="row" style={{ gap: 10 }}><strong className="num" style={{ width: 44 }}>{s.target}%</strong><div style={{ width: 130 }} className="hide-mobile"><Meter value={s.target} tone={s.target >= 70 ? 'brand' : ''} sm /></div></div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <FilterBar active={[repId !== 'all', period !== '30'].filter(Boolean).length}>
        <Field label={t('salesRep')}>
          <select className="select" value={repId} onChange={(e) => setRepId(e.target.value)}>
            <option value="all">{t('allSalesReps')}</option>
            {data.reps.map((r) => <option key={r.id} value={r.id}>{L(r.name)}</option>)}
          </select>
        </Field>
        <Field label={t('period')}>
          <select className="select" value={period} onChange={(e) => setPeriod(e.target.value)}>
            <option value="30">{t('last30Days')}</option>
            <option value={year}>{year}</option>
            <option value="all">{t('allTime')}</option>
          </select>
        </Field>
        {(repId !== 'all' || period !== '30') && <button className="btn ghost sm" style={{ alignSelf: 'flex-end', height: 44 }} onClick={() => { setRepId('all'); setPeriod('30'); }}>{t('clearFilters')}</button>}
      </FilterBar>

      <div className="cols side-wide">
        <div className="card flush">
          <div style={{ padding: '16px 16px 0' }}><strong>{t('purchaseOrders')}</strong> <span className="small muted">· {t('showingN', { n: list.length, m: all.length })}</span></div>
          <div className="table-wrap">
            <table className="table responsive">
              <thead><tr><th style={{ paddingInlineStart: 16 }}>{t('date')}</th><th>{t('poNumber')}</th><th>{t('salesRep')}</th><th>{t('hospital')}</th><th>{t('dealValue')}</th><th></th></tr></thead>
              <tbody>
                {list.map((p) => (
                  <tr key={p.id} className={`click ${sel && sel.id === p.id && !isMobile ? 'sel' : ''}`} onClick={() => open(p)}>
                    <td className="num nowrap" data-hide-sm style={{ paddingInlineStart: 16 }}>{fmtDate(p.poDate)}</td>
                    <td className="nowrap"><strong className="num">{p.poNumber}</strong><div className="xs muted only-mobile">{L(rep(p.rep).name)} · {L(hosp(p.hospital).name)}</div></td>
                    <td data-hide-sm className="nowrap">{L(rep(p.rep).name)}</td>
                    <td data-hide-sm>{L(hosp(p.hospital).name)}</td>
                    <td><PoValue p={p} /></td>
                    <td data-hide-sm><span className="btn ghost sm"><Eye size={14} />{t('viewPo')}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {list.length === 0 && <div style={{ padding: 16 }}><Empty>{t('noResults')}</Empty></div>}
        </div>
        <div className="card hide-mobile" style={{ position: 'sticky', top: 120 }}>
          <div className="card-head"><h2>{t('poDocument')}</h2></div>
          {sel ? <PoDocument p={sel} /> : <Empty>{t('selectPo')}</Empty>}
        </div>
      </div>
      {mobileDoc && <Modal title={t('poDocument')} onClose={() => setMobileDoc(null)}><PoDocument p={mobileDoc} /></Modal>}
    </Page>
  );
}
