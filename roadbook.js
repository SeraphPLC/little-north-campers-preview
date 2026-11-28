"use strict";
(function(){
 const $=id=>document.getElementById(id);
 const root=$("travel-guide");if(!root)return;
 const cards=Array.from(root.querySelectorAll("[data-rb-id]"));
 const controls=[$("rb-route"),$("rb-category"),$("rb-search")];
 const selected=()=>cards.filter(c=>c.querySelector("[data-rb-select]").checked);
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
  for(const c of items){const li=document.createElement("li");li.textContent=stopName(c);list.append(li)}
  $("rb-selected-status").textContent=items.length?items.length+" selected stop"+(items.length===1?"":"s")+" (includes hidden matches).":"No stops selected.";
  $("rb-clear").disabled=!items.length;
 }
 function exportLines(){
  const output=["","NORTH STAR ROADBOOK — selected stops and official sources","Curated guide reviewed 2026-11-27. Not live availability, a reservation, road permission or navigation. Confirm current agency rules for travel dates.","Selected stops are an unordered wish list; map locations and route restrictions must be verified."];
  const items=selected();if(!items.length)output.push("No optional stops selected.");
  for(const c of items){output.push("",stopName(c),c.querySelector(".rb-area").textContent,c.querySelector(".rb-type").textContent,c.querySelector(".rb-note").textContent,...Array.from(c.querySelectorAll("a[href]"),line))}
  output.push("","PUBLIC CONDITIONS, MAPS AND CAMPING SOURCES");
  for(const a of root.querySelectorAll(".rb-resource a[href]"))output.push(line(a));
  output.push("","DEPARTURE REMINDERS (self-reported, not safety certification)");
  for(const li of root.querySelectorAll(".rb-checks li"))output.push((li.querySelector("input").checked?"[reviewed] ":"[not reviewed] ")+li.querySelector(".rb-checktext").textContent);
  output.push("","Aurora visibility depends on darkness, clear sky and activity; no guaranteed sightings. Save offline maps separately. Emergency: 911 where service is available.");
  return output
 }
 for(const el of controls)el.addEventListener(el.type==="search"?"input":"change",refresh);
 for(const c of cards)c.querySelector("input").addEventListener("change",refresh);
 $("rb-clear").addEventListener("click",()=>{for(const c of cards)c.querySelector("input").checked=false;refresh();$("rb-download").focus()});
 $("rb-download").addEventListener("click",()=>{try{const route=$("route"),lines=["LITTLE NORTH CAMPERS — MY ALASKA ROADBOOK","Estimator route: "+route.options[route.selectedIndex].text,...exportLines()];const url=URL.createObjectURL(new Blob([lines.join("\n")],{type:"text/plain;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download="north-star-roadbook.txt";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);$("rb-save-status").textContent="Roadbook download requested. No information sent."}catch(e){$("rb-save-status").textContent="Download unavailable. The guide is still visible."}});
 window.LittleNorthRoadbook=Object.freeze({refresh,exportLines});
 refresh()
})();
