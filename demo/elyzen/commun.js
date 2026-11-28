// Données partagées entre le site (réservation) et l'agenda. Maquette : stockage dans le navigateur, clients fictifs.
const CLE='elyzen-v1';
const PAS=30;
// Prestations sans prix (à compléter). Durées et horaires indicatifs, à confirmer.
// res : le spa et la cabine de soins se réservent séparément.
const CATS=[['spa','Spa privatif'],['massage','Massages & head spa'],['soin','Soins esthétiques']];
const SOINS=[
  {id:'spa2',cat:'spa',res:'spa',nom:'Spa privatif 2 h',duree:120},
  {id:'spa3',cat:'spa',res:'spa',nom:'Spa privatif 3 h',duree:180},
  {id:'nuit',cat:'spa',res:'spa',nom:'Soirée et nuit au spa',duree:240,debut:'19:00'},
  {id:'masso',cat:'massage',res:'soin',nom:'Massage relaxant solo',duree:60},
  {id:'massd',cat:'massage',res:'soin',nom:'Massage relaxant duo',duree:60},
  {id:'head',cat:'massage',res:'soin',nom:'Head spa',duree:60},
  {id:'brow',cat:'soin',res:'soin',nom:'Browlift',duree:45},
  {id:'cils',cat:'soin',res:'soin',nom:'Rehaussement de cils',duree:60},
  {id:'visage',cat:'soin',res:'soin',nom:'Soin du visage',duree:60},
  {id:'epil',cat:'soin',res:'soin',nom:'Épilation',duree:30},
  {id:'dents',cat:'soin',res:'soin',nom:'Blanchiment dentaire',duree:45}
];
const HORAIRES={0:[['10:00','23:00']],1:[['10:00','23:00']],2:[['10:00','23:00']],3:[['10:00','23:00']],4:[['10:00','23:00']],5:[['10:00','23:00']],6:[['10:00','23:00']]};
const FIN_SOINS='19:00';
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
const prixTxt=s=>s.debut?'arrivée 19h, nuit':s.duree%60?s.duree+' min':s.duree/60+' h';
const uid=()=>Math.random().toString(36).slice(2,9);
const actif=r=>r.statut!=='ann';

function ouvre(n){let d=new Date(),k=0,s=n<0?-1:1;while(true){if(HORAIRES[d.getDay()]){if(k===Math.abs(n))return iso(d);k++}d.setDate(d.getDate()+s)}}

function demo(){
  const C=[['Julie Lambert','0475 21 33 48'],['Sophie Dupuis','0478 55 12 09'],['Kevin Mathieu','0496 40 71 22'],['Céline Wauthier','0473 18 92 64'],
    ['Audrey Hubert','0471 66 03 57'],['Manon Lecocq','0479 30 44 81'],['Jessica Bodart','0497 12 58 36'],['Aurore Francotte','0474 81 27 90'],
    ['Thomas Gérard','0498 73 15 42'],['Mélanie Collignon','0472 09 66 13'],['Laetitia Delvaux','0470 44 21 87'],['Nathalie Dumont','0476 52 18 33'],['Caroline Lejeune','0491 27 64 05']];
  const P=[[0,'10:00','visage',0],[0,'14:00','spa2',1],[0,'15:00','masso',3],[0,'19:00','nuit',2],[1,'11:00','cils',4],[1,'16:00','spa3',5],[1,'17:00','massd',5],
    [2,'13:00','head',6],[2,'19:00','nuit',8],[3,'10:30','brow',7],[3,'18:00','spa2',9],[4,'14:00','dents',0],[5,'19:00','nuit',3],
    [-1,'14:00','spa2',1],[-1,'19:00','nuit',6],[-2,'10:00','epil',0],[-2,'16:00','spa3',10],[-3,'11:00','masso',7]];
  const rdv=P.map(([j,h,s,c])=>({id:uid(),date:ouvre(j),heure:h,soin:s,duree:soin(s).duree,nom:C[c][0],tel:C[c][1],note:j===0&&c===2?'Anniversaire de ma compagne, bouteille de Champagne et planche mixte':'',statut:j<0?(c===10?'abs':'fin'):'ok',cree:Date.now()}));
  const hist=[[4,[-50,-90]],[11,[-55,-110]],[12,[-70]]];
  hist.forEach(([c,js])=>js.forEach(j=>rdv.push({id:uid(),date:jour(j),heure:'14:00',soin:'spa2',duree:120,nom:C[c][0],tel:C[c][1],note:'',statut:'fin',cree:0})));
  return{rdv};
}
function charger(){let d;try{d=JSON.parse(localStorage.getItem(CLE)||'null')}catch(e){}return d||demo()}
function enregistrer(d){try{localStorage.setItem(CLE,JSON.stringify(d))}catch(e){}}

// Deux ressources : le spa privatif et la cabine de soins. Un créneau est libre s'il ne chevauche rien sur la même ressource.
function creneaux(D,date,duree,id){
  const h=HORAIRES[new Date(date+'T12:00').getDay()];if(!h)return[];
  const s=id?soin(id):null,res=s?s.res:null;
  const pris=D.rdv.filter(r=>r.date===date&&actif(r)&&(!res||soin(r.soin).res===res));
  const maint=date===jour(0)?new Date().getHours()*60+new Date().getMinutes()+60:0;
  const out=[];
  for(const[a,b]of h)for(let m=min(a);m+duree<=min(b);m+=PAS){
    if(m<maint)continue;
    if(s&&s.debut&&hh(m)!==s.debut)continue;
    if(res==='soin'&&m+duree>min(FIN_SOINS))continue;
    if(!pris.some(r=>min(r.heure)<m+duree&&min(r.heure)+r.duree>m))out.push(hh(m));
  }
  return out;
}
