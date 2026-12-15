'use strict';
function introduction(){
  const steps=[
    step('Deux projets Eclipse','Créez Calculatrice_Client et Calculatrice_Serveur avec le même package Calculatrice dans src. Les configurations Eclipse du dépôt utilisent Java SE 26.',inf,1,1,6),
    step('Un contrat commun','Dans les deux projets, CalculatriceInf étend Remote. Ses quatre méthodes prennent deux double et renvoient un double. throws RemoteException oblige le code appelant à prévoir une défaillance distante.',inf,[6,7,8,9,10],3,11),
    step('Une implémentation côté serveur','CalculatriceImpl fournit le corps de chaque méthode. Son constructeur appelle super() pour exporter l’objet avec UnicastRemoteObject.',impl,[6,9,12],6,13),
    step('Le serveur publie le service','Lancez Serveur.java en premier. Il crée le Registry, construit l’objet et l’enregistre sous le nom ref. Laissez ce programme ouvert.','Serveur',[9,11,13],9,15),
    step('Le client ouvre Swing','Exécutez Client.java. Il récupère le Stub et le donne à InterfaceGraphique. Deux machines virtuelles Java (JVM) fonctionnent maintenant sur localhost.','Client',[8,9],5,11),
    step('Un premier calcul','Tapez 12 + 8 =. Le client appelle add sur la référence calc. Le serveur calcule 20, puis Swing affiche le résultat.',gui,263,259,264)
  ];
  lab('<div class="journey">'+steps.map((s,i)=>`<button>${icon(['folder','file','code','db','window','calc'][i],26)}${s.title}</button>`).join('')+'</div>','','Parcours du TP');
  timeline(steps,i=>document.querySelectorAll('.journey button').forEach((b,j)=>{
    b.onclick=()=>player.go(j);b.setAttribute('aria-pressed',j===i);
  }));
}
function structure(){
  const descriptions={
    Client:['Point d’entrée du client','Il récupère la référence et la transmet à Swing.',8],
    CalculatriceInf:['Contrat partagé','Les deux copies sont identiques. Le nom complet Calculatrice.CalculatriceInf doit être commun aux deux JVM.',6],
    InterfaceGraphique:['Fenêtre et saisie','Cette classe construit la vue, gère le clavier et déclenche les appels distants.',7],
    CalculatriceImpl:['Objet distant','Seul le serveur définit le corps des quatre opérations.',6],
    Serveur:['Point d’entrée du serveur','Il crée le Registry et publie le service sous le nom ref.',13]
  };
  const folder=(name,children,open=true)=>`<details ${open?'open':''}><summary>${icon('folder',17)}${name}</summary><div>${children}</div></details>`;
  const files=(side,list)=>folder('Calculatrice_'+side,folder('src/Calculatrice',list.map(f=>`<button data-file="${f}">${icon('file',15)}${f}.java</button>`).join('')));
  const tree=files('Client',['Client',inf,gui])+files('Serveur',['Serveur',inf,impl])
    +folder('docs',['index.html','lab.css','ui.js','course.js','simulations.js','sources.js','book.svg','screenshots/'].map(f=>`<div>${f}</div>`).join(''),false)
    +folder('screenshots','interface.png<br>calcul.png<br>deconnexion.png',false)
    +`<a href="${repo}#readme">README.md ${icon('external',15)}</a>`;
  lab(`<div class="explorer"><div class="tree">${tree}</div><div id="preview"></div></div>`,'','Fichiers du projet');
  const buttons=document.querySelectorAll('[data-file]');
  buttons.forEach(b=>b.onclick=()=>{
    buttons.forEach(el=>el.setAttribute('aria-pressed',b===el));
    const name=b.dataset.file,[title,desc,line]=descriptions[name];
    $('preview').innerHTML=`<h2>${title}</h2><p>${desc}</p>${source(name,line,1,java[name].length)}`;
  });
  buttons[0].click();
}
function historyPage(){
  const titles=['Création du projet','Interface distante','Implémentation des opérations','Serveur RMI','Création et test du client','Fenêtre et écran','Boutons et gestion des clics','Saisie et commandes','Intégration et test des opérations RMI','Indicateur de connexion','Design et formatage des résultats','README et captures d’écran','Saisie au clavier'];
  $('workspace').innerHTML=`<ol class="history">${commits.map(([hash,date,subject],i)=>`<li><a href="${repo}/commit/${hash}" title="${esc(subject)}" target="_blank" rel="noopener"><code>${hash.slice(0,7)}</code><b>${titles[i]}</b><time datetime="${date}">${date.slice(-2)} déc. 2026</time>${icon('external',17)}</a></li>`).join('')}</ol>`;
}
function gallery(){
  const captures=[['interface','Ouverture de la fenêtre'],['calcul','18 + 5 = 23'],['deconnexion','Erreur de connexion']];
  $('workspace').innerHTML=`<div class="gallery">${captures.map(([name,caption])=>`<button><img src="screenshots/${name}.png" alt="${caption}"><span>${icon('zoom',17)}${caption}</span></button>`).join('')}</div>
    <dialog id="zoom">${button('close','Fermer','close')}<img alt=""></dialog>`;
  document.querySelectorAll('.gallery button').forEach(b=>b.onclick=()=>{
    const img=$('zoom').querySelector('img');
    img.src=b.firstChild.src;img.alt=b.firstChild.alt;$('zoom').showModal();
  });
  $('zoom').onclick=()=>$('zoom').close();
}

const chapters=[
  ['intro','book','Introduction','La calculatrice RMI','Construisez une calculatrice dont la fenêtre et le calcul tournent dans deux programmes Java.',introduction,()=>note('Que fait RMI ?','RMI signifie Remote Method Invocation. Le client appelle une méthode presque comme si l’objet se trouvait dans sa propre JVM. Les arguments et la réponse doivent pourtant voyager entre les deux programmes.')+hint('Toutes les animations sont des simulations JavaScript. Pour lancer les deux programmes Java, suivez les instructions du <a href="#resultat">dernier chapitre</a>.')],
  ['structure','folder','Structure du projet','Structure du projet','Dépliez les dossiers et sélectionnez un fichier Java pour lire son code complet.',structure,()=>note('Pourquoi deux copies de l’interface ?','Chaque projet se compile séparément. Le client a besoin des signatures des méthodes, tandis que le serveur fournit aussi leur implémentation. Chaque dossier src contient donc le package Calculatrice, avec une majuscule.')+note('Les fichiers Eclipse','L’arbre se concentre sur les sources. Les fichiers .project, .classpath et .settings règlent la compilation et l’encodage UTF-8. Le fichier .gitignore exclut notamment bin/ et les fichiers .class.')],
  ['rmi','network','Communication RMI','Communication RMI','Suivez le trajet d’une opération entre le client, le Registry et le serveur, étape par étape.',rmi,()=>note('À quoi sert le Stub ?','C’est le représentant local de l’objet distant. Le client connaît les méthodes de CalculatriceInf. Quand il appelle calc.add, le Stub transmet les arguments au serveur et lui rapporte le résultat ou une exception.')+hint('Le Registry sert au démarrage. Une fois la référence obtenue, les calculs passent directement du client au serveur. Le port 1099 est celui de l’annuaire.')+note('Le contrat partagé','Chaque méthode déclare RemoteException car la communication peut échouer. Modifiez les deux nombres ou l’opérateur, puis lancez la lecture. Cliquez sur un élément du schéma pour rejoindre son étape.')+source(inf,6,3,11)],
  ['registry','db','Registry RMI','Le Registry RMI','Observez le contenu de l’annuaire avant et après la publication du service.',registry,()=>note('Lire rmi://localhost:1099/ref','rmi désigne le protocole. localhost indique la machine locale. 1099 est le port de l’annuaire et ref le nom sous lequel le serveur publie la référence.')+hint('rebind écrit ou remplace une entrée. lookup consulte cette entrée. Le client conserve le Stub dans calc et ne copie jamais CalculatriceImpl.')],
  ['swing','window','Interface Swing','La fenêtre Swing','Sélectionnez un composant pour le repérer dans la fenêtre et retrouver sa création en Java.',swing,()=>note('Du dessin au composant','À partir de la <a href="https://www.figma.com/design/KNYECHNizT2ZDHtXS3KeDU/Calculatrice-RMI?node-id=0-1">maquette Figma</a>, le projet définit les positions en pixels avec setBounds(x, y, largeur, hauteur). Les coordonnées sont relatives au conteneur parent. Graphics2D active l’anticrénelage et fillRoundRect dessine les coins arrondis.')+source(gui,[49,51],44,55)],
  ['boucles','grid','Boucles imbriquées','Construire les boutons','Parcourez les 20 cases du tableau ou choisissez une case pour observer sa position dans la grille.',loops,()=>note('Deux indices pour une touche','Le tableau String[][] contient cinq lignes de quatre chaînes. La boucle externe parcourt les lignes avec i, de 0 à 4. La boucle interne parcourt les colonnes avec j, de 0 à 3.')+source(gui,[87,89,92],78,99)+hint('Pour la touche 5, i vaut 2 et j vaut 1. Son coin supérieur gauche se trouve en (102, 341). Le pas horizontal inclut 8 px entre deux boutons et le pas vertical 10 px.')],
  ['calculatrice','calc','Calculatrice','La calculatrice interactive','Utilisez les touches ou votre clavier. Après « = », rejouez l’appel distant ou coupez le serveur simulé.',calculator,()=>note('Le rôle de l’ActionListener','Le clic déclenche le listener du bouton. Les chiffres, le signe, le point et la suppression restent locaux. Le premier opérateur mémorise le nombre. Seul « = » avec un opérateur en attente déclenche le switch et l’appel RMI.')+source(gui,[263,267,271,275],257,277)+hint('Une seule opération est traitée à la fois. Après le calcul, nouveauNombre passe à true. Le prochain chiffre remplace le résultat. Le commutateur simule la disponibilité du service, sans relancer de JVM.')],
  ['clavier','keyboard','Clavier','Du clavier au bouton','Appuyez sur une touche physique ou choisissez un exemple pour suivre son chemin dans Swing.',keyboard,()=>note('Une touche, deux tables','InputMap transforme un KeyStroke en nom d’action. ActionMap associe ce nom à une AbstractAction. Son appel à doClick() réutilise le même ActionListener que la souris.')+hint('Entrée ou = lance le calcul, Échap remet à zéro, Retour arrière efface un caractère et B inverse le signe. Essayez A pour voir ce qui se passe sans association.')+source(gui,[304,325,328,332],303,334)],
  ['exceptions','alert','Exceptions','Exceptions et connexion','Comparez un arrêt du serveur, une division par zéro et un appel réussi en observant le voyant.',exceptions,()=>note('Pourquoi le voyant peut-il induire en erreur ?','La méthode div lance une RemoteException si b vaut zéro. Le client affiche donc « Erreur de connexion » alors que le serveur répond. Le catch ArithmeticException existe bien, mais cette division ne le déclenche pas.')+source(impl,22,20,27)+hint('Aucun contrôle permanent ne vérifie la connexion. Le voyant vert initial change lors des appels. Après un vrai redémarrage du serveur, il peut être nécessaire de relancer le client pour obtenir un nouveau Stub.')],
  ['git','git','Historique Git','Du premier commit au clavier','Les 13 commits du projet, dans l’ordre de création. Ouvrez un commit pour voir ses changements sur GitHub.',historyPage,()=>note('Lire un commit','Git conserve un instantané du projet à chaque commit. Le code court identifie cet instantané. Sur GitHub, le diff montre les lignes ajoutées ou supprimées par rapport au commit précédent.')],
  ['resultat','flag','Résultat final','La calculatrice Java','Agrandissez les captures originales du projet pour comparer les trois états de la fenêtre.',gallery,()=>note('Exécuter le projet dans Eclipse','Installez un JDK compatible avec la configuration Java SE 26 et importez les deux projets Java. Vérifiez que le port 1099 est libre sur votre machine.')+'<ol><li>Lancez <code>Calculatrice.Serveur</code> dans Calculatrice_Serveur.</li><li>Attendez « Serveur en attente » dans la console. Laissez ce processus ouvert.</li><li>Lancez <code>Calculatrice.Client</code> dans Calculatrice_Client.</li><li>Tapez 18 + 5 puis Entrée. L’écran affiche 23. Arrêtez le serveur et recommencez pour observer le voyant rouge.</li></ol>'+hint('La page web illustre les échanges en JavaScript. Seuls les deux programmes Java ouvrent de véritables connexions RMI.')]
];
let current;
const chapterLink=(i,back=false)=>`<a href="#${chapters[i][0]}">${back?icon('left',17):''}${chapters[i][2]}${back?'':icon('right',17)}</a>`;
function route(){
  stop();calculatorKey=null;drawer(false);
  const index=chapters.findIndex(c=>c[0]===location.hash.slice(1));
  current=index<0?2:index;
  const [id,,label,title,summary,build,notes]=chapters[current];
  document.title=title+' — Calculatrice RMI';
  document.body.dataset.chapter=id;
  document.querySelector('nav').innerHTML=chapters.map(([url,ic,name],i)=>`<a href="#${url}" ${i===current?'aria-current="page"':''}>${icon(ic,19)}${name}</a>`).join('');
  $('intro').innerHTML=`<div class="heading"><span class="eyebrow">Chapitre ${String(current+1).padStart(2,'0')} <span>/ ${chapters.length}</span></span><div>${button('before','Chapitre précédent','left')}${button('after','Chapitre suivant','right')}</div></div><h1>${title}</h1><p>${summary}</p>`;
  $('before').disabled=current===0;$('after').disabled=current===chapters.length-1;
  $('before').onclick=()=>location.hash=chapters[current-1][0];
  $('after').onclick=()=>location.hash=chapters[current+1][0];
  build();$('notes').innerHTML=notes();
  document.querySelector('footer').innerHTML=`${current?chapterLink(current-1,true):'<span></span>'}${current<chapters.length-1?chapterLink(current+1):chapterLink(0)}`;
  $('lesson').focus({preventScroll:true});window.scrollTo(0,0);
}
document.querySelector('nav').onclick=e=>{if(e.target.closest('a'))drawer(false);};
document.querySelector('.skip').onclick=e=>{e.preventDefault();$('lesson').focus();window.scrollTo(0,0);};
window.addEventListener('hashchange',route);
window.addEventListener('keydown',e=>{
  if(!$('shade').hidden){
    if(e.key==='Escape'){drawer(false);$('menu').focus();}
    return;
  }
  if(e.ctrlKey||e.altKey||e.metaKey||e.target.closest('input, select, textarea, dialog')||e.key==='Enter'&&e.target.closest('a,button:not(.key)'))return;
  const action=actionFor(e.key);
  if(calculatorKey&&action){e.preventDefault();calculatorKey(action);}
  else if(chapters[current][0]==='clavier'&&(action||/^[a-z]$/i.test(e.key))){
    e.preventDefault();keyboard(e.key.length===1?e.key.toLowerCase():e.key,true);
  }
});
route();
