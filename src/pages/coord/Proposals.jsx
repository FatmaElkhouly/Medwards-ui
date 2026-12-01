import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FileText, Receipt, Upload } from 'lucide-react';
import { useStore } from '../../store.jsx';
import { areas } from '../../data.js';
import { Badge, Empty, Field, FilterBar, Modal, Page, ProposalStatusSelect, SearchInput } from '../../components/ui.jsx';
import { PdfPreview } from '../rep/Proposals.jsx';

function RecordPo({ p, onClose }) {
  const { t, L, hosp, rep, todayIso, fmtMoney, actions, notify } = useStore();
  const [value, setValue] = useState(p.poValue ? String(p.poValue) : '');
  const [date, setDate] = useState(p.poDate || todayIso);
  const [file, setFile] = useState(null);
  const [tried, setTried] = useState(false);
  const num = Number(String(value).replace(/[^0-9.]/g, ''));
  const bad = !num || num <= 0;
  const save = () => {
    setTried(true);
    if (bad) return;
    actions.recordPo(p.id, { value: Math.round(num), date, file: file?.name });
    notify(t('toastPoRecorded'));
    onClose();
  };
  return (
    <Modal title={t('recordPoValue')} onClose={onClose}>
      <div className="stack xs"><strong>{L(p.title)}</strong><span className="small muted">{p.poNumber} · {L(hosp(p.hospital).name)} · {L(rep(p.rep).name)}</span></div>
      <Field label={t('poValueEgpLabel')} required error={tried && bad && t('poValueInvalid')} hint={!bad ? `${fmtMoney(num)} · ${t('repCommissionIs', { c: fmtMoney(num * 0.01) })}` : null}>
        <input className={`input ${tried && bad ? 'invalid' : ''}`} inputMode="numeric" value={value} onChange={(e) => setValue(e.target.value)} placeholder="250000" dir="ltr" autoFocus />
      </Field>
      <Field label={t('poDate')}><input type="date" className="input" value={date} max={todayIso} onChange={(e) => setDate(e.target.value)} /></Field>
      <label className="stack xs" style={{ alignItems: 'center', textAlign: 'center', border: '1px dashed var(--blue)', background: 'var(--blue-soft)', borderRadius: 12, padding: 16, cursor: 'pointer' }}>
        <Upload size={22} color="var(--blue)" />
        <strong style={{ color: 'var(--blue)' }}>{file ? file.name : (p.poFile || t('attachPoDoc'))}</strong>
        <span className="small muted">{t('pdfLimit')}</span>
        <input type="file" accept="application/pdf,.pdf" hidden onChange={(e) => setFile(e.target.files?.[0] || null)} />
      </label>
      <button className="btn lg" onClick={save}>{t('savePoValue')}</button>
      <span className="small muted">{t('poValueNote')}</span>
    </Modal>
  );
}

function UploadForm({ onDone }) {
  const { t, L, data, area, todayIso, actions, notify } = useStore();
  const [repId, setRepId] = useState('r1');
  const repHosp = data.hospitals.filter((h) => h.rep === repId);
  const [hid, setHid] = useState(repHosp[0]?.id);
  const [title, setTitle] = useState('');
  const [sent, setSent] = useState(todayIso);
  const [file, setFile] = useState(null);
  const [tried, setTried] = useState(false);
  const errs = { title: !title.trim() && t('required'), file: !file && t('choosePdf'), hid: !hid && t('required') };
  const submit = () => {
    setTried(true);
    if (Object.values(errs).some(Boolean)) return;
    actions.addProposal({ rep: repId, hospital: hid, title: title.trim(), sent, file: file.name });
    notify(t('toastProposalUploaded'));
    setTitle(''); setFile(null); setTried(false);
    onDone?.();
  };
  return (
    <div className="stack">
      <Field label={t('salesRep')}>
        <select className="select" value={repId} onChange={(e) => { setRepId(e.target.value); setHid(data.hospitals.find((h) => h.rep === e.target.value)?.id); }}>
          {data.reps.map((r) => <option key={r.id} value={r.id}>{L(r.name)}</option>)}
        </select>
      </Field>
      <Field label={t('hospital')} hint={t('repHospitalsOnly')} error={tried && errs.hid}>
        <select className="select" value={hid || ''} onChange={(e) => setHid(e.target.value)}>
          {repHosp.map((h) => <option key={h.id} value={h.id}>{L(h.name)} · {L(area(h.area).name)}</option>)}
        </select>
      </Field>
      <Field label={t('proposalTitle')} required error={tried && errs.title}>
        <input className={`input ${tried && errs.title ? 'invalid' : ''}`} value={title} onChange={(e) => setTitle(e.target.value)} placeholder={t('proposalTitlePh')} />
      </Field>
      <Field label={t('sentOnLabel')}><input type="date" className="input" value={sent} onChange={(e) => setSent(e.target.value)} /></Field>
      <label className="stack xs" style={{ alignItems: 'center', textAlign: 'center', border: `1px dashed ${tried && errs.file ? 'var(--red)' : 'var(--blue)'}`, background: 'var(--blue-soft)', borderRadius: 12, padding: 20, cursor: 'pointer' }}>
        <Upload size={24} color="var(--blue)" />
        <strong style={{ color: 'var(--blue)' }}>{file ? file.name : t('dropPdf')}</strong>
        <span className="small muted">{t('pdfLimit')}</span>
        <input type="file" accept="application/pdf,.pdf" hidden onChange={(e) => setFile(e.target.files?.[0] || null)} />
      </label>
      {tried && errs.file && <span className="small" style={{ color: 'var(--red)' }}>{errs.file}</span>}
      <button className="btn lg" onClick={submit}>{t('uploadProposal')}</button>
      <span className="small muted">{t('newProposalsNote')}</span>
    </div>
  );
}

export default function CoordProposals() {
  const { t, L, data, hosp, rep, area, fmtDate, fmtMoney, actions, notify } = useStore();
  const [params] = useSearchParams();
  const [q, setQ] = useState('');
  const [ar, setAr] = useState('all');
  const [repId, setRepId] = useState('all');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [status, setStatus] = useState(params.get('status') || 'all');
  const [preview, setPreview] = useState(null);
  const [mobileUpload, setMobileUpload] = useState(false);
  const [recording, setRecording] = useState(null);
  const base = data.proposals.filter((p) => (repId === 'all' || p.rep === repId)
    && (ar === 'all' || hosp(p.hospital).area === ar)
    && (!from || p.sent >= from) && (!to || p.sent <= to)
    && (!q.trim() || L(hosp(p.hospital).name).toLowerCase().includes(q.trim().toLowerCase()) || hosp(p.hospital).name.en.toLowerCase().includes(q.trim().toLowerCase())))
    .sort((a, b) => b.sent.localeCompare(a.sent));
  const list = base.filter((p) => status === 'all' || p.status === status);
  const n = (s) => base.filter((p) => p.status === s).length;

  return (
    <Page title={t('proposals')} actions={<button className="btn sm only-mobile" onClick={() => setMobileUpload(true)}><Upload size={16} /></button>}>
      <FilterBar active={[q, ar !== 'all', repId !== 'all', from, to].filter(Boolean).length}>
        <Field label={t('hospital')} className="wide"><SearchInput value={q} onChange={setQ} placeholder={t('searchByHospital')} /></Field>
        <Field label={t('area')}>
          <select className="select" value={ar} onChange={(e) => setAr(e.target.value)}>
            <option value="all">{t('allAreas')}</option>
            {areas.map((a) => <option key={a.id} value={a.id}>{L(a.name)}</option>)}
          </select>
        </Field>
        <Field label={t('salesRep')}>
          <select className="select" value={repId} onChange={(e) => setRepId(e.target.value)}>
            <option value="all">{t('allSalesReps')}</option>
            {data.reps.map((r) => <option key={r.id} value={r.id}>{L(r.name)}</option>)}
          </select>
        </Field>
        <Field label={t('from')}><input type="date" className="input" value={from} onChange={(e) => setFrom(e.target.value)} /></Field>
        <Field label={t('to')}><input type="date" className="input" value={to} onChange={(e) => setTo(e.target.value)} /></Field>
      </FilterBar>

      <div className="cols">
        <div className="card">
          <div className="card-head">
            <div className="chips">
              <button className={`chip ${status === 'all' ? 'on' : ''}`} onClick={() => setStatus('all')}>{t('all')} ({base.length})</button>
              <button className={`chip ${status === 'followup' ? 'on' : ''}`} onClick={() => setStatus('followup')}>{t('pFollowup')} ({n('followup')})</button>
              <button className={`chip ${status === 'po' ? 'on' : ''}`} onClick={() => setStatus('po')}>{t('pPOReceived')} ({n('po')})</button>
              <button className={`chip ${status === 'closed' ? 'on' : ''}`} onClick={() => setStatus('closed')}>{t('pClosed')} ({n('closed')})</button>
            </div>
          </div>
          <div className="table-wrap">
            <table className="table responsive">
              <thead><tr><th>{t('proposal')}</th><th>{t('salesRep')}</th><th>{t('sent')}</th><th>{t('file')}</th><th style={{ width: 160 }}>{t('status')}</th></tr></thead>
              <tbody>
                {list.map((p) => {
                  const h = hosp(p.hospital);
                  return (
                    <tr key={p.id}>
                      <td><strong>{L(p.title)}</strong><div className="small muted">{L(h.name)} · {L(area(h.area).name)}</div><div className="small muted only-mobile">{L(rep(p.rep).name)} · {fmtDate(p.sent)}</div></td>
                      <td data-hide-sm>{L(rep(p.rep).name)}</td>
                      <td data-hide-sm className="num">{fmtDate(p.sent)}</td>
                      <td data-hide-sm><button className="icon-btn plain" onClick={() => setPreview(p)} aria-label={t('viewFile')}><FileText size={18} color="var(--blue)" /></button></td>
                      <td>
                        <div className="stack xs" style={{ alignItems: 'flex-start' }}>
                          <ProposalStatusSelect value={p.status} onChange={(v) => { actions.setProposalStatus(p.id, v); notify(t('toastStatus')); }} />
                          {p.status === 'po' && (p.poValue
                            ? <button className="btn ghost sm" style={{ height: 26, paddingInline: 6 }} onClick={() => setRecording(p)}>{fmtMoney(p.poValue)}</button>
                            : <button className="btn sm" style={{ height: 30 }} onClick={() => setRecording(p)}><Receipt size={14} />{t('addPoValue')}</button>)}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {list.length === 0 && <Empty>{t('noResults')}</Empty>}
        </div>
        <div className="card hide-mobile">
          <div className="card-head"><h2>{t('uploadAProposal')}</h2><Badge tone="blue">PDF</Badge></div>
          <UploadForm />
        </div>
      </div>
      {preview && <PdfPreview p={preview} onClose={() => setPreview(null)} />}
      {recording && <RecordPo p={recording} onClose={() => setRecording(null)} />}
      {mobileUpload && <Modal title={t('uploadAProposal')} onClose={() => setMobileUpload(false)}><UploadForm onDone={() => setMobileUpload(false)} /></Modal>}
    </Page>
  );
}
