{
const $ = id => document.getElementById(id);
const simple = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const icone = c => `<svg viewBox="0 0 24 24" aria-hidden="true">${CATEGORIES[c].icone}</svg>`;
let point = { lat: 14.8622, lon: -15.8842 }, source = "exemple", precision = 0, cat = "", choisi = null, lien = null, rond = null;

const carte = L.map("carte", { zoomControl: false }).setView([14.8606, -15.8820], 14);
L.control.zoom({ position: "topright", zoomInTitle: "Zoomer", zoomOutTitle: "Dézoomer" }).addTo(carte);
L.control.scale({ imperial: false }).addTo(carte);
carte.attributionControl.setPrefix(false);
let rues = 0;
L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' })
  .on("tileload", () => { if (!rues++) { $("note").hidden = true; $("carte").classList.add("rues"); etiquettes(); } })
  .on("tileerror", () => { if (!rues) $("note").hidden = false; }).addTo(carte);

const pins = REPERES.map(r => {
  const q = r.cat === "quartier", t = r.rang === 1 ? 34 : 28;
  const m = L.marker([r.lat, r.lon], { title: r.nom, alt: r.nom, opacity: 1, icon: L.divIcon(q ? { className: "", html: "", iconSize: [1, 1] } : { className: "pin", html: icone(r.cat), iconSize: [t, t] }) })
    .bindTooltip(document.createTextNode(r.nom).textContent, { permanent: true, direction: q ? "center" : "bottom", offset: q ? [0, 0] : [0, t / 2], opacity: 1, className: q ? "nom qt" : "nom" })
    .on("click", () => choisir(r)).addTo(carte);
  return { r, m };
});
const moi = L.marker([0, 0], { icon: L.divIcon({ className: "moi", iconSize: [26, 26] }), zIndexOffset: 1000, draggable: true, title: "Point localisé", alt: "Point localisé" }).setLatLng([point.lat, point.lon]).addTo(carte);
moi.on("dragend", () => { const p = moi.getLatLng(); placer(p.lat, p.lng, "point"); });
carte.on("click", e => placer(e.latlng.lat, e.latlng.lng, "point"));

// Les noms qui se chevauchent sont masqués, les plus connus passent d'abord.
function etiquettes() {
  const pris = [moi.getElement(), ...pins.filter(p => p.r.cat !== "quartier").map(p => p.m.getElement())].filter(Boolean).map(e => e.getBoundingClientRect());
  const ordre = [...pins].sort((a, b) => (b.r === choisi) - (a.r === choisi) || (a.r.cat === "quartier") - (b.r.cat === "quartier") || a.r.rang - b.r.rang);
  for (const { m, r } of ordre) {
    if (rues && r.cat === "quartier") continue; // déjà nommés sur le fond de rues
    const el = m.getTooltip()?.getElement(); if (!el) continue;
    const b = el.getBoundingClientRect();
    const choc = r !== choisi && pris.some(o => b.left < o.right - 1 && b.right > o.left + 1 && b.top < o.bottom - 2 && b.bottom > o.top + 2);
    el.classList.toggle("cache", choc); if (!choc) pris.push(b);
  }
}
// Pharmacies et stations : visibles de près, ou quand on les demande.
function visibles() {
  const pres = carte.getZoom() >= 15;
  for (const { r, m } of pins) {
    const v = r.rang < 3 || pres || cat === r.cat || choisi === r;
    if (v !== carte.hasLayer(m)) v ? m.addTo(carte) : m.remove();
  }
}
carte.on("zoomend", visibles);
carte.on("zoomend moveend", () => requestAnimationFrame(etiquettes));

function choisir(r) {
  choisi = r;
  carte.flyTo([r.lat, r.lon], Math.max(carte.getZoom(), 15), { animate: !matchMedia("(prefers-reduced-motion:reduce)").matches, duration: .7 });
  dessiner();
}
function placer(lat, lon, s, acc = 0) { point = { lat, lon }; source = s; precision = acc; choisi = null; moi.setLatLng([lat, lon]); dessiner(); }

function dessiner() {
  const l = localiser(point, REPERES);
  $("etat").textContent = { exemple: "Exemple : touchez la carte pour changer de point", point: "Le point choisi se trouve", gps: `Vous êtes${precision ? ` (GPS à ${metres(precision)} près)` : ""}` }[source];
  $("phrase").textContent = l.hors ? "Hors de la zone Touba–Mbacké" : l.phrase;
  $("quartier").textContent = l.hors ? "Le repère le plus proche est à " + metres(l.proches[0].d) + "." : l.quartier ? "Vers " + l.quartier.nom + ", " + l.quartier.ville : l.repere.ville;
  if (!l.hors && l.service) $("quartier").textContent += `. ${l.service.r.nom} à ${metres(l.service.d)}`;
  const url = `https://www.google.com/maps/search/?api=1&query=${point.lat.toFixed(6)},${point.lon.toFixed(6)}`;
  const texte = (l.hors ? "Position" : l.phrase + (l.quartier ? ` (vers ${l.quartier.nom})` : "") + (l.service ? `, ${l.service.r.nom} à ${metres(l.service.d)}` : "")) + "\n" + url;
  $("wa").href = "https://wa.me/?text=" + encodeURIComponent(texte);
  $("copier").onclick = async () => {
    try { await navigator.clipboard.writeText(texte); $("copier").textContent = "Copié"; } catch { $("copier").textContent = "Copie refusée"; }
    setTimeout(() => $("copier").textContent = "Copier", 1800);
  };
  lien?.remove(); rond?.remove(); rond = null;
  const cible = choisi || l.repere;
  lien = L.polyline([[point.lat, point.lon], [cible.lat, cible.lon]], { color: "#d43d1a", weight: 4, dashArray: "2 9", interactive: false }).addTo(carte);
  if (precision) rond = L.circle([point.lat, point.lon], { radius: precision, color: "#d43d1a", weight: 1, interactive: false }).addTo(carte);
  liste(); urgences(); rendezVous();
}
function liste() {
  const q = simple($("q").value.trim());
  const vus = REPERES.filter(r => (!cat || r.cat === cat) && simple(r.nom + " " + r.ville + " " + CATEGORIES[r.cat].nom).includes(q)).map(r => ({ r, d: distance(point, r) })).sort((a, b) => a.d - b.d);
  visibles(); requestAnimationFrame(etiquettes);
  pins.forEach(p => p.m.setOpacity(!cat || p.r.cat === cat ? 1 : .3));
  $("titre").textContent = `${vus.length} ${vus.length > 1 ? "repères" : "repère"}, du plus proche au plus loin`;
  $("liste").innerHTML = vus.map(({ r, d }) => `<li><button data-id="${r.id}"><span class="ico">${icone(r.cat)}</span><span><b>${r.nom}</b><small>${r.ville}, ${direction(point, r)} du point</small></span><span>${metres(d)}</span></button></li>`).join("") || '<li class="vide">Aucun repère trouvé. Essayez « marché », « gare » ou un nom de quartier.</li>';
}
$("liste").onclick = e => { const b = e.target.closest("button"); if (b) choisir(REPERES.find(r => r.id === b.dataset.id)); };
$("q").oninput = liste;
$("cats").innerHTML = Object.entries(CATEGORIES).map(([k, c]) => `<button data-c="${k}" aria-pressed="false">${c.nom}</button>`).join("");
$("cats").onclick = e => {
  const b = e.target.closest("button"); if (!b) return;
  cat = cat === b.dataset.c ? "" : b.dataset.c;
  for (const x of $("cats").children) x.setAttribute("aria-pressed", x.dataset.c === cat);
  liste();
};
function gps() {
  const echec = m => $("etat").textContent = m;
  if (!navigator.geolocation) return echec("GPS indisponible ici : touchez la carte à la place");
  echec("Recherche de votre position…");
  navigator.geolocation.getCurrentPosition(
    p => { placer(p.coords.latitude, p.coords.longitude, "gps", p.coords.accuracy); carte.setView([point.lat, point.lon], 15); },
    e => echec(e.code === 1 ? "Position non autorisée ici : touchez la carte à la place" : "Position introuvable : touchez la carte à la place"),
    { enableHighAccuracy: true, timeout: 15000, maximumAge: 30000 });
}
$("gps").onclick = $("r-gps").onclick = gps;
// --- Magal : urgences et points de rencontre ---
const SITE = "https://mouha-97.github.io/guindima-touba/";
const aller = r => `https://www.google.com/maps/dir/?api=1&destination=${r.lat},${r.lon}`;
const parId = id => REPERES.find(r => r.id === id);
function ouvrir(nom) {
  for (const n of ["rdv", "urgence"]) { const o = n === nom; $(n).hidden = !o; $("b-" + n).setAttribute("aria-expanded", o); }
  if (nom) requestAnimationFrame(() => $(nom).scrollIntoView({ block: "start" }));
}
$("b-rdv").onclick = () => ouvrir($("rdv").hidden ? "rdv" : "");
$("b-urgence").onclick = () => { const o = $("urgence").hidden; ouvrir(o ? "urgence" : ""); if (o && source === "exemple") gps(); };
function urgences() {
  const tri = REPERES.filter(r => r.cat === "sante" || r.cat === "securite").map(r => ({ r, d: distance(point, r) })).sort((a, b) => a.d - b.d);
  // Le lieu de soins le plus proche, l'hôpital le plus proche, la police ou gendarmerie la plus proche.
  const vus = new Set([tri.find(x => x.r.cat === "sante"), tri.find(x => x.r.nom.startsWith("Hôpital")), tri.find(x => x.r.cat === "securite")]);
  $("u-source").textContent = { exemple: "Distances depuis le point d’exemple, pas depuis vous. Touchez « Où suis-je ? ».", point: "Distances depuis le point choisi sur la carte :", gps: "Les plus proches de vous :" }[source];
  $("u-liste").innerHTML = [...vus].map(({ r, d }) => `<li><span><b>${r.nom}</b><small>${metres(d)}, ${direction(point, r)}</small></span><a class="bt" href="${aller(r)}" target="_blank" rel="noopener" aria-label="Y aller : ${r.nom}">Y aller</a></li>`).join("");
}
// Le rendez-vous reste sur le téléphone ; le lien partagé ne contient que le lieu (#rdv-ocass).
let rdv = null;
try { rdv = JSON.parse(localStorage.getItem("guindima-rdv")); } catch {}
if (!parId(rdv?.id)) rdv = null;
const garder = () => { try { rdv ? localStorage.setItem("guindima-rdv", JSON.stringify(rdv)) : localStorage.removeItem("guindima-rdv"); } catch {} };
const heure = h => h ? " à " + h.replace(":", " h ") : "";
$("r-choix").innerHTML = ["Touba", "Mbacké"].map(v => `<optgroup label="${v}">${REPERES.filter(r => r.ville === v && r.rang < 3 && r.cat !== "quartier").sort((a, b) => a.rang - b.rang || a.nom.localeCompare(b.nom, "fr")).map(r => `<option value="${r.id}">${r.nom}</option>`).join("")}</optgroup>`).join("");
if (rdv) { $("r-choix").value = rdv.id; $("r-heure").value = rdv.heure || ""; $("r-detail").value = rdv.detail || ""; }
function saisie() { return { id: $("r-choix").value, heure: $("r-heure").value, detail: $("r-detail").value.trim() }; }
function preparer() {
  const s = saisie(), r = parId(s.id);
  $("r-envoi").href = "https://wa.me/?text=" + encodeURIComponent(`Rendez-vous : ${r.nom}${heure(s.heure)}${s.detail ? "\n" + s.detail : ""}\nPour y aller : ${SITE}#rdv-${r.id}`);
}
for (const i of ["r-choix", "r-heure", "r-detail"]) $(i).addEventListener("input", preparer);
$("r-choix").addEventListener("change", () => choisir(parId($("r-choix").value)));
$("r-envoi").addEventListener("click", () => { rdv = saisie(); garder(); rendezVous(); });
$("r-fin").onclick = () => { rdv = null; garder(); if (location.hash) history.replaceState(null, "", location.pathname + location.search); rendezVous(); };
function rendezVous() {
  $("r-vu").hidden = !rdv; if (!rdv) return;
  const r = parId(rdv.id), d = distance(point, r);
  $("r-lieu").textContent = r.nom + heure(rdv.heure) + (rdv.detail ? ". " + rdv.detail : "");
  $("r-ou").textContent = source === "exemple" ? "Touchez « Ma position » pour savoir où il se trouve par rapport à vous." : d < 60 ? "Vous y êtes presque." : `À ${metres(d)} ${direction(point, r)} de ${source === "gps" ? "vous" : "ce point"}.`;
  $("r-aller").href = aller(r);
}
function lienRecu() {
  const r = parId(location.hash.match(/^#rdv-([a-z0-9-]+)$/)?.[1]);
  if (!r) return false;
  if (rdv?.id !== r.id) rdv = { id: r.id };
  garder(); $("r-choix").value = r.id; preparer(); ouvrir("rdv"); choisir(r); return true;
}
addEventListener("hashchange", lienRecu);

const demarrer = s => { if (s?.point) { ({ point, source } = s); moi.setLatLng([point.lat, point.lon]); carte.setView([point.lat, point.lon], 14); $("q").value = s.q || ""; } dessiner(); if (!lienRecu()) { preparer(); if (rdv) ouvrir("rdv"); } };
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ point, source: source === "gps" ? "point" : source, q: $("q").value }));
hot?.ready ? hot.ready(demarrer) : demarrer();
document.fonts?.ready.then(etiquettes);
new ResizeObserver(() => { carte.invalidateSize(); etiquettes(); }).observe($("zone"));
if (location.protocol === "https:" && !hot) navigator.serviceWorker?.register("sw.js").catch(() => {});
}
