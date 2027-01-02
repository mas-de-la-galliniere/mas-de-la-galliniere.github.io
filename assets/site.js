(function(){
  var SITE=window.SITE||{img:"/img/",preview:false};
  function $(id){return document.getElementById(id);}

  // ---------- Programme des animations ----------
  // Pour ajouter une animation : copier une ligne, changer le titre (t), les dates (a = début, b = fin, au format AAAA-MM-JJ) et le texte (x).
  // Sans date connue : mettre a:"" et b:"" et écrire la période dans w (ex. "Printemps 2027, date bientôt annoncée").
  // Le programme est dans animations.py (le générateur le copie dans window.EVENTS).
  var EVENTS=window.EVENTS||[];
  var MOIS=["janv.","févr.","mars","avril","mai","juin","juil.","août","sept.","oct.","nov.","déc."];
  var MOISL=["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"];
  var JOURS=["dimanche","lundi","mardi","mercredi","jeudi","vendredi","samedi"];
  function d(s){var p=s.split("-");return new Date(+p[0],+p[1]-1,+p[2]);}
  function iso(x){return x.getFullYear()+"-"+String(x.getMonth()+1).padStart(2,"0")+"-"+String(x.getDate()).padStart(2,"0");}
  function dn(x){return x.getDate()===1?"1er":String(x.getDate());}
  function whenText(e){
    if(e.w) return e.w;
    if(!e.a) return "Date bientôt annoncée";
    var A=d(e.a),B=d(e.b);
    if(e.a===e.b) return JOURS[A.getDay()]+" "+dn(A)+" "+MOISL[A.getMonth()];
    var span=(B-A)/864e5;
    if(A.getMonth()===B.getMonth()&&span<=3) return "du "+JOURS[A.getDay()]+" "+dn(A)+" au "+JOURS[B.getDay()]+" "+dn(B)+" "+MOISL[B.getMonth()];
    if(A.getMonth()===B.getMonth()) return "du "+dn(A)+" au "+dn(B)+" "+MOISL[B.getMonth()];
    return "du "+dn(A)+" "+MOISL[A.getMonth()]+" au "+dn(B)+" "+MOISL[B.getMonth()]+(A.getFullYear()!==B.getFullYear()?" "+B.getFullYear():"");
  }
  var now=new Date(), today=new Date(now.getFullYear(),now.getMonth(),now.getDate());
  var upcoming=EVENTS.filter(function(e){return !e.a||d(e.b)>=today;});
  var past=EVENTS.filter(function(e){return e.a&&d(e.b)<today;});

  // Le programme est écrit dans la page par build.py ; un petit script placé juste après la liste retire les dates passées
  // et pose les étiquettes « En ce moment » / « Prochaine ». Ici : seulement la liste des animations déjà passées.
  var evBox=$("events");
  if(evBox){
    var pl=$("past");
    past.reverse().forEach(function(e){var li=document.createElement("li");li.textContent=e.t+" ("+whenText(e)+")";pl.appendChild(li);});
    $("past-sum").textContent="Déjà passées ("+past.length+")";
    if(past.length) document.querySelector("details.past").hidden=false;
  }
  if($("door-next-title")&&upcoming[0]){
    var n=upcoming[0];
    $("door-next-title").textContent=n.t;
    var enCours=!!(n.a&&d(n.a)<=today);
    $("door-next-when").textContent=whenText(n)+(enCours?" · compris dans l'entrée":"");
    if(enCours&&$("door-next-tag")) $("door-next-tag").textContent="En ce moment";
    if(n.u&&$("door-next-go")) $("door-next-go").textContent="Voir l'animation";
    // la ligne « En ce moment » sous le titre est écrite par build.py (hero_now_js)
    var di=$("door-next-img");
    if(n.u) di.closest("a").href=n.u;
    // la grande photo du téléphone : seulement si une animation s'est terminée depuis la dernière mise à jour du site
    var ta=$("tel-anim");
    if(ta&&n.tel){
      ta.querySelector("h2").textContent=enCours?"En ce moment":"Prochaine animation";
      if(ta.querySelector("b").textContent!==n.t) ta.querySelector(".tuile").outerHTML=n.tel;
    }
    if(n.door&&n.door.indexOf('src="'+di.getAttribute("src")+'"')<0) (di.closest("picture")||di).outerHTML=n.door;
  }

  // ---------- Pancarte Ouvert / Fermé ----------
  // Vacances scolaires (toutes zones réunies) et jours fériés connus jusqu'à l'été 2027.
  // À partir de septembre 2027 : ajouter les nouvelles vacances ici et repousser LIMIT.
  var VAC=[["2026-10-17","2026-11-01"],["2026-12-19","2027-01-03"],["2027-02-06","2027-03-07"]];
  var FERIES=["2026-11-01","2026-11-11","2027-03-29"];
  var FERME=["12-25","01-01"];
  var LIMIT=d("2027-08-31");
  function hours(x){
    var md=iso(x).slice(5), m=x.getMonth()+1, s=iso(x);
    if(FERME.indexOf(md)>=0) return null;
    if(m>=4&&m<=8) return [10,19];
    var dow=x.getDay();
    var vac=VAC.some(function(v){return s>=v[0]&&s<=v[1];});
    if(dow===3||dow===6||dow===0||vac||FERIES.indexOf(s)>=0) return [10,18];
    return null;
  }
  var dot=$("sign-dot"),txt=$("sign-text"),sub=$("sign-sub");
  if(dot&&today<=LIMIT){
    var h=hours(today), hr=now.getHours()+now.getMinutes()/60;
    if(h && hr<h[1]-1){
      txt.textContent=hr<h[0]?"Ouvert aujourd'hui, à partir de 10h":"Ouvert aujourd'hui";
      sub.textContent="de "+h[0]+"h à "+h[1]+"h · dernière entrée à "+(h[1]-1)+"h";
    } else {
      var k=new Date(today),found=null,i;
      for(i=1;i<=14;i++){k.setDate(k.getDate()+1);if(k>LIMIT)break;var hk=hours(k);if(hk){found=[new Date(k),hk];break;}}
      dot.classList.add("off");
      // entre la dernière entrée et la fermeture : on ne peut plus entrer aujourd'hui
      txt.textContent=h?(hr<h[1]?"Dernière entrée passée pour aujourd'hui":"Fermé pour aujourd'hui"):"Fermé aujourd'hui";
      sub.textContent=found?("Réouverture "+(i===1?"demain":JOURS[found[0].getDay()]+" "+dn(found[0])+" "+MOISL[found[0].getMonth()])+" à "+found[1][0]+"h"):"Ouvert le mercredi, le week-end et pendant les vacances";
    }
  }

  // Téléphone : les horaires du jour en gros (accueil et page Visiter)
  var jours=document.querySelectorAll(".jour");
  if(jours.length&&today<=LIMIT){
    var hj=hours(today),hm=now.getHours()+now.getMinutes()/60,gros,petit;
    if(hj&&hm<hj[1]-1){gros=hj;petit="Aujourd'hui";}
    else{
      var q=new Date(today),nb=0;
      do{q.setDate(q.getDate()+1);nb++;gros=hours(q);}while(!gros&&nb<14);
      petit=(hj?(hm<hj[1]?"Dernière entrée passée":"Fermé ce soir"):"Fermé aujourd'hui")+", ouvert "+(nb===1?"demain":JOURS[q.getDay()]+(nb>6?" "+dn(q)+" "+MOISL[q.getMonth()]:""));
    }
    if(gros) [].forEach.call(jours,function(j){j.querySelector("b").textContent=gros[0]+"h à "+gros[1]+"h";j.querySelector("span span").textContent=petit;});
  }

  // La ligne « Vacances scolaires : ouvert tous les jours… » sous les horaires est écrite par build.py (vac_note_js),
  // à partir des listes VAC et FERME ci-dessus.

  // ---------- Thèmes d'anniversaire ----------
  // Les thèmes sont écrits dans la page par build.py (liste dans anniversaires.py) ; ici on filtre seulement par âge.
  var box=$("themes"),count=$("theme-count");
  function render(age){
    var n=0;
    [].forEach.call(box.querySelectorAll(".theme"),function(c){
      var a=+c.getAttribute("data-a"),b=+c.getAttribute("data-b"),ok=true;
      if(age!=="all"){var lo=+age,hi=lo>=10?99:lo+1;ok=a<=hi&&b>=lo;}
      c.hidden=!ok;if(ok)n++;
    });
    count.textContent=n+" thème"+(n>1?"s":"")+(age==="all"?" au total":" pour cet âge");
  }
  if(box){
    $("age-chips").addEventListener("click",function(ev){
      var b=ev.target.closest(".chip");if(!b)return;
      this.querySelectorAll(".chip").forEach(function(c){c.setAttribute("aria-pressed",c===b?"true":"false");});
      render(b.dataset.age);
    });
  }

  // ---------- Message d'état pour les lecteurs d'écran (invisible à l'écran) ----------
  function say(t){
    var s=$("sr-live");
    if(!s){s=document.createElement("div");s.id="sr-live";s.className="sr-only";s.setAttribute("role","status");document.body.appendChild(s);}
    s.textContent="";setTimeout(function(){s.textContent=t;},60);
  }

  // ---------- Copier ----------
  document.addEventListener("click",function(ev){
    var b=ev.target.closest("[data-copy]");if(!b)return;
    var v=b.dataset.copy,old=b.textContent;
    function done(){b.textContent="Copié";say("Copié");setTimeout(function(){b.textContent=old;},1600);}
    function sel(){var s=b.parentNode.querySelector(".val");var r=document.createRange();r.selectNodeContents(s);var w=getSelection();w.removeAllRanges();w.addRange(r);}
    try{navigator.clipboard.writeText(v).then(done,sel);}catch(e){sel();}
  });

  // ---------- Bouton soleil / lune ----------
  var tb=$("theme-btn"),tb2=$("theme-btn-2");         // le 2e est dans le menu du téléphone
  if(tb) tb.onclick=tb2.onclick=function(){
    var t=document.documentElement.getAttribute("data-theme")==="dark"?"light":"dark";
    document.documentElement.setAttribute("data-theme",t);
    try{localStorage.setItem("theme",t);}catch(e){}
    syncTheme();
  };
  function syncTheme(){
    var dk=document.documentElement.getAttribute("data-theme")==="dark";
    if(tb) tb.setAttribute("aria-pressed",dk?"true":"false");
    var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute("content",dk?"#24201b":"#ffffff");
  }
  syncTheme();

  // ---------- Menu téléphone ----------
  var drawer=$("drawer");
  var mo=$("menu-open"),mb=document.querySelector("[data-menu]");      // en haut de la page, et en bas sur téléphone
  function openMenu(){mo=this;drawer.hidden=false;document.body.style.overflow="hidden";mo.setAttribute("aria-expanded","true");var f=drawer.querySelector("a,button");if(f)f.focus();}
  function closeMenu(back){drawer.hidden=true;document.body.style.overflow="";mo.setAttribute("aria-expanded","false");if(back)mo.focus();}
  mo.onclick=openMenu;if(mb)mb.onclick=openMenu;
  $("menu-close").onclick=function(){closeMenu(true);};
  drawer.addEventListener("click",function(e){if(e.target.closest("a"))closeMenu(false);});
  document.addEventListener("keydown",function(e){if(e.key==="Escape"&&!drawer.hidden)closeMenu(true);});
  drawer.addEventListener("keydown",function(e){
    if(e.key!=="Tab")return;
    var f=[].filter.call(drawer.querySelectorAll("a[href],button,summary"),function(x){return x.getClientRects().length;}),first=f[0],last=f[f.length-1],cur=document.activeElement;
    if(e.shiftKey&&(cur===first||!drawer.contains(cur))){e.preventDefault();last.focus();}
    else if(!e.shiftKey&&(cur===last||!drawer.contains(cur))){e.preventDefault();first.focus();}
  });

  // ---------- Paiement HelloAsso intégré ----------
  // Le formulaire HelloAsso s'ouvre dans la page (iframe « widget »), le visiteur paie sans quitter le site.
  // Billet d'entrée : un formulaire par année. À la date prévue (heure de Paris), le lien passe tout seul au suivant.
  document.querySelectorAll(".pay[data-apres]").forEach(function(p){
    var auj;try{auj=new Date().toLocaleDateString("sv-SE",{timeZone:"Europe/Paris"})}catch(e){auj=new Date().toISOString().slice(0,10)}
    if(auj<p.dataset.apres) return;
    var vieux=p.dataset.url;p.dataset.url=p.dataset.urlApres;
    p.querySelectorAll('a[href^="'+vieux+'"]').forEach(function(a){a.href=p.dataset.urlApres+"#anchorToTickets"});
  });
  document.addEventListener("click",function(ev){
    var b=ev.target.closest("[data-pay-open]");if(!b)return;
    var blk=b.closest(".pay"), url=blk.dataset.url, frame=blk.querySelector(".pay-frame");
    var hadFocus=document.activeElement===b;
    b.hidden=true;
    if(SITE.preview){
      frame.innerHTML='<div class="pay-preview"><b>Ici s\'ouvre le formulaire de paiement HelloAsso.</b><span>Il ne peut pas s\'afficher dans cet aperçu : il fonctionnera sur le vrai site (adresse en https).</span><a class="btn btn-ghost" style="justify-self:start" href="'+url+'#anchorToTickets" target="_blank" rel="noopener">Voir le formulaire sur HelloAsso</a></div>';
      if(hadFocus) frame.querySelector("a").focus({preventScroll:true});
      return;
    }
    var f=document.createElement("iframe");
    f.className="ha";f.title="Formulaire de paiement HelloAsso";f.src=url+"/widget";
    f.setAttribute("allowtransparency","true");f.setAttribute("scrolling","auto");
    frame.appendChild(f);
    if(hadFocus) f.focus({preventScroll:true});
  });
  window.addEventListener("message",function(e){
    if(e.origin!=="https://www.helloasso.com"||!e.data) return;
    document.querySelectorAll("iframe.ha").forEach(function(f){
      if(f.contentWindow!==e.source) return;
      if(e.data.height) f.style.height=e.data.height+"px";
      if(e.data.scrollToTop) f.scrollIntoView({block:"start"});
    });
  });
  // Arrivée sur /reserver/#anniversaire : ouvrir directement le bon formulaire
  var h=(location.hash||"").slice(1);
  if(h){var t=document.querySelector('.pay[id="'+h+'"] [data-pay-open]');if(t&&document.querySelector(".paystack"))t.click();}
})();


/* Petite bulle de mise en avant : une fois par visite, quand on a déjà bien fait défiler la page ; fermée = plus montrée pendant 30 jours */
(function(){
  var now=new Date(), t=now.getFullYear()+"-"+String(now.getMonth()+1).padStart(2,"0")+"-"+String(now.getDate()).padStart(2,"0");
  var el=[].slice.call(document.querySelectorAll(".promo")).filter(function(p){return t>=p.dataset.du&&t<=p.dataset.au;})[0];
  if(!el||window.matchMedia("(max-width:979px)").matches) return;      // téléphone : rien ne s'ouvre tout seul
  var key="promo-"+el.dataset.id;
  try{if(sessionStorage.getItem(key))return;
    var vu=+localStorage.getItem(key+"-x")||0; if(vu&&Date.now()-vu<30*864e5)return;}catch(e){}
  var shown=false;
  function show(){if(shown||window.MIAM||window.innerHeight<520)return;shown=true;el.hidden=false;requestAnimationFrame(function(){el.classList.add("on");});
    try{sessionStorage.setItem(key,"1");}catch(e){}window.removeEventListener("scroll",onScroll);}
  function onScroll(){if(window.scrollY>window.innerHeight*1.5)show();}
  window.addEventListener("scroll",onScroll,{passive:true});
  el.querySelector(".promo-x").onclick=function(){
    var m=el.contains(document.activeElement)&&document.querySelector("main");
    el.classList.remove("on");setTimeout(function(){el.hidden=true;},250);
    try{localStorage.setItem(key+"-x",String(Date.now()));}catch(e){}
    if(m) m.focus({preventScroll:true});
  };
  document.addEventListener("keydown",function(e){if(e.key==="Escape"&&!el.hidden)el.querySelector(".promo-x").click();});
  // en bas de page, la bulle s'efface pour laisser lire le pied de page
  var foot=document.querySelector("footer.site");
  if(foot&&"IntersectionObserver" in window){
    new IntersectionObserver(function(en){el.classList.toggle("low",en[0].isIntersecting);},{rootMargin:"0px 0px -80px 0px"}).observe(foot);
  }
})();

/* Téléphone : ce qui se replie. Un bloc marqué data-plie, une question fréquente, un achat de la billetterie :
   le titre devient un bouton, on le touche pour lire la suite. Sans JavaScript, ou sur ordinateur, tout est ouvert. */
(function(){
  if(!matchMedia("(max-width:859.98px)").matches) return;
  function bouton(h){var b=document.createElement("button");b.type="button";b.className="plie-b";
    while(h.firstChild){if(h.firstChild.nodeType===3)h.firstChild.data=h.firstChild.data.replace(/ ([?!:])/g,"\u00a0$1");b.appendChild(h.firstChild);}   // jamais un « ? » tout seul à la ligne
    h.appendChild(b);return b;}
  function plier(box,tete,ouvert){
    var b=bouton(tete.matches("h2,h3,dt")?tete:tete.querySelector("h2,h3"));
    function set(o){box.classList.toggle("ferme",!o);b.setAttribute("aria-expanded",o?"true":"false");}
    box.classList.add("plie");tete.classList.add("plie-t");
    b.addEventListener("click",function(){set(box.classList.contains("ferme"));});
    box.deplier=function(){set(true);};set(ouvert);
  }
  function tous(q,f){[].forEach.call(document.querySelectorAll(q),f);}
  tous("[data-plie]",function(x){plier(x,x.querySelector("h2"),false);});
  tous(".faq dl>div",function(x){plier(x,x.querySelector("dt"),false);});
  var achats=document.querySelectorAll(".paystack .pay"),vise=location.hash.slice(1);
  if(achats.length>1) tous(".paystack .pay",function(x,i){plier(x,x.querySelector(".pay-head"),vise?x.id===vise:i===0);});   // les billets d'entrée sont ouverts, sauf si on vient pour autre chose
  tous(".ani-card",function(x){
    var b=bouton(x.querySelector("h3"));x.classList.add("pl");b.setAttribute("aria-expanded","false");
    b.addEventListener("click",function(){b.setAttribute("aria-expanded",x.classList.toggle("ouvert")?"true":"false");});
  });
  // un lien qui mène à un bloc replié l'ouvre
  function versAncre(){var e=location.hash.length>1&&document.getElementById(location.hash.slice(1));if(!e)return;
    for(var p=e;p;p=p.parentElement)if(p.deplier){p.deplier();e.scrollIntoView();}}
  versAncre();window.addEventListener("hashchange",versAncre);
  document.addEventListener("click",function(ev){var a=ev.target.closest&&ev.target.closest('a[href*="#"]');if(a&&a.hash&&a.hash===location.hash&&a.pathname===location.pathname)versAncre();});
})();

/* Anniversaires : petit calcul du total (les prix sont dans les attributs data- du bloc #calc, écrits par build.py) */
(function(){
  var c=document.getElementById("calc"); if(!c) return;
  var e=document.getElementById("calc-e"),a=document.getElementById("calc-a"),o=document.getElementById("calc-out"),D=c.dataset;
  function n(el,min){var v=parseInt(el.value,10);return isNaN(v)||v<min?min:Math.min(v,99);}
  function maj(){
    var t=+D.base+Math.max(0,n(e,1)-D.enfants)*D.enfant+Math.max(0,n(a,0)-D.adultes)*D.adulte;
    o.textContent="Total : "+t+"\u00a0€, soit "+D.acompte+"\u00a0€ d'arrhes puis "+(t-D.acompte)+"\u00a0€.";
  }
  e.addEventListener("input",maj);a.addEventListener("input",maj);maj();
})();

/* Vidéos : la petite carte ouvre la vidéo en grand, par-dessus la page. Rien n'est chargé avant le clic. */
(function(){
  if(!window.HTMLDialogElement) return;            // vieux navigateur : le lien ouvre simplement le fichier
  document.addEventListener("click",function(e){
    var a=e.target.closest&&e.target.closest("a[data-video]"); if(!a||e.ctrlKey||e.metaKey) return;
    e.preventDefault();
    var g=document.createElement("dialog"),v=document.createElement("video"),b=document.createElement("button");
    g.className="vid-dlg";g.setAttribute("aria-label",a.querySelector("b").textContent);
    v.src=a.href;v.controls=true;v.muted=true;v.autoplay=true;v.setAttribute("playsinline","");
    b.type="button";b.setAttribute("aria-label","Fermer la vidéo");b.textContent="×";b.onclick=function(){g.close();};
    g.appendChild(v);g.appendChild(b);document.body.appendChild(g);
    g.addEventListener("click",function(x){if(x.target===g)g.close();});
    g.addEventListener("close",function(){v.pause();v.removeAttribute("src");v.load();g.remove();a.focus();});
    g.showModal();
  });
})();

/* Compter les visites (GoatCounter, sans cookie) : quelles pages, quels boutons. Rien n'est envoyé si le visiteur a dit non,
   dans l'aperçu, ou ailleurs que sur le vrai site. Le nom du compteur est STATS_CODE, en haut de build.py. */
(function(){
  var S=window.SITE||{}; if(!("stats" in S)) return;
  function lire(){try{return localStorage.getItem("compte")}catch(e){return null}}
  function noter(v){try{localStorage.setItem("compte",v)}catch(e){}}
  function envoyer(p,t,ev){
    if(lire()==="non"||!S.stats||navigator.webdriver||location.hostname!==S.hote) return;
    var r=document.referrer,q=location.search;
    if(ev||r.indexOf("//"+S.hote)>0) r="";                       // seulement le site d'où l'on arrive, pas nos propres pages
    var u="https://"+S.stats+".goatcounter.com/count?p="+encodeURIComponent(p)+"&t="+encodeURIComponent(t)+(ev?"&e=true":"")+
      (r?"&r="+encodeURIComponent(r):"")+(!ev&&/[?&](utm_|ref=)/.test(q)?"&q="+encodeURIComponent(q):"")+
      "&s="+[screen.width,screen.height,window.devicePixelRatio||1].join(",")+"&rnd="+Math.random().toString(36).slice(2,8);
    if(!(navigator.sendBeacon&&navigator.sendBeacon(u))) new Image().src=u;
  }
  var ici=location.pathname.replace(/^\/|\/$/g,"")||"accueil";
  function geste(nom){envoyer(nom+" · "+ici,nom,true);}

  // 1. La page vue (une page introuvable est notée à part, avec l'adresse demandée)
  var perdue=document.querySelector('meta[name="robots"][content*="noindex"]');
  if(perdue) envoyer("Page introuvable · "+ici,"Page introuvable",true); else envoyer(location.pathname,document.title,false);

  // 2. Les boutons importants
  document.addEventListener("click",function(ev){
    var x=ev.target.closest&&ev.target.closest("a[href],[data-pay-open],.chip[data-age],[data-copy]"); if(!x) return;
    var h=x.getAttribute("href")||"";
    if(x.hasAttribute("data-pay-open")) geste("Formulaire HelloAsso ouvert ("+((x.closest(".pay")||{}).id||"?")+")");
    else if(x.hasAttribute("data-age")) geste("Âge choisi : "+x.textContent.trim());
    else if(x.hasAttribute("data-copy")) geste("Copier l'adresse");
    else if(x.hasAttribute("data-video")) geste("Vidéo : "+x.querySelector("b").textContent);
    else if(x.closest(".promo")) geste("Bulle : "+x.textContent.trim());
    else if(h.indexOf("tel:")===0) geste("Appeler");
    else if(h.indexOf("sms:")===0) geste("Écrire un SMS");
    else if(h.indexOf("mailto:")===0) geste(/devis/i.test(h)?"Demander un devis":"Écrire un e-mail");
    else if(/^https?:/.test(h)&&x.hostname!==location.hostname)
      geste(/google\./.test(x.hostname)?"Itinéraire":/facebook|instagram|tiktok/.test(x.hostname)?"Réseau : "+x.hostname.replace(/^www\.|\.com$/g,""):
        /zite/.test(x.hostname)?"Inscription colonie":"Lien vers "+x.hostname);
    else if(x.classList.contains("btn-pay")) geste("Bouton « "+x.textContent.trim()+" »");
  },true);
  var calc=document.getElementById("calc");
  if(calc) calc.addEventListener("input",function(){geste("Calcul du prix essayé");},{once:true});

  // 3. Anniversaires, groupes, stages, colonies, bons : la page a-t-elle été lue jusqu'en bas (au moins 15 secondes) ?
  if(/^(anniversaires|groupes|stage|colonies|bons)/.test(ici)&&"IntersectionObserver" in window){
    var t0=Date.now(),pied=document.querySelector("footer.site");
    var o=new IntersectionObserver(function(en){
      if(!en[0].isIntersecting) return;
      if(Date.now()-t0<15e3) return;
      o.disconnect();geste("Page lue jusqu'en bas");
    });
    if(pied) o.observe(pied);
  }

  // 4. Le bouton de la page Confidentialité
  var cb=document.getElementById("compte-btn"),ce=document.getElementById("compte-etat");
  if(cb){
    var maj=function(dire){var non=lire()==="non";cb.textContent=cb.getAttribute(non?"data-non":"data-oui");
      ce.textContent=non?"Vos visites ne sont pas comptées sur cet appareil.":dire?"Vos visites sont de nouveau comptées. Merci !":"";};
    cb.onclick=function(){noter(lire()==="non"?"oui":"non");maj(true);};maj(false);
  }

  // 5. La poule qui mange le cookie : une seule fois par visite, jusqu'à ce qu'on lui réponde
  // (dans l'aperçu, elle revient à chaque ouverture de l'accueil, pour pouvoir la montrer)
  var el=document.getElementById("miam"),demo=S.preview&&!!document.querySelector(".hero"); if(!el||(lire()&&!demo)) return;
  try{if(sessionStorage.getItem("miam")&&!demo) return;}catch(e){}
  if(window.innerHeight<560) return;
  var poule=el.querySelector(".miam-poule"),cookie=el.querySelector(".miam-cookie"),fin=el.querySelector(".miam-fin");
  var calme=matchMedia("(prefers-reduced-motion:reduce)").matches,file=[],minuteur=0,racine=document.documentElement;
  function pose(p,c){if(p!==null)poule.style.backgroundPosition=(-226*p)+"px 0";if(c!==null)cookie.style.backgroundPosition=(-48*c)+"px -126px";}
  function jouer(){var a=file.shift();if(!a){minuteur=0;return;}pose(a[0],a[1]);minuteur=setTimeout(jouer,a[2]);}
  function lancer(l){file=file.concat(l);if(!minuteur)jouer();}
  // un coup de bec : la tête recule, plonge, croque (le cookie passe à l'état c), puis la poule mâche
  function croc(c){return [[0,null,130],[2,null,45],[3,null,45],[4,null,45],[5,null,45],[6,c,120],[5,null,70],[6,null,90],[5,null,60],[4,null,55],[3,null,55],[2,null,60],
    [1,null,150],[0,null,120],[1,null,130],[0,null,120],[1,null,130]];}
  function montrer(){
    if(lire()&&!demo) return;
    var im=new Image();
    im.onload=function(){
      poule.style.backgroundImage=cookie.style.backgroundImage='url("'+im.src+'")';
      pose(1,calme?2:0);el.hidden=false;racine.classList.add("miam-on");window.MIAM=true;
      try{sessionStorage.setItem("miam","1");}catch(e){}
      requestAnimationFrame(function(){requestAnimationFrame(function(){el.classList.add("on");poule.classList.add("haut");});});
      if(!calme) lancer([[1,0,1100]].concat(croc(1),[[1,null,700]],croc(2),[[1,null,900]],croc(3)));
    };
    im.src=poule.getAttribute("data-img");
  }
  function partir(){el.classList.remove("on");racine.classList.remove("miam-on");setTimeout(function(){el.hidden=true;},320);}
  el.addEventListener("click",function(ev){
    var b=ev.target.closest("[data-compte]"); if(!b) return;
    var oui=b.getAttribute("data-compte")==="oui",m=document.activeElement===b&&document.querySelector("main");
    noter(oui?"oui":"non");
    el.classList.add("dit");
    fin.textContent=oui?"Miam ! Merci. Et rassurez-vous : Cookie, notre brebis, va très bien.":"C'est noté, vous n'êtes pas compté. Bonne visite !";
    if(oui&&!calme){clearTimeout(minuteur);minuteur=0;file=[];lancer(croc(4));} else if(oui) pose(1,4);
    if(m){m.setAttribute("tabindex","-1");m.focus({preventScroll:true});}
    setTimeout(partir,oui?4200:2600);
  });
  // en bas de page, elle s'efface pour laisser lire le pied de page
  var pd=document.querySelector("footer.site");
  if(pd&&"IntersectionObserver" in window) new IntersectionObserver(function(en){el.classList.toggle("low",en[0].isIntersecting);},{rootMargin:"0px 0px -80px 0px"}).observe(pd);
  // sur téléphone, elle ne vient pas par-dessus la page : elle est posée en bas, et se met à manger quand on y arrive
  if(matchMedia("(max-width:979px)").matches&&"IntersectionObserver" in window){
    if(pd){var vu=new IntersectionObserver(function(en){if(en[0].isIntersecting){vu.disconnect();montrer();}},{rootMargin:"0px 0px 120px 0px"});vu.observe(pd);}
    return;
  }
  if(document.readyState==="complete") setTimeout(montrer,900); else window.addEventListener("load",function(){setTimeout(montrer,900);});
})();
