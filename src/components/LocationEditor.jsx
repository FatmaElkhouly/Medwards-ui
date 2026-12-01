import { useMemo, useState } from 'react';
import { Crosshair, ExternalLink, MapPin, Trash2 } from 'lucide-react';
import { useStore } from '../store.jsx';
import { RADII, embedUrl, fmtCoords, mapsLink, parseLocation, searchLink } from '../geo.js';
import { Field, Modal, Notice } from './ui.jsx';

/** Map preview of a saved or typed hospital location. */
export function MapPreview({ geo, height = 200 }) {
  const { t } = useStore();
  return (
    <div className="map-preview" style={{ height }}>
      <span className="map-fallback" dir="ltr">{fmtCoords(geo)}</span>
      <iframe title={t('mapPreview')} src={embedUrl(geo)} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
    </div>
  );
}

/** Location fields: paste from Google Maps, or use this device's location. Shared by "Set location" and "Add hospital". */
export function LocationFields({ text, setText, radius, setRadius, searchQuery, onDevice }) {
  const { t } = useStore();
  const parsed = useMemo(() => parseLocation(text), [text]);
  const [locating, setLocating] = useState(false);
  const [devErr, setDevErr] = useState('');
  const useDevice = () => {
    setDevErr('');
    if (!navigator.geolocation) { setDevErr(t('geoUnsupported')); return; }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => { setLocating(false); const g = { lat: pos.coords.latitude, lng: pos.coords.longitude }; setText(fmtCoords(g)); onDevice?.(Math.round(pos.coords.accuracy)); },
      (e) => { setLocating(false); setDevErr(e.code === 1 ? t('geoDenied') : t('geoFailed')); },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 },
    );
  };
  const err = text.trim() && parsed.error ? (parsed.error === 'short' ? t('geoShortLink') : t('geoInvalid')) : null;
  return (
    <div className="stack">
      <Notice>
        <strong>{t('geoHowTitle')}</strong>
        <ol style={{ margin: '6px 0 0', paddingInlineStart: 18 }}>
          <li>{t('geoStep1')}</li>
          <li>{t('geoStep2')}</li>
          <li>{t('geoStep3')}</li>
        </ol>
      </Notice>
      <a className="btn secondary" href={searchLink(searchQuery)} target="_blank" rel="noreferrer"><ExternalLink size={16} />{t('openGoogleMaps')}</a>
      <Field label={t('geoInputLabel')} error={err} hint={!err && !parsed.error ? <>{t('coordinates')}: <bdi dir="ltr">{fmtCoords(parsed)}</bdi></> : <>{t('geoInputHint')} <bdi dir="ltr">30.013125, 31.430068</bdi></>}>
        <input className={`input ${err ? 'invalid' : ''}`} value={text} onChange={(e) => setText(e.target.value)} placeholder="30.013125, 31.430068" dir="ltr" />
      </Field>
      <button type="button" className="btn ghost sm" style={{ alignSelf: 'flex-start' }} onClick={useDevice} disabled={locating}>
        <Crosshair size={16} />{locating ? t('locating') : t('useThisDevice')}
      </button>
      {devErr && <span className="small" style={{ color: 'var(--red)' }}>{devErr}</span>}
      <Field label={t('checkInRadius')} hint={t('checkInRadiusHint')}>
        <div className="segmented block">
          {RADII.map((r) => <button key={r} type="button" className={radius === r ? 'on' : ''} onClick={() => setRadius(r)}>{r} {t('metersShort')}</button>)}
        </div>
      </Field>
      {!parsed.error && <MapPreview geo={parsed} />}
    </div>
  );
}

export default function LocationEditor({ hospital, onClose }) {
  const { t, L, actions, notify } = useStore();
  const g = hospital.geo;
  const [text, setText] = useState(g ? fmtCoords(g) : '');
  const [radius, setRadius] = useState(g?.radius || 150);
  const [accuracy, setAccuracy] = useState(null);
  const parsed = parseLocation(text);
  const save = () => {
    if (parsed.error) return;
    actions.setGeo(hospital.id, { lat: parsed.lat, lng: parsed.lng, radius });
    notify(t('toastGeoSaved'));
    onClose();
  };
  return (
    <Modal title={t('hospitalLocation')} onClose={onClose}>
      <div className="row"><span className="tile-icon blue"><MapPin size={18} /></span><div className="stack xs"><strong>{L(hospital.name)}</strong><span className="small muted">{L(hospital.address)}</span></div></div>
      <LocationFields text={text} setText={setText} radius={radius} setRadius={setRadius}
        searchQuery={`${hospital.name.en} ${hospital.address.en}`} onDevice={setAccuracy} />
      {accuracy != null && <span className="small muted">{t('geoAccuracy', { m: accuracy })}</span>}
      <button className="btn lg" disabled={Boolean(parsed.error)} onClick={save}>{t('saveLocation')}</button>
      {g && (
        <div className="row between wrap">
          <a className="btn ghost sm" href={mapsLink(g)} target="_blank" rel="noreferrer"><ExternalLink size={14} />{t('openSavedLocation')}</a>
          <button className="btn ghost sm" style={{ color: 'var(--red)' }} onClick={() => { actions.setGeo(hospital.id, null); notify(t('toastGeoRemoved')); onClose(); }}><Trash2 size={14} />{t('removeLocation')}</button>
        </div>
      )}
      <span className="small muted">{t('geoSaveNote')}</span>
    </Modal>
  );
}
