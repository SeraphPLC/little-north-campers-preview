"use strict";
(function(){
 const $=id=>document.getElementById(id),root=$("travel-atlas");if(!root)return;
 const layer=$("atlas-layer"),location=$("atlas-location"),map=$("atlas-map"),options=Array.from(location.options),pins=Array.from(map.querySelectorAll("[data-atlas-pin]"));
 const search=query=>"https://www.google.com/maps/search/?"+new URLSearchParams({api:"1",query}).toString();
 const current=()=>options.find(o=>o.value===location.value);
 const includes=(o,key)=>key==="all"||key==="hub"&&Boolean(o.dataset.service)||o.dataset.category===key;
 const stopInput=o=>o.dataset.stop?document.querySelector('[data-rb-id="'+o.dataset.stop+'"] [data-rb-select]'):null;
 function refresh(){
  const o=current();if(!o)return;const d=o.dataset,input=stopInput(o);
  for(const p of pins)p.classList.toggle("atlas-active",p.dataset.atlasPin===o.value);
  $("atlas-kind").textContent=d.kind;
  $("atlas-place").textContent=d.name;
  $("atlas-note").textContent=d.note;
  $("atlas-coordinates").textContent=d.sourceLabel;
  $("atlas-source").href=d.source;$("atlas-official").href=d.details;$("atlas-map-link").href=search(d.query);
  const add=$("atlas-add");add.hidden=!input;add.textContent=input&&input.checked?"Remove from my roadbook":"Add to my roadbook";
  if(input)add.setAttribute("aria-pressed",String(input.checked));else add.removeAttribute("aria-pressed");
 }
 function filter(){
  const old=location.value,visible=options.filter(o=>includes(o,layer.value));
  location.replaceChildren(...visible);
  location.value=visible.some(o=>o.value===old)?old:visible[0].value;
  for(const p of pins)p.style.display=visible.some(o=>o.value===p.dataset.atlasPin)?"":"none";
  $("atlas-count").textContent=visible.length+" mapped locations. Select a number or use the location list.";
  $("atlas-status").textContent="";refresh()
 }
 layer.addEventListener("change",filter);
 location.addEventListener("change",()=>{$("atlas-status").textContent="";refresh()});
 for(const p of pins)p.addEventListener("click",()=>{location.value=p.dataset.atlasPin;$("atlas-status").textContent="";refresh()});
 $("atlas-add").addEventListener("click",()=>{const o=current(),input=o&&stopInput(o);if(!input)return;input.checked=!input.checked;window.LittleNorthRoadbook.refresh();$("atlas-status").textContent=input.checked?o.dataset.name+" added.":o.dataset.name+" removed.";refresh()});
 function service(){const town=$("atlas-town").value,kind=$("atlas-service").value;$("atlas-service-link").href=search(kind+" in "+town+", Alaska")}
 $("atlas-town").addEventListener("change",service);$("atlas-service").addEventListener("change",service);
 window.LittleNorthAtlas=Object.freeze({refresh});filter();service()
})();
