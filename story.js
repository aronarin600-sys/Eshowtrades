(() => {
  const gold='#efc96c', mint='#46dfbb', blue='#75beff', pink='#ff8685', iris='#b39aff';
  const rect=(x,y,w,h,c,r=0,attrs='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" ${attrs}/>`;
  const dot=(x,y,r,c,attrs='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${attrs}/>`;
  const line=(d,c,w=2,attrs='')=>`<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" ${attrs}/>`;
  const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const group=(transform,body)=>`<g transform="${transform}">${body}</g>`;
  const label=(x,y,value,c=gold)=>`<text x="${x}" y="${y}" fill="${c}" font-family="Segoe UI, sans-serif" font-size="15" font-weight="600">${value}</text>`;
  const panel=(w,h)=>rect(0,0,w,h,'url(#glass)',14,'stroke="#839fc477" stroke-width="1.5"');
  const motion=(name,i)=>`class="${name}" style="animation-delay:-${i*.73}s"`;
  const bars=(n,c)=>repeat(n,i=>rect(i*9,-(12+i*7%32),5,12+i*7%32,c,2,motion('bar',i)));
  const defs=`<defs>
    <linearGradient id="glass" x2=".65" y2="1"><stop stop-color="#24384d"/><stop offset="1" stop-color="#090f1e"/></linearGradient>
    <radialGradient id="halo"><stop stop-color="#58b1ff" stop-opacity=".38"/><stop offset="1" stop-color="#307cff" stop-opacity="0"/></radialGradient>
    <radialGradient id="sun"><stop stop-color="#ffd085" stop-opacity=".48"/><stop offset="1" stop-color="#ff9933" stop-opacity="0"/></radialGradient>
    <radialGradient id="sphere" cx=".32" cy=".22" r=".8"><stop stop-color="#22486a"/><stop offset=".85" stop-color="#071426"/><stop offset="1" stop-color="#173451"/></radialGradient>
  </defs>`;
  // Fixed illustrative candles. No quotes or trading signals are fetched.
  function market(seed=0){
    const price=i=>221-i*3.1+30*Math.sin(i*.32+seed)+13*Math.cos(i*.85)+6*Math.sin(i*8);
    return repeat(7,i=>line('M0 '+(40*i)+'h540','#aacfff20',1))+
      repeat(12,i=>line('M'+(i*48)+' 0v280','#aacfff15',1))+
      repeat(45,i=>{
        const a=price(i),b=price(i+1),c=a>b?mint:pink;
        return line(`M${i*12+5} ${a-10}V${b+11}M${i*12+5} ${b-9}V${a+9}`,c,1.4)+
          rect(i*12+1,Math.min(a,b),8,Math.abs(a-b)+2,c,1,i>=42?motion('bar',i+seed):'')+
          rect(i*12,280-(8+i*17%33),8,8+i*17%33,c+'55',1);
      });
  }
  function orbit(){
    const pane=(x,y,a,c,delay,body)=>group(`translate(${x} ${y}) skewY(${a})`,
      `<g class="screen" style="--yaw:${a*1.3}deg;animation-delay:-${delay}s">`+
      repeat(3,i=>rect(-16+i*8,10-i*5,196,122,i===2?'url(#glass)':c+'14',12,
        `stroke="${c}" stroke-opacity="${.32+i*.28}" stroke-width="1.6"`))+
      rect(1,1,194,120,c+'0c',12)+line('M14 6h104',c+'88',2)+body+'</g>');
    const connection=(d,c)=>line(d,c+'27',10)+line(d,c,2)+line(d,'#ffffffbb',2,'class="trace"');
    const platform='M194 352L284 295Q310 284 336 295L426 352Q442 364 420 372L332 397Q310 403 288 397L200 372Q178 364 194 352Z';
    const person=(x,y,c)=>group(`translate(${x} ${y})`,dot(0,-6,6,c)+'<path d="M-11 9Q-10-1 0-1Q10-1 11 9Z" fill="'+c+'"/>');
    return dot(310,250,255,'url(#halo)')+
      connection('M310 138V324',mint)+connection('M118 272Q118 354 233 350',iris)+connection('M502 272Q502 354 387 350',blue)+
      group('translate(310 404) scale(1 .22)',dot(0,0,210,'url(#sun)'))+
      [mint,blue,gold].map((c,i)=>group('translate(0 '+(32-i*16)+')',
        '<path d="'+platform+'" fill="url(#glass)" stroke="'+c+'" stroke-width="2"/>'+line(platform,c+'30',8))).join('')+
      '<image href="eshow-logo-128.png" x="283" y="300" width="54" height="54"/>'+
      label(260,369,'eshowtrades')+
      pane(212,50,-9,mint,1,group('translate(9 14) scale(.33)',market(2)))+
      pane(28,146,9,iris,5,rect(12,14,172,94,iris+'1a',6)+dot(25,28,4,pink,motion('signal',1))+
        label(36,33,'LIVE','#fbf3ff')+group('translate(86 64) scale(2.1)',person(0,0,'#ded4ff'))+
        repeat(3,i=>person(162,30+i*28,iris))+line('M20 98H137',iris,3)+dot(84,98,4,'white'))+
      pane(398,177,-9,blue,3,repeat(3,i=>group('translate(24 '+(28+i*33)+')',
        person(0,0,i===1?mint:blue)+rect(20,-11,131-i*16,22,i===1?'#166455':'#294564',6)+
        rect(30,-4,85-i*9,3,'#dbeeff',1)+rect(30,3,55-i*6,2,'#8eb5cf',1)+dot(157,0,3,mint,motion('signal',i)))));
  }

  function desk(){
    // The two display areas share the photograph's intrinsic coordinate system.
    const monitor=(x,seed)=>group(`translate(${x} 301) scale(.77 .84)`,market(seed)+
      line('M0 182H538',blue,1.5,motion('trace',seed))+
      line('M0 225 Q60 110 164 168T340 130T530 75',gold,2));
    return '<image href="story-desk.png" width="1536" height="1024"/>'+
      monitor(58,2)+monitor(1063,4)+
      '<image href="eshow-logo-128.png" x="714" y="730" width="108" height="108" opacity=".65"/>';
  }
  function chart(){
    const overlays=[
      rect(205,0,70,280,mint+'20')+line('M240 0V280',mint,2,'class="trace"')+dot(240,165,9,mint,motion('signal',2)),
      repeat(3,i=>rect(18+180*i,209,140,71,blue+'36',4)+group('translate('+(26+180*i)+' 276) scale(1 1.35)',bars(14,blue))),
      line('M0 245L530 105M0 146L530 6',iris,2,'class="trace"')+line('M0 195L530 55',gold,2)
    ];
    return group('translate(10 32)',panel(600,364)+label(28,36,'XAU / USD')+group('translate(30 58)',market()+overlays.map((s,i)=>`<g class="overlay" opacity="${i?0:1}">${s}</g>`).join('')));
  }
  function world(){
    return dot(310,224,270,'url(#halo)')+dot(310,224,190,'url(#sphere)','stroke="#82caff"')+
      group('translate(310 224) rotate(-16)',repeat(11,i=>{
        const y=(i-5)*32;
        return `<ellipse rx="${Math.sqrt(190**2-y*y)}" ry="12" cy="${y}" fill="none" stroke="#83c9ff44"/><ellipse rx="${i*17+8}" ry="190" stroke="#83c9ff44" fill="none"/>`;
      }))+
      [[155,180,384,296],[384,296,425,114],[425,114,215,360],[215,360,155,180],[155,180,425,114],[425,114,476,255],[476,255,215,360]].map(([x,y,u,v],i)=>
        line(`M${x} ${y}Q${(x+u)/2} ${Math.min(y,v)-132} ${u} ${v}`,i%2?mint:gold,2,'class="trace"')+dot(x,y,17,'url(#sun)',motion('signal',i))+dot(x,y,5,'#fff2c9')).join('');
  }
  const stages={
    analysis: group('translate(12 10) scale(.29)',market())+
      '<g class="lens">'+dot(107,40,25,'#46dfbb19','stroke="'+mint+'" stroke-width="4"')+
      line('M125 58l19 19',mint,6)+'</g>',
    plan: rect(52,10,76,90,'#191c34',8,'stroke="'+iris+'" stroke-width="3"')+
      rect(74,4,32,13,iris,5)+repeat(3,i=>group('translate(65 '+(35+i*23)+')',
        line('M0 0l5 5 9-11',mint,3,motion('tick',2-i))+line('M23 0h26',iris,3))),
    execution: rect(24,10,132,80,'#081721',6,'stroke="'+blue+'" stroke-width="2"')+
      group('translate(30 20) scale(.22)',market(4))+rect(14,92,152,6,blue,3)+
      dot(41,24,4,pink,'class="pulse"')+dot(41,24,4,pink)+label(50,30,'LIVE','#ffb6a8'),
    review: group('translate(30 90) scale(1.55 1.85)',bars(9,pink))+
      line('M16 36H161',gold,2,'class="trace"'),
    growth: [gold,blue,mint].map((c,i)=>group('translate(90 '+(80-24*i)+')',
      '<g '+motion('layer',i)+'>'+
      '<path d="M-45 0L0-21L45 0L0 21Z" stroke="'+c+'" stroke-width="2" fill="#121f29"/>'+
      '<path d="M-43 0L0-20L43 0L0 20Z" fill="'+c+'77" '+motion('signal',i)+'/></g>')).join('')+
      line('M90 37V21M82 29L90 21L98 29','#fff',2)
  };
  const scenes={orbit,desk,chart,world};
  const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
    entry.target.classList.toggle('resting',!entry.isIntersecting);
  }));
  document.querySelectorAll('.story [data-art]').forEach(el=>{
    const key=el.dataset.art;
    const svg=`<svg viewBox="0 0 ${key==='desk'?'1536 1024':scenes[key]?'620 460':'180 105'}">${defs}${scenes[key]?scenes[key]():stages[key]}</svg>`;
    if(key==='desk'){
      el.setAttribute('aria-label','Illustration of an anonymous trader watching simulated gold charts');
      el.removeAttribute('aria-hidden');
      el.setAttribute('role','img');
    }
    el.innerHTML=svg.replaceAll('id="','id="'+key+'-').replaceAll('url(#','url(#'+key+'-');
    observer.observe(el);
  });
  const timeline = document.getElementById('difference');
  const next = timeline?.querySelector('.story-next');
  if (next) {
    // Only a new gesture after the final milestone can leave About.
    const atEnd = () => {
      const rect = next.getBoundingClientRect();
      return rect.top >= 0 && rect.bottom <= window.innerHeight + 1;
    };
    const advance = () => window.location.assign(next.href);
    let start = null;
    timeline.addEventListener('touchstart', event => {
      start = event.touches.length === 1 && atEnd() ? event.touches[0] : null;
    }, {passive:true});
    timeline.addEventListener('touchcancel', () => { start = null; });
    timeline.addEventListener('touchend', event => {
      const origin = start;
      start = null;
      if (!origin || event.touches.length) return;
      const end = event.changedTouches[0];
      const rise = origin.clientY - end.clientY;
      if (rise >= 60 && rise > Math.abs(origin.clientX - end.clientX) * 1.5) advance();
    }, {passive:true});

    // Ignore trackpad momentum from the scroll that revealed the link.
    let lastWheel = -Infinity, distance = 0, ready = false;
    window.addEventListener('wheel', event => {
      if (event.timeStamp - lastWheel > 250) {
        ready = timeline.contains(event.target) && atEnd();
        distance = 0;
      }
      lastWheel = event.timeStamp;
      if (event.ctrlKey || event.deltaY <= Math.abs(event.deltaX)) ready = false;
      if (!ready) return;
      distance += event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1);
      if (distance >= 48) {
        ready = false;
        advance();
      }
    }, {passive:true});
  }
  const buttons=document.querySelectorAll('.story [data-layer]');
  function select(button){
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
    document.querySelectorAll('.story .overlay').forEach((layer,i)=>layer.setAttribute('opacity',i===Number(button.dataset.layer)?1:0));
    document.getElementById('layer-note').textContent=button.dataset.note;
  }
  buttons.forEach(b=>{
    b.addEventListener('click',()=>select(b));
    b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse') select(b)});
  });
})();
