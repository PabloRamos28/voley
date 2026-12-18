/* ---------- aparición de secciones y saludo ---------- */
(()=>{
 const els=document.querySelectorAll('.reveal');
 if('IntersectionObserver' in window){
  const io=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}},{rootMargin:'0px 0px -8% 0px',threshold:.06});
  els.forEach(e=>io.observe(e));
 }else els.forEach(e=>e.classList.add('in'));
})();
