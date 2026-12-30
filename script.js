const $=(s,c=document)=>[...c.querySelectorAll(s)];
const nav=document.querySelector('nav'),menu=document.querySelector('.menu');
const setMenu=o=>{nav.classList.toggle('open',o);menu.setAttribute('aria-expanded',o)};
menu.onclick=()=>setMenu(!nav.classList.contains('open'));
$('a',nav).forEach(a=>a.onclick=()=>setMenu(false));

// Video lightbox
const modal=document.querySelector('.modal'),box=modal.querySelector('div');
$('[data-video]').forEach(el=>{
  const open=()=>{modal.classList.toggle('vertical','vertical' in el.dataset);
    box.innerHTML=`<iframe src="https://www.youtube-nocookie.com/embed/${el.dataset.video}?autoplay=1&rel=0&playsinline=1" title="Video player" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`;
    modal.showModal()};
  el.addEventListener('click',open);
  if(el.getAttribute('role')==='button')el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open()}});
});
modal.querySelector('button').onclick=()=>modal.close();
modal.onclick=e=>{if(e.target===modal)modal.close()};
modal.onclose=()=>box.innerHTML='';

// Instagram reels + carousel
$('[data-ig]').forEach((el,i)=>{
  const url=`https://www.instagram.com/reel/${el.dataset.ig}/`;
  el.innerHTML=`<iframe src="${url}embed/" title="Instagram reel ${i+1}" loading="lazy" scrolling="no" allowfullscreen></iframe><a href="${url}" target="_blank" rel="noopener">Watch on Instagram →</a>`;
});
$('.arrow').forEach(b=>b.onclick=()=>document.querySelector('.reels').scrollBy({left:338*b.dataset.dir,behavior:'smooth'}));

// Scroll progress, active nav, cursor glow, card spotlight
const bar=document.querySelector('.progress');
addEventListener('scroll',()=>{bar.style.transform=`scaleX(${scrollY/(document.documentElement.scrollHeight-innerHeight)||0})`},{passive:true});
if(matchMedia('(pointer:fine)').matches){const g=document.querySelector('.glow');addEventListener('pointermove',e=>g.style.translate=`${e.clientX-260}px ${e.clientY-260}px`)}
$('.card').forEach(c=>c.onpointermove=e=>{const b=c.getBoundingClientRect();c.style.setProperty('--x',e.clientX-b.left+'px');c.style.setProperty('--y',e.clientY-b.top+'px')});

// Enquiry form -> email via FormSubmit, with a backup copy to /api/enquiry
const MAIL='tssmithagladius@gmail.com';
const form=document.querySelector('form'),status=form.querySelector('.status'),send=form.querySelector('button');
form.addEventListener('submit',async e=>{
  e.preventDefault();
  const data=Object.fromEntries(new FormData(form));
  if(data.company){form.reset();return} // spam trap
  send.disabled=true;status.textContent='Sending…';
  fetch('/api/enquiry',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams(data)}).catch(()=>{});
  delete data.company;
  try{
    const r=await fetch(`https://formsubmit.co/ajax/${MAIL}`,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({...data,_subject:`New enquiry from ${data.name}`,_template:'table'})});
    const out=await r.json();
    if(!r.ok||String(out.success)!=='true')throw 0;
    form.reset();status.textContent='Thank you. Your enquiry has been sent.';
  }catch{status.textContent=`Sorry, that did not send. Please email ${MAIL}.`}
  send.disabled=false;
});

if('IntersectionObserver' in window){
  document.documentElement.classList.add('js');
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.1});
  $('.r').forEach(el=>io.observe(el));
  const spy=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)$('a',nav).forEach(a=>a.classList.toggle('on',a.hash==='#'+e.target.id))}),{rootMargin:'-45% 0px -50%'});
  $('main section[id]').forEach(s=>spy.observe(s));
}
