"use strict";
(function(){
  const L=window.LittleNorthLogic,$=id=>document.getElementById(id),menu=$("menu"),nav=$("nav"),form=$("trip-form"),start=$("start"),end=$("end"),route=$("route"),travelers=$("travelers"),estimate=$("estimate"),status=$("status");
  const money=n=>new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"}).format(n/100);
  document.documentElement.classList.add("js");
  function closeMenu(){menu.setAttribute("aria-expanded","false");nav.classList.remove("open")}
  menu.addEventListener("click",()=>{const open=menu.getAttribute("aria-expanded")!=="true";menu.setAttribute("aria-expanded",String(open));nav.classList.toggle("open",open)});
  nav.addEventListener("click",e=>{const a=e.target.closest("a");if(a){const wasOpen=nav.classList.contains("open");closeMenu();if(wasOpen&&a.hash){const target=document.getElementById(a.hash.slice(1));if(target)target.focus({preventScroll:true})}}});
  document.addEventListener("keydown",e=>{if(e.key==="Escape"&&nav.classList.contains("open")){closeMenu();menu.focus()}});
  window.matchMedia("(min-width: 901px)").addEventListener("change",closeMenu);
  function itinerary(){const info=L.routes[route.value]||L.routes.custom;const list=$("itinerary");list.replaceChildren();for(const item of info.items){const li=document.createElement("li");li.textContent=item;list.append(li)}}
  function syncMap(){
    const key=Object.hasOwn(L.routes,route.value)?route.value:"custom",info=L.routes[key];
    const map=$("experience-map");
    const changed=map.dataset.active!==key;
    map.dataset.active=key;
    if(changed&&key!=="custom")document.querySelectorAll("[data-directions]").forEach(d=>d.open=d.dataset.directions===key);
    document.querySelectorAll("[data-map-route]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.mapRoute===key)));
    const message=key==="custom"?"All routes shown. Select a route to highlight it and load the trip estimator.":info.name+" highlighted. Suggested trip: "+info.nights+" nights; your actual dates are editable.";
    if($("map-status").textContent!==message)$("map-status").textContent=message;
  }
  function refresh(){
    status.textContent="";itinerary();syncMap();if(window.LittleNorthRoadbook)window.LittleNorthRoadbook.refresh();
    const q=L.quote(start.value,end.value);const selected=L.routes[route.value]||L.routes.custom;const warning=$("itinerary-warning");warning.textContent=q&&selected.nights&&q.nights<selected.nights?"Your selected stay is shorter than this suggested route. Adapt the itinerary or choose more nights.":"";
    const validStart=L.endFor(start.value,1);
    if(validStart){end.min=validStart;end.max=L.endFor(start.value,30)}else{end.min="2027-05-02";end.max="2027-10-01"}
    end.setCustomValidity(q?"":"Choose a return date 1–30 nights after pickup, within the planned 2027 season.");
    estimate.replaceChildren();
    if(!q){const p=document.createElement("p");p.className="error";p.textContent="Choose a return date after pickup (1–30 nights), within May–September 2027 (return by October 1).";estimate.append(p);return null}
    for(const [label,value] of [["Nights",q.nights],["Base rental",money(q.base)],["Illustrative state tax",money(q.state)],["Illustrative local tax scenario",money(q.city)]]){
      const line=document.createElement("div");line.className="line";const l=document.createElement("span"),v=document.createElement("span");l.textContent=label;v.textContent=value;line.append(l,v);estimate.append(line)
    }
    const total=document.createElement("strong");total.textContent=money(q.total)+" estimated";estimate.append(total);
    const note=document.createElement("small");note.textContent="Before insurance and other fees. No availability check or reservation.";estimate.append(note);return q
  }
  function selectRoute(value,focus){
    if(!Object.hasOwn(L.routes,value))return;
    route.value=value;const n=L.routes[value].nights;
    if(n){const t=L.endFor(start.value,n);if(t)end.value=t}
    refresh();
    if(focus){(window.matchMedia("(max-width: 900px)").matches?form:$("planner")).scrollIntoView({block:"start"});route.focus({preventScroll:true})}
  }
  document.querySelectorAll(".route-select").forEach(b=>b.addEventListener("click",()=>selectRoute(b.dataset.route,true)));
  document.querySelectorAll("[data-map-route]").forEach(b=>b.addEventListener("click",()=>selectRoute(b.dataset.mapRoute,false)));
  route.addEventListener("change",()=>selectRoute(route.value,false));
  form.addEventListener("input",refresh);form.addEventListener("change",refresh);
  form.addEventListener("submit",e=>{
    e.preventDefault();const q=refresh();if(!q){status.textContent="Please correct your travel dates.";return}
    const info=L.routes[route.value]||L.routes.custom;
    const summary=["LITTLE NORTH CAMPERS — PRE-LAUNCH TRIP PLAN",info.name,start.value+" to "+end.value,travelers.value+" traveler(s)",q.nights+" nights","Base: "+money(q.base),"Illustrative taxes: "+money(q.state+q.city),"Estimate: "+money(q.total),"Local tax uses the prior Anchorage example only; Wasilla tax treatment is unverified. Insurance and other fees excluded. No reservation, availability guarantee or payment.","","SUGGESTED ITINERARY (adapt to dates and actual conditions)",...info.items,...(info.nights&&q.nights<info.nights?["NOTE: This suggested route is longer than the selected stay. Adapt it to your actual dates."]:[]),"","DRIVING LINKS (external service; verify conditions)",...(L.directions[route.value]||[]).map(x=>x.label+": "+x.url),"","Check official conditions: https://511.alaska.gov/ and https://www.nps.gov/state/ak/index.htm","Vehicle camping directory: https://dnr.alaska.gov/parks/units/campsitelist.htm and https://www.nps.gov/dena/planyourvisit/campground-riley.htm","Exit Glacier is tent-only: https://www.nps.gov/kefj/planyourvisit/campgrounds.htm",...(window.LittleNorthRoadbook?window.LittleNorthRoadbook.exportLines():[])].join("\n");
    try{const url=URL.createObjectURL(new Blob([summary],{type:"text/plain;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download="little-north-trip-plan.txt";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);status.textContent="Trip summary download requested. No information sent."}catch(err){status.textContent="Download unavailable in this browser; your estimate remains visible."}
  });
  const fuel=$("fuel-form"),output=$("fuel-result");
  function fuelRefresh(){
    const fields=["miles","hybrid-mpg","other-mpg","fuel-price"].map(id=>$(id));
    if(fields.some(f=>f.value===""||!f.validity.valid)){output.textContent="Enter valid values in the four fields.";return}
    const v=L.fuelEstimate(...fields.map(f=>Number(f.value)));
    if(!v){output.textContent="Enter valid values in the four fields.";return}
    output.textContent="Illustrative hybrid: "+money(v.own)+" · Other vehicle: "+money(v.other)+" · "+(v.difference>=0?money(v.difference)+" less for the hybrid":money(-v.difference)+" more for the hybrid");
  }
  fuel.addEventListener("input",fuelRefresh);fuel.addEventListener("submit",e=>{e.preventDefault();fuelRefresh()});fuel.addEventListener("reset",()=>setTimeout(fuelRefresh,0));
  const share=$("share-preview"),shareStatus=$("share-status"),shareUrl=$("share-url");
  share.addEventListener("click",async()=>{try{if(!navigator.clipboard||typeof navigator.clipboard.writeText!=="function")throw Error("Clipboard unavailable");await navigator.clipboard.writeText(shareUrl.href);shareStatus.textContent="Preview link copied. Share it with anyone."}catch(e){shareStatus.textContent="Copy or share the preview link above using your browser."}});
  document.querySelectorAll('a[href="#photo-credits"]').forEach(a=>a.addEventListener("click",()=>{$("photo-credits").open=true}));
  fuelRefresh();refresh();
})();