// Données partagées entre le site (rendez-vous) et l'agenda. Maquette : stockage dans le navigateur, clientes fictives. Soins de la carte de l'institut, durées indicatives à confirmer.
const CLE='linstitut-by-rl-v2';
const PAS=15;
// Soins sans prix (à compléter). Durées et horaires indicatifs, à confirmer.
const CATS=[['pmu','Maquillage permanent'],['visage','Soins visage'],['corps','Renata França'],['regard','Cils & regard'],['mains','Mains & pieds'],['epil','Épilation au sucre']];
const SOINS=[
  {id:'powder',cat:'pmu',nom:'Sourcils Powder Brows',duree:150},
  {id:'blading',cat:'pmu',nom:'Sourcils Microblading',duree:150},
  {id:'lipblush',cat:'pmu',nom:'Bouche Aquakiss / Lipblush',duree:150},
  {id:'contour',cat:'pmu',nom:'Bouche contour dégradé',duree:150},
  {id:'eyeliner',cat:'pmu',nom:'Eye-liner',duree:120},
  {id:'freckles',cat:'pmu',nom:'Taches de rousseur',duree:120},
  {id:'retouche',cat:'pmu',nom:'Retouche maquillage permanent',duree:60},
  {id:'essential',cat:'visage',nom:'Soin visage Essential',duree:60},
  {id:'flash',cat:'visage',nom:'Soin Anti-aging Flash',duree:60},
  {id:'age',cat:'visage',nom:'Age Element',duree:90},
  {id:'eclat',cat:'visage',nom:'Mesoéclat',duree:90},
  {id:'acne',cat:'visage',nom:'Acne Peel System',duree:90},
  {id:'micro',cat:'visage',nom:'Microneedling',duree:90},
  {id:'eyecon',cat:'visage',nom:'Global Eyecon',duree:60},
  {id:'peeling',cat:'visage',nom:'Peeling Mesoestetic',duree:60},
  {id:'drainage',cat:'corps',nom:'Drainage lymphatique',duree:60},
  {id:'remodel',cat:'corps',nom:'Remodelage',duree:60},
  {id:'mface',cat:'corps',nom:'Miracle Face',duree:60},
  {id:'mtouch',cat:'corps',nom:'Miracle Touch',duree:60},
  {id:'cils',cat:'regard',nom:'Extensions de cils Misencil',duree:120},
  {id:'cilsr',cat:'regard',nom:'Retouche extensions de cils',duree:60},
  {id:'lift',cat:'regard',nom:'Rehaussement Misenlift et teinture',duree:60},
  {id:'maq',cat:'regard',nom:'Maquillage jour ou soir',duree:45},
  {id:'manu',cat:'mains',nom:'Manucure',duree:30},
  {id:'manuvp',cat:'mains',nom:'Manucure et vernis permanent',duree:60},
  {id:'acry',cat:'mains',nom:'Pose acrylique',duree:90},
  {id:'acryr',cat:'mains',nom:'Retouche acrylique',duree:60},
  {id:'pedi',cat:'mains',nom:'Pédicure médicale',duree:45},
  {id:'pieds',cat:'mains',nom:'Soin complet des pieds',duree:75},
  {id:'sourcils',cat:'epil',nom:'Sourcils',duree:15},
  {id:'levre',cat:'epil',nom:'Lèvre supérieure',duree:10},
  {id:'visageep',cat:'epil',nom:'Visage complet',duree:30}
];
// Lundi, mardi, jeudi, vendredi 9h-18h, samedi 7h-12h, fermé le mercredi (site de l'institut).
const HORAIRES={1:[['09:00','18:00']],2:[['09:00','18:00']],4:[['09:00','18:00']],5:[['09:00','18:00']],6:[['07:00','12:00']]};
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
  const C=[['Sarah Lejeune','0475 21 33 48'],['Julie Hansen','0478 55 12 09'],['Laura Moreau','0496 40 71 22'],['Céline Renard','0473 18 92 64'],
    ['Amandine Collin','0471 66 03 57'],['Nathalie Dethier','0479 30 44 81'],['Elodie Lambert','0497 12 58 36'],['Sophie Grégoire','0474 81 27 90'],
    ['Marine Delvaux','0498 73 15 42'],['Isabelle Thiry','0472 09 66 13'],['Virginie Bastin','0470 44 21 87'],['Caroline Pirard','0476 52 18 33'],['Aurélie Jacquet','0491 27 64 05']];
  const P=[[0,'09:00','powder',0],[0,'11:45','eclat',1],[0,'14:00','manuvp',2],[0,'15:15','lift',3],[1,'09:00','drainage',4],[1,'10:15','lipblush',5],[1,'14:30','cils',6],
    [2,'09:00','retouche',7],[2,'10:30','micro',8],[2,'14:00','sourcils',2],[3,'07:30','maq',9],[3,'09:00','acryr',3],[4,'09:30','age',1],
    [-1,'09:00','blading',10],[-1,'14:00','essential',11],[-2,'10:00','manu',2],[-2,'15:00','mface',4],[-3,'09:00','pedi',6]];
  const rdv=P.map(([j,h,s,c])=>({id:uid(),date:ouvre(j),heure:h,soin:s,duree:soin(s).duree,nom:C[c][0],tel:C[c][1],mail:courriel(C[c][0]),note:j===0&&c===0?'Première séance, sourcils clairs':'',statut:j<0?(c===11?'abs':'fin'):'ok',cree:Date.now()}));
  const hist=[[11,'powder',[-35]],[12,'lipblush',[-40]],[9,'blading',[-50]]];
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
