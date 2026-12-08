/* SPORTIVRA events administration: schedules the seeded event and egg catalog. */
(()=>{'use strict';
 const el=(tag,text)=>{const n=document.createElement(tag);if(text!=null)n.textContent=String(text);return n};
 const btn=(label,fn)=>{const b=el('button',label);b.type='button';b.addEventListener('click',fn);return b};
 const local=v=>{if(!v)return '';const d=new Date(v);return Number.isNaN(d.getTime())?'':new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,16)};
 async function open(){
  const client=(typeof db!=='undefined'&&db)||window.supabase?.createClient?.(window.SPORTIVRA_CONFIG?.supabaseUrl,window.SPORTIVRA_CONFIG?.supabasePublishableKey);
  if(!client){alert('Brak połączenia z Supabase.');return}
  if(document.getElementById('fz27-admin-events'))return;
  const root=el('section');root.id='fz27-admin-events';Object.assign(root.style,{position:'fixed',inset:'0',zIndex:'100050',overflow:'auto',background:'#07101d',color:'#f5f8ff',padding:'20px'});
  const box=el('div');box.style.cssText='max-width:900px;margin:auto';
  const status=el('p','Ładowanie gotowych szablonów…'),form=el('form'),list=el('div');
  box.append(btn('✕ Zamknij',()=>root.remove()),el('h1','🎪 Gotowe eventy i jajka czasowe'),el('p','Wybierz gotowy event. Wyjątkowe jajka, pety i dekoracje będą dostępne graczom tylko w zaplanowanym czasie.'),status,form,el('h2','Eventy z katalogu'),list);root.append(box);document.body.append(root);
  const l=(text,input)=>{const label=el('label',text);input.style.display='block';input.style.width='100%';input.style.margin='6px 0 14px';label.append(input);form.append(label);return input};
  const template=l('Gotowy szablon',el('select')),begin=l('Początek dostępności',el('input')),end=l('Koniec dostępności',el('input'));begin.type=end.type='datetime-local';begin.required=end.required=true;
  const save=el('button','⏱️ Ustaw termin i aktywuj');save.type='submit';save.className='primary';form.append(save,btn('Wyczyść wybór',()=>{template.value='';begin.value='';end.value=''}));
  let rows=[];
  function state(row){const now=Date.now(),a=row.starts_at?Date.parse(row.starts_at):-Infinity,b=row.ends_at?Date.parse(row.ends_at):Infinity;return !row.enabled?'Wyłączony':a>now?'Zaplanowany':b<=now?'Zakończony':'Aktywny'}
  function pick(row){template.value=row.id;begin.value=local(row.starts_at);end.value=local(row.ends_at);form.scrollIntoView({behavior:'smooth',block:'start'})}
  function draw(){list.replaceChildren();for(const row of rows){const c=el('article');c.className='card';const pets=Array.isArray(row.content?.pets)?row.content.pets.length:0,eggs=Array.isArray(row.content?.eggs)?row.content.eggs.length:0;c.append(el('h3',row.title),el('p',`${state(row)} · ${eggs} jajka · ${pets} wyjątkowych petów`),el('p',`${row.starts_at?new Date(row.starts_at).toLocaleString('pl-PL'):'bez początku'} — ${row.ends_at?new Date(row.ends_at).toLocaleString('pl-PL'):'bez końca'}`),btn('Zmień termin',()=>pick(row)),btn('Wyłącz teraz',async()=>{if(!confirm('Wyłączyć event „'+row.title+'” i schować jego sklep?'))return;await setEvent(row,false,null,null)}));list.append(c)}if(!rows.length)list.append(el('p','Brak eventów w katalogu. Zastosuj SQL 09 oraz SQL 56.'))}
  async function load(){status.textContent='Wczytywanie katalogu…';const r=await client.from('fz26_event_catalog').select('id,title,enabled,starts_at,ends_at,content').order('title');if(r.error)throw r.error;rows=r.data||[];const selected=template.value;template.replaceChildren();const blank=el('option','— Wybierz event —');blank.value='';template.append(blank);for(const row of rows){const option=el('option',row.title);option.value=row.id;template.append(option)}template.value=selected;draw();status.textContent=rows.length?`Gotowe: ${rows.length} gotowych szablonów. SQL 56 dodaje Mikołajki i Grand Prix F1.`:'Katalog eventów jest pusty.'}
  async function setEvent(row,enabled,start,endAt){status.textContent='Zapisywanie harmonogramu…';try{const r=await client.rpc('fz26_admin_event_set',{p_event:row.id,p_enabled:enabled,p_start:start,p_end:endAt});if(r.error)throw r.error;await load();status.textContent=enabled?'✅ Event aktywuje się w ustawionym terminie.':'Event wyłączony.'}catch(err){status.textContent='Nie udało się zmienić eventu: '+(err.message||String(err))}}
  template.addEventListener('change',()=>{const row=rows.find(x=>x.id===template.value);if(row)pick(row)});
  form.addEventListener('submit',async e=>{e.preventDefault();const row=rows.find(x=>x.id===template.value);if(!row){status.textContent='Wybierz gotowy szablon.';return}if(!form.reportValidity())return;const start=new Date(begin.value),finish=new Date(end.value);if(!Number.isFinite(start.getTime())||!Number.isFinite(finish.getTime())||finish<=start){status.textContent='Koniec dostępności musi być po jej początku.';return}save.disabled=true;await setEvent(row,true,start.toISOString(),finish.toISOString());save.disabled=false});
  try{await load()}catch(err){status.textContent='Nie udało się wczytać eventów: '+(err.message||String(err))+' · wymagane SQL 09 oraz uprawnienia administratora.'}
 }
 window.SV27AdminEvents={open};
})();
