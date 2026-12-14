import { Fragment, useState } from 'react';
import { useStore } from '../../store.jsx';
import { Bars, Page } from '../../components/ui.jsx';
import { GM_COMMISSION_RATE, yearsFor } from '../../company.js';
import { useCompany } from './shared.jsx';

export default function GeneralCommissions() {
  const { t, L, lang, fmtMoney, todayIso } = useStore();
  const c = useCompany();
  const years = yearsFor(todayIso);
  const [year, setYear] = useState(years[0]);
  const rate = GM_COMMISSION_RATE * 100;
  const period = { kind: 'year', y: year };
  const branches = c.branchFigures(period);
  const sales = branches.reduce((a, br) => a + br.sales, 0);
  const posCount = branches.reduce((a, br) => a + br.posCount, 0);
  const commission = sales * GM_COMMISSION_RATE;
  const target = branches.reduce((a, br) => a + br.target, 0);
  const isCurrent = year === years[0];
  const lastMonth = isCurrent ? Number(todayIso.slice(5, 7)) : 12;
  const monthName = (m) => new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB', { month: 'short' }).format(new Date(year, m - 1, 15));
  const allPos = c.all.flatMap((u) => u.reps.flatMap((r) => r.pos)).filter((p) => !p.awaiting && p.date.startsWith(`${year}-`));
  const monthly = Array.from({ length: lastMonth }, (_, i) => {
    const key = `${year}-${String(i + 1).padStart(2, '0')}`;
    return Math.round(allPos.filter((p) => p.date.startsWith(key)).reduce((a, p) => a + p.value, 0) * GM_COMMISSION_RATE);
  });

  return (
    <Page title={t('navCommissions')}>
      <div className="row wrap between" style={{ gap: 12 }}>
        <span className="muted">{t('wholeCompany')} · {year}{isCurrent ? ` · ${t('yearToDate')}` : ''}</span>
        <div className="segmented" role="group" aria-label={t('year')}>
          {years.map((y) => <button key={y} className={year === y ? 'on' : ''} aria-pressed={year === y} onClick={() => setYear(y)}>{y}</button>)}
        </div>
      </div>
      <div className="card stack">
        <div className="stack xs"><h2>{t('yourCommissionYear', { y: year })}</h2><span className="small muted">{t('gmCalcFromPos')}</span></div>
        <div className="row wrap calc" style={{ gap: 16, alignItems: 'stretch' }}>
          <div className="kpi" style={{ flex: '1 1 200px' }}><span className="label">{t('companySales')}</span><span className="value" style={{ fontSize: 24 }}>{fmtMoney(sales)}</span><span className="sub">{t('nPurchaseOrders', { n: posCount })}</span></div>
          <strong style={{ alignSelf: 'center', fontSize: 22 }}>×</strong>
          <div className="kpi" style={{ flex: '0 1 160px' }}><span className="label">{t('yourPercentage')}</span><span className="value" style={{ fontSize: 24 }}>{rate}%</span><span className="sub">{t('gmScheme')}</span></div>
          <strong style={{ alignSelf: 'center', fontSize: 22 }}>=</strong>
          <div className="kpi" style={{ flex: '1 1 200px', background: 'var(--ink)', borderColor: 'var(--ink)', color: '#fff' }}><span className="label" style={{ color: '#b8c3d6' }}>{t('yourCommissionWord')}</span><span className="value" style={{ fontSize: 24 }}>{fmtMoney(commission)}</span><span className="sub" style={{ color: '#b8c3d6' }}>{isCurrent ? t('soFar') : t('fullYear')}</span></div>
        </div>
        {isCurrent && <span className="small muted">{t('ifCompanyReaches', { target: fmtMoney(target), c: fmtMoney(target * GM_COMMISSION_RATE) })}</span>}
      </div>

      <div className="cols">
        <div className="card">
          <div className="card-head"><div className="stack xs"><h2>{t('byBranchAndUnit', { y: year })}</h2><span className="small muted">{t('whereFrom')}</span></div></div>
          <div className="table-wrap">
            <table className="table responsive">
              <thead><tr><th>{t('branchOrUnit')}</th><th>{t('purchaseOrders')}</th><th>{t('totalSales')}</th><th>{t('targetAchieved')}</th><th>{t('commissionCol')}</th></tr></thead>
              <tbody>
                {branches.map((br) => (
                  <Fragment key={br.id}>
                    <tr style={{ background: 'var(--bg)' }}>
                      <td><strong>{L(br.name)}</strong></td>
                      <td className="num" data-hide-sm><strong>{br.posCount}</strong></td>
                      <td className="num" data-hide-sm><strong>{fmtMoney(br.sales)}</strong></td>
                      <td className="num" data-hide-sm><strong>{br.achieved}%</strong></td>
                      <td><strong className="num" style={{ color: 'var(--green)' }}>{fmtMoney(br.sales * GM_COMMISSION_RATE)}</strong></td>
                    </tr>
                    {br.units.map((u) => (
                      <tr key={u.id}>
                        <td style={{ paddingInlineStart: 28 }}>{L(u.name)}</td>
                        <td className="num" data-hide-sm>{u.pos.filter((p) => !p.awaiting).length}</td>
                        <td className="num" data-hide-sm>{fmtMoney(u.sales)}</td>
                        <td className="num" data-hide-sm>{u.achieved}%</td>
                        <td className="num">{fmtMoney(u.sales * GM_COMMISSION_RATE)}</td>
                      </tr>
                    ))}
                  </Fragment>
                ))}
                <tr style={{ background: 'var(--ink)', color: '#fff' }}>
                  <td><strong>{t('companyTotalYours')}</strong></td>
                  <td className="num" data-hide-sm><strong>{posCount}</strong></td>
                  <td className="num" data-hide-sm><strong>{fmtMoney(sales)}</strong></td>
                  <td className="num" data-hide-sm><strong>{target ? Math.round((sales / target) * 100) : 0}%</strong></td>
                  <td><strong className="num">{fmtMoney(commission)}</strong></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        <div className="card">
          <div className="card-head"><h2>{t('byMonthYear', { y: year })}</h2></div>
          <Bars values={monthly} labels={monthly.map((_, i) => monthName(i + 1))} nowIndex={isCurrent ? monthly.length - 1 : -1} format={(v) => `${(v / 1000).toFixed(1)}k`} />
          <div className="list" style={{ marginTop: 8 }}>
            {monthly.map((v, i) => <div key={i} className="row between small" style={{ padding: '6px 0' }}><span className="muted">{monthName(i + 1)}</span><strong className="num">{fmtMoney(v)}</strong></div>).reverse()}
          </div>
        </div>
      </div>
      <p className="small muted">{t('gmCommissionNote')}</p>
    </Page>
  );
}
