import { useState } from 'react';
import { useStore } from '../../store.jsx';
import { Empty, Kpi, Page } from '../../components/ui.jsx';

export default function Commissions() {
  const { t, L, hosp, fmtDate, fmtMoney, fmtNum, commissionFor, COMMISSION_RATE } = useStore();
  const y = new Date().getFullYear();
  const [year, setYear] = useState(y);
  const list = commissionFor('r1', year);
  const value = list.reduce((s, p) => s + p.poValue, 0);
  const total = value * COMMISSION_RATE;
  const compact = value >= 1e6 ? `${(value / 1e6).toFixed(2)}M` : fmtNum(value);
  return (
    <Page title={t('navCommissions')} back="/rep/proposals">
      <div className="segmented" style={{ alignSelf: 'flex-start' }}>
        {[y, y - 1].map((yy) => <button key={yy} className={year === yy ? 'on' : ''} onClick={() => setYear(yy)}>{yy}</button>)}
      </div>
      <div className="hero">
        <span className="small muted">{t('totalCommission', { y: year })}</span>
        <span style={{ fontFamily: 'Poppins', fontWeight: 700, fontSize: 34 }} className="num">{fmtMoney(total)}</span>
      </div>
      <div className="kpis">
        <Kpi label={t('posCount')} value={list.length} />
        <Kpi label={t('poValueEgp')} value={compact} />
        <Kpi label={t('yourRate')} value={`${COMMISSION_RATE * 100}%`} />
      </div>
      <div className="card">
        <div className="card-head"><h2>{t('commissionPerPo')}</h2><span className="small muted">{t('newestFirst')}</span></div>
        {list.length === 0 ? <Empty>{t('noCommissionYear')}</Empty> : (
          <div className="list">
            {list.map((p) => (
              <div key={p.id} className="list-row">
                <div className="grow stack xs">
                  <strong>{L(p.title)}</strong>
                  <span className="small muted">{L(hosp(p.hospital).name)} · {t('poOn', { d: fmtDate(p.poDate) })}</span>
                  <span className="small muted">{t('poValue')} {fmtMoney(p.poValue)}</span>
                </div>
                <div className="stack xs" style={{ alignItems: 'flex-end' }}>
                  <strong className="num" style={{ color: 'var(--green)' }}>{fmtMoney(p.poValue * COMMISSION_RATE)}</strong>
                  <span className="xs muted">{t('commission')}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <p className="small muted">{t('commissionNote', { r: COMMISSION_RATE * 100 })}</p>
    </Page>
  );
}
