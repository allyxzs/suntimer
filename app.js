'use strict';
const $ = id => document.getElementById(id);
let forecast, place, generation=0;
let elapsed=0, start=null;
function tick(){
  const seconds=Math.floor((elapsed+(start===null?0:Date.now()-start))/1000);
  $('clock').textContent=String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0');
}
$('play').onclick=()=>{if(start===null){start=Date.now();$('play').textContent='Pausar'}else{elapsed+=Date.now()-start;start=null;$('play').textContent='Continuar'}tick()};
$('reset').onclick=()=>{elapsed=0;start=null;$('play').textContent='Iniciar';tick()};
setInterval(tick,500);
$('skin').onchange=()=>{$('tip').textContent=['','Peles que queimam facilmente exigem atenção especial à exposição.','Mesmo uma exposição sem vermelhidão visível pode afetar a pele.','A proteção solar também importa para quem raramente queima.'][$('skin').selectedIndex]};
async function json(url,params){
  const response=await fetch(url+'?'+new URLSearchParams(params),{signal:AbortSignal.timeout(15000)});
  if(!response.ok)throw Error();
  return response.json();
}
function clearView(){
  forecast=null;$('uvi').textContent='—';$('level').textContent='Sem previsão';$('where').textContent='';$('advice').textContent='';
  $('marker').hidden=true;$('hour').replaceChildren(new Option('Agora','now'));$('hour').disabled=true;
}
function render(){
  if(!forecast)return;
  const index=$('hour').value==='now'?forecast.hourly.time.findLastIndex(t=>t<=Date.now()/1000):Number($('hour').value);
  const uv=forecast.hourly.uv_index[index];
  if(!Number.isFinite(uv)||uv<0||($('hour').value==='now'&&Date.now()/1000-forecast.hourly.time[index]>=3600)){
    $('uvi').textContent='—';$('level').textContent='UV indisponível';$('marker').hidden=true;$('advice').textContent='';$('where').textContent=place;return;
  }
  const rounded=Math.round(uv);
  $('uvi').textContent=uv.toLocaleString('pt-BR',{maximumFractionDigits:1});
  $('level').textContent=rounded<3?'Baixo':rounded<6?'Moderado':rounded<8?'Alto':rounded<11?'Muito alto':'Extremo';
  $('marker').hidden=false;$('marker').style.left=Math.min(98,uv/11*98)+'%';
  $('where').textContent=place+' · estimativa de '+hourLabel(forecast.hourly.time[index]);
  $('advice').textContent=rounded>=3?'Procure sombra e use roupas de proteção, óculos e protetor solar nas áreas descobertas.':'A intensidade UV estimada é baixa neste horário.';
}
function hourLabel(t){return new Intl.DateTimeFormat('pt-BR',{timeZone:forecast.timezone,day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}).format(t*1000)}
async function load(lat,lon,name){
  const seq=++generation;clearView();$('places').replaceChildren();$('message').textContent='Consultando previsão…';
  try{
    const data=await json('https://api.open-meteo.com/v1/forecast',{latitude:lat,longitude:lon,hourly:'uv_index',timeformat:'unixtime',timezone:'auto',forecast_days:2});
    if(seq!==generation)return;
    if(!data.hourly?.time?.length||!Array.isArray(data.hourly.uv_index))throw Error();
    forecast=data;place=name;
    data.hourly.time.forEach((t,i)=>{if(t>Date.now()/1000)$('hour').add(new Option(hourLabel(t),String(i)))});
    $('hour').disabled=false;$('message').textContent='';render();
  }catch{if(seq===generation){clearView();$('message').textContent='Previsão indisponível. Confira a conexão e tente novamente.'}}
}
$('hour').onchange=render;
setInterval(()=>{if(forecast&&$('hour').value==='now')render()},60000);
$('search').onsubmit=async e=>{
  e.preventDefault();const seq=++generation;clearView();$('places').replaceChildren();$('message').textContent='Buscando cidades…';
  try{
    const data=await json('https://geocoding-api.open-meteo.com/v1/search',{name:$('city').value.trim(),count:5,language:'pt'});
    if(seq!==generation)return;
    $('message').textContent=data.results?.length?'Selecione a cidade desejada.':'Cidade não encontrada.';
    for(const p of data.results||[]){const b=document.createElement('button');b.textContent=[p.name,p.admin1,p.country].filter(Boolean).join(', ');b.onclick=()=>load(p.latitude,p.longitude,b.textContent);$('places').append(b)}
  }catch{if(seq===generation)$('message').textContent='Busca indisponível. Tente novamente.'}
};
$('gps').onclick=()=>{
  const seq=++generation;clearView();$('places').replaceChildren();$('message').textContent='Obtendo localização…';
  const fail=()=>{if(seq===generation)$('message').textContent='Localização indisponível. Busque pela cidade.'};
  if(!navigator.geolocation)return fail();
  navigator.geolocation.getCurrentPosition(p=>{if(seq===generation)load(p.coords.latitude.toFixed(2),p.coords.longitude.toFixed(2),'Sua localização')},fail,{timeout:12000});
};
