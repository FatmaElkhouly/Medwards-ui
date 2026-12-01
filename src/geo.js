// Hospital GPS locations: reading Google Maps links, distance checks and map links.

const inRange = (lat, lng) => Math.abs(lat) <= 90 && Math.abs(lng) <= 180;

/**
 * Accepts what a coordinator would copy from Google Maps:
 *  - coordinates:              30.0131, 31.4300
 *  - a place / browser link:   https://www.google.com/maps/place/…/@30.0131,31.43,17z/…!3d30.0131!4d31.43
 *  - a search or ?q= link:     https://maps.google.com/?q=30.0131,31.43
 * Short share links (maps.app.goo.gl) hide the coordinates, so they are reported separately.
 */
export function parseLocation(text) {
  const s = (text || '').trim();
  if (!s) return { error: 'empty' };
  if (/goo\.gl|maps\.app\./i.test(s)) return { error: 'short' };
  const num = '(-?\\d{1,3}(?:\\.\\d+)?)';
  const patterns = [
    new RegExp(`!3d${num}!4d${num}`), // exact pin of a place
    new RegExp(`[?&](?:q|query|ll|destination|center)=${num},\\s*${num}`),
    new RegExp(`@${num},${num}`), // map centre
    new RegExp(`^${num}\\s*[,،\\s]\\s*${num}$`), // plain "lat, lng"
  ];
  for (const re of patterns) {
    const m = decodeURIComponent(s).match(re);
    if (m) {
      const lat = parseFloat(m[1]);
      const lng = parseFloat(m[2]);
      if (inRange(lat, lng)) return { lat: Math.round(lat * 1e6) / 1e6, lng: Math.round(lng * 1e6) / 1e6 };
    }
  }
  return { error: 'invalid' };
}

/** Straight-line distance in metres (haversine). */
export function distanceMeters(a, b) {
  const R = 6371000;
  const rad = (d) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(x)));
}

export const fmtCoords = (g) => `${g.lat.toFixed(6)}, ${g.lng.toFixed(6)}`;
export const mapsLink = (g) => `https://www.google.com/maps/search/?api=1&query=${g.lat},${g.lng}`;
export const directionsLink = (g) => `https://www.google.com/maps/dir/?api=1&destination=${g.lat},${g.lng}`;
export const embedUrl = (g, zoom = 17) => `https://maps.google.com/maps?q=${g.lat},${g.lng}&z=${zoom}&output=embed`;
export const searchLink = (q) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;

export const RADII = [100, 150, 200, 300];
