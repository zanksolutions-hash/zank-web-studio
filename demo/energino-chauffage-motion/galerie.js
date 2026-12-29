/* Carrousel « Nos réalisations » et vue agrandie, communs aux pages de solutions */
(function(){
  const piste=document.querySelector('.galerie');if(!piste)return;
  const vues=[...piste.querySelectorAll('button')],prec=document.querySelector('.fleches .prec'),suiv=document.querySelector('.fleches .suiv');
  const doux=matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth';
  const maj=()=>{prec.disabled=piste.scrollLeft<4;suiv.disabled=piste.scrollLeft>=piste.scrollWidth-piste.clientWidth-4};
  /* Avance jusqu'au bord de la photo suivante ou précédente */
  const pas=d=>{
    const g=piste.getBoundingClientRect().left+parseFloat(getComputedStyle(piste).paddingLeft),x=vues.map(v=>v.parentNode.getBoundingClientRect().left-g);
    const e=d>0?x.find(v=>v>8):x.filter(v=>v<-8).pop();
    if(e!==undefined)piste.scrollBy({left:e,behavior:doux});
  };
  prec.onclick=()=>pas(-1);suiv.onclick=()=>pas(1);
  piste.addEventListener('scroll',maj,{passive:true});addEventListener('resize',maj);addEventListener('load',maj);maj();

  const boite=document.createElement('dialog');
  boite.className='grand';boite.setAttribute('aria-label','Photo agrandie');
  boite.innerHTML='<img alt=""><p><span class="legende"></span><span class="rang"></span></p><button type="button" class="rond prec" aria-label="Photo précédente">←</button><button type="button" class="rond suiv" aria-label="Photo suivante">→</button><button type="button" class="rond fermer" aria-label="Fermer">×</button>';
  document.body.append(boite);
  const im=boite.querySelector('img');let i=0;
  const montre=k=>{i=(k+vues.length)%vues.length;const s=vues[i].querySelector('img');im.src=s.src;im.alt=s.alt;boite.querySelector('.legende').textContent=s.alt;boite.querySelector('.rang').textContent=(i+1)+' / '+vues.length};
  vues.forEach((v,k)=>v.addEventListener('click',()=>{montre(k);boite.showModal();document.documentElement.style.overflow='hidden'}));
  boite.querySelector('.prec').onclick=()=>montre(i-1);
  boite.querySelector('.suiv').onclick=()=>montre(i+1);
  boite.querySelector('.fermer').onclick=()=>boite.close();
  boite.addEventListener('click',e=>{if(e.target===boite)boite.close()});
  boite.addEventListener('close',()=>{document.documentElement.style.overflow='';vues[i].focus({preventScroll:true});vues[i].parentNode.scrollIntoView({block:'nearest',inline:'nearest'})});
  boite.addEventListener('keydown',e=>{if(e.key==='ArrowRight')montre(i+1);if(e.key==='ArrowLeft')montre(i-1)});
  /* Glissement du doigt */
  let x0=null;
  boite.addEventListener('touchstart',e=>{x0=e.touches.length===1?e.touches[0].clientX:null},{passive:true});
  boite.addEventListener('touchend',e=>{if(x0===null)return;const d=e.changedTouches[0].clientX-x0;x0=null;if(Math.abs(d)>45)montre(i+(d<0?1:-1))});
})();
