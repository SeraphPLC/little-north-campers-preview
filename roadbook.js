"use strict";
(function(){
 const $=id=>document.getElementById(id);
 const root=$("travel-guide");if(!root)return;
 const cards=Array.from(root.querySelectorAll("[data-rb-id]"));
 const controls=[$("rb-route"),$("rb-category"),$("rb-search")];
 let order=[];
 const selected=()=>{const checked=cards.filter(c=>c.querySelector("[data-rb-select]").checked);order=order.filter(c=>checked.includes(c));for(const c of checked)if(!order.includes(c))order.push(c);return order.slice()};
 const query=c=>new URL(c.querySelector(".rb-map").href).searchParams.get("query");
 function legs(items){
  if(!items.length)return [];
  const points=items.map(c=>({name:stopName(c),query:query(c)}));
  if($("rb-roundtrip").checked){const hub={name:"Anchorage (city reference)",query:"Anchorage, Alaska"};points.unshift(hub);points.push(hub)}
  const result=[];
  for(let i=1;i<points.length;i++){const from=points[i-1],to=points[i];if(from.query===to.query)continue;result.push({name:from.name+" to "+to.name,url:"https://www.google.com/maps/dir/?"+new URLSearchParams({api:"1",origin:from.query,destination:to.query,travelmode:"driving"}).toString()})}
  return result
 }
 function action(label,description,fn){const b=document.createElement("button");b.type="button";b.textContent=label;b.setAttribute("aria-label",description);b.addEventListener("click",fn);return b}
 function renderLegs(items){const list=$("rb-leg-list");list.replaceChildren();const rows=legs(items);if(!rows.length){const li=document.createElement("li");li.textContent="Choose stops to create optional driving links.";list.append(li);return}for(const r of rows){const li=document.createElement("li"),a=document.createElement("a");a.href=r.url;a.target="_blank";a.rel="noopener noreferrer";a.textContent=r.name+" ↗";li.append(a);list.append(li)}}
 const stopName=c=>c.querySelector("h3").textContent.trim();
 const plain=c=>c.textContent.replace(/\s+/g," ").trim();
 const line=a=>a.textContent.trim().replace(/\s*↗\s*$/,"")+": "+a.href;
 function refresh(){
  const key=controls[0].value==="planner"?$("route").value:controls[0].value;
  const category=controls[1].value,query=controls[2].value.trim().toLocaleLowerCase();
  let visible=0;
  for(const c of cards){const matchRoute=key==="all"||key==="custom"||c.dataset.rbRoutes.split(" ").includes(key);
   c.hidden=!(matchRoute&&(category==="all"||c.dataset.rbCategory===category)&&plain(c).toLocaleLowerCase().includes(query));if(!c.hidden)visible++}
  $("rb-results").textContent=visible+" of "+cards.length+" stops shown. Select any stops to save.";
  $("rb-empty").hidden=visible!==0;
  const items=selected(),list=$("rb-selected-list");list.replaceChildren();
  for(const [i,c] of items.entries()){
   const li=document.createElement("li"),name=document.createElement("span"),actions=document.createElement("div");name.textContent=stopName(c);actions.className="rb-order-actions";
   const move=delta=>{const at=order.indexOf(c),next=at+delta;if(next<0||next>=order.length)return;[order[at],order[next]]=[order[next],order[at]];refresh();const target=list.children[next]?.querySelector(delta<0?"[data-move-up]":"[data-move-down]");if(target&&!target.disabled)target.focus();else list.children[next]?.querySelector("[data-remove]")?.focus()};
   const up=action("↑","Move "+stopName(c)+" earlier",()=>move(-1));up.dataset.moveUp="";up.disabled=i===0;
   const down=action("↓","Move "+stopName(c)+" later",()=>move(1));down.dataset.moveDown="";down.disabled=i===items.length-1;
   const remove=action("Remove","Remove "+stopName(c),()=>{c.querySelector("input").checked=false;refresh();$("rb-download").focus()});remove.dataset.remove="";
   actions.append(up,down,remove);li.append(name,actions);list.append(li)
  }
  renderLegs(items);if(window.LittleNorthAtlas)window.LittleNorthAtlas.refresh();
  $("rb-selected-status").textContent=items.length?items.length+" selected stop"+(items.length===1?"":"s")+" (includes hidden matches).":"No stops selected.";
  $("rb-clear").disabled=!items.length;
 }
 function exportLines(){
  const output=["","NORTH STAR ROADBOOK — selected stops and official sources","Curated guide reviewed 2026-11-28. Not live availability, a reservation, road permission or navigation. Confirm current agency rules for travel dates.","Selected stops follow your chosen order, not an optimized route; map locations and route restrictions must be verified."];
  const items=selected();if(!items.length)output.push("No optional stops selected.");
  for(const [i,c] of items.entries()){output.push("",(i+1)+". "+stopName(c),c.querySelector(".rb-area").textContent,c.querySelector(".rb-type").textContent,c.querySelector(".rb-note").textContent,...Array.from(c.querySelectorAll("a[href]"),line))}
  output.push("","OPTIONAL DRIVING LINKS — verify roads and rental permissions");for(const r of legs(items))output.push(r.name+": "+r.url);output.push("","PUBLIC CONDITIONS, MAPS AND CAMPING SOURCES");
  for(const a of root.querySelectorAll(".rb-resource a[href]"))output.push(line(a));
  output.push("","DEPARTURE REMINDERS (self-reported, not safety certification)");
  for(const li of root.querySelectorAll(".rb-checks li"))output.push((li.querySelector("input").checked?"[reviewed] ":"[not reviewed] ")+li.querySelector(".rb-checktext").textContent);
  output.push("","Aurora visibility depends on darkness, clear sky and activity; no guaranteed sightings. Save offline maps separately. Emergency: 911 where service is available.");
  return output
 }
 for(const el of controls)el.addEventListener(el.type==="search"?"input":"change",refresh);
 for(const c of cards)c.querySelector("input").addEventListener("change",refresh);
 $("rb-roundtrip").addEventListener("change",refresh);
 $("rb-clear").addEventListener("click",()=>{for(const c of cards)c.querySelector("input").checked=false;refresh();$("rb-download").focus()});
 $("rb-download").addEventListener("click",()=>{try{const route=$("route"),lines=["LITTLE NORTH CAMPERS — MY ALASKA ROADBOOK","Estimator route: "+route.options[route.selectedIndex].text,...exportLines()];const url=URL.createObjectURL(new Blob([lines.join("\n")],{type:"text/plain;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download="north-star-roadbook.txt";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);$("rb-save-status").textContent="Roadbook download requested. No information sent."}catch(e){$("rb-save-status").textContent="Download unavailable. The guide is still visible."}});
 window.LittleNorthRoadbook=Object.freeze({refresh,exportLines});
 refresh()
})();
