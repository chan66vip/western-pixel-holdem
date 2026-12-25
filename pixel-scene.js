(() => {
  const host = document.getElementById('scene');
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 360;
  host.append(canvas);
  const g = canvas.getContext('2d');
  g.imageSmoothingEnabled = false;
  let seed = 912;
  const rand = n => { seed = (seed * 1664525 + 1013904223) >>> 0; return Math.floor(seed / 4294967296 * n); };
  const rect = (x,y,w,h,c) => { g.fillStyle=c; g.fillRect(x,y,w,h); };
  function ellipse(x,y,rx,ry,c) {
    for (let dy=-ry;dy<=ry;dy++) {
      const dx=Math.floor(rx*Math.sqrt(Math.max(0,1-dy*dy/(ry*ry))));
      rect(x-dx,y+dy,dx*2+1,1,c);
    }
  }
  function poly(points,c) {
    const ys=points.map(p=>p[1]);
    for(let y=Math.min(...ys);y<Math.max(...ys);y++) {
      const xs=[];
      for(let i=0,j=points.length-1;i<points.length;j=i++) {
        const [a,b]=points[j], [d,e]=points[i];
        if((b<=y && e>y)||(e<=y && b>y)) xs.push(a+(y-b)*(d-a)/(e-b));
      }
      xs.sort((a,b)=>a-b);
      for(let i=0;i+1<xs.length;i+=2) rect(Math.ceil(xs[i]),y,Math.floor(xs[i+1])-Math.ceil(xs[i])+1,1,c);
    }
  }
  function line(x,y,xx,yy,c) {
    const dx=Math.abs(xx-x),dy=-Math.abs(yy-y),sx=x<xx?1:-1,sy=y<yy?1:-1;
    let err=dx+dy;
    while(true) { rect(x,y,1,1,c); if(x===xx&&y===yy) break;
      const e=2*err; if(e>=dy){err+=dy;x+=sx;} if(e<=dx){err+=dx;y+=sy;}
    }
  }
  let state = { bets: [0,0,0,0], present: [true,true,true,true], folded: [false,false,false,false] };
  let gesture = null, animation = 0, signature = '';
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  function drawScene() {
  seed = 912;
  const motion = gesture ? Math.round(Math.sin(gesture.progress * Math.PI) * 7) : 0;
  // Timber walls and floor
  rect(0,0,640,360,'#241711');
  for(let y=0;y<203;y+=12) {
    rect(0,y,640,11,['#493021','#513625','#563924','#4d3222'][rand(4)]);
    rect(0,y+10,640,2,'#2d1d16');
    for(let k=0;k<19;k++) {
      const x=rand(640), yy=y+2+rand(7);
      rect(x,yy,3+rand(21),1,rand(2)?'#64432b':'#3e281b');
    }
    for(let x=(y%3)*47;x<640;x+=143) {rect(x,y,2,11,'#342218');rect(x+3,y+3,1,2,'#9b7045');}
  }
  poly([[0,191],[640,191],[640,360],[0,360]],'#503323');
  for(let x=-600;x<1250;x+=38) line(320+Math.floor((x-320)*.36),191,x,359,'#2c1e17');
  for(let y=203;y<360;y+=15) {
    rect(0,y,640,2,'#39251a');
    for(let k=0;k<20;k++) rect(rand(640),y+3+rand(10),4+rand(24),1,'#69442b');
  }
  // Woven rug beneath the table, visible around its edge.
  poly([[104,250],[524,250],[603,360],[36,360]],'#38241d');
  poly([[110,253],[519,253],[588,360],[50,360]],'#704436');
  for(let y=260;y<360;y+=8) {
    const left=110-Math.floor((y-253)*.56), right=519+Math.floor((y-253)*.64);
    rect(left,y,5,2,'#b18155');rect(right-5,y,5,2,'#b18155');
  }
  for(let y=270;y<360;y+=12) for(let x=120;x<520;x+=18) {
    rect(x,y,3,1,'#8b5841');rect(x+1,y-1,1,3,'#8b5841');
  }
  // Windows, distant mesas and street
  function windowAt(x,y,w,h) {
    rect(x-6,y-6,w+12,h+13,'#251811');
    rect(x-4,y-4,w+8,h+8,'#97613a');
    rect(x,y,w,h,'#83a9aa');
    rect(x,y+8,w,12,'#99b8b1');
    poly([[x,y+29],[x+13,y+23],[x+25,y+26],[x+38,y+17],[x+53,y+21],[x+w,y+15],[x+w,y+h],[x,y+h]],'#718a86');
    poly([[x,y+42],[x+19,y+34],[x+32,y+35],[x+41,y+29],[x+63,y+35],[x+w,y+27],[x+w,y+h],[x,y+h]],'#997951');
    rect(x,y+h-13,w,13,'#b19467');
    for(let i=0;i<7;i++) rect(x+rand(w-4),y+h-11+rand(9),2+rand(7),1,'#806d50');
    rect(x+Math.floor(w/2)-2,y,4,h,'#513521');
    rect(x,y+Math.floor(h*.55),w,3,'#513521');
    rect(x-7,y+h,w+14,5,'#75492d');
    rect(x-7,y+h+5,w+14,3,'#2b1c14');
    line(x-3,y-3,x+w+3,y-3,'#b47d49');
  }
  windowAt(30,20,100,75);
  windowAt(151,20,100,75);
  // Open swinging doors reveal the dusty street behind the saloon.
  rect(272,14,111,181,'#241710');
  rect(276,17,103,173,'#805333');
  rect(282,22,91,164,'#668487');
  poly([[282,61],[295,49],[308,53],[326,39],[345,47],[373,39],[373,100],[282,100]],'#748887');
  poly([[282,76],[299,66],[313,69],[335,56],[354,63],[373,56],[373,113],[282,113]],'#a08059');
  rect(282,91,91,95,'#a58861');
  for(let i=0;i<25;i++) rect(283+rand(86),94+rand(86),2+rand(8),1,'#8b7151');
  rect(279,21,4,164,'#b07b46');rect(372,21,4,164,'#50341f');
  function swingingDoor(x, flip) {
    const P=(points,c)=>poly(points.map(([a,b])=>[x+(flip?42-a:a),b]),c);
    P([[0,102],[36,107],[42,112],[42,158],[0,151]],'#322117');
    P([[2,105],[35,110],[39,114],[39,153],[2,148]],'#805232');
    for(let i=0;i<5;i++) {
      const y=113+i*7;
      P([[5,y],[35,y+4],[35,y+6],[5,y+2]],'#a16c3d');
      P([[5,y+2],[35,y+6],[35,y+7],[5,y+3]],'#4a301e');
    }
    P([[2,105],[5,106],[5,149],[2,148]],'#bd8850');
    P([[36,111],[39,114],[39,154],[36,153]],'#593922');
  }
  swingingDoor(283,false); swingingDoor(330,true);
  rect(270,12,115,5,'#a67440');rect(270,17,115,2,'#342117');
  // Back bar shelves and bottles
  rect(414,18,207,100,'#291b14');
  rect(420,23,195,89,'#39251a');
  for(let shelf=0;shelf<3;shelf++) {
    const base=46+shelf*30;
    for(let x=425;x<609;x+=11+rand(6)) {
      const c=['#527155','#8f663c','#96513a','#647b70','#a28850'][rand(5)];
      const h=9+rand(9);
      rect(x+2,base-h-3,3,4,'#bd9b64');
      rect(x+1,base-h,5,3,c);
      rect(x,base-h+3,7,h-3,c);
      rect(x+1,base-7,5,3,'#c7ad75');
      rect(x+1,base-h+3,1,Math.max(1,h-10),'#b6a475');
    }
    rect(415,base,206,3,'#a16a3b');rect(415,base+3,206,3,'#241710');
  }
  rect(410,113,216,9,'#805333');rect(406,121,224,5,'#2a1a12');
  // Bar front, brass trim and inset timber panels.
  rect(407,126,224,61,'#3a261a');
  rect(403,125,231,7,'#a67140');rect(403,132,231,3,'#4a2d1b');
  for(let x=414;x<625;x+=35) {
    rect(x,139,28,39,'#68432a');rect(x+2,141,24,34,'#503321');
    rect(x+4,143,20,2,'#795032');rect(x+4,145,2,26,'#67432b');
  }
  rect(405,180,230,3,'#b18a4c');rect(405,184,230,3,'#2c1c14');
  // A small brass cash bell and glassware on the counter.
  rect(596,122,12,2,'#39271a');rect(598,119,8,3,'#b78846');
  rect(600,117,4,2,'#e2b76a');
  for(const x of [566,577,588]) {
    rect(x,116,5,7,'#9b9c7c');rect(x+1,117,1,4,'#d2c69a');
    rect(x-1,123,7,1,'#c7ab75');
  }
  // Beams and hanging lamps
  rect(0,0,640,8,'#302016');rect(0,8,640,3,'#735033');
  for(const x of [12,260,392,630]) {
    rect(x,8,8,186,'#342218');rect(x+1,9,2,181,'#795134');
  }
  for(const x of [92,385,552]) {
    rect(x,0,2,21,'#3a281b');
    poly([[x-9,25],[x-5,20],[x+5,20],[x+10,25]],'#302015');
    rect(x-7,25,14,3,'#ab7540');rect(x-5,28,10,8,'#e2a94f');
    rect(x-3,29,5,6,'#ffe08a');
    rect(x-7,36,14,2,'#704727');
  }
  // Upright saloon piano, with a raised lid and individual ivory keys.
  rect(18,126,91,63,'#2a1b14');
  rect(21,129,85,51,'#68432b');
  rect(25,133,77,27,'#503321');
  rect(28,136,71,2,'#9b6a3b');
  rect(31,140,65,17,'#593824');
  rect(17,124,94,4,'#a47140');rect(19,128,90,2,'#392419');
  rect(16,159,96,12,'#332117');rect(19,160,90,7,'#c3aa7d');
  for(let x=21,i=0;x<107;x+=4,i++) {
    rect(x,161,1,6,'#876e4e');
    if (![2,6].includes(i%7)) rect(x+2,160,2,4,'#33271d');
  }
  rect(16,167,96,4,'#986136');rect(21,171,85,8,'#5c3823');
  rect(25,179,6,15,'#3c261a');rect(96,179,6,15,'#3c261a');
  rect(25,192,8,3,'#9a6638');rect(95,192,9,3,'#9a6638');
  // Sheet music resting on the piano stand.
  poly([[48,139],[60,137],[73,139],[73,156],[48,156]],'#bca579');
  line(60,139,60,155,'#876b46');
  for(let y=143;y<154;y+=3) {rect(50,y,8,1,'#80684a');rect(63,y,8,1,'#80684a');}
  // A framed landscape on the wall between the seats.
  rect(209,112,46,35,'#302018');rect(211,114,42,31,'#a37341');
  rect(214,117,36,25,'#76908a');
  poly([[214,135],[224,125],[229,129],[237,122],[250,133],[250,142],[214,142]],'#806346');
  rect(215,139,34,3,'#a48254');
  // Seated patrons, drawn in local pixel coordinates
  function patron(cx,top,coat,light,hat,skin,variant) {
    const x=cx-38,y=top;
    const R=(a,b,w,h,c)=>rect(x+a,y+b,w,h,c);
    const P=(p,c)=>poly(p.map(([a,b])=>[x+a,y+b]),c);
    // chair and silhouette
    R(5,43,65,59,'#352116');R(8,45,59,5,'#815536');
    P([[17,55],[29,50],[49,50],[61,57],[70,75],[75,106],[1,106],[6,77]],'#251b18');
    P([[19,57],[30,53],[48,54],[59,59],[66,78],[70,104],[5,104],[10,78]],coat);
    P([[19,58],[28,55],[24,74],[14,83],[9,94],[8,79]],light);
    P([[50,57],[59,61],[66,81],[61,86],[55,71]],light);
    P([[28,54],[37,63],[47,54],[50,60],[40,74],[30,66]],'#d1b991');
    P([[34,63],[39,64],[42,77],[37,84],[35,72]],variant?'#873d32':'#b18a4b');
    if(variant === 1) {
      P([[23,60],[29,58],[33,98],[26,99]],'#39291e');
      P([[49,58],[54,61],[51,99],[45,99]],'#39291e');
    } else if (variant === 2) {
      P([[24,57],[31,57],[38,75],[32,98],[22,96]],'#412b24');
      P([[47,57],[53,61],[55,96],[43,98],[40,75]],'#412b24');
      line(x+28,y+64,x+35,y+78,'#bc8460');
      line(x+50,y+64,x+43,y+78,'#bc8460');
    } else {
      line(x+24,y+60,x+30,y+98,'#bd9058');
      line(x+53,y+61,x+47,y+98,'#bd9058');
    }
    for(let b=75;b<100;b+=8) R(39,b,2,2,'#d5ad6c');
    // Neck, ears, face and hair
    R(30,43,18,12,'#875039');R(32,46,13,8,skin);
    R(23,30,5,12,'#a96548');R(49,30,5,12,'#a96548');
    P([[26,27],[49,27],[51,36],[47,48],[42,52],[32,49],[27,42]],'#633b2d');
    P([[28,28],[48,29],[48,38],[44,46],[38,48],[31,43]],skin);
    R(30,32,4,2,'#e0a46f');R(40,32,5,2,'#db9966');
    R(29,34,7,2,'#503021');R(41,34,7,2,'#503021');
    R(31,36,3,2,'#2b211c');R(42,36,3,2,'#2b211c');
    R(37,36,3,6,'#b57750');R(34,42,10,2,'#493025');
    if(variant === 1) { R(29,43,17,3,'#57372a');R(35,46,6,1,'#663d2e'); }
    else if (variant === 2) {
      P([[28,41],[35,43],[43,43],[49,40],[46,48],[38,52],[31,48]],'#705445');
      R(32,44,3,3,'#a18468');R(38,47,4,2,'#a18468');
    }
    else R(35,45,7,1,'#663d2e');
    if (!variant) {
      // The middle player has swept-back hair and a waistcoat.
      P([[24,31],[24,22],[28,16],[35,13],[44,14],[50,19],[52,28],[49,33],
        [46,27],[39,24],[32,27],[28,33]],'#352820');
      P([[27,23],[31,18],[40,16],[46,19],[38,19],[31,23]],'#68503a');
      R(26,29,3,11,'#463227');R(48,29,3,10,'#463227');
      R(31,20,7,1,'#8a6949');
    } else {
      // Hat brim and crown
      P([[12,26],[23,23],[27,14],[31,10],[44,9],[49,13],[53,23],[65,25],[67,28],[57,31],[21,31],[10,29]],'#2d211a');
      P([[24,24],[28,15],[32,12],[43,11],[48,15],[51,24]],hat);
      P([[28,16],[32,12],[43,12],[46,15],[36,14]],'#b68a55');
      R(24,22,28,3,'#573725');
      P([[13,26],[25,24],[51,24],[63,26],[57,28],[22,29]],hat);
      R(19,26,12,1,'#c39a61');
      if (variant === 2) {
        R(28,38,8,2,'#583827');R(42,38,7,2,'#583827');
        R(32,45,13,3,'#694635');R(35,48,7,2,'#a07450');
      }
    }
  }
  function emptyChair(cx, y) {
    rect(cx-32,y,64,52,'#332116');rect(cx-28,y+4,56,40,'#805333');
    rect(cx-24,y+8,48,32,'#533522');
    for(let x=cx-20;x<cx+24;x+=10) rect(x,y+9,3,30,'#9a693e');
    rect(cx-34,y+44,68,6,'#a16e40');
  }
  const patrons = [
    [1,165,99,'#71503a','#956a47','#94683d','#b77c53',1],
    [2,320,78,'#465b61','#668087','#63513a','#be825b',0],
    [3,476,99,'#6b3930','#945346','#52402d','#a76d4e',2]
  ];
  for(const [seat,x,y,coat,light,hat,skin,variant] of patrons) {
    if (!state.present[seat]) emptyChair(x,y+46);
    else {
      const lean = gesture && gesture.seat === seat ? (gesture.action === 'fold' ? motion : -Math.floor(motion/3)) : 0;
      patron(x,y+lean,coat,light,hat,skin,variant);
    }
  }
  // Table rim, felt and chips
  ellipse(320,267,245,66,'#241710');
  ellipse(320,261,243,65,'#4a2a19');
  ellipse(320,256,242,64,'#9b6336');
  ellipse(320,253,237,61,'#c18a4e');
  ellipse(320,252,232,58,'#402b1e');
  ellipse(320,251,227,55,'#254a3b');
  ellipse(320,249,223,52,'#35634d');
  for(let k=0;k<1200;k++) {
    const x=98+rand(445), y=197+rand(105);
    if(((x-320)/221)**2+((y-249)/51)**2<1)
      rect(x,y,1+rand(2),1,rand(2)?'#3a6951':'#315b47');
  }
  function chips(x,y,count,color) {
    ellipse(x+2,y+2,8,3,'#23372a');
    for(let i=0;i<count;i++) {
      const yy=y-i*3;
      rect(x-6,yy-2,13,3,color);rect(x-4,yy-1,2,2,'#d9c598');
      rect(x+2,yy-1,2,2,'#d9c598');
      ellipse(x,yy-3,6,2,'#d8bd87');
      ellipse(x,yy-3,4,1,color);
    }
  }
  const chipPositions = [[224,280],[158,223],[319,206],[483,223]];
  for(const [seat,[baseX,baseY]] of chipPositions.entries()) {
    const bet = state.bets[seat];
    if (!bet || state.folded[seat]) continue;
    const moving = gesture && gesture.seat === seat && ['call','raise'].includes(gesture.action);
    const offset = moving ? Math.round((1-gesture.progress)*8) : 0;
    const x=baseX, y=baseY+(seat===0 ? -offset : offset);
    const count=Math.min(5, Math.max(1, Math.ceil(Math.log2(bet+1))));
    chips(x,y,count,bet >= 10 ? '#923d32' : '#486c78');
    if(bet >= 4) chips(x+13,y+2,Math.min(4,Math.floor(bet/4)),'#d2a45a');
  }
  // Hands resting at the rail
  function hand(x,y,skin,cuff) {
    poly([[x-11,y-3],[x-4,y-5],[x+4,y-3],[x+12,y],[x+13,y+3],[x+8,y+4],[x-1,y+2],[x-8,y+3]],'#5d3929');
    poly([[x-9,y-3],[x-3,y-4],[x+5,y-2],[x+11,y+1],[x+9,y+2],[x,y+1],[x-7,y+2]],skin);
    line(x+2,y-1,x+8,y+1,'#855038');rect(x-13,y-4,5,7,cuff);
  }
  function seatedHands(seat, x, y, skin, cuff) {
    if (!state.present[seat] || state.folded[seat]) return;
    const active = gesture && gesture.seat === seat;
    const reach = active ? (gesture.action === 'fold' ? -motion : motion) : 0;
    hand(x,y+reach,skin,cuff);hand(x+29,y+Math.floor(reach/2),skin,cuff);
  }
  seatedHands(1,150,207,'#b77c53','#71503a');
  seatedHands(2,305,193,'#be825b','#668087');
  seatedHands(3,461,207,'#a76d4e','#945346');
  // Foreground shoulder frames
  poly([[0,230],[17,220],[38,220],[54,229],[69,251],[87,281],[106,329],[114,360],[0,360]],'#2b211b');
  poly([[0,237],[20,225],[40,226],[54,239],[66,264],[82,289],[96,334],[101,360],[0,360]],'#654a35');
  poly([[0,244],[17,233],[36,231],[49,243],[57,263],[35,253],[0,265]],'#886449');
  poly([[0,217],[8,199],[21,192],[38,196],[47,208],[49,224],[42,233],[22,237],[5,230]],'#33271f');
  poly([[0,211],[10,199],[25,196],[38,201],[42,211],[31,208],[13,214],[3,226]],'#594234');
  line(2,268,54,251,'#b28c60');
  // Seams and highlights on the near player's coat and hair.
  for(const [x,y,xx,yy] of [[5,216,21,201],[12,221,29,203],[22,224,37,207],
    [4,281,65,260],[8,287,68,266],[22,319,79,293],[58,275,90,337]]) {
    line(x,y,xx,yy,'#9a7650');
  }
  poly([[0,270],[32,252],[53,250],[65,264],[39,262],[0,281]],'#503a29');
  line(1,272,48,254,'#ba9160');line(48,254,63,265,'#a17a50');
  // Corner shadows, stepped like a painted game border
  for(let i=0;i<4;i++) {
    rect(0,i,640,1,['#2d1c15','#3d291c','#533722','#68462c'][i]);
  }
  }
  function updateState(next) {
    const key = JSON.stringify(next);
    if (key === signature) return;
    state = next; signature = key; drawScene();
  }
  window.addEventListener('scene-state', event => updateState(event.detail));
  window.addEventListener('scene-action', event => {
    cancelAnimationFrame(animation);
    if (reducedMotion.matches) { gesture = null; drawScene(); return; }
    const { seat, action } = event.detail;
    const start = performance.now();
    let lastFrame = -1;
    function frame(now) {
      const progress = Math.min(1, (now-start)/650);
      const step = Math.floor(progress*7);
      if (step !== lastFrame) {
        lastFrame = step;
        gesture = progress < 1 ? { seat, action, progress } : null;
        drawScene();
      }
      if (progress < 1) animation = requestAnimationFrame(frame);
    }
    animation = requestAnimationFrame(frame);
  });
  if (typeof engine !== 'undefined') {
    const initial = engine.getState();
    updateState({ bets: [...initial.bets], folded: [...initial.folded],
      present: initial.holes.map((cards, seat) => cards.length > 0 && !(initial.finished && initial.stacks[seat] === 0)) });
  } else drawScene();
  // A separate, lightweight light layer keeps the scene sharp on phones.
  const light = document.createElement('canvas');
  light.width=640; light.height=360; light.className='scene-light';
  light.setAttribute('aria-hidden','true'); host.append(light);
  const l=light.getContext('2d');
  for(const x of [92,385,552]) {
    for(let dy=-12;dy<=15;dy++) for(let dx=-18;dx<=18;dx++) {
      const d=dx*dx/324+dy*dy/225;
      if(d<1 && (dx+dy)%3===0) {
        l.fillStyle='rgba(255, 191, 87,'+((1-d)*.24)+')';
        l.fillRect(x+dx,31+dy,1,1);
      }
    }
  }
})();
