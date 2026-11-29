// Données partagées entre la page d'inscription et le tableau de bord (maquette : stockage dans le navigateur)
const CLE='kangoo-silia-v1';
const STATUTS={ins:'Inscrit',att:'Liste d\'attente',ann:'Annulé',pre:'Présent',abs:'Absent'};
const jour=n=>{const d=new Date();d.setDate(d.getDate()+n);return d.toISOString().slice(0,10)};
const uid=()=>Math.random().toString(36).slice(2,9);
const telNorm=t=>String(t||'').replace(/\D/g,'');

// Prochain lundi (1), mardi (2) ou mercredi (3), k semaines plus tard. Horaires et lieux exacts à confirmer.
function prochain(j,k){
  const d=new Date();d.setHours(12,0,0,0);while(d.getDay()!==j)d.setDate(d.getDate()+1);d.setDate(d.getDate()+7*k);
  return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
}
function demo(){
  const noms=['Laura Dupont','Jessica Lambert','Julie Martin','Océane Leroy','Sabrina Dubois','Chloé Lefèvre','Amandine Petit','Jennifer Renard','Élodie Simon','Vanessa Laurent','Aurélie Michel','Justine Durant','Camille Hubert','Pauline Gilles','Mélissa Collard','Sophie Bastin','Nadia Gérard','Sarah Wauters','Céline Hennaut','Marie Delhaye','Lisa Coppens','Tatiana Lejeune'];
  const tel=i=>'0470 '+String(12+i*3).padStart(2,'0')+' '+String(30+i).padStart(2,'0')+' '+String(40+i*2).padStart(2,'0');
  const p=(n,i,st,paye)=>({id:uid(),nom:n,tel:tel(i),statut:st,paye,ts:Date.now()-((30-i)*36e5)});
  const L={1:'Marcinelle',2:'Fayt-lez-Manage',3:'Charleroi'};
  const se=(id,j,k,l)=>({id,cours:'Kangoo Jumps',date:prochain(j,k),heure:'19:00',lieu:L[j],places:15,prix:0,inscrits:l});
  const S=[
    se('s1',1,0,noms.slice(0,15).map((n,i)=>p(n,i,'ins',i%3!==0)).concat([p(noms[15],15,'att',false),p(noms[16],16,'att',false)])),
    se('s2',2,0,noms.slice(3,14).map((n,i)=>p(n,i+3,'ins',i<4)).concat([p('Stéphanie Masson',22,'ann',false)])),
    se('s3',3,0,noms.slice(8,17).map((n,i)=>p(n,i+8,'ins',false))),
    se('s4',1,1,noms.slice(0,5).map((n,i)=>p(n,i,'ins',false))),
    se('s5',2,1,noms.slice(17,20).map((n,i)=>p(n,i+17,'ins',false))),
    se('s6',3,1,[])
  ].sort((a,b)=>a.date.localeCompare(b.date));
  return {sel:S[0].id,seances:S};
}
function charger(){let d;try{d=JSON.parse(localStorage.getItem(CLE)||'null')}catch(e){}return d||demo()}
function enregistrer(d){try{localStorage.setItem(CLE,JSON.stringify(d))}catch(e){}}

const actifs=s=>s.inscrits.filter(i=>i.statut==='ins'||i.statut==='pre'||i.statut==='abs');
const restant=s=>Math.max(0,s.places-actifs(s).length);
const fmtDate=d=>new Date(d+'T12:00').toLocaleDateString('fr-BE',{weekday:'long',day:'numeric',month:'long'});
const fmtHeure=h=>h.replace(':','h');
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

// Annule une inscription et fait monter la première de la liste d'attente. Renvoie la personne promue.
function annuler(s,i){
  const etait=i.statut;i.statut='ann';
  if(etait!=='ins')return null;
  const suiv=s.inscrits.filter(x=>x.statut==='att').sort((a,b)=>a.ts-b.ts)[0];
  if(suiv)suiv.statut='ins';
  return suiv||null;
}
