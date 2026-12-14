import { useStore } from '../../store.jsx';
import { Bars, Page } from '../../components/ui.jsx';
import { GM_COMMISSION_RATE, GM_HISTORY } from '../../company.js';
import { useCompany } from './shared.jsx';

export default function GeneralCommissions() {
  const { t, L, lang, fmtMoney, todayIso } = useStore();
  const c = useCompany();
  const rate = GM_COMMISSION_RATE * 100;
  const months = [5, 4, 3, 2, 1, 0].map((k) => {
    const d = new Date(todayIso); d.setMonth(d.getMonth() - k);
    return new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB', { month: 'short' }).format(d);
  });
  const hist = [...GM_HISTORY, Math.round(c.commission)];
  const companyTarget = c.all.reduce((a, u) => a + u.target, 0);
  const companyPos = c.all.reduce((a, u) => a + u.pos.filter((p) => !p.awaiting).length, 0);

  return (
    <Page title={t('navCommissions')}>
      <div className="card stack">
        <div className="stack xs"><h2>{t('yourCommission30')}</h2><span className="small muted">{t('gmCalcFromPos')}</span></div>
        <div className="row wrap calc" style={{ gap: 16, alignItems: 'stretch' }}>
          <div className="kpi" style={{ flex: '1 1 200px' }}><span className="label">{t('companySales')}</span><span className="value" style={{ fontSize: 24 }}>{fmtMoney(c.companySales)}</span><span className="sub">{t('nPurchaseOrders', { n: companyPos })}</span></div>
          <strong style={{ alignSelf: 'center', fontSize: 22 }}>×</strong>
          <div className="kpi" style={{ flex: '0 1 160px' }}><span className="label">{t('yourPercentage')}</span><span className="value" style={{ fontSize: 24 }}>{rate}%</span><span className="sub">{t('gmScheme')}</span></div>
          <strong style={{ alignSelf: 'center', fontSize: 22 }}>=</strong>
          <div className="kpi" style={{ flex: '1 1 200px', background: 'var(--ink)', borderColor: 'var(--ink)', color: '#fff' }}><span className="label" style={{ color: '#b8c3d6' }}>{t('yourCommissionWord')}</span><span className="value" style={{ fontSize: 24 }}>{fmtMoney(c.commission)}</span><span className="sub" style={{ color: '#b8c3d6' }}>{t('soFar')}</span></div>
        </div>
        <span className="small muted">{t('ifCompanyReaches', { target: fmtMoney(companyTarget), c: fmtMoney(companyTarget * GM_COMMISSION_RATE) })}</span>
      </div>

      <div className="cols">
        <div className="card">
          <div className="card-head"><div className="stack xs"><h2>{t('byBranch')}</h2><span className="small muted">{t('whereFrom')}</span></div></div>
          <div className="table-wrap">
            <table className="table responsive">
              <thead><tr><th>{t('branch')}</th><th>{t('purchaseOrders')}</th><th>{t('totalSales')}</th><th>{t('commissionCol')}</th></tr></thead>
              <tbody>
                {c.branches.map((br) => (
                  <tr key={br.id}>
                    <td><strong>{L(br.name)}</strong><div className="small muted">{t('nUnitsNReps', { u: br.units.length, r: br.reps })}</div></td>
                    <td className="num" data-hide-sm>{br.units.reduce((a, u) => a + u.pos.filter((p) => !p.awaiting).length, 0)}</td>
                    <td className="num" data-hide-sm>{fmtMoney(br.sales)}</td>
                    <td><strong className="num" style={{ color: 'var(--green)' }}>{fmtMoney(br.sales * GM_COMMISSION_RATE)}</strong></td>
                  </tr>
                ))}
                <tr style={{ background: 'var(--bg)' }}>
                  <td><strong>{t('companyTotalYours')}</strong></td>
                  <td className="num" data-hide-sm><strong>{companyPos}</strong></td>
                  <td className="num" data-hide-sm><strong>{fmtMoney(c.companySales)}</strong></td>
                  <td><strong className="num">{fmtMoney(c.commission)}</strong></td>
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
      <p className="small muted">{t('gmCommissionNote')}</p>
    </Page>
  );
}
