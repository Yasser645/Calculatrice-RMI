'use strict';
const methods={'+':'add','-':'sub','*':'mul','/':'div'};
const returns={'+':12,'-':15,'*':18,'/':25};
const calls={'+':263,'-':267,'*':271,'/':275};
function format(n){
  if(Object.is(n,-0))return '-0';
  if(!Number.isFinite(n)||!n)return String(n);
  if(Math.abs(n)>=1e7||Math.abs(n)<.001){
    const [digits,exponent]=n.toExponential().split('e');
    return (digits.includes('.')?digits:digits+'.0')+'E'+Number(exponent);
  }
  return String(n);
}
function operation(a,op,b,online=true){
  const error=!online || (op==='/' && b===0);
  const result=error?0:op==='+'?a+b:op==='-'?a-b:op==='*'?a*b:a/b;
  return {a,op,b,online,error,result:format(result),method:methods[op]};
}

// The diagram uses the same anchors for its SVG paths, labels and travelling packets.
const drawings={
  registry:`<ellipse cx="32" cy="14" rx="23" ry="9" fill="currentColor" fill-opacity=".24"/>
  <path d="M9 14v35a23 9 0 0 0 46 0V14M9 31a23 9 0 0 0 46 0" fill="currentColor" fill-opacity=".08"/>
  <path d="M17 29l3 1m-3 16 3 1"/>`,
  client:`<rect x="7" y="7" width="50" height="37" rx="4" fill="currentColor" fill-opacity=".1"/>
  <path d="M31 45v10m-13 1h28M25 19l-7 7 7 6m14-13 7 7-7 6M34 17l-5 17"/>`,
  server:`<g fill="currentColor" fill-opacity=".11"><rect x="6" y="7" width="52" height="21" rx="5"/><rect x="6" y="36" width="52" height="21" rx="5"/></g>
  <path d="M14 17.5h1m6 0h1m13 0h13M14 46h1m6 0h1m13 0h13"/>`
};
function node(kind,title,text,highlighted){
  return `<div class="node ${kind} ${highlighted?'lit':''}"><svg viewBox="0 0 64 64" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round">${drawings[kind]}</svg><div><strong>${title}</strong><small>${text}</small></div></div>`;
}
function network(data,phase='all',registryOnly=false){
  const {a,b,method,result,error,online}=data;
  const all=phase==='all', back=phase==='stub';
  const packet=(kind,active)=>active?`<i class="packet ${kind}"></i>`:'';
  const active=(...phases)=>all||phases.includes(phase);
  const path=(kind,d,color,on)=>`<path class="${kind} ${on?'on':''}" d="${d}" stroke="var(--${color})" marker-end="url(#${color})"/>`;
  const arg=`${method}(${format(a)}, ${format(b)})`;
  const output=error?'Exception':result;
  const published=!['create','export'].includes(phase);
  const sent=active('request','compute','response','display');
  const received=active('response','display');
  return `<div class="network ${registryOnly?'only':''}">
    <svg viewBox="0 0 1000 340" preserveAspectRatio="none" aria-hidden="true">
      <defs>${['purple','pink','amber','teal','red'].map(c=>`<marker id="${c}" viewBox="0 0 12 12" refX="10" refY="6" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0 12 6 0 12 3 6Z" fill="var(--${c})"/></marker>`).join('')}</defs>
      <g fill="none" stroke-width="2.4">
        ${path('dashed',back?'M410 124L220 209':'M220 209L410 124',back?'pink':'purple',active('lookup','stub'))}
        ${path('dashed','M780 209L590 124','purple',active('rebind'))}
        ${registryOnly?'':path('','M307 234H690','amber',active('request','compute'))+path('','M693 290H310',error&&received?'red':'teal',active('response','display'))}
      </g>
    </svg>
    ${packet('bind',active('rebind'))}${packet(back?'back':'lookup',active('lookup','stub'))}
    <span class="link lookup ${back?'pink':''}">${back?'Stub':'lookup()'}</span><span class="link bind">rebind()</span>
    ${registryOnly?'':`${packet('send',all)}${packet('return '+(error?'bad':''),all)}
      <span class="link send ${phase==='request'?'transmit':''} ${sent?'':'pending'}">${sent?arg:'Appel'}</span>
      <span class="link return ${phase==='response'?'transmit':''} ${received?'':'pending'} ${error&&received?'bad':''}">${received?output:'Retour'}</span>`}
    ${node('registry','Registry',!published?'1099 · vide':'1099 · ref',['create','rebind','lookup'].includes(phase))}
    ${node('client','Client',['create','export','rebind','lookup'].includes(phase)?'Client.java':'Stub RMI',['lookup','stub','request','display'].includes(phase))}
    ${node('server','Serveur',!online?'Hors ligne':phase==='create'?'Serveur.java':'CalculatriceImpl',['export','rebind','compute'].includes(phase))}
  </div>`;
}
function callSteps(data){
  const {a,b,op,method,online,error,result}=data;
  const line=calls[op];
  const steps=[
    step('Appel de calc.'+method+'()',`Le clic sur « = » lance le switch. Le Stub transmet les deux valeurs ${format(a)} et ${format(b)} au serveur, sans repasser par le Registry.`,gui,line,line-1,line+1)
  ];
  if(online)steps.push(error?
    step('Le serveur refuse zéro','La méthode div teste b avant la division. Elle lance une RemoteException avec le message « ERREUR ». Le serveur est pourtant disponible.',impl,22,20,25):
    step('Calcul sur le serveur',`Dans CalculatriceImpl, a vaut ${format(a)} et b vaut ${format(b)}. La méthode ${method} renvoie le double ${result}.`,impl,returns[op],returns[op]-(op==='/'?5:1),returns[op]+1));
  if(error)steps.push(
    step('RemoteException',online?'Le client reçoit une exception distante. Le bloc prévu pour ArithmeticException ne traite donc pas ce cas.':'Le Stub ne peut plus joindre l’objet distant. Le client entre dans le bloc catch de RemoteException.',gui,290,285,294),
    step('Le voyant passe au rouge','Le client affiche « Erreur de connexion », remet le résultat à 0 et appelle majConnexion(false). Un prochain calcul réussi remettra le voyant au vert.',gui,[292,293,294],290,295));
  else steps.push(
    step('Retour du résultat',`Le Stub rend la valeur ${result} au client. Swing écrit l’opération puis affiche le résultat dans un JLabel. Le calcul est terminé.`,gui,281,279,283),
    step('Affichage de '+result,'String.valueOf convertit le double en texte. formaterNombre retire uniquement le suffixe .0 puis le client confirme la connexion avec majConnexion(true).',gui,[382,383],380,386));
  return steps;
}
const registration=[
  step('Création du Registry','Serveur.main crée un annuaire dans la JVM du serveur. Le port 1099 sert à trouver le service. À ce stade, aucun nom n’est enregistré.','Serveur',9,7,11),
  step('Export de l’objet','new CalculatriceImpl() appelle super(). Le constructeur de UnicastRemoteObject rend cette instance accessible à distance. Le service existe avant de porter un nom.',impl,[6,9],6,10),
  step('Publication avec rebind()','Le serveur associe le nom ref à la référence de son objet. Si ref existe déjà, rebind remplace l’ancienne association. La console indique ensuite « Serveur en attente ».','Serveur',13,11,15),
  step('Recherche avec lookup()','Au démarrage, le client interroge le Registry de localhost sur le port 1099. Il demande le service nommé ref. Si cette recherche échoue, la fenêtre ne s’ouvre pas.','Client',8,6,10),
  step('Réception du Stub','Le client reçoit un représentant local de l’objet distant. Le cast en CalculatriceInf permet d’appeler ses méthodes. Le client passe ce Stub à la fenêtre Swing.','Client',[8,9],6,10)
];
const phases=['create','export','rebind','lookup','stub'];
function rmi(){
  lab('<div id="diagram"></div>',`<form id="operands">
    <input id="a" type="number" step="any" required aria-label="Premier nombre" value="12">
    <select id="op" aria-label="Opérateur"><option>+</option><option>-</option><option>*</option><option>/</option></select>
    <input id="b" type="number" step="any" required aria-label="Deuxième nombre" value="8">
    <button class="apply" title="Simuler cette opération" aria-label="Simuler cette opération">${icon('right',17)}</button></form>`);
  function build(e){
    e?.preventDefault();
    const data=operation($('a').valueAsNumber,$('op').value,$('b').valueAsNumber);
    const steps=[step('Deux JVM, un calcul',`Le client Swing recueille la saisie. Le Registry lui donne accès au service, puis le serveur exécute le calcul. Lancez la lecture pour suivre ${format(data.a)} ${data.op} ${format(data.b)} pas à pas.`,inf,6+Object.keys(methods).indexOf(data.op)+1,6,11),...registration,...callSteps(data)];
    const routes=['all',...phases,'request','compute','response','display'];
    timeline(steps,i=>{
      $('diagram').innerHTML=network(data,routes[i]);
      const jumps={registry:[1,'Créer le Registry'],client:[5,'Recevoir le Stub'],server:[7,'Exécuter la méthode'],lookup:[4,'Rechercher ref'],bind:[3,'Publier ref'],send:[6,'Appeler la méthode'],return:[8,'Voir la réponse']};
      for(const [kind,[index,label]] of Object.entries(jumps)){
        const item=$('diagram').querySelector('.node.'+kind+',.link.'+kind);
        item.setAttribute('role','button');item.tabIndex=0;
        item.title=label;item.setAttribute('aria-label',(item.querySelector('strong')?.textContent||item.textContent)+' · '+label);
        item.onclick=()=>{player.go(index);$('diagram').querySelector('.node.'+kind+',.link.'+kind).focus({preventScroll:true});};
        item.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();item.click();}};
      }
    });
    if(e?.type==='submit')player.play();
  }
  $('operands').onsubmit=build;
  $('operands').oninput=()=>{
    const valid=$('operands').checkValidity();
    $('transport').hidden=$('detail').hidden=!valid;
    if(valid)build();
    else {
      player.pause();
      $('diagram').innerHTML='<p class="padded" role="status">Saisissez deux nombres pour actualiser le trajet.</p>';
    }
  };
  build();
}
function registry(){
  lab('<div id="diagram"></div><div class="register" id="entry"></div>',`<div class="tabs"><button id="bind">rebind()</button><button id="lookup">lookup()</button></div>`);
  timeline(registration,i=>{
    $('diagram').innerHTML=network(operation(12,'+',8),phases[i],true);
    $('entry').innerHTML=`<code>localhost:1099</code><b>${i<2?'Annuaire vide':'ref → CalculatriceImpl'}</b><span>${i===4?'Stub reçu':i===3?'Recherche de ref':'Client en attente'}</span>`;
    $('bind').setAttribute('aria-pressed',i===2);$('lookup').setAttribute('aria-pressed',i>=3);
  });
  $('bind').onclick=()=>player.go(2);
  $('lookup').onclick=()=>player.go(3);
}

const keys=java[gui].slice(79,84).flatMap(row=>[...row.matchAll(/"([^"]*)"/g)].map(match=>match[1]));
function keypad(interactive=false){
  return `<div class="pad">${keys.map((k,i)=>k?`<${interactive?'button':'span'} data-index="${i}" class="key ${k==='0'?'wide':k==='='?'equals':methods[k]?'operator':''}">${k}</${interactive?'button':'span'}>`:'').join('')}</div>`;
}
function loops(){
  lab(`<div class="split"><div class="construction">${keypad()}<div id="built"></div></div><div><div class="variables" id="values"></div>
    <div class="matrix">${keys.map((k,i)=>`<button data-cell="${i}" title="touches[${Math.floor(i/4)}][${i%4}]">${k||'""'}</button>`).join('')}</div></div></div>`);
  const steps=keys.map((k,index)=>{
    const i=Math.floor(index/4),j=index%4;
    if(!k)return step('La case vide','continue passe directement à la colonne suivante. Java ne calcule ni x ni y pour cette case, déjà couverte par le zéro.',gui,[94,96],92,99);
    return step(`touches[${i}][${j}] → « ${k} »`,`${j===0?'La boucle externe fixe la ligne i. La colonne j repart de 0.':'La boucle interne avance sur la même ligne.'} ${k==='0'?'Le zéro mesure 156 px pour couvrir deux colonnes.':'setBounds place le bouton de 74 × 56 px.'} panel.add l’ajoute au panneau.`,gui,k==='0'?[118,120,123]:[114,115,123],114,123);
  });
  timeline(steps,n=>{
    const i=Math.floor(n/4), j=n%4;
    document.querySelectorAll('[data-index]').forEach(el=>{
      el.classList.toggle('future',+el.dataset.index>n);
      el.classList.toggle('current',+el.dataset.index===n);
    });
    document.querySelectorAll('[data-cell]').forEach((el,index)=>{
      el.setAttribute('aria-pressed',index===n);
      el.onclick=()=>player.go(index);
    });
    $('built').textContent=`${keys.slice(0,n+1).filter(Boolean).length} / 19 boutons créés`;
    $('values').innerHTML=`<b>i = ${i}</b><b>j = ${j}</b><span>x = 20 + ${j} × 82</span><strong>${keys[n]?20+j*82+' px':'—'}</strong><span>y = 209 + ${i} × 66</span><strong>${keys[n]?209+i*66+' px':'—'}</strong>`;
  },1800);
}
function swing(){
  const layers=[
    ['JFrame','InterfaceGraphique hérite de JFrame. Le constructeur reçoit le Stub calc et prépare une fenêtre de taille fixe.',[24,25],22,27],
    ['JPanel · panel','Le panneau principal mesure 360 × 590 px. Avec setLayout(null), chaque composant a besoin de coordonnées explicites.',[30,31],29,32],
    ['JLabel · titre','Le titre se place dans panel à 20 px du bord gauche et 20 px du haut.',[35,39],34,39],
    ['JPanel · ecran','Le panneau ecran dessine un rectangle arrondi grâce à paintComponent. Il regroupe les deux textes de l’écran.',[51],48,53],
    ['JLabel · operation et resultat','Les deux labels sont alignés à droite. Le premier montre l’expression et le second affiche le nombre.',[72,73,75],67,75],
    ['JButton · 19 touches','Chaque passage utile des deux boucles ajoute un bouton au panneau principal, en dehors de l’écran.',336,332,338],
    ['JLabel · voyant et etatServeur','Les deux derniers labels indiquent l’état connu du serveur. pack ajuste la fenêtre au contenu, puis setVisible la rend visible.',[350,351,353,356],350,356]
  ];
  lab(`<div class="split"><div class="mini" aria-hidden="true"><div>Calculatrice RMI</div><div class="display"><div>18 + 5 =<br><b>23</b></div></div>${keypad()}<small>● Serveur connecté</small></div><div class="hierarchy">${layers.map(([name],i)=>`<button style="--indent:${[0,1,2,2,3,2,2][i]}">${icon('window',16)}${name}</button>`).join('')}</div></div>`);
  const mini=document.querySelector('.mini'), parts=[mini,mini,mini.firstChild,mini.children[1],mini.children[1].firstChild,mini.children[2],mini.lastChild];
  timeline(layers.map(([title,text,...range])=>step(title,text,gui,...range)),i=>{
    document.querySelectorAll('.hierarchy button').forEach((b,j)=>{b.onclick=()=>player.go(j);b.setAttribute('aria-pressed',j===i);});
    mini.querySelectorAll('*').forEach(el=>el.classList.remove('current'));
    mini.classList.remove('current');parts[i].classList.add('current');
  });
}

const keyNames={Enter:'=',Escape:'AC',Backspace:'Effacer',b:'±',B:'±'};
function actionFor(k){return Object.hasOwn(keyNames,k)?keyNames[k]:keys.includes(k)&&k!=='±'?k:null;}
function keyboard(k='7',autoplay=false){
  const actions=['7','9','+','/','.','Enter','=','Escape','Backspace','b','a'];
  const names={Escape:'Échap',Backspace:'Retour',Enter:'Entrée'};
  stop();
  lab(`<div class="keyLab"><div class="keyChoice">${actions.map(a=>`<button data-key="${a}" aria-pressed="${a===k}">${names[a]||a.toUpperCase()}</button>`).join('')}</div><div class="flow"></div></div>`);
  const action=actionFor(k),key=esc(names[k]||k.toUpperCase());
  const line=({Enter:320,'=':321,Escape:307,Backspace:312,b:316,B:316})[k]||325;
  const effect=action==='='?'Si un opérateur est en mémoire, le client lance le calcul distant.':action==='AC'?'Le client réinitialise la saisie.':action==='Effacer'?'Le client retire le dernier caractère.':action==='±'?'Le signe change si la valeur est différente de 0.':methods[action]?'Si aucun opérateur n’est en attente, le client mémorise le nombre et l’opérateur.':action==='.'?'Le client ajoute un point si le nombre n’en contient pas.':'Le test matches("[0-9]") reconnaît ce chiffre et met à jour l’écran.';
  const listener=({'=':250,AC:175,Effacer:199,'±':220,'.':184})[action]||(methods[action]?234:155);
  const steps=[
    step('Touche physique · '+key,'Quand la fenêtre a le focus, Swing cherche la touche dans la table du panneau. Les associations sont préparées à la création des boutons.',gui,304,303,307),
    step('KeyStroke',!action?'Aucun bouton n’a enregistré cette touche.':line===325?`Lors de la configuration, charAt(0) extrait le caractère « ${key} » du texte. KeyStroke le représente pour Swing.`:'Le projet prévoit une association explicite pour cette touche. Entrée et le caractère = mènent au même bouton.',gui,action?line:304),
    step(action?'InputMap':'Touche ignorée',action?`La table associe la touche au nom « ${action} ». Ce nom est la valeur de texte pour le bouton correspondant.`:'Aucune action ne correspond à cette touche. L’écran est un JLabel, donc aucun caractère ne s’y inscrit automatiquement.',gui,action?line:304)
  ];
  if(action)steps.push(
    step('ActionMap',`Avec le nom « ${action} », Swing retrouve l’AbstractAction enregistrée pour ce bouton et appelle actionPerformed.`,gui,[328,330],328,334),
    step('Un clic programmé','bouton.doClick() déclenche un clic sur la touche de la calculatrice. La souris et le clavier partagent ainsi le même traitement.',gui,332,328,334),
    step('ActionListener',effect,gui,listener,listener,listener+4));
  const nodes=[key,'KeyStroke','InputMap','ActionMap','doClick()','ActionListener'];
  timeline(steps,i=>{
    if(!document.querySelector('.flow').children.length)document.querySelector('.flow').innerHTML=nodes.map((name,j)=>`<button data-jump="${j}" ${j>=steps.length?'disabled':''} aria-pressed="${j===i}">${name}<small>${['Clavier','Touche',action||'Ignorée','Action','Clic','Traitement'][j]}</small></button>`).join('');
    document.querySelectorAll('[data-jump]').forEach(b=>{
      b.setAttribute('aria-pressed',+b.dataset.jump===i);
      b.onclick=()=>player.go(+b.dataset.jump);
    });
  },2400);
  document.querySelectorAll('[data-key]').forEach(b=>b.onclick=()=>{
    keyboard(b.dataset.key,true);
    document.querySelector('[data-key="'+b.dataset.key+'"]').focus({preventScroll:true});
  });
  if(autoplay)player.play();
}
function initial(){
  return {value:'0',expression:'',first:0,op:'',fresh:false,green:true};
}
// Match InterfaceGraphique's one-operation state machine, including the red
// indicator after a division by zero and unchanged status on AC.
function press(state,k,online){
  let s=state,call=null;
  if(/^\d$/.test(k)||k==='.'){
    if(s.fresh){s.value='0';s.expression='';s.fresh=false;}
    if(k==='.'){if(!s.value.includes('.'))s.value+='.';}
    else s.value=s.value==='0'?k:s.value+k;
  }else if(k==='AC')Object.assign(s,initial(),{green:s.green});
  else if(k==='Effacer'){
    s.value=s.value.length>1&&s.value!=='-0'?s.value.slice(0,-1):'0';
    if(s.value==='-')s.value='0';
  }else if(k==='±'){
    if(s.value.startsWith('-'))s.value=s.value.slice(1);
    else if(s.value!=='0')s.value='-'+s.value;
  }else if(methods[k]&&!s.op){
    s.first=Number(s.value);s.op=k;s.expression=s.value+' '+k;s.value='0';s.fresh=false;
  }else if(k==='='&&s.op){
    call=operation(s.first,s.op,Number(s.value),online);
    s.value=call.result;s.green=!call.error;
    s.expression=call.error?'Erreur de connexion':`${format(s.first)} ${s.op} ${format(call.b)} =`;
    s.op='';s.fresh=true;
  }
  return call;
}
const localAction={
  AC:['Remise à zéro','Le client vide les variables de saisie. Le voyant conserve son état.',[177,178,179,180,181],175,182],
  Effacer:['Dernier caractère','substring retire le dernier caractère. Si seul le signe reste, le nombre redevient 0.',205,201,210],
  '±':['Changement de signe','Le client retire le signe initial ou ajoute un signe moins à une valeur différente de 0.',225,223,231],
  '.':['Séparateur décimal','contains empêche un second point dans le même nombre.',194,194,197],
  '=':['Pas de calcul','Sans opérateur en mémoire, le test échoue. Aucun appel ne part.',250,250,253]
};
let calculatorKey;
function calculator(){
  let state=initial(),online=true;
  lab(`<div class="split interactive"><div class="mini"><div>Calculatrice RMI</div><div class="display" aria-live="polite"><small id="expression"></small><b id="number"></b></div>${keypad(true)}<small id="indicator"></small></div>
  <div class="watch"><h3>État du client</h3><dl id="state"></dl><div id="trace"></div></div></div>`,
  '<button id="power" role="switch" aria-checked="true">Serveur actif</button>');
  function show(s,call){
    stop();
    $('transport').innerHTML='';
    $('number').textContent=state.value;
    $('number').scrollLeft=$('number').scrollWidth;
    $('expression').textContent=state.expression;
    $('indicator').textContent=state.green?'● Serveur connecté':'● Serveur déconnecté';
    $('indicator').classList.toggle('bad',!state.green);
    $('state').innerHTML=`<dt>premierNombre</dt><dd>${format(state.first)}</dd><dt>operateur</dt><dd>"${state.op}"</dd><dt>nouveauNombre</dt><dd>${state.fresh}</dd>`;
    if(!call){
      $('trace').innerHTML='<p>'+s.title+'</p><small>'+(online?'Saisie locale · aucun appel en cours':'Serveur arrêté · le prochain appel échouera')+'</small>';
      explain(s);return;
    }
    const steps=callSteps(call);
    timeline(steps,i=>{
      $('trace').innerHTML=`<div class="miniRoute"><b>Client</b><b>Serveur</b></div>
        <div class="outgoing">→ ${call.method}(${format(call.a)}, ${format(call.b)})</div>
        <div class="incoming ${call.error?'bad':''}">← ${call.error?'RemoteException':call.result}</div><p>${steps[i].title}</p>`;
      $('trace').dataset.phase=i===0?'sent':i<steps.length-2?'computing':i===steps.length-2?'received':'';
    },2100);
    player.play();
  }
  calculatorKey=k=>{
    const prior=state.op;
    const call=press(state,k,online);
    const info=localAction[k]||(methods[k]?['Choix de l’opérateur',prior?'Un opérateur est déjà en attente. Le nouveau choix est ignoré.':'Double.parseDouble convertit le texte de l’écran en nombre. La deuxième saisie commence à zéro.',prior?238:[241,242],238,247]:
      ['Saisie locale','Le listener reconnaît un chiffre et remplace le zéro initial ou complète le nombre. Aucun appel RMI ne part.',[165,167,171],165,172]);
    const [title,text,...range]=info;
    show(step(title,text,gui,...range),call);
    const key=document.querySelector(`[data-index="${keys.indexOf(k)}"]`);
    if(key&&!matchMedia('(prefers-reduced-motion: reduce)').matches)key.animate([{background:'#438aff'},{}],{duration:260});
  };
  document.querySelectorAll('[data-index]').forEach(b=>b.onclick=()=>calculatorKey(keys[b.dataset.index]));
  $('power').onclick=()=>{
    online=!online;
    $('power').setAttribute('aria-checked',online);
    $('power').textContent=online?'Serveur actif':'Serveur arrêté';
    show(step('Serveur '+(online?'disponible':'arrêté'),'Le voyant décrit le dernier appel. Essayez un calcul pour le mettre à jour.',gui,364,362,373));
  };
  show(step('Un clic, une action','Essayez 12 + 8 = avec les boutons ou le clavier. Observez les variables, puis la relecture de l’appel distant.',gui,153,152,156));
}
function exceptions(){
  const cases=['Arrêt du serveur','Division par zéro','Appel réussi','Échec du lookup'];
  lab(`<div id="diagram"></div><div class="register" id="status"></div>`,`<select id="scenario" aria-label="Scénario">${cases.map(c=>`<option>${c}</option>`).join('')}</select>`);
  function run(){
    const n=$('scenario').selectedIndex;
    const data=operation(5,'/',n===1?0:2,n!==0&&n!==3);
    const startup=n===3;
    const steps=startup?[
      step('Le serveur est absent','Le client commence par demander ref. Dans ce projet, le Registry est créé par Serveur.main. Sans serveur au démarrage, cet annuaire manque.','Client',8,6,10),
      step('Pas de fenêtre','La méthode main déclare throws Exception. L’échec du lookup interrompt le programme avant new InterfaceGraphique(calc). Aucun voyant ne peut apparaître.','Client',[6,8],5,10)
    ]:[step('Avant le clic sur =',n===0?'La fenêtre est déjà ouverte. On arrête le serveur après le lookup. Le voyant reste vert jusqu’au prochain appel.':'La fenêtre est ouverte et le serveur disponible. Suivez le traitement du clic sur =.',gui,250,250,255),...callSteps(data)];
    const routes=startup?['lookup','lookup']:['ready','request',...(data.online?['compute']:[]),'response','display'];
    timeline(steps,i=>{
      const end=i===steps.length-1;
      $('diagram').innerHTML=network(data,routes[i],startup);
      if(startup)document.querySelector('.registry small').textContent='Indisponible';
      $('status').innerHTML=startup?`<strong class="bad">${end?'Échec du lookup · aucune fenêtre':'Registry inaccessible'}</strong>`:
        `<code>5 / ${data.b}</code><b>${end?(data.error?'Erreur de connexion · 0':data.result):'En attente'}</b><span class="${end&&data.error?'bad':'ok'}">● Serveur ${end&&data.error?'déconnecté':'connecté'}</span>`;
    });
  }
  $('scenario').onchange=run;run();
}
