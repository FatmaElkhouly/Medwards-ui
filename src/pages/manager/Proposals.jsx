import { useState } from 'react';
import { FileText } from 'lucide-react';
import { useStore } from '../../store.jsx';
import { Avatar, Badge, Empty, Field, FilterBar, Kpi, Page, SearchInput } from '../../components/ui.jsx';
import { PdfPreview } from '../rep/Proposals.jsx';
import { PoValue } from './shared.jsx';

const TONE = { followup: 'orange', po: 'green', closed: '' };
const KEY = { followup: 'pFollowup', po: 'pPOReceived', closed: 'pClosed' };

export default function MgrProposals() {
  const { t, L, data, hosp, rep, fmtDate, addDays, todayIso, photoOf } = useStore();
  const [q, setQ] = useState('');
  const [repId, setRepId] = useState('all');
  const [from, setFrom] = useState(addDays(todayIso, -30));
  const [status, setStatus] = useState('all');
  const [preview, setPreview] = useState(null);
  const base = data.proposals.filter((p) => (repId === 'all' || p.rep === repId) && (!from || p.sent >= from)
    && (!q.trim() || L(hosp(p.hospital).name).toLowerCase().includes(q.toLowerCase()) || hosp(p.hospital).name.en.toLowerCase().includes(q.toLowerCase())))
    .sort((a, b) => b.sent.localeCompare(a.sent));
  const list = base.filter((p) => status === 'all' || p.status === status);
  const n = (s) => base.filter((p) => p.status === s).length;
  const awaiting = base.filter((p) => p.status === 'po' && !p.poValue).length;

  return (
    <Page title={t('teamProposals')}>
      <div className="kpis">
        <Kpi label={t('proposalsInPeriod')} value={base.length} sub={t('acrossReps', { n: new Set(base.map((p) => p.rep)).size })} />
        <Kpi label={t('pFollowup')} value={n('followup')} sub={t('stillOpen')} />
        <Kpi label={t('pPOReceived')} value={n('po')} sub={awaiting ? t('nAwaitingValue', { n: awaiting }) : t('allValuesRecorded')} />
        <Kpi label={t('pClosed')} value={n('closed')} sub={t('notWon')} />
      </div>
      <FilterBar active={[q, repId !== 'all'].filter(Boolean).length}>
        <Field label={t('hospital')} className="wide"><SearchInput value={q} onChange={setQ} placeholder={t('searchByHospital')} /></Field>
        <Field label={t('salesRep')}>
          <select className="select" value={repId} onChange={(e) => setRepId(e.target.value)}>
            <option value="all">{t('allSalesReps')}</option>
            {data.reps.map((r) => <option key={r.id} value={r.id}>{L(r.name)}</option>)}
          </select>
        </Field>
        <Field label={t('sentFrom')}><input type="date" className="input" value={from} onChange={(e) => setFrom(e.target.value)} /></Field>
      </FilterBar>
      <div className="card">
        <div className="card-head">
          <div className="chips">
            <button className={`chip ${status === 'all' ? 'on' : ''}`} onClick={() => setStatus('all')}>{t('all')} ({base.length})</button>
            {['followup', 'po', 'closed'].map((s) => <button key={s} className={`chip ${status === s ? 'on' : ''}`} onClick={() => setStatus(s)}>{t(KEY[s])} ({n(s)})</button>)}
          </div>
        </div>
        <div className="table-wrap">
          <table className="table responsive">
            <thead><tr><th>{t('proposal')}</th><th>{t('salesRep')}</th><th>{t('hospital')}</th><th>{t('sent')}</th><th>{t('poValue')}</th><th>{t('status')}</th><th></th></tr></thead>
            <tbody>
              {list.map((p) => (
                <tr key={p.id} className="click" onClick={() => setPreview(p)}>
                  <td><strong>{L(p.title)}</strong><div className="small muted only-mobile">{L(rep(p.rep).name)} · {L(hosp(p.hospital).name)} · {fmtDate(p.sent)}</div></td>
                  <td data-hide-sm><div className="row" style={{ gap: 8 }}><Avatar text={L(rep(p.rep).initials)} photo={photoOf(p.rep)} size="sm" />{L(rep(p.rep).name)}</div></td>
                  <td data-hide-sm>{L(hosp(p.hospital).name)}</td>
                  <td data-hide-sm className="num">{fmtDate(p.sent)}</td>
                  <td data-hide-sm>{p.status === 'po' ? <PoValue p={p} /> : <span className="muted">—</span>}</td>
                  <td><Badge tone={TONE[p.status]}>{t(KEY[p.status])}</Badge></td>
                  <td data-hide-sm><button className="btn ghost sm" onClick={() => setPreview(p)}><FileText size={14} />{t('openFile')}</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {list.length === 0 && <Empty>{t('noResults')}</Empty>}
      </div>
      <p className="small muted">{t('mgrProposalsNote')}</p>
      {preview && <PdfPreview p={preview} onClose={() => setPreview(null)} />}
    </Page>
  );
}
