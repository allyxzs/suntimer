'use strict';
const $ = id => document.getElementById(id);
const {uvLevel, needsProtection, markerPercent, barPercent, formatClock, currentIndex, normalizeQuery, restoreTimer} = window.SunTimer;
let forecast, place, generation=0;
let elapsed=0, start=null;
const store={
  get(key){try{return localStorage.getItem('suntimer:'+key)}catch{return null}},
  set(key,value){try{localStorage.setItem('suntimer:'+key,value)}catch{}},
  remove(key){try{localStorage.removeItem('suntimer:'+key)}catch{}}
};
function saveTimer(){store.set('timer',JSON.stringify({elapsed,start,touched:Date.now()}))}
function tick(){
  const seconds=(elapsed+(start===null?0:Date.now()-start))/1000;
  $('clock').textContent=formatClock(seconds);
}
$('play').onclick=()=>{if(start===null){start=Date.now();$('play').textContent='Pausar'}else{elapsed+=Date.now()-start;start=null;$('play').textContent='Continuar'}saveTimer();tick()};
$('reset').onclick=()=>{elapsed=0;start=null;$('play').textContent='Iniciar';saveTimer();tick()};
setInterval(tick,500);
const skinTips=['','Peles que queimam facilmente exigem atenção especial à exposição.','Mesmo uma exposição sem vermelhidão visível pode afetar a pele.','A proteção solar também importa para quem raramente queima.'];
function applySkin(){$('tip').textContent=skinTips[$('skin').selectedIndex]||''}
$('skin').onchange=()=>{applySkin();store.set('skin',String($('skin').selectedIndex))};
async function json(url,params){
  const response=await fetch(url+'?'+new URLSearchParams(params),{signal:AbortSignal.timeout(15000)});
  if(!response.ok)throw Error();
  return response.json();
}
function clearView(){
  forecast=null;$('uvi').textContent='—';$('level').textContent='Sem previsão';$('where').textContent='';$('advice').textContent='';$('daily').textContent='';
  $('marker').hidden=true;$('hour').replaceChildren(new Option('Agora','now'));$('hour').disabled=true;
  $('chart').replaceChildren();
}
function timeLabel(t){return new Intl.DateTimeFormat('pt-BR',{timeZone:forecast.timezone,hour:'2-digit',minute:'2-digit'}).format(t*1000)}
function hourLabel(t){return new Intl.DateTimeFormat('pt-BR',{timeZone:forecast.timezone,day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}).format(t*1000)}
function renderDaily(){
  const d=forecast.daily;
  if(!d||!Array.isArray(d.time)||!Array.isArray(d.uv_index_max)||!Array.isArray(d.sunrise)||!Array.isArray(d.sunset))return;
  const max=d.uv_index_max[0];
  if(!Number.isFinite(max)||!Number.isFinite(d.sunrise[0])||!Number.isFinite(d.sunset[0]))return;
  const day=new Intl.DateTimeFormat('pt-BR',{timeZone:forecast.timezone,day:'2-digit',month:'2-digit'}).format(d.time[0]*1000);
  $('daily').textContent='Máxima de '+day+': UV '+max.toLocaleString('pt-BR',{maximumFractionDigits:1})+' ('+uvLevel(max).toLowerCase()+') · nascer do sol '+timeLabel(d.sunrise[0])+' · pôr do sol '+timeLabel(d.sunset[0])+' (horário local)';
}
function renderChart(){
  const chart=$('chart');chart.replaceChildren();
  const nowIndex=currentIndex(forecast.hourly.time,Date.now()/1000);
  const from=Math.max(0,nowIndex);
  forecast.hourly.time.slice(from,from+12).forEach((t,k)=>{
    const i=from+k,uv=forecast.hourly.uv_index[i];
    const b=document.createElement('button');b.type='button';b.className='bar';b.dataset.index=String(i);
    b.setAttribute('aria-label',hourLabel(t)+': UV '+(Number.isFinite(uv)?uv.toLocaleString('pt-BR',{maximumFractionDigits:1}):'indisponível'));
    const fill=document.createElement('i');fill.style.height=barPercent(uv)+'%';
    fill.dataset.level=uvLevel(uv)||'';
    const label=document.createElement('small');label.textContent=timeLabel(t).slice(0,2)+'h';
    b.append(fill,label);
    b.onclick=()=>{$('hour').value=i===nowIndex?'now':String(i);render()};
    chart.append(b);
  });
}
function render(){
  if(!forecast)return;
  const index=$('hour').value==='now'?currentIndex(forecast.hourly.time,Date.now()/1000):Number($('hour').value);
  for(const b of $('chart').children)b.classList.toggle('selected',Number(b.dataset.index)===index);
  const uv=forecast.hourly.uv_index[index];
  if(!Number.isFinite(uv)||uv<0||($('hour').value==='now'&&(index<0||Date.now()/1000-forecast.hourly.time[index]>=3600))){
    $('uvi').textContent='—';$('level').textContent='UV indisponível';$('marker').hidden=true;$('advice').textContent='';$('where').textContent=place;return;
  }
  $('uvi').textContent=uv.toLocaleString('pt-BR',{maximumFractionDigits:1});
  $('level').textContent=uvLevel(uv);
  $('marker').hidden=false;$('marker').style.left=markerPercent(uv)+'%';
  $('where').textContent=place+' · estimativa de '+hourLabel(forecast.hourly.time[index]);
  $('advice').textContent=needsProtection(uv)?'Procure sombra e use roupas de proteção, óculos e protetor solar nas áreas descobertas.':'A intensidade UV estimada é baixa neste horário.';
}
async function load(lat,lon,name,remember=false){
  const seq=++generation;clearView();$('places').replaceChildren();$('message').textContent='Consultando previsão…';
  try{
    const data=await json('https://api.open-meteo.com/v1/forecast',{latitude:lat,longitude:lon,hourly:'uv_index',daily:'uv_index_max,sunrise,sunset',timeformat:'unixtime',timezone:'auto',forecast_days:2});
    if(seq!==generation)return;
    if(!data.hourly?.time?.length||!Array.isArray(data.hourly.uv_index))throw Error();
    forecast=data;place=name;
    data.hourly.time.forEach((t,i)=>{if(t>Date.now()/1000)$('hour').add(new Option(hourLabel(t),String(i)))});
    $('hour').disabled=false;$('message').textContent='';
    if(remember)store.set('place',JSON.stringify({lat,lon,name}));
    renderDaily();renderChart();render();
  }catch{if(seq===generation){clearView();$('message').textContent='Previsão indisponível. Confira a conexão e tente novamente.'}}
}
$('hour').onchange=render;
setInterval(()=>{if(forecast&&$('hour').value==='now')render()},60000);
$('search').onsubmit=async e=>{
  e.preventDefault();
  const query=normalizeQuery($('city').value);
  if(!query){$('message').textContent='Digite pelo menos 2 letras do nome da cidade.';$('city').focus();return}
  const seq=++generation;clearView();$('places').replaceChildren();$('message').textContent='Buscando cidades…';
  try{
    const data=await json('https://geocoding-api.open-meteo.com/v1/search',{name:query,count:5,language:'pt'});
    if(seq!==generation)return;
    $('message').textContent=data.results?.length?'Selecione a cidade desejada.':'Cidade não encontrada.';
    for(const p of data.results||[]){const b=document.createElement('button');b.textContent=[p.name,p.admin1,p.country].filter(Boolean).join(', ');b.onclick=()=>load(p.latitude,p.longitude,b.textContent,true);$('places').append(b)}
  }catch{if(seq===generation)$('message').textContent='Busca indisponível. Tente novamente.'}
};
$('gps').onclick=()=>{
  const seq=++generation;clearView();$('places').replaceChildren();$('message').textContent='Obtendo localização…';
  const fail=()=>{if(seq===generation)$('message').textContent='Localização indisponível. Busque pela cidade.'};
  if(!navigator.geolocation)return fail();
  navigator.geolocation.getCurrentPosition(p=>{if(seq===generation)load(p.coords.latitude.toFixed(2),p.coords.longitude.toFixed(2),'Sua localização')},fail,{timeout:12000});
};
// Restaura preferências: perfil de pele, cronômetro recente e última cidade buscada
// (a localização do GPS nunca é salva).
(function restore(){
  const skin=Number(store.get('skin'));
  if(skin>=1&&skin<=3){$('skin').selectedIndex=skin;applySkin()}
  try{
    const timer=restoreTimer(JSON.parse(store.get('timer')||'null'),Date.now());
    if(timer){elapsed=timer.elapsed;start=timer.start;$('play').textContent=start===null?(elapsed>0?'Continuar':'Iniciar'):'Pausar'}
  }catch{store.remove('timer')}
  tick();
  try{
    const saved=JSON.parse(store.get('place')||'null');
    if(saved&&Number.isFinite(saved.lat)&&Number.isFinite(saved.lon)&&saved.name)load(saved.lat,saved.lon,saved.name,true);
  }catch{store.remove('place')}
})();
