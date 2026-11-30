import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, FileText } from 'lucide-react';
import { useStore } from '../../store.jsx';
import { Empty, Field, FilterBar, Modal, Page, ProposalStatusSelect, SearchInput } from '../../components/ui.jsx';
import { CommissionTotal } from './Home.jsx';

export function PdfPreview({ p, onClose }) {
  const { t, L, hosp, rep, fmtDate } = useStore();
  return (
    <Modal title={p.file} onClose={onClose}>
      <div style={{ background: 'var(--bg)', borderRadius: 12, padding: 24, minHeight: 280 }} className="stack sm">
        <div className="row between"><strong style={{ fontFamily: 'Poppins' }}>MedWards</strong><span className="small muted">{fmtDate(p.sent, { day: 'numeric', month: 'long', year: 'numeric' })}</span></div>
        <hr className="divider" />
        <span className="eyebrow">{t('proposal')}</span>
        <h2>{L(p.title)}</h2>
        <span className="muted">{t('preparedFor', { name: L(hosp(p.hospital).name) })}</span>
        <span className="muted">{t('salesRepColon', { name: L(rep(p.rep).name) })}</span>
        <div style={{ height: 8, background: 'var(--line)', borderRadius: 4, width: '90%' }} />
        <div style={{ height: 8, background: 'var(--line)', borderRadius: 4, width: '75%' }} />
        <div style={{ height: 8, background: 'var(--line)', borderRadius: 4, width: '82%' }} />
      </div>
      <p className="small muted">{t('pdfPreviewNote')}</p>
    </Modal>
  );
}

export default function RepProposals() {
  const { t, L, lang, data, hosp, fmtDate, fmtMoney, COMMISSION_RATE, actions, notify } = useStore();
  const [status, setStatus] = useState('all');
  const [q, setQ] = useState('');
  const [from, setFrom] = useState('');
  const [preview, setPreview] = useState(null);
  const Chev = lang === 'ar' ? ChevronLeft : ChevronRight;
  const mine = data.proposals.filter((p) => p.rep === 'r1').sort((a, b) => b.sent.localeCompare(a.sent));
  const count = (s) => mine.filter((p) => s === 'all' || p.status === s).length;
  const list = mine.filter((p) => (status === 'all' || p.status === status)
    && (!from || p.sent >= from)
    && (!q.trim() || L(hosp(p.hospital).name).toLowerCase().includes(q.trim().toLowerCase())));

  return (
    <Page title={t('proposals')} back="/rep/more">
      <Link to="/rep/commissions" className="card row between" style={{ display: 'flex', background: 'var(--ink)', color: '#fff', borderColor: 'var(--ink)' }}>
        <div className="stack xs">
          <span className="small" style={{ color: '#b8c3d6' }}>{t('myCommission', { y: new Date().getFullYear() })}</span>
          <span style={{ color: '#fff' }}><CommissionTotal /></span>
          <span className="small" style={{ color: '#b8c3d6' }}>{t('commissionRateNote', { r: COMMISSION_RATE * 100 })}</span>
        </div>
        <span className="row small strong" style={{ gap: 4 }}>{t('viewAll')}<Chev size={18} /></span>
      </Link>

      <FilterBar active={[q, from].filter(Boolean).length}>
        <Field label={t('hospital')} className="wide"><SearchInput value={q} onChange={setQ} placeholder={t('searchByHospital')} /></Field>
        <Field label={t('sentFrom')}><input type="date" className="input" value={from} onChange={(e) => setFrom(e.target.value)} /></Field>
      </FilterBar>
      <div className="chips">
        {['all', 'followup', 'po', 'closed'].map((s) => (
          <button key={s} className={`chip ${status === s ? 'on' : ''}`} onClick={() => setStatus(s)}>
            {t({ all: 'all', followup: 'pFollowup', po: 'pPO', closed: 'pClosed' }[s])} ({count(s)})
          </button>
        ))}
      </div>

      <div className="card flush"><div className="list pad-list">
        {list.map((p) => (
          <div key={p.id} className="list-row" style={{ alignItems: 'center', flexWrap: 'wrap' }}>
            <span className="tile-icon blue hide-mobile"><FileText size={18} /></span>
            <div className="grow stack xs" style={{ minWidth: 200 }}>
              <strong>{L(p.title)}</strong>
              <span className="small muted">{L(hosp(p.hospital).name)} · {t('sentOn', { d: fmtDate(p.sent) })}</span>
              {p.status === 'po' && p.poValue && (
                <span className="small"><span className="muted">{t('poValue')}</span> <strong className="num">{fmtMoney(p.poValue)}</strong> · <span className="muted">{t('commission')}</span> <strong className="num" style={{ color: 'var(--green)' }}>{fmtMoney(p.poValue * COMMISSION_RATE)}</strong></span>
              )}
              {p.status === 'po' && !p.poValue && <span className="small" style={{ color: 'var(--brand-deep)' }}>{t('poValuePending')}</span>}
              <button className="btn ghost sm" style={{ alignSelf: 'flex-start', marginInlineStart: -8 }} onClick={() => setPreview(p)}><FileText size={14} />{t('viewFile')}</button>
            </div>
            <ProposalStatusSelect value={p.status} onChange={(v) => { actions.setProposalStatus(p.id, v); notify(t('toastStatus')); }} />
          </div>
        ))}
      </div></div>
      {list.length === 0 && <Empty>{t('noResults')}</Empty>}
      <p className="small muted">{t('proposalsHintRep')}</p>
      {preview && <PdfPreview p={preview} onClose={() => setPreview(null)} />}
    </Page>
  );
}
