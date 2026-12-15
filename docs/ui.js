'use strict';
const $ = id => document.getElementById(id);
const repo = $('github').href;
const esc = x => String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const icons = {
  menu:'M3 6h18M3 12h18M3 18h18', close:'M5 5l14 14M5 19L19 5',
  sun:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0',
  moon:'M20 15A9 9 0 0 1 9 3a9.2 9.2 0 1 0 11 12Z',
  github:'M9 22v-3.6c-4.5 1.3-4.5-2-6-2.5m12 6.1v-4a3.6 3.6 0 0 0-1-2.7c3.3-.4 6.8-1.6 6.8-7A5.5 5.5 0 0 0 19.3 5a5.3 5.3 0 0 0-.1-3.5S18 1.1 15.5 3a13 13 0 0 0-7 0C6 1.1 4.8 1.5 4.8 1.5A5.3 5.3 0 0 0 4.7 5a5.5 5.5 0 0 0-1.5 3.3c0 5.4 3.5 6.6 6.8 7A3.6 3.6 0 0 0 9 18.4',
  external:'M6 18 18 6M7 6h11v11', left:'M15 6l-6 6 6 6', right:'M9 6l6 6-6 6',
  book:'M12 6Q7 3 2 4v15q5-1 10 2 5-3 10-2V4q-5-1-10 2v15',
  folder:'M2 6Q2 4 4 4h6l2 3h8q2 0 2 2v9q0 2-2 2H4q-2 0-2-2Z',
  network:'M9 2h6v6H9zM2 16h6v6H2zM16 16h6v6h-6zM12 8v4M5 16v-4h14v4',
  db:'M3 6a9 3.6 0 1 0 18 0 9 3.6 0 1 0-18 0M3 6v12a9 3.6 0 0 0 18 0V6M3 12a9 3.6 0 0 0 18 0',
  window:'M2 4h20v16H2zM2 9h20M6 6.5h.1m3 0h.1',
  grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  calc:'M5 2h14v20H5zM8 6h8M8 11h.2m3.8 0h.2m3.8 0h.2M8 15h.2m3.8 0h.2m3.8 0v3M8 18h.2m3.8 0h.2',
  keyboard:'M2 5h20v14H2zM5 9h.2m3.3 0h.2m3.3 0h.2m3.3 0h.2m3.3 0h.2M5 12h.2m3.3 0h.2m3.3 0h.2m3.3 0h.2m3.3 0h.2M8 15h8',
  alert:'M10.5 4q1.5-2.5 3 0l8 14q1.5 2.5-1.5 2.5H4q-3 0-1.5-2.5zM12 9v5m0 3v.1',
  git:'M6 3v12m3 3a3 3 0 1 1-6 0 3 3 0 1 1 6 0M21 6a3 3 0 1 1-6 0 3 3 0 1 1 6 0M18 9q0 9-9 9',
  flag:'M5 22V4q4-3 8-1t8 0v11q-4 2-8 0t-8 1',
  play:'M6 4l13 8-13 8Z', pause:'M6 5h3v14H6zM15 5h3v14h-3z',
  prev:'M5 5v14M19 5 9 12l10 7Z',next:'M19 5v14M5 5l10 7-10 7Z',
  reset:'M3 4v6h6M3 10a9 9 0 1 1 2 8',
  copy:'M9 9h12v12H9zM5 15H3V3h12v2',check:'M3 12l6 6L21 5',
  file:'M5 2h9l5 5v15H5zM14 2v6h5M9 13h6M9 17h4',
  code:'M7 7l-5 5 5 5m10-10 5 5-5 5M14 4l-4 16',
  pulse:'M2 12h5l3-9 4 18 3-9h5',
  bulb:'M9 18c0-5-4-4-4-9a7 7 0 1 1 14 0c0 5-4 4-4 9zM10 22h4',
  zoom:'M17 17l5 5M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0M6 10h8m-4-4v8'
};
function icon(name,size=20){
  return `<svg aria-hidden="true" class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="${['play','pause'].includes(name)?'currentColor':'none'}"><path d="${icons[name]}"/></svg>`;
}
const button = (id,title,symbol) => `<button id="${id}" aria-label="${title}" title="${title}">${icon(symbol)}</button>`;
const tag = (el,title) => { el.title=title; el.setAttribute('aria-label',title); };
function theme(mode) {
  document.documentElement.dataset.theme=mode;
  $('theme').innerHTML=icon(mode==='dark'?'sun':'moon',22);
  tag($('theme'), mode==='dark'?'Mode clair':'Mode sombre');
}
theme('dark');
try { theme(localStorage.getItem('rmi-theme')==='light'?'light':'dark'); } catch {}
$('theme').onclick=()=>{
  theme(document.documentElement.dataset.theme==='dark'?'light':'dark');
  try { localStorage.setItem('rmi-theme',document.documentElement.dataset.theme); } catch {}
};
$('github').innerHTML=icon('github',22)+'<span>GitHub</span>'+icon('external',16);
function drawer(open){
  $('sidebar').classList.toggle('open',open);
  $('menu').setAttribute('aria-expanded',open);
  $('menu').innerHTML=icon(open?'close':'menu');
  $('shade').hidden=!open;
  $('lesson').inert=open;
  if(open) $('sidebar').querySelector('[aria-current]').focus();
}
drawer(false);
$('menu').onclick=()=>drawer($('shade').hidden);
$('shade').onclick=()=>drawer(false);
matchMedia('(min-width: 901px)').onchange=()=>drawer(false);

// Java text is always escaped before syntax highlighting.
function highlight(line){
  const tokens=/("[^"]*"|'[^']*'|\/\/.*|\b(?:class|package|import|public|private|static|return|new|double|boolean|int|void|if|else|throws|throw|extends|implements|interface|for|continue|case|break|switch|try|catch|true|false|null)\b|\b\d+\b|\b[A-Z]\w*|\b\w+(?=\())/g;
  return line.split(tokens).map((t,i)=>{
    if(i%2===0)return esc(t);
    const kind=/^['"]/.test(t)?'str':t.startsWith('//')?'comment':/^\d/.test(t)?'num':/^[A-Z]/.test(t)?'type':line.includes(t+'(')?'fn':'kw';
    return `<span class="${kind}">${esc(t)}</span>`;
  }).join('');
}
function source(file,active,start,end){
  const lines=java[file], marks=[].concat(active);
  start=start||Math.max(1,marks[0]-2);
  end=end||Math.min(lines.length,marks.at(-1)+2);
  const excerpt=lines.slice(start-1,end);
  const inset=Math.min(...excerpt.filter(l=>l.trim()).map(l=>l.search(/\S/)));
  const block=excerpt.map((line,i)=>`<span class="line ${marks.includes(i+start)?'marked':''}" data-n="${i+start}">${highlight(line.slice(inset))}</span>`).join('');
  return `<div class="source"><div class="filehead">${icon('code',18)}${file}.java<button data-copy="${file},${start},${end}" title="Copier le code" aria-label="Copier le code">${icon('copy',17)}</button></div><pre dir="ltr" tabindex="0"><code>${block}</code></pre></div>`;
}
document.addEventListener('click',async e=>{
  const b=e.target.closest('[data-copy]');
  if(!b)return;
  const [file,start,end]=b.dataset.copy.split(',');
  const value=java[file].slice(start-1,end).join('\n');
  try { await navigator.clipboard.writeText(value); }
  catch {
    const temp=document.createElement('textarea');
    document.body.append(temp); temp.value=value; temp.select();
    const ok=document.execCommand('copy'); temp.remove(); b.focus();
    if(!ok){b.textContent='Copie refusée';return;}
  }
  b.innerHTML=icon('check',17); tag(b,'Copié');
  setTimeout(()=>{b.innerHTML=icon('copy',17);tag(b,'Copier le code');},1500);
});

const gui='InterfaceGraphique', impl='CalculatriceImpl', inf='CalculatriceInf';
const step=(title,description,...code)=>({title,description,code});
const note=(title,text)=>`<h2>${title}</h2><p>${text}</p>`;
const hint=text=>`<div class="hint">${icon('bulb',21)}<div>${text}</div></div>`;
let player;
function stop(){ player?.pause(); player=null; }
function lab(content,tools='',label='Simulation JavaScript'){
  $('workspace').innerHTML=`<section class="lab"><div class="bar"><strong>${icon('pulse')}${label}</strong>${tools}</div>
    <div class="stage">${content}</div>
    <div id="transport"></div></section><div id="detail"></div>`;
}
function explain(s,i){
  $('detail').innerHTML=`<div class="explanation" aria-live="polite"><div class="eyebrow">${i==null?'Dans le projet':'Étape '+String(i+1).padStart(2,'0')}</div><h2>${s.title}</h2><p>${s.description}</p></div>${source(...s.code)}`;
}
function timeline(steps,draw,delay=3500){
  stop();
  let pos=0, timer=null;
  $('transport').innerHTML=`<div class="track">${steps.map((s,i)=>`<button aria-label="Étape ${i+1} · ${esc(s.title)}" title="${esc(s.title)}"></button>`).join('')}</div>
    <div class="controls">${button('restart','Recommencer','reset')}<i></i>${button('prev','Précédent','prev')}${button('play','Lire','play')}${button('next','Suivant','next')}
    <span id="count"></span><select id="speed" aria-label="Vitesse de lecture"><option value=".5">0,5×</option><option value="1" selected>1×</option><option value="1.5">1,5×</option><option value="2">2×</option></select></div>`;
  const dots=[...document.querySelectorAll('.track button')],last=steps.length-1;
  function render(){
    dots.forEach((b,i)=>{b.classList.toggle('filled',i<=pos);b.setAttribute('aria-pressed',i===pos);});
    $('prev').disabled=pos===0; $('next').disabled=pos===last;
    $('count').textContent=`Étape ${pos+1} sur ${steps.length}`;
    draw(pos); explain(steps[pos],pos);
  }
  function pause(){
    clearTimeout(timer); timer=null;
    $('play').innerHTML=icon('play'); tag($('play'),'Lire');
    document.querySelector('.stage').classList.add('paused');
  }
  function go(i){
    pause();pos=Math.min(last,Math.max(0,i));render();
    document.querySelector('.stage').classList.remove('paused');
  }
  function play(){
    if(pos===last)go(0);
    document.querySelector('.stage').classList.remove('paused');
    $('play').innerHTML=icon('pause');tag($('play'),'Pause');
    timer=setTimeout(()=>{
      pos++;render();
      if(pos===last){
        pause(); document.querySelector('.stage').classList.remove('paused');
      } else play();
    },delay/Number($('speed').value));
  }
  dots.forEach((b,i)=>b.onclick=()=>go(i));
  $('speed').onchange=()=>{if(timer){pause();play();}};
  $('restart').onclick=()=>go(0);$('prev').onclick=()=>go(pos-1);$('next').onclick=()=>go(pos+1);
  $('play').onclick=()=>timer?pause():play();
  player={go,play,pause};
  go(0);
}
