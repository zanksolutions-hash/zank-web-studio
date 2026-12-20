// Données partagées entre le site (rendez-vous) et l'agenda. Maquette : stockage dans le navigateur, clientes fictives. Carte et durées indicatives, à compléter avec l'institut.
const CLE='instant-zen-v1';
const PAS=15;
// Soins sans prix (à compléter). Durées et horaires indicatifs, à confirmer.
const CATS=[['visage','Soins visage'],['corps','Soins corps'],['modelage','Modelages'],['epil','Épilations']];
// Carte indicative d'après la page Facebook (soins visage et corps Phytomer, modelage du dos aux pierres chaudes) : à compléter avec Stéphanie.
const SOINS=[
  {id:'hydra',cat:'visage',nom:'Soin visage hydratant',duree:60},
  {id:'eclat',cat:'visage',nom:'Soin visage éclat',duree:60},
  {id:'age',cat:'visage',nom:'Soin visage anti-âge',duree:75},
  {id:'sensible',cat:'visage',nom:'Soin peaux sensibles',duree:60},
  {id:'express',cat:'visage',nom:'Soin visage express',duree:30},
  {id:'gommage',cat:'corps',nom:'Gommage corps',duree:45},
  {id:'envel',cat:'corps',nom:'Gommage et enveloppement',duree:75},
  {id:'minceur',cat:'corps',nom:'Soin minceur',duree:60},
  {id:'dos',cat:'modelage',nom:'Modelage du dos aux pierres chaudes',duree:45},
  {id:'relax',cat:'modelage',nom:'Modelage relaxant du corps',duree:60},
  {id:'pieds',cat:'modelage',nom:'Modelage des pieds',duree:30},
  {id:'sourcils',cat:'epil',nom:'Sourcils',duree:15},
  {id:'levre',cat:'epil',nom:'Lèvre supérieure',duree:10},
  {id:'jambes',cat:'epil',nom:'Demi-jambes',duree:30},
  {id:'aisselles',cat:'epil',nom:'Aisselles',duree:15}
];
// Horaires à confirmer : 9 h - 18 h 45 (annonce de réouverture), jours supposés du mardi au samedi.
const HORAIRES={2:[['09:00','18:45']],3:[['09:00','18:45']],4:[['09:00','18:45']],5:[['09:00','18:45']],6:[['09:00','18:45']]};
const STATUTS={ok:'Confirmé',fin:'Venue',abs:'Absente',ann:'Annulé'};

const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const jour=n=>{const d=new Date();d.setDate(d.getDate()+n);return iso(d)};
const plus=(d,n)=>{const x=new Date(d+'T12:00');x.setDate(x.getDate()+n);return iso(x)};
const min=h=>{const[a,b]=h.split(':');return +a*60+ +b};
const hh=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
const fmtH=h=>h.replace(':','h');
const fmtDate=d=>new Date(d+'T12:00').toLocaleDateString('fr-BE',{weekday:'long',day:'numeric',month:'long'});
const fmtCourt=d=>new Date(d+'T12:00').toLocaleDateString('fr-BE',{weekday:'short',day:'numeric',month:'short'});
const telNorm=t=>String(t||'').replace(/\D/g,'');
const esc=t=>String(t??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const soin=id=>SOINS.find(s=>s.id===id)||SOINS[0];
const prixTxt=s=>s.duree%60?s.duree+' min':s.duree/60+' h';
const uid=()=>Math.random().toString(36).slice(2,9);
const actif=r=>r.statut!=='ann';

function ouvre(n){let d=new Date(),k=0,s=n<0?-1:1;while(true){if(HORAIRES[d.getDay()]){if(k===Math.abs(n))return iso(d);k++}d.setDate(d.getDate()+s)}}

const courriel=n=>n.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/ /g,'.')+'@example.com';
function demo(){
  const C=[['Sandrine Moreau','06 41 22 37 18'],['Céline Martin','06 72 15 48 09'],['Nathalie Petit','06 18 63 27 54'],['Isabelle Roux','07 81 34 92 16'],
    ['Virginie Fournier','06 55 08 71 43'],['Christelle Girard','06 29 47 15 82'],['Aurélie Bonnet','06 94 12 58 37'],['Sophie Lambert','07 63 28 40 95'],
    ['Karine Dupuis','06 37 81 26 54'],['Laetitia Mercier','06 08 59 33 71'],['Valérie Blanc','06 46 70 18 29'],['Émilie Garnier','07 52 93 64 10'],['Delphine Faure','06 83 21 47 66']];
  const P=[[0,'09:00','age',0],[0,'10:30','dos',1],[0,'14:00','hydra',2],[0,'16:00','envel',3],[1,'09:30','relax',4],[1,'11:00','eclat',5],[1,'15:00','sourcils',6],
    [2,'09:00','sensible',7],[2,'10:30','dos',8],[2,'14:30','gommage',2],[3,'10:00','minceur',9],[3,'14:00','express',3],[4,'09:30','age',1],
    [-1,'09:00','hydra',10],[-1,'14:00','dos',11],[-2,'10:00','jambes',2],[-2,'15:00','relax',4],[-3,'09:00','eclat',6]];
  const rdv=P.map(([j,h,s,c])=>({id:uid(),date:ouvre(j),heure:h,soin:s,duree:soin(s).duree,nom:C[c][0],tel:C[c][1],mail:courriel(C[c][0]),note:j===0&&c===0?'Première visite, peau sèche':'',statut:j<0?(c===11?'abs':'fin'):'ok',cree:Date.now()}));
  const hist=[[11,'eclat',[-45]],[12,'age',[-50]],[10,'hydra',[-60]]];
  hist.forEach(([c,s,js])=>js.forEach(j=>rdv.push({id:uid(),date:jour(j),heure:'09:00',soin:s,duree:soin(s).duree,nom:C[c][0],tel:C[c][1],mail:courriel(C[c][0]),note:'',statut:'fin',cree:0})));
  return{rdv};
}
function charger(){let d;try{d=JSON.parse(localStorage.getItem(CLE)||'null')}catch(e){}return d||demo()}
function enregistrer(d){try{localStorage.setItem(CLE,JSON.stringify(d))}catch(e){}}

// Une seule praticienne : un créneau est libre s'il ne chevauche aucun rendez-vous.
function creneaux(D,date,duree){
  const h=HORAIRES[new Date(date+'T12:00').getDay()];if(!h)return[];
  const pris=D.rdv.filter(r=>r.date===date&&actif(r));
  const maint=date===jour(0)?new Date().getHours()*60+new Date().getMinutes()+60:0;
  const out=[];
  for(const[a,b]of h)for(let m=min(a);m+duree<=min(b);m+=PAS){
    if(m<maint)continue;
    if(!pris.some(r=>min(r.heure)<m+duree&&min(r.heure)+r.duree>m))out.push(hh(m));
  }
  return out;
}
