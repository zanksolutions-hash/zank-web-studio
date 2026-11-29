// Données partagées entre le site (rendez-vous) et l'agenda. Maquette : stockage dans le navigateur, patients fictifs.
const CLE='osteo-verbaeys-v1';
const PAS=15;
// Consultations sans prix (à compléter). Durées et horaires indicatifs, à confirmer.
const CATS=[['adulte','Adultes'],['famille','Grossesse & enfants'],['sport','Sportifs']];
const SOINS=[
  {id:'premiere',cat:'adulte',nom:'Première consultation',duree:60},
  {id:'adulte',cat:'adulte',nom:'Consultation de suivi',duree:45},
  {id:'enceinte',cat:'famille',nom:'Femme enceinte ou post-partum',duree:45},
  {id:'bebe',cat:'famille',nom:'Nourrisson (0 à 2 ans)',duree:30},
  {id:'enfant',cat:'famille',nom:'Enfant et adolescent',duree:45},
  {id:'sportif',cat:'sport',nom:'Ostéopathie du sport',duree:45}
];
const HORAIRES={1:[['08:30','12:30'],['13:30','19:00']],2:[['08:30','12:30'],['13:30','19:00']],3:[['08:30','12:30'],['13:30','19:00']],4:[['08:30','12:30'],['13:30','19:00']],5:[['08:30','12:30'],['13:30','18:00']],6:[['09:00','13:00']]};
const STATUTS={ok:'Confirmé',fin:'Venu',abs:'Absent',ann:'Annulé'};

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

function demo(){
  const C=[['Isabelle Vandenberghe','0475 21 33 48'],['Marc Dewulf','0478 55 12 09'],['Sophie Lemaire','0496 40 71 22'],['Lucas Peeters','0473 18 92 64'],
    ['Emma Janssens','0471 66 03 57'],['Caroline de Wouters','0479 30 44 81'],['Olivier Hennart','0497 12 58 36'],['Anne-Sophie Dubois','0474 81 27 90'],
    ['Thomas Claes','0498 73 15 42'],['Nathalie Goossens','0472 09 66 13'],['Pierre Vermeulen','0470 44 21 87'],['Valérie Maes','0476 52 18 33'],['Julien Wauters','0491 27 64 05']];
  const P=[[0,'08:30','adulte',0],[0,'09:30','premiere',1],[0,'11:00','bebe',2],[0,'14:00','sportif',3],[0,'16:30','enceinte',4],[1,'09:00','adulte',5],[1,'13:30','enfant',2],[1,'17:30','adulte',6],
    [2,'10:00','premiere',7],[2,'18:00','sportif',8],[3,'08:30','adulte',9],[3,'15:00','enceinte',4],[4,'10:00','adulte',1],
    [-1,'09:00','adulte',0],[-1,'14:30','premiere',10],[-2,'11:00','bebe',2],[-2,'17:00','sportif',3],[-3,'10:30','adulte',6]];
  const rdv=P.map(([j,h,s,c])=>({id:uid(),date:ouvre(j),heure:h,soin:s,duree:soin(s).duree,nom:C[c][0],tel:C[c][1],note:j===0&&c===1?'Douleur lombaire depuis 2 semaines':'',statut:j<0?(c===10?'abs':'fin'):'ok',cree:Date.now()}));
  const hist=[[11,[-50,-80]],[12,[-60]],[9,[-70]]];
  hist.forEach(([c,js])=>js.forEach(j=>rdv.push({id:uid(),date:jour(j),heure:'10:00',soin:'adulte',duree:45,nom:C[c][0],tel:C[c][1],note:'',statut:'fin',cree:0})));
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
