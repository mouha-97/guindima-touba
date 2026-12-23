// Repères de Touba et Mbacké. Positions : © contributeurs OpenStreetMap (ODbL 1.0), relevées le 2026-12-22.
// Pour ajouter un lieu : copier une ligne. "de" complète la phrase « au nord ... » (du marché, de la gare...).
// rang 1 = très connu (nom toujours prioritaire sur la carte), 2 = autre repère.
const REPERES = [
  { id:"grande-mosquee", nom:"Grande Mosquée de Touba", de:"de la Grande Mosquée de Touba", cat:"mosquee", ville:"Touba", lat:14.8631885, lon:-15.8755389, rang:1, osm:"way/362222045" },
  { id:"mosquee-thieytou", nom:"Mosquée Serigne Moustapha Thieytou", de:"de la mosquée Serigne Moustapha Thieytou", cat:"mosquee", ville:"Mbacké", lat:14.8020152, lon:-15.901772, rang:2, osm:"way/375385709" },
  { id:"ocass", nom:"Marché Ocass", de:"du marché Ocass", cat:"marche", ville:"Touba", lat:14.8578263, lon:-15.8737961, rang:1, osm:"way/532063276" },
  { id:"moubarak", nom:"Marché Moubarak", de:"du marché Moubarak", cat:"marche", ville:"Touba", lat:14.8678839, lon:-15.8791075, rang:2, osm:"way/410572591" },
  { id:"guede-bousso", nom:"Marché de Guédé Bousso", de:"du marché de Guédé Bousso", cat:"marche", ville:"Touba", lat:14.8858903, lon:-15.8754525, rang:2, osm:"way/375385681" },
  { id:"mboussobe", nom:"Marché Mboussobé", de:"du marché Mboussobé", cat:"marche", ville:"Touba", lat:14.8172093, lon:-15.8773851, rang:2, osm:"node/5078952739" },
  { id:"dianatou", nom:"Marché Dianatou", de:"du marché Dianatou", cat:"marche", ville:"Touba", lat:14.8608832, lon:-15.9052279, rang:2, osm:"node/5243087867" },
  { id:"marche-mbacke", nom:"Marché de Mbacké", de:"du marché de Mbacké", cat:"marche", ville:"Mbacké", lat:14.798084, lon:-15.9082916, rang:1, osm:"way/375063010" },
  { id:"mame-rama", nom:"Marché Massamba Dieng (Mame Rama)", de:"du marché Massamba Dieng (Mame Rama)", cat:"marche", ville:"Mbacké", lat:14.8117128, lon:-15.9021862, rang:2, osm:"way/380666474" },
  { id:"gare-touba", nom:"Gare routière de Touba", de:"de la gare routière de Touba", cat:"gare", ville:"Touba", lat:14.820772, lon:-15.9053821, rang:1, osm:"way/477003061" },
  { id:"gare-bou-mack", nom:"Gare Bou Mack", de:"de la gare Bou Mack", cat:"gare", ville:"Touba", lat:14.8472785, lon:-15.8776541, rang:1, osm:"node/8187079417" },
  { id:"hopital-mbacke", nom:"Hôpital de Mbacké", de:"de l’hôpital de Mbacké", cat:"sante", ville:"Mbacké", lat:14.7989731, lon:-15.909936, rang:1, osm:"way/477690933" },
  { id:"universite", nom:"Université de Touba", de:"de l’université de Touba", cat:"ecole", ville:"Touba", lat:14.8614466, lon:-15.8976891, rang:1, osm:"way/695629382" },
  { id:"touba-mosquee", nom:"Touba Mosquée", cat:"quartier", ville:"Touba", lat:14.8610187, lon:-15.8749286, rang:2, osm:"node/8937741862" },
  { id:"touba-mosquee-2", nom:"Touba Mosquée 2", cat:"quartier", ville:"Touba", lat:14.8906718, lon:-15.8907206, rang:2, osm:"node/8937741833" },
  { id:"darou-khoudoss", nom:"Darou Khoudoss", cat:"quartier", ville:"Touba", lat:14.8799921, lon:-15.8851484, rang:2, osm:"node/3668596781" },
  { id:"darou-khoudoss-2", nom:"Darou Khoudoss 2", cat:"quartier", ville:"Touba", lat:14.865124, lon:-15.8529387, rang:2, osm:"node/8937741832" },
  { id:"darou-marnane", nom:"Darou Marnane", cat:"quartier", ville:"Touba", lat:14.838346, lon:-15.8846334, rang:2, osm:"node/3668647984" },
  { id:"darou-miname", nom:"Darou Miname", cat:"quartier", ville:"Touba", lat:14.8557686, lon:-15.8896545, rang:2, osm:"node/3668597559" },
  { id:"darou-tanzil", nom:"Darou Tanzil", cat:"quartier", ville:"Touba", lat:14.8414094, lon:-15.9252728, rang:2, osm:"node/8937741838" }
];
const CATEGORIES = {
  mosquee:  { nom:"Mosquées",  icone:'<path d="M4 21v-8a8 8 0 0 1 16 0v8M12 5V2M9.5 21v-4a2.5 2.5 0 0 1 5 0v4M2 21h20"/>' },
  marche:   { nom:"Marchés",   icone:'<path d="M3 9l2-5h14l2 5M3 9c0 4 6 4 6 0 0 4 6 4 6 0 0 4 6 4 6 0M5 13v8h14v-8"/>' },
  gare:     { nom:"Gares",     icone:'<path d="M4 17V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v11zM4 11h16M7 17v3M17 17v3M8 14h.01M16 14h.01"/>' },
  sante:    { nom:"Santé",     icone:'<path d="M12 4v16M4 12h16" stroke-width="4"/>' },
  ecole:    { nom:"Études",    icone:'<path d="M2 9l10-5 10 5-10 5zM6 11.5V17c3 2.5 9 2.5 12 0v-5.500M22 9v6"/>' },
  quartier: { nom:"Quartiers", icone:'<path d="M3 11l6-6 6 6v9H3zM15 11l2-2 4 4v7h-6"/>' }
};
