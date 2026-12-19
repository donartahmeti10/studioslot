"use strict";
(() => {
  const studios=[
    {id:"linen", name:"Linen House", area:"Old Town", staff:["Mira", "Ada"], closed:[0], services:["cut","colour","style"]},
    {id:"olive", name:"Olive Room", area:"West End", staff:["Noa", "Lina"], closed:[1], services:["cut","style","beard"]},
    {id:"ember", name:"Ember Studio", area:"Market District", staff:["Eva", "Rina"], closed:[0], services:["cut","colour","style"]},
    {id:"loom", name:"The Loom", area:"Garden Quarter", staff:["Toni", "Iva"], closed:[2], services:["cut","style","beard"]}
  ];
  const services={
    cut:{name:"Cut & finish", minutes:45, cents:3200},
    colour:{name:"Colour refresh", minutes:75, cents:5800},
    style:{name:"Wash & style", minutes:30, cents:2400},
    beard:{name:"Beard trim", minutes:20, cents:1500}
  };
  const $=id=>document.getElementById(id);
  const storageKey="studioslot.fictional.bookings.v1";
  const localDate=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");
  const dateObject=value=>new Date(value+"T12:00:00");
  const fmtDate=value=>new Intl.DateTimeFormat("en-GB",{weekday:"short",day:"numeric",month:"short"}).format(dateObject(value));
  const amount=cents=>new Intl.NumberFormat("en-IE",{style:"currency",currency:"EUR",maximumFractionDigits:2}).format(cents/100);
  const displayTime=minutes=>String(Math.floor(minutes/60)).padStart(2,"0")+":"+String(minutes%60).padStart(2,"0");
  function load(){
    try {
      const parsed=JSON.parse(localStorage.getItem(storageKey)||"[]");
      return Array.isArray(parsed)?parsed.filter(b=>b&&typeof b.id==="string"&&studios.some(s=>s.id===b.studio&&s.staff.includes(b.stylist))&&Object.hasOwn(services,b.service)&&typeof b.date==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(b.date)&&!Number.isNaN(+dateObject(b.date))&&Number.isInteger(b.time)&&b.time>=540&&b.time<=1080):[];
    } catch {return [];}
  }
  let bookings=load();
  function save(next){
    bookings=next;
    try {localStorage.setItem(storageKey,JSON.stringify(bookings));return true;} catch {return false;}
  }
  let studio=studios[0], selected=null;
  const today=new Date();
  const endDate=new Date(today);
  endDate.setDate(endDate.getDate()+28);
  $("date").min=localDate(today);
  $("date").max=localDate(endDate);
  const firstDate=new Date(today);
  firstDate.setDate(firstDate.getDate()+1);
  if(studio.closed.includes(firstDate.getDay()))firstDate.setDate(firstDate.getDate()+1);
  $("date").value=localDate(firstDate);
  const text=(tag,value,cls)=>{
    const el=document.createElement(tag);
    el.textContent=value;
    if(cls)el.className=cls;
    return el;
  };
  function validDate(){
    return $("date").value&&$("date").validity.valid;
  }
  function activeService(){return services[$("service").value];}
  function availableSlots(){
    if(!validDate()||studio.closed.includes(dateObject($("date").value).getDay()))return [];
    const staff=$("stylist").value, length=activeService().minutes;
    const blocked=bookings.filter(b=>b.studio===studio.id&&b.stylist===staff&&b.date===$("date").value);
    const times=[];
    for(let time=9*60;time+length<=18*60;time+=45){
      const overlaps=blocked.some(b=>time<b.time+services[b.service].minutes&&time+length>b.time);
      const lunch=time<13*60+30&&time+length>12*60+30;
      const now=new Date();
      const elapsed=$("date").value===localDate(now)&&time<=now.getHours()*60+now.getMinutes();
      if(!lunch)times.push({time,available:!overlaps&&!elapsed});
    }
    return times;
  }
  function review(){
    const data=[["Studio",studio.name],["Service",activeService().name],["Stylist",$("stylist").value],["Date",validDate()?fmtDate($("date").value):"—"],["Time",selected===null?"—":displayTime(selected)]];
    $("summary").replaceChildren(...data.map(([label,value])=>{
      const row=document.createElement("div");row.append(text("dt",label),text("dd",value));return row;
    }));
    $("total").textContent=amount(activeService().cents);
  }
  function refreshStudioButtons(){
    $("studios").replaceChildren(...studios.map((s,i)=>{
      const b=text("button","","studio");b.type="button";
      b.setAttribute("aria-pressed",String(s.id===studio.id));
      const num=text("span","0"+(i+1),"studio-num");num.setAttribute("aria-hidden","true");
      b.append(num,text("b",s.name),text("small",s.area));
      b.addEventListener("click",()=>{
        if(studio===s)return;
        studio=s;
        populate();
        update(true);
        $("studios").querySelector('[aria-pressed="true"]').focus();
      });
      return b;
    }));
  }
  function populate(){
    const prevService=$("service").value;
    $("service").replaceChildren(...studio.services.map(id=>new Option(services[id].name+" · "+services[id].minutes+" min",id)));
    if(studio.services.includes(prevService))$("service").value=prevService;
    $("stylist").replaceChildren(...studio.staff.map(name=>new Option(name,name)));
    refreshStudioButtons();
  }
  function update(reset, focusTime){
    if(reset){selected=null;$("feedback").textContent="";$("confirmation").hidden=true;}
    const slots=availableSlots();
    if(selected!==null&&!slots.some(s=>s.time===selected&&s.available))selected=null;
    $("times").replaceChildren(...slots.map(({time,available})=>{
      const b=text("button",displayTime(time),"time");b.type="button";b.disabled=!available;
      b.dataset.time=String(time);
      b.setAttribute("aria-label",displayTime(time)+(available?"":" unavailable"));
      b.setAttribute("aria-pressed",String(time===selected));
      b.addEventListener("click",()=>{selected=time;$("feedback").textContent="";$("confirmation").hidden=true;update(false,time);});return b;
    }));
    const count=slots.filter(s=>s.available).length;
    $("availability").textContent=!validDate()?"Pick a date within the next 28 days.":!slots.length?"The studio is closed on this day. Try another date.":!count?"No times are left on this day. Try another date.":count+" available times"+(selected===null?".":". Selected "+displayTime(selected)+".");
    review();
    if(focusTime!==undefined)$("times").querySelector('[data-time="'+focusTime+'"]')?.focus();
  }
  function renderSaved(){
    $("count").textContent=String(bookings.length);
    if(!bookings.length){$("saved").replaceChildren(text("p","No bookings yet.","helper"));return;}
    $("saved").replaceChildren(...[...bookings].reverse().map(b=>{
      const appt=document.createElement("div");appt.className="appointment";
      const info=document.createElement("div");
      const s=studios.find(x=>x.id===b.studio);
      info.append(text("strong",s.name+" · "+services[b.service].name),text("span",fmtDate(b.date)+" "+displayTime(b.time)+" · "+b.stylist));
      const cancel=text("button","Cancel","secondary");cancel.type="button";
      cancel.setAttribute("aria-label","Cancel "+services[b.service].name+" at "+displayTime(b.time));
      cancel.addEventListener("click",()=>{
        save(bookings.filter(x=>x.id!==b.id));renderSaved();update(false);
        $("confirmation").hidden=true;
        $("feedback").textContent="Demo booking cancelled.";
        ($("saved").querySelector("button")||$("guest")).focus();
      });appt.append(info,cancel);return appt;
    }));
  }
  for(const id of ["date","service","stylist"])$(id).addEventListener("change",()=>update(true));
  $("form").addEventListener("submit",e=>{
    e.preventDefault();
    if(!validDate()){$("feedback").textContent="Choose an appointment date."; $("date").focus();return;}
    if(selected===null||!availableSlots().some(s=>s.time===selected&&s.available)){
      $("feedback").textContent="Select an available time first.";
      ($("times").querySelector("button:not(:disabled)")||$("date")).focus();return;
    }
    if(!$("guest").value.trim()){$("feedback").textContent="Enter a fictional guest name."; $("guest").focus();return;}
    const reference="SS-"+(globalThis.crypto?.randomUUID?.()||String(Date.now())).slice(-8).toUpperCase();
    const booking={id:reference,studio:studio.id,service:$("service").value,stylist:$("stylist").value,date:$("date").value,time:selected};
    const persisted=save([...bookings,booking]);
    $("confirmation").textContent="Demo booking confirmed. Reference "+reference+". "+(persisted?"No appointment was sent.":"Saved for this open page only.");
    $("confirmation").hidden=false;
    $("feedback").textContent="";
    selected=null;
    renderSaved();update(false);
  });
  window.addEventListener("storage",e=>{if(e.key===storageKey){bookings=load();renderSaved();update(false);}});
  populate();renderSaved();update(false);
})();
