import { useStore } from '../../store.jsx';
import { managerHistory } from '../../data.js';
import { Avatar, Bars, Badge, Page } from '../../components/ui.jsx';
import { useManagerStats } from './shared.jsx';

export default function MgrCommissions() {
  const { t, L, lang, fmtMoney, recentPos, COMMISSION_RATE, photoOf, todayIso } = useStore();
  const u = useManagerStats();
  const rate = COMMISSION_RATE * 100;
  const months = [5, 4, 3, 2, 1, 0].map((k) => {
    const d = new Date(todayIso); d.setMonth(d.getMonth() - k);
    return new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB', { month: 'short' }).format(d);
  });
  const hist = [...managerHistory, Math.round(u.commission)];
  return (
    <Page title={t('navCommissions')}>
      <div className="card stack">
        <div className="stack xs"><h2>{t('yourCommission30')}</h2><span className="small muted">{t('calcFromPos')}</span></div>
        <div className="row wrap calc" style={{ gap: 16, alignItems: 'stretch' }}>
          <div className="kpi" style={{ flex: '1 1 200px' }}><span className="label">{t('unitTotalSales')}</span><span className="value" style={{ fontSize: 24 }}>{fmtMoney(u.sales)}</span><span className="sub">{t('nPurchaseOrders', { n: u.posCount - u.awaitingValue })}</span></div>
          <strong style={{ alignSelf: 'center', fontSize: 22 }}>×</strong>
          <div className="kpi" style={{ flex: '0 1 160px' }}><span className="label">{t('yourPercentage')}</span><span className="value" style={{ fontSize: 24 }}>{rate}%</span><span className="sub">{t('managerScheme')}</span></div>
          <strong style={{ alignSelf: 'center', fontSize: 22 }}>=</strong>
          <div className="kpi" style={{ flex: '1 1 200px', background: 'var(--ink)', borderColor: 'var(--ink)', color: '#fff' }}><span className="label" style={{ color: '#b8c3d6' }}>{t('yourCommissionWord')}</span><span className="value" style={{ fontSize: 24 }}>{fmtMoney(u.commission)}</span><span className="sub" style={{ color: '#b8c3d6' }}>{t('soFar')}</span></div>
        </div>
        <span className="small muted">{t('ifUnitReaches', { target: fmtMoney(u.unitTarget), c: fmtMoney(u.unitTarget * COMMISSION_RATE) })}</span>
      </div>

      <div className="cols">
        <div className="card">
          <div className="card-head"><div className="stack xs"><h2>{t('teamCommission')}</h2><span className="small muted">{t('eachRepEarns', { r: rate })}</span></div><Badge tone="blue">{t('viewOnly')}</Badge></div>
          <div className="table-wrap">
            <table className="table responsive">
              <thead><tr><th>{t('salesRep')}</th><th>{t('purchaseOrders')}</th><th>{t('totalSales')}</th><th>{t('rate')}</th><th>{t('commissionCol')}</th></tr></thead>
              <tbody>
                {u.rows.map(({ r, s }) => (
                  <tr key={r.id}>
                    <td><div className="row" style={{ gap: 10 }}><Avatar text={L(r.initials)} photo={photoOf(r.id)} size="sm" /><strong>{L(r.name)}</strong></div></td>
                    <td className="num" data-hide-sm>{recentPos(r.id).filter((p) => p.poValue).length}</td>
                    <td className="num" data-hide-sm>{fmtMoney(s.sales)}</td>
                    <td className="num" data-hide-sm>{rate}%</td>
                    <td><strong className="num" style={{ color: 'var(--green)' }}>{fmtMoney(s.sales * COMMISSION_RATE)}</strong></td>
                  </tr>
                ))}
                <tr style={{ background: 'var(--bg)' }}>
                  <td><strong>{t('unitTotalYours')}</strong></td>
                  <td className="num" data-hide-sm><strong>{u.posCount - u.awaitingValue}</strong></td>
                  <td className="num" data-hide-sm><strong>{fmtMoney(u.sales)}</strong></td>
                  <td className="num" data-hide-sm><strong>{rate}%</strong></td>
                  <td><strong className="num">{fmtMoney(u.commission)}</strong></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        <div className="card">
          <div className="card-head"><h2>{t('last6Months')}</h2></div>
          <Bars values={hist} labels={months} nowIndex={5} format={(v) => `${(v / 1000).toFixed(1)}k`} />
          <div className="list" style={{ marginTop: 8 }}>
            {hist.map((v, i) => <div key={i} className="row between small" style={{ padding: '6px 0' }}><span className="muted">{months[i]}</span><strong className="num">{fmtMoney(v)}</strong></div>).reverse()}
          </div>
        </div>
      </div>
      <p className="small muted">{t('mgrCommissionNote')}</p>
    </Page>
  );
}
