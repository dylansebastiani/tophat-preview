{
// Lead capture + tracking. Every form and call click carries the page, service and city.
const B=document.body.dataset, WEBHOOK=B.webhook||'';
const ss={get:k=>{try{return sessionStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{sessionStorage.setItem(k,v)}catch(e){}}};
window.dataLayer=window.dataLayer||[];
const track=(event,extra)=>window.dataLayer.push(Object.assign({event,page_path:location.pathname,service:B.service||'',city:B.city||''},extra||{}));

// Keep ad/click IDs for the whole visit so the lead is credited to the right source
const qp=new URLSearchParams(location.search);
['utm_source','utm_medium','utm_campaign','utm_term','utm_content','gclid'].forEach(k=>{if(qp.get(k))ss.set(k,qp.get(k))});

document.addEventListener('click',e=>{
  const t=e.target.closest('a[href^="tel:"]');if(t)track('call_click',{location:t.dataset.loc||'page'});
  const g=e.target.closest('[data-go=form]');if(g){const f=document.querySelector('.form');if(f){e.preventDefault();f.scrollIntoView({behavior:'smooth',block:'center'});setTimeout(()=>f.querySelector('button,input').focus(),400)}}
});

document.querySelectorAll('form.form').forEach(f=>{
  if(!f.querySelector('.nx'))return;
  const q=s=>f.querySelector(s),qa=s=>f.querySelectorAll(s);
  qa('.chips').forEach(c=>c.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;c.querySelectorAll('button').forEach(x=>x.classList.remove('on'));b.classList.add('on')}));
  q('.nx').addEventListener('click',()=>{const e=q('.s1 .err');
    if(!q('[name=project]').value){e.textContent='Pick a project type.';return}
    if(!q('.ins .on')){e.textContent='Is this an insurance claim? Pick yes, no or not sure.';return}
    if(q('[name=location]').value.trim().length<3){e.textContent='Enter your city or ZIP code.';return}
    e.textContent='';q('.s1').hidden=true;q('.s2').hidden=false;qa('.steps i')[1].classList.add('on');q('[name=name]').focus();track('form_step2')});
  f.addEventListener('submit',async ev=>{ev.preventDefault();const e=q('.s2 .err');
    const name=q('[name=name]').value.trim(),phone=q('[name=phone]').value.replace(/\D/g,'');
    if(!name){e.textContent='Enter your name.';return}if(phone.length<10){e.textContent='Enter a 10-digit phone number.';return}
    const fd=new FormData(f);fd.set('insurance_claim',q('.ins .on').textContent);
    fd.set('page_path',location.pathname);fd.set('page_title',document.title);fd.set('service',B.service||'');fd.set('city',B.city||'');fd.set('referrer',document.referrer);
    ['utm_source','utm_medium','utm_campaign','utm_term','utm_content','gclid'].forEach(k=>fd.set(k,ss.get(k)||''));
    const btn=q('button[type=submit]');btn.disabled=true;btn.textContent='Sending...';
    if(WEBHOOK){try{const r=await fetch(WEBHOOK,{method:'POST',body:fd});if(!r.ok)throw 0}catch(x){btn.disabled=false;btn.textContent='Call me back';e.textContent='That did not go through. Please call us instead.';return}}
    track('lead_submit',{project:fd.get('project'),insurance_claim:fd.get('insurance_claim')});
    ss.set('lead_name',name);ss.set('lead_project',fd.get('project'));
    setTimeout(()=>{location.href=f.dataset.thanks},300)});
});

// Thank-you page personalisation
const ty=document.getElementById('tyh');if(ty&&ss.get('lead_name')){ty.textContent=`Thanks, ${ss.get('lead_name')}. Keep your phone close.`;const p=document.getElementById('typ');if(p&&ss.get('lead_project'))p.textContent=`One of our agents will reach out shortly about your ${ss.get('lead_project').toLowerCase()} project.`}
}
