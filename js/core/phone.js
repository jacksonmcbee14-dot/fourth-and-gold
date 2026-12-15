// 📱 Unified phone (spec 76/89): one compact panel with tabs that systems register into.
//   phoneTab(id,label,htmlFn)   phoneOpen(id?)
// Contacts (js/world/regulars.js) and the casino record (js/world/casinos.js) live here; more tabs can be added.
const PHONE={tabs:[],cur:null};
function phoneTab(id,label,html){ PHONE.tabs=PHONE.tabs.filter(t=>t.id!==id).concat([{id,label,html}]); }
function phoneOpen(id){ const t=PHONE.tabs.find(x=>x.id===(id||PHONE.cur))||PHONE.tabs[0]; if(!t) return; PHONE.cur=t.id;
  modal('<section class="resort-phone"><div class="phone-earpiece" aria-hidden="true"></div><div class="ph-signal"><b>4G</b><span>'+esc(t.label)+'</span><i aria-label="Signal"></i></div><div class="ph-tabs">'+PHONE.tabs.map(x=>'<button data-a="phoneTab" data-v="'+x.id+'" class="'+(x.id===t.id?'on':'')+'">'+esc(x.label)+'</button>').join('')+'</div><div class="ph-body">'+t.html()+'</div></section>');
  const current=document.querySelector('.resort-phone .ph-tabs .on');
  if(current)current.parentNode.scrollLeft=Math.max(0,current.offsetLeft-current.parentNode.clientWidth/2);
 }
ACT.phoneTab=el=>phoneOpen(el.dataset.v);
