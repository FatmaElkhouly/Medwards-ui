import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Save } from 'lucide-react';
import { useStore } from '../../store.jsx';
import { areas, governorates } from '../../data.js';
import { Badge, Check, Empty, Field, Notice, Page, SearchInput } from '../../components/ui.jsx';

export default function Territories() {
  const { t, L, data, rep, actions, notify } = useStore();
  const [params] = useSearchParams();
  const [repId, setRepId] = useState(params.get('r') || 'r1');
  const r = rep(repId);
  const [areaSet, setAreaSet] = useState(new Set(r.areas));
  const [hospSet, setHospSet] = useState(new Set());
  const [gov, setGov] = useState(null);
  const [ar, setAr] = useState(null);
  const [qa, setQa] = useState('');
  const [qh, setQh] = useState('');
  const [show, setShow] = useState('all');

  useEffect(() => {
    const rr = rep(repId);
    setAreaSet(new Set(rr.areas));
    setHospSet(new Set(data.hospitals.filter((h) => h.rep === repId).map((h) => h.id)));
    const firstArea = areas.find((a) => rr.areas.includes(a.id));
    setGov(firstArea ? firstArea.gov : 'cai');
    setAr(firstArea ? firstArea.id : null);
    // re-sync only when switching rep
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [repId]);

  const dirty = useMemo(() => {
    const a0 = [...r.areas].sort().join(); const a1 = [...areaSet].sort().join();
    const h0 = data.hospitals.filter((h) => h.rep === repId).map((h) => h.id).sort().join(); const h1 = [...hospSet].sort().join();
    return a0 !== a1 || h0 !== h1;
  }, [r.areas, areaSet, hospSet, data.hospitals, repId]);

  const govAreas = areas.filter((a) => a.gov === gov && (!qa.trim() || L(a.name).toLowerCase().includes(qa.toLowerCase()) || a.name.en.toLowerCase().includes(qa.toLowerCase())));
  const areaHosp = data.hospitals.filter((h) => h.area === ar)
    .filter((h) => show === 'all' || (show === 'mine' ? hospSet.has(h.id) : !h.rep || h.rep === repId))
    .filter((h) => !qh.trim() || L(h.name).toLowerCase().includes(qh.toLowerCase()) || h.name.en.toLowerCase().includes(qh.toLowerCase()));
  const nGov = new Set([...areaSet].map((a) => areas.find((x) => x.id === a).gov)).size;

  const toggleArea = (id) => {
    const n = new Set(areaSet);
    if (n.has(id)) {
      n.delete(id);
      const h = new Set(hospSet);
      data.hospitals.filter((x) => x.area === id).forEach((x) => h.delete(x.id));
      setHospSet(h);
    } else n.add(id);
    setAreaSet(n);
    setAr(id);
  };
  const toggleHosp = (id) => { const n = new Set(hospSet); n.has(id) ? n.delete(id) : n.add(id); setHospSet(n); };
  const save = () => { actions.saveAssignment(repId, [...areaSet], [...hospSet], areas.map((a) => a.id)); notify(t('toastAssignmentSaved')); };

  const owner = (h) => (h.rep && h.rep !== repId ? rep(h.rep) : null);

  return (
    <Page title={t('territoriesHospitals')}>
      <div className="card filters">
        <Field label={t('salesRep')}>
          <select className="select" value={repId} onChange={(e) => setRepId(e.target.value)}>
            {data.reps.map((x) => <option key={x.id} value={x.id}>{L(x.name)}</option>)}
          </select>
        </Field>
        <Field label={t('show')}>
          <select className="select" value={show} onChange={(e) => setShow(e.target.value)}>
            <option value="all">{t('showAll')}</option>
            <option value="mine">{t('showAssigned')}</option>
            <option value="free">{t('showAssignedAvailable')}</option>
          </select>
        </Field>
        <div className="row wrap" style={{ gap: 8, alignSelf: 'center', flex: '2 1 280px' }}>
          <Badge tone="blue">{t('nGovernorates', { n: nGov })}</Badge>
          <Badge tone="blue">{t('nAreas', { n: areaSet.size })}</Badge>
          <Badge tone="blue">{t('nHospitals', { n: hospSet.size })}</Badge>
          <span className="small muted">{t('assignedTo', { name: L(r.name) })}</span>
        </div>
      </div>
      <Notice>{t('assignOrder')}</Notice>

      <div className="grid tgrid">
        <div className="card tight stack sm">
          <span className="eyebrow">{t('step1Gov')}</span>
          {governorates.map((g) => {
            const n = [...areaSet].filter((a) => areas.find((x) => x.id === a).gov === g.id).length;
            const total = areas.filter((a) => a.gov === g.id).length;
            return (
              <button key={g.id} className="list-row" onClick={() => { setGov(g.id); setAr(areas.find((a) => a.gov === g.id && areaSet.has(a.id))?.id || null); }}
                style={{ border: 0, borderRadius: 10, padding: '10px 12px', background: gov === g.id ? 'var(--brand-soft)' : 'none', textAlign: 'start', width: '100%' }}>
                <div className="grow"><div className="strong">{L(g.name)}</div><div className="small muted">{n ? t('nAreasAssigned', { n }) : t('nAreasAvailable', { n: total })}</div></div>
                {n > 0 ? <Badge tone="green">{t('assigned')}</Badge> : null}
              </button>
            );
          })}
        </div>

        <div className="card tight stack sm">
          <span className="eyebrow">{t('step2Areas', { gov: gov ? L(governorates.find((g) => g.id === gov).name) : '' })}</span>
          <SearchInput value={qa} onChange={setQa} placeholder={t('searchAreas')} />
          {govAreas.map((a) => {
            const on = areaSet.has(a.id);
            const count = data.hospitals.filter((h) => h.area === a.id).length;
            return (
              <div key={a.id} className="list-row" style={{ borderRadius: 10, padding: '8px 10px', background: ar === a.id ? 'var(--brand-soft)' : 'none', cursor: 'pointer' }} onClick={() => setAr(a.id)}>
                <Check on={on} onClick={(e) => { e.stopPropagation(); toggleArea(a.id); }} label={L(a.name)} />
                <div className="grow"><div className="strong">{L(a.name)}</div><div className="small muted">{t('nHospitals', { n: count })}</div></div>
              </div>
            );
          })}
        </div>

        <div className="card tight stack sm">
          <div className="row between wrap">
            <div className="stack xs">
              <span className="eyebrow">{t('step3Hosp', { area: ar ? L(areas.find((a) => a.id === ar).name) : '—' })}</span>
              {ar && <span className="small muted">{t('nOfMAssigned', { n: data.hospitals.filter((h) => h.area === ar && hospSet.has(h.id)).length, m: data.hospitals.filter((h) => h.area === ar).length, name: L(r.name) })}</span>}
            </div>
            <button className="btn" disabled={!dirty} onClick={save}><Save size={18} />{t('saveAssignment')}</button>
          </div>
          {!ar ? <Empty>{t('pickAreaFirst')}</Empty> : !areaSet.has(ar) ? (
            <Empty>{t('assignAreaFirst')} <button className="btn ghost sm" onClick={() => toggleArea(ar)}>{t('assignThisArea')}</button></Empty>
          ) : (
            <>
              <SearchInput value={qh} onChange={setQh} placeholder={t('searchHospitalsIn')} />
              <div className="list">
                {areaHosp.map((h) => {
                  const on = hospSet.has(h.id);
                  const o = owner(h);
                  return (
                    <div key={h.id} className="list-row">
                      <Check on={on} onClick={() => toggleHosp(h.id)} label={L(h.name)} />
                      <div className="grow"><div className="strong">{L(h.name)}</div><div className="small muted">{L(h.address)}</div></div>
                      {on && o ? <Badge tone="orange">{t('reassignFrom', { name: L(o.name) })}</Badge>
                        : on ? <Badge tone="green">{t('assigned')}</Badge>
                        : o ? <Badge tone="blue">{t('assignedTo', { name: L(o.name) })}</Badge>
                        : <Badge tone="red">{t('notAssigned')}</Badge>}
                    </div>
                  );
                })}
                {areaHosp.length === 0 && <p className="muted small" style={{ padding: 8 }}>{t('noResults')}</p>}
              </div>
            </>
          )}
        </div>
      </div>
      <p className="small muted">{t('territoryCoordHint')}</p>
    </Page>
  );
}
