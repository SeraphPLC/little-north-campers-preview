/* Pure planning calculations: deliberately not a reservation engine. */
(function(root,factory) {
  const api=factory();
  if(typeof module==="object"&&module.exports) module.exports=api;
  else root.LittleNorthLogic=api;
})(typeof globalThis==="object"?globalThis:this,function() {
  "use strict";
  const DAY=86400000;
  const seasonStart="2027-05-01", seasonEnd="2027-10-01";
  function date(s) {
    if(typeof s!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(s)) return NaN;
    const t=Date.parse(s+"T00:00:00Z");
    return Number.isFinite(t)&&new Date(t).toISOString().slice(0,10)===s?t:NaN;
  }
  const formatDate=t=>new Date(t).toISOString().slice(0,10);
  function rateCents(t) { const m=new Date(t).getUTCMonth()+1; return (m===5?129:m===9?139:159)*100; }
  function quote(a,b) {
    const x=date(a),y=date(b);
    if(!Number.isFinite(x)||!Number.isFinite(y)||x<date(seasonStart)||y>date(seasonEnd)||y<=x||(y-x)>30*DAY)return null;
    let base=0;
    for(let t=x;t<y;t+=DAY)base+=rateCents(t);
    const state=Math.round(base*9/100),city=Math.min(12000,Math.round(base*8/100));
    return {nights:(y-x)/DAY,base,state,city,total:base+state+city};
  }
  function endFor(start,nights) {
    const t=date(start);
    if(!Number.isFinite(t)||t<date(seasonStart)||t>=date(seasonEnd)||!Number.isInteger(nights)||nights<=0||nights>30) return null;
    return formatDate(Math.min(t+nights*DAY,date(seasonEnd)));
  }
  function fuelEstimate(miles,mpg,otherMpg,price) {
    if(![miles,mpg,otherMpg,price].every(Number.isFinite)||miles<0||miles>10000||mpg<1||mpg>100||otherMpg<1||otherMpg>100||price<0||price>20)return null;
    const own=Math.round(miles/mpg*price*100),other=Math.round(miles/otherMpg*price*100);
    return {own,other,difference:other-own};
  }
  const routes={
    custom:{name:"Make my own route",nights:null,items:["Choose a paved-road loop from Anchorage.","Check campsite availability, road restrictions and return timing."]},
    coast:{name:"Coast & glaciers",nights:4,items:["Day 1 • Anchorage: collect supplies; head toward Girdwood.","Day 2 • Girdwood: local trails and Turnagain Arm views.","Days 3–4 • Seward: harbor and Kenai Fjords visitor information; Exit Glacier is tent-only, so choose an authorized vehicle site outside that area.","Day 5 • Return to Anchorage; leave time for weather and handover."]},
    interior:{name:"Into the Interior",nights:6,items:["Days 1–2 • Anchorage and Talkeetna: explore the Parks Highway corridor.","Days 3–5 • Denali entrance area: check Riley Creek vehicle-site options, bus access and current restrictions; private vehicles are generally restricted beyond mile 15 in summer.","Day 6 • Head south; choose a permitted campground.","Day 7 • Return to Anchorage."]},
    kenai:{name:"Kenai Peninsula road trip",nights:7,items:["Days 1–2 • Anchorage to Soldotna via the Seward and Sterling highways.","Days 3–4 • Homer: coastal walks and local food.","Days 5–6 • Return via Soldotna and the Sterling/Seward highway junction to Seward; visit the harbor and check vehicle-camping rules.","Day 7 • Girdwood or another permitted overnight stop.","Day 8 • Return to Anchorage."]}
  };
  const directions={"coast":[{"label":"Anchorage to Seward via Girdwood","url":"https://www.google.com/maps/dir/?api=1&origin=Anchorage%2C+Alaska&destination=Seward%2C+Alaska&travelmode=driving&waypoints=Girdwood%2C+Alaska"},{"label":"Seward to Anchorage","url":"https://www.google.com/maps/dir/?api=1&origin=Seward%2C+Alaska&destination=Anchorage%2C+Alaska&travelmode=driving&waypoints=Girdwood%2C+Alaska"}],"interior":[{"label":"Anchorage to Denali visitor center","url":"https://www.google.com/maps/dir/?api=1&origin=Anchorage%2C+Alaska&destination=Denali+Visitor+Center%2C+Alaska&travelmode=driving&waypoints=Talkeetna%2C+Alaska"},{"label":"Denali to Anchorage","url":"https://www.google.com/maps/dir/?api=1&origin=Denali+Visitor+Center%2C+Alaska&destination=Anchorage%2C+Alaska&travelmode=driving&waypoints=Talkeetna%2C+Alaska"}],"kenai":[{"label":"Anchorage to Homer via Soldotna","url":"https://www.google.com/maps/dir/?api=1&origin=Anchorage%2C+Alaska&destination=Homer%2C+Alaska&travelmode=driving&waypoints=Girdwood%2C+Alaska%7CSoldotna%2C+Alaska"},{"label":"Homer to Seward via Soldotna","url":"https://www.google.com/maps/dir/?api=1&origin=Homer%2C+Alaska&destination=Seward%2C+Alaska&travelmode=driving&waypoints=Soldotna%2C+Alaska"},{"label":"Seward to Anchorage via Girdwood","url":"https://www.google.com/maps/dir/?api=1&origin=Seward%2C+Alaska&destination=Anchorage%2C+Alaska&travelmode=driving&waypoints=Girdwood%2C+Alaska"}]};
  return Object.freeze({DAY,seasonStart,seasonEnd,date,quote,endFor,fuelEstimate,routes,directions});
});