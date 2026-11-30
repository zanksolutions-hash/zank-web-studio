// Données partagées entre le site (rendez-vous) et l'agenda. Maquette : stockage dans le navigateur, clientes fictives.
const CLE='atelier-des-soins-v1';
const PAS=15;
// Soins sans prix (à compléter). Durées et horaires indicatifs, à confirmer.
const CATS=[['pedi','Pédicure'],['visage','Visage'],['epil','Épilation']];
const SOINS=[
  {id:'pedi',cat:'pedi',nom:'Pédicure médicale',duree:60},
  {id:'pedivernis',cat:'pedi',nom:'Pédicure médicale et vernis',duree:75},
  {id:'visage',cat:'visage',nom:'Soin visage naturel et bio',duree:60},
  {id:'visexp',cat:'visage',nom:'Soin visage express',duree:30},
  {id:'sourcils',cat:'epil',nom:'Sourcils',duree:15},
  {id:'levre',cat:'epil',nom:'Lèvre supérieure',duree:10},
  {id:'aisselles',cat:'epil',nom:'Aisselles',duree:15},
  {id:'maillot',cat:'epil',nom:'Maillot',duree:20},
  {id:'demij',cat:'epil',nom:'Demi-jambes',duree:30},
  {id:'jambes',cat:'epil',nom:'Jambes complètes',duree:45}
];
const HORAIRES={2:[['09:00','18:00']],3:[['09:00','18:00']],4:[['09:00','18:00']],5:[['09:00','18:00']],6:[['09:00','14:00']]};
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

function demo(){
  const C=[['Martine Delattre','0475 21 33 48'],['Sylvie Hanot','0478 55 12 09'],['Laetitia Bruyère','0496 40 71 22'],['Christine Lejeune','0473 18 92 64'],
    ['Audrey Moreau','0471 66 03 57'],['Josiane Duvivier','0479 30 44 81'],['Manon Lecocq','0497 12 58 36'],['Françoise Dupuis','0474 81 27 90'],
    ['Charlotte Gobert','0498 73 15 42'],['Monique Lambot','0472 09 66 13'],['Virginie Wilmart','0470 44 21 87'],['Brigitte Descamps','0476 52 18 33'],['Ginette Hautecoeur','0491 27 64 05']];
  const P=[[0,'09:00','pedi',0],[0,'10:15','visage',1],[0,'11:30','sourcils',2],[0,'13:30','pedivernis',3],[0,'15:00','jambes',4],[1,'09:30','pedi',5],[1,'11:00','visage',6],[1,'14:00','maillot',2],
    [2,'09:00','pedi',7],[2,'16:00','visexp',8],[3,'10:00','pedi',9],[3,'13:30','demij',4],[4,'09:30','visage',1],
    [-1,'09:00','pedi',0],[-1,'14:30','visage',10],[-2,'11:00','sourcils',2],[-2,'15:00','pedi',3],[-3,'10:30','aisselles',6]];
  const rdv=P.map(([j,h,s,c])=>({id:uid(),date:ouvre(j),heure:h,soin:s,duree:soin(s).duree,nom:C[c][0],tel:C[c][1],note:j===0&&c===0?'Diabétique':'',statut:j<0?(c===10?'abs':'fin'):'ok',cree:Date.now()}));
  const hist=[[11,[-50,-95]],[12,[-60,-105]],[5,[-70]]];
  hist.forEach(([c,js])=>js.forEach(j=>rdv.push({id:uid(),date:jour(j),heure:'10:00',soin:'pedi',duree:60,nom:C[c][0],tel:C[c][1],note:'',statut:'fin',cree:0})));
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
