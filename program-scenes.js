// All scenes share a 600 x 400 stage. No market feeds or account data.
(() => {
  const catalog = document.querySelector('#mentorship.catalog, .academy .showcase');
  if (!catalog) return;
  const repeat = (n, render) => Array.from({length:n}, (_, i) => render(i)).join('');
  const label = (x,y,value,size=17,color='#eff5ff') =>
    `<text x="${x}" y="${y}" fill="${color}" font-size="${size}">${value}</text>`;
  const dot = (x,y,r=5,color='currentColor') =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
  const path = (d, color='currentColor', width=2, extra='') =>
    `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" ${extra}/>`;

  function plane(x,y,w,h,z,angle,body,kind='screen',tilt=-4) {
    return `<div class="plane ${kind}" style="left:${x/6}%;top:${y/4}%;width:${w/6}%;height:${h/4}%;
      --depth:${z/6}cqw;--angle:${angle}deg;--tilt:${tilt}deg;--delay:-${1+(x%40)/10}s">
      ${body ? `<svg viewBox="0 0 ${w} ${h}">${body}</svg>` : ''}
    </div>`;
  }
  const grid = (w,h) => '<g opacity=".12">' +
    repeat(7,i=>path(`M${10+i*(w-20)/6} 8V${h-8}`,'currentColor',1)) +
    repeat(5,i=>path(`M8 ${10+i*(h-20)/4}H${w-8}`,'currentColor',1)) + '</g>';

  // A repeating sequence of fictional closes. Only the newest candle forms in place.
  const samples = [70,62,67,51,54,45,34,42,30,22,35,32,46,37,49,63,59,78,71,80,67,61,68,55,43,49,33,24,29,43,40,57];
  function chart(id, title, levels) {
    const marks = levels.map(([name,y,color],i) =>
      path(`M12 ${y}H292`,color,1.5,'stroke-dasharray="5 4"') +
      `<g class="pulse" style="--delay:-${i*.7}s">${dot(287,y,5,color)}</g>
       <rect x="294" y="${y-12}" width="95" height="24" rx="5" fill="${color}" opacity=".19"/>` +
      label(302,y+5,name,15,color)).join('');
    return `<svg viewBox="0 0 400 236" preserveAspectRatio="none">
      <defs><clipPath id="plot-${id}"><rect x="12" y="36" width="278" height="185"/></clipPath></defs>
      ${label(id==='training'?92:15,25,title,17)}${label(id==='private'?205:312,25,'XAU/USD',15,'currentColor')}
      <g transform="translate(0 34)">${grid(400,194)}</g>
      <g clip-path="url(#plot-${id})"><g class="tape">${repeat(25,()=>'<path/>')}</g></g>
      ${marks}</svg>`;
  }
  function animateChart(rig, offset) {
    const tape = rig.querySelector('.tape');
    const bars = [...tape.children];
    let previous = -1;
    return time => {
      const step = time / 690 + offset;
      const index = Math.floor(step), progress = step-index;
      tape.setAttribute('transform',`translate(${-12*progress} 0)`);
      for (let i = previous === index ? 24 : 0; i < bars.length; i++) {
        const n = (index+i)%samples.length;
        const fraction = i === 24 ? progress : 1;
        const open = 42 + 1.85*samples[n];
        const close = open + (samples[(n+1)%samples.length]-samples[n])*1.85*fraction + 4*Math.sin(fraction*Math.PI*4);
        const top = Math.min(open,close), bottom = Math.max(open,close);
        const wick = (6+n%7)*fraction;
        const x = i*12+6;
        bars[i].setAttribute('d',`M${x-1} ${top-wick}h2V${bottom+wick}h-2Z M${x-4} ${top}h8v${Math.max(2,bottom-top)}h-8Z`);
        bars[i].setAttribute('fill',close<open?'currentColor':'#fa869c');
      }
      previous = index;
    };
  }
  function panel(title,sub,notice=false) {
    return `<g transform="translate(13 13)">
      <rect width="33" height="33" rx="9" fill="currentColor" opacity=".16"/>
      ${path(notice?'M7 17l7 7 12-15':'M8 24V14M16 24V7M24 24V11','currentColor',3)}
      ${label(43,13,title,17)}${label(43,34,sub,14,'currentColor')}</g>`;
  }
  function metrics(title) {
    return label(12,23,title,17) + repeat(3,i=>
      `<rect x="13" y="${34+i*13}" width="128" height="6" rx="3" fill="#ffffff20"/>
       <rect class="meter" style="--delay:-${i*1.5}s" x="13" y="${34+i*13}" width="${[117,83,103][i]}" height="6" rx="3" fill="currentColor"/>`);
  }
  function classroom() {
    return dot(17,20,6,'#ff547a') + label(30,26,'LIVE SESSION',16) +
      path('M10 38H162','#ffffff30',1) +
      repeat(4,i=>`<g transform="translate(22 ${65+i*36})">
        ${dot(0,0,15,['#478aff','#8560cf','#168a9b','#405881'][i])}
        ${dot(0,-4,5,'white')}<path fill="white" d="M-9 8Q0 -7 9 8Z"/>
        ${dot(10,8,4,'#50ffc6')}
        ${label(23,5,['Mentor','Alex','Mira','Sam'][i],16)}
        ${repeat(i===0||i===2?7:0,j=>`<rect class="voice" style="--delay:-${(j*7+i)*.13}s" x="${90+j*7}" y="-11" width="4" height="22" rx="2" fill="currentColor"/>`)}
      </g>`);
  }
  function desk(x,y,w,angle) {
    const scale = w/230;
    return plane(x,y,w,84*scale,4,angle,`<g transform="scale(${scale})">
      <path fill="#090e1a" stroke="#73819f" d="M98 0H132L139 42H185L199 51H31L45 42H91Z"/>
      ${path('M34 51H196','currentColor',3)}
      <path fill="#151d32" stroke="#687190" d="M21 57H174L191 81H1Z"/>
      ${repeat(3,r=>repeat(14,c=>`<rect x="${20+c*11-r*4}" y="${60+r*7}" width="8" height="4" rx="1" fill="currentColor" opacity="${.28+(c%3)*.2}"/>`))}
      <ellipse cx="210" cy="69" rx="13" ry="10" fill="#1d263b" stroke="currentColor"/>
      </g>`,'stand',0);
  }
  function terminal(role,side) {
    const series = side ? 'M8 46L20 54L36 28L49 38L62 19L75 28L90 24L104 41L117 34L131 38L149 16L157 24L168 9' :
      'M8 58L22 43L33 51L49 29L64 37L77 17L95 36L108 29L118 39L143 12L153 19L168 9';
    return label(13,24,role,17,'currentColor') + dot(160,18,5,'#69ffdb') +
      `<g transform="translate(2 28)">${grid(173,73)}
      ${path(series,'#ffffff42',6)}
      ${path(series,'currentColor',3,'class="flow" stroke-dasharray="42 6"')}
      ${repeat(17,i=>`<rect x="${8+i*9.6}" y="65" width="6" height="${5+(i*7+side)%14}" class="voice" style="--delay:-${i*.19}s" fill="currentColor"/>`)}</g>`;
  }

  function compose(scene) {
    const floor = plane(-80,132,760,372,-40,0,'','floor',70);
    const green='#63ffbd', pink='#ff91a5';
    if (scene === 'training') {
      return floor + desk(212,263,255,-12) +
        plane(186,63,374,215,-8,-13,chart(scene,'Market analysis',[
          ['Target',66,green],['Exit',104,'#ffc983'],['Entry',148,'#75deff'],['Stop loss',201,pink]
        ])) +
        plane(34,95,173,202,12,23,classroom()) +
        plane(49,23,180,60,60,12,panel('Lesson 03','Trade execution'),'screen glass') +
        plane(384,279,158,80,50,-15,metrics('Risk analysis'),'screen glass');
    }
    if (scene === 'private') {
      const stream = 'M145 12C250 12 221 75 285 75S324 12 425 12';
      return floor + plane(112,33,376,219,-45,0,chart(scene,'Shared analysis',[
        ['Plan',120,'#e1c5ff']
      ])) +
        plane(15,237,570,110,0,0,
          path(stream,'#8e51ff66',14)+path(stream,'#bc98ff',2)+
          path(stream,'white',4,'class="flow" stroke-dasharray="10 38"'),'connections') +
        desk(47,284,174,21)+desk(379,284,174,-21)+
        plane(43,186,179,122,45,22,terminal('MENTOR',0))+
        plane(378,186,179,122,45,-22,terminal('TRADER',2))+
        plane(26,77,160,80,32,18,metrics('Capital allocation'),'screen glass')+
        plane(394,55,181,60,42,-19,panel('Strategy','Plan review',true),'screen glass');
    }
    return floor +
      plane(59,95,469,235,-5,12,chart(scene,'Signal breakdown',[
        ['Take profit',62,green],['Entry',126,'#fcd588'],['Stop loss',176,pink]
      ]))+
      plane(45,23,207,60,64,12,panel('New setup','Entry defined',true),'screen glass notice')+
      plane(374,26,202,60,40,-15,panel('Trade update','Review target',true),'screen glass notice')+
      plane(51,298,160,81,55,16,metrics('Setup analysis'),'screen glass')+
      plane(337,301,213,60,60,-16,panel('Management','Risk reviewed',true),'screen glass');
  }

  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const button = catalog.querySelector('.scene-note button:not(.zoom)');
  const scenes = [...catalog.querySelectorAll('.studio')].map((studio,i) => {
    const rig = document.createElement('div');
    rig.className='rig';
    rig.innerHTML=compose(studio.parentElement.dataset.scene);
    studio.append(rig);
    const zoom = catalog.querySelector('.zoom');
    if (zoom) {
      const chartPanel = rig.querySelector('clipPath').closest('.plane');
      chartPanel.classList.add('main-chart');
      zoom.hidden = false;
      zoom.addEventListener('click', () => {
        const focused = studio.classList.toggle('focused');
        zoom.textContent = focused ? 'Full scene' : 'Zoom in';
      });
    }
    const draw = animateChart(rig,[0,8,13][i]);
    draw(0);
    studio.addEventListener('pointermove',e=>{
      if (!studio.classList.contains('playing') || e.pointerType !== 'mouse') return;
      const bounds = studio.getBoundingClientRect();
      rig.style.setProperty('--yaw', ((e.clientX-bounds.left)/bounds.width-.5)*12+'deg');
      rig.style.setProperty('--pitch', (.5-(e.clientY-bounds.top)/bounds.height)*10+'deg');
    });
    studio.addEventListener('pointerleave',()=>rig.removeAttribute('style'));
    return {studio,rig,draw,visible:!window.IntersectionObserver,elapsed:0};
  });

  // One clock for all visible charts. CSS handles the other layers independently.
  let paused=false, frame=0, last=0;
  function tick(now) {
    if (now-last >= 1000/30) {
      for (const scene of scenes) if (scene.visible) {
        scene.elapsed += Math.min(now-last,100);
        scene.draw(scene.elapsed);
      }
      last=now;
    }
    frame=requestAnimationFrame(tick);
  }
  function sync() {
    const run = !paused && !preference.matches && !document.hidden;
    button.hidden=preference.matches;
    button.textContent=(paused?'Play':'Pause') + (catalog.matches('.catalog')?' animations':'');
    for (const {studio,rig,visible} of scenes) {
      studio.classList.toggle('playing',run && visible);
      if (!run) rig.removeAttribute('style');
    }
    if (run && scenes.some(s=>s.visible)) {
      if (!frame) {
        last=performance.now();
        frame=requestAnimationFrame(tick);
      }
    } else {
      cancelAnimationFrame(frame);
      frame=0;
    }
  }
  if (window.IntersectionObserver) {
    const observer=new IntersectionObserver(entries=>{
      for (const entry of entries) {
        scenes.find(s=>s.studio===entry.target).visible=entry.isIntersecting;
      }
      sync();
    });
    scenes.forEach(s=>observer.observe(s.studio));
  }
  button.addEventListener('click',()=>{paused=!paused;sync()});
  document.addEventListener('visibilitychange',sync);
  preference.addEventListener('change',sync);
  sync();
})();
