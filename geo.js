// Calculs purs : distance, direction, phrase de localisation.
const rad = d => d * Math.PI / 180;
function distance(a, b) {
  const s = Math.sin(rad(b.lat - a.lat) / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lon - a.lon) / 2) ** 2;
  return 12742000 * Math.asin(Math.sqrt(s));
}
const VENTS = ["au nord", "au nord-est", "à l’est", "au sud-est", "au sud", "au sud-ouest", "à l’ouest", "au nord-ouest"];
// Direction dans laquelle se trouve b quand on part de a.
function direction(a, b) {
  const y = Math.sin(rad(b.lon - a.lon)) * Math.cos(rad(b.lat));
  const x = Math.cos(rad(a.lat)) * Math.sin(rad(b.lat)) - Math.sin(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.cos(rad(b.lon - a.lon));
  return VENTS[Math.round(((Math.atan2(y, x) * 180 / Math.PI + 360) % 360) / 45) % 8];
}
function metres(m) {
  return m < 975 ? Math.max(10, Math.round(m / (m < 100 ? 10 : 50)) * (m < 100 ? 10 : 50)) + " m" : (m / 1000).toFixed(1).replace(".", ",") + " km";
}
function localiser(p, lieux) {
  const tri = l => l.map(r => ({ r, d: distance(r, p) })).sort((a, b) => a.d - b.d);
  const proches = tri(lieux.filter(r => r.cat !== "quartier" && r.rang < 3)), quartier = tri(lieux.filter(r => r.cat === "quartier"))[0];
  const service = tri(lieux.filter(r => r.rang === 3))[0];
  const { r, d } = proches[0], hors = d > 10000;
  const phrase = d < 60 ? "Juste à côté " + r.de : `À ${metres(d)} ${direction(r, p)} ${r.de}`;
  return { phrase, repere: r, hors, proches, service: service && service.d <= 300 && service.d < d ? service : null, quartier: quartier.d < 2500 ? quartier.r : null };
}
if (typeof module !== "undefined") module.exports = { distance, direction, metres, localiser };
