/* 楽器モード共通：上から落ちてくる音符と、判定・結果 */
const PIANO_V=[];
function pianoOn(f,v=.22){au();const t=ac.currentTime+.005,g=ac.createGain(),fl=ac.createBiquadFilter();
  fl.type='lowpass';fl.frequency.setValueAtTime(Math.min(9000,f*9),t);fl.frequency.exponentialRampToValueAtTime(Math.max(700,f*2.5),t+1.5);
  g.gain.value=0;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(v*.5,t+.25);g.gain.exponentialRampToValueAtTime(v*.18,t+3);g.gain.exponentialRampToValueAtTime(v*.04,t+9);
  fl.connect(g);g.connect(master);const os=[[1,'triangle',1],[2,'sine',.35],[3,'sine',.08]].map(([m,ty,a])=>{const o=ac.createOscillator(),gg=ac.createGain();o.type=ty;o.frequency.value=f*m;gg.gain.value=a;o.connect(gg);gg.connect(fl);o.start(t);o.stop(t+10);return o});
  return{off(){const n=ac.currentTime;try{g.gain.cancelScheduledValues(n);g.gain.setValueAtTime(Math.max(.0001,g.gain.value),n);g.gain.setTargetAtTime(.0001,n,.025);os.forEach(o=>o.stop(n+.3))}catch(e){}}};
}
function pianoAt(t,f,dur,v=.16){const g=ac.createGain(),o=ac.createOscillator(),o2=ac.createOscillator();o.type='triangle';o2.type='sine';o.frequency.value=f;o2.frequency.value=f*2;
  const g2=ac.createGain();g2.gain.value=.3;o.connect(g);o2.connect(g2);g2.connect(g);g.connect(master);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(v*.3,t+.3);g.gain.exponentialRampToValueAtTime(.0001,t+Math.max(.4,dur)+.3);
  o.start(t);o2.start(t);o.stop(t+dur+.8);o2.stop(t+dur+.8)}

function Fall(cv,o){
  const cx=cv.getContext('2d'),F={run:false};
  const probe=document.createElement('i');probe.style.display='none';document.body.appendChild(probe);
  let C={},W=0,H=0,S=null,raf=0,timer=0;
  function colors(){const g=n=>{probe.style.color=`var(${n})`;return getComputedStyle(probe).color};C={ink:g('--ink'),mut:g('--mut'),card:g('--card'),line:g('--line'),teal:g('--teal'),play:g('--play'),err:g('--err'),red:g('--red'),paper:g('--paper'),vio:g('--vio'),yel:g('--yel')}}
  function size(){const dp=window.devicePixelRatio||1;W=cv.clientWidth;H=cv.clientHeight;if(!W)return;cv.width=W*dp;cv.height=H*dp;cx.setTransform(dp,0,0,dp,0,0)}
  F.colors=colors;F.size=()=>{size();F.draw()};
  if(window.ResizeObserver)new ResizeObserver(()=>{if(cv.clientWidth!==W||cv.clientHeight!==H)F.size()}).observe(cv);
  document.addEventListener('click',e=>{if(e.target.closest('.theme'))setTimeout(()=>{colors();F.draw()},30)});
  /* 曲を始める：notes=[{b,d,lane,label,p}], ev=[{at,fn}] 伴奏, bpm, mode:'wait'|'beat', bl, step */
  F.start=cfg=>{
    au();stopAll();F.stop(true);colors();size();
    S={...cfg,spb:60/cfg.bpm,notes:cfg.notes.map(n=>({...n,st:null,dt:null})),k:0,wrong:0,extra:0,lastJ:[],vb:-3,last:performance.now()};
    S.end=Math.max(...S.notes.map(n=>n.b+n.d))+.6;
    if(cfg.mode==='beat'){S.t0=ac.currentTime+.2;timer=setInterval(tick,25);tick()}
    F.run=true;raf=requestAnimationFrame(frame);
  };
  F.stop=quiet=>{if(!F.run)return;F.run=false;clearInterval(timer);cancelAnimationFrame(raf);o.target&&o.target(new Set());if(!quiet)F.draw()};
  function tick(){const hz=ac.currentTime+.2;while(S.k<S.ev.length){const e=S.ev[S.k],t=S.t0+e.at*S.spb;if(t>hz)break;S.k++;e.fn(t,S.spb)}}
  const bNow=()=>S.mode==='beat'?(nowA()-S.t0)/S.spb:S.vb;
  function group(){const p=S.notes.filter(n=>!n.st);if(!p.length)return null;const b0=Math.min(...p.map(n=>n.b));return p.filter(n=>Math.abs(n.b-b0)<1e-6)}
  function frame(now){
    if(S.mode==='wait'){
      const dt=Math.min(.1,(now-S.last)/1000);S.last=now;const g=group();
      if(g){const nb=S.vb+dt/S.spb;if(nb>=g[0].b){S.vb=g[0].b;if(!S.waiting){S.waiting=true;o.say&&o.say(o.waitMsg?o.waitMsg(g):'光っている所を押してね。','think')}}else S.vb=nb}
      else S.vb+=dt/S.spb;
      o.target&&o.target(new Set((g&&S.vb>g[0].b-.6?g:[]).map(n=>n.lane)));
    }else{
      const b=bNow();
      S.notes.forEach(n=>{if(!n.st&&(b-n.b)*S.spb>.2){n.st='miss';S.lastJ.push({lane:n.lane,t:'ミス',c:'err',b});o.say&&o.say(Math.random()<.5?'今のを逃しちゃった。次を待とう！':'あわてなくて大丈夫。次が来るよ。','oops')}});
      const soon=new Set(S.notes.filter(n=>!n.st&&n.b-b<.5&&n.b-b>-.2).map(n=>n.lane));o.target&&o.target(soon);
      if(o.phase){const ci=S.countIn||0;o.phase(b<0?'':b<ci?`<small>カウント</small>${Math.floor(b/(S.step||1))+1}`:b<S.end-.6?'<small>演奏中</small>♪':'')}
    }
    F.draw();
    if(bNow()>=S.end&&!group()){finish();return}
    if(S.mode==='beat'&&bNow()>=S.end){finish();return}
    raf=requestAnimationFrame(frame);
  }
  function judge(n,dt){n.dt=dt;const a=Math.abs(dt);
    if(a<=.07){n.st='perfect';S.lastJ.push({lane:n.lane,t:'ぴったり',c:'play',b:bNow()})}
    else if(a<=.14){n.st='good';S.lastJ.push({lane:n.lane,t:dt<0?'早い':'遅い',c:'teal',b:bNow()})}
    else{n.st='late';S.lastJ.push({lane:n.lane,t:dt<0?'早すぎ':'遅すぎ',c:'err',b:bNow()})}
    return n.st}
  /* 押されたとき（音を鳴らすのは各ページ） */
  F.hit=lane=>{
    if(!F.run)return null;
    if(S.mode==='wait'){
      const g=group();if(!g||S.vb<g[0].b-.6){S.extra++;return null}
      const n=g.find(x=>x.lane===lane&&!x.st);
      if(!n){S.wrong++;o.say&&o.say(o.wrongMsg?o.wrongMsg(g):'そこじゃないよ。光っている所を押してね。','oops');return 'wrong'}
      n.st='perfect';n.dt=0;S.lastJ.push({lane,t:'OK',c:'play',b:S.vb});
      if(g.every(x=>x.st)){S.waiting=false;o.say&&o.say(['いいね！','その調子！','ばっちり！'][Math.floor(Math.random()*3)],'happy')}
      return 'perfect';
    }
    const b=bNow();let best=null;
    for(const n of S.notes){if(n.st||n.lane!==lane)continue;const dt=(b-n.b)*S.spb;if(Math.abs(dt)<=.2&&(!best||Math.abs(dt)<Math.abs(best.dt)))best={n,dt}}
    if(!best){
      if(S.notes.some(n=>!n.st&&Math.abs((b-n.b)*S.spb)<=.2)){S.wrong++;S.lastJ.push({lane,t:'違う所',c:'err',b});o.say&&o.say(o.wrongMsg?o.wrongMsg(null):'押す場所が違ったよ。','oops')}
      else S.extra++;
      return null}
    const r=judge(best.n,best.dt);
    if(r==='perfect')o.say&&o.say(['ぴったり！','いいね！','その調子！'][Math.floor(Math.random()*3)],'happy');
    else if(r==='good')o.say&&o.say(best.dt<0?'少し早かったよ。':'少し遅かったよ。','think');
    else o.say&&o.say(best.dt<0?'早すぎたよ。線に来るまで待ってね。':'遅れちゃった。少し早めに。','oops');
    return r;
  };
  function finish(){
    F.stop();const N=S.notes.length,p=S.notes.filter(n=>n.st==='perfect').length,g=S.notes.filter(n=>n.st==='good').length,m=N-p-g;
    const hits=S.notes.filter(n=>n.dt!=null&&n.st!=='miss'),avg=hits.length?hits.reduce((s,n)=>s+n.dt,0)/hits.length*1000:0;
    const sc=S.mode==='wait'?Math.max(0,1-S.wrong/(N*1.5)):Math.max(0,Math.min(1,(p+.6*g-.15*S.wrong)/N));
    const stars=sc>=.92?3:sc>=.75?2:sc>=.5?1:0;
    o.end&&o.end({N,p,g,m,wrong:S.wrong,extra:S.extra,avg,stars,mode:S.mode,hits:hits.length});
  }
  F.draw=()=>{
    if(!W){size();if(!W)return}
    if(!C.ink)colors();
    cx.clearRect(0,0,W,H);
    if(o.overlay){drawOver();return}
    cx.fillStyle=C.card;cx.fillRect(0,0,W,H);
    const lanes=o.lanes(),hitY=H-4,ppb=o.ppb?o.ppb(H):Math.max(60,H/4.2);
    lanes.forEach(l=>{if(l.bg){cx.fillStyle=l.bg;cx.fillRect(l.x,0,l.w,H)}});
    if(!S){cx.fillStyle=C.mut;cx.font='500 15px "Zen Maru Gothic",sans-serif';cx.textAlign='center';cx.fillText(o.idle||'▶ スタートを押すと、ここに音符が落ちてきます',W/2,H/2);cx.textAlign='left';return}
    const b=bNow(),st=S.step||1,bl=S.bl||4;
    for(let k=Math.ceil((b-.3)/st)*st;k<b+hitY/ppb;k+=st){if(k<0)continue;const y=hitY-(k-b)*ppb,bar=Math.abs((k/bl)-Math.round(k/bl))<1e-6;
      cx.strokeStyle=bar?C.mut:C.line;cx.lineWidth=bar?2:1;cx.beginPath();cx.moveTo(0,y);cx.lineTo(W,y);cx.stroke();
      if(bar){cx.fillStyle=C.mut;cx.font='700 11px "Zen Maru Gothic",sans-serif';cx.fillText(`${Math.round(k/bl)+1-(S.countIn?Math.round(S.countIn/bl):0)}小節`,4,y-4)}}
    const L=Object.fromEntries(lanes.map(l=>[l.id,l]));
    S.notes.forEach(n=>{const l=L[n.lane];if(!l)return;const y1=hitY-(n.b-b)*ppb,y0=hitY-(n.b+n.d-b)*ppb+3;if(y1<-5||y0>H+40)return;
      if(n.st&&n.st!=='miss'&&y1>hitY+12)return;
      cx.fillStyle=n.st==='miss'||n.st==='late'?C.err:n.st?C.play:(l.col||C.teal);cx.globalAlpha=n.st?.55:1;
      const x=l.x+2,w=Math.max(6,l.w-4),h=Math.max(10,y1-y0);cx.beginPath();cx.roundRect(x,y1-h,w,h,Math.min(8,w/2));cx.fill();
      cx.fillStyle=C.paper;cx.beginPath();cx.roundRect(x,y1-6,w,6,[0,0,Math.min(6,w/2),Math.min(6,w/2)]);cx.fill();
      if(n.label&&h>18&&w>16){cx.fillStyle=C.card;cx.font=`700 ${w<26?10:12}px "Zen Maru Gothic",sans-serif`;cx.textAlign='center';cx.fillText(n.label,x+w/2,y1-10);cx.textAlign='left'}
      cx.globalAlpha=1});
    cx.strokeStyle=C.red;cx.lineWidth=3;cx.beginPath();cx.moveTo(0,hitY);cx.lineTo(W,hitY);cx.stroke();
    S.lastJ=S.lastJ.filter(j=>b-j.b<1.2);S.lastJ.forEach(j=>{const l=L[j.lane];if(!l)return;cx.globalAlpha=Math.max(0,1-(b-j.b)/1.2);cx.fillStyle=C[j.c]||C.ink;cx.font='700 14px "Zen Maru Gothic",sans-serif';cx.textAlign='center';cx.fillText(j.t,l.x+l.w/2,hitY-14-(b-j.b)*30);cx.textAlign='left';cx.globalAlpha=1});
    if(S.mode==='beat'&&b<(S.countIn||0)&&b>=0){cx.fillStyle=C.ink;cx.font='700 64px "Zen Maru Gothic",sans-serif';cx.textAlign='center';cx.fillText(Math.floor(b/st)+1,W/2,H/2);cx.textAlign='left'}
  };
  /* 絵の上に重ねる表示（ドラム）：音符が各パーツの真上から、そのパーツの中心へ落ちてくる */
  function drawOver(){
    if(!S)return;
    const lanes=o.lanes(),L=Object.fromEntries(lanes.map(l=>[l.id,l])),b=bNow(),ppb=o.ppb?o.ppb(H):H/3,st=S.step||1;
    const nr=l=>Math.max(12,Math.min(l.r*.42,ppb*.3,36));
    lanes.forEach(l=>{const X=l.x+l.w/2,r=nr(l);
      const g=cx.createLinearGradient(0,0,0,l.hy);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,l.col);
      cx.globalAlpha=.18;cx.fillStyle=g;cx.fillRect(X-r,0,r*2,l.hy);cx.globalAlpha=1;
      cx.strokeStyle=C.red;cx.lineWidth=4;cx.beginPath();cx.arc(X,l.hy,r+3,0,7);cx.stroke()});
    S.notes.forEach(n=>{const l=L[n.lane];if(!l)return;const X=l.x+l.w/2,r=nr(l),y=l.hy-(n.b-b)*ppb;
      if(y<-r-4||y>l.hy+r*2.5)return;
      if(n.st&&n.st!=='miss'&&n.st!=='late')return;
      cx.globalAlpha=n.st?Math.max(0,1-(y-l.hy)/(r*2.5)):1;
      cx.fillStyle=n.st?C.err:l.col;cx.beginPath();cx.arc(X,y,r,0,7);cx.fill();
      cx.strokeStyle=C.paper;cx.lineWidth=3;cx.stroke();cx.globalAlpha=1});
    S.lastJ=S.lastJ.filter(j=>b-j.b<1.2);S.lastJ.forEach(j=>{const l=L[j.lane];if(!l)return;cx.globalAlpha=Math.max(0,1-(b-j.b)/1.2);cx.fillStyle=C[j.c]||C.ink;cx.font='700 18px "Zen Maru Gothic",sans-serif';cx.textAlign='center';cx.lineWidth=4;cx.strokeStyle=C.paper;const y=l.hy-nr(l)-14-(b-j.b)*30;cx.strokeText(j.t,l.x+l.w/2,y);cx.fillText(j.t,l.x+l.w/2,y);cx.textAlign='left';cx.globalAlpha=1});
    if(S.mode==='beat'&&b<(S.countIn||0)&&b>=0){cx.font='700 72px "Zen Maru Gothic",sans-serif';cx.textAlign='center';cx.lineWidth=6;cx.strokeStyle=C.paper;cx.fillStyle=C.ink;cx.strokeText(Math.floor(b/st)+1,W/2,H*.45);cx.fillText(Math.floor(b/st)+1,W/2,H*.45);cx.textAlign='left'}
  }
  return F;
}
/* 結果の表示（共通） */
function fallResult(el,r,sayFn){
  const v=r.stars===3?'パーフェクト！ ★★★':r.stars===2?'グッド！ ★★☆':r.stars===1?'クリア ★☆☆':'もう一回やってみよう ☆☆☆';
  el.querySelector('.verdict').textContent=v;
  el.querySelector('.fstat').innerHTML=r.mode==='wait'?`<span><b>${r.N}</b>音を弾いた</span><span><b>${r.wrong}</b>違う所を押した</span>`:`<span><b>${r.p}</b>ぴったり</span><span><b>${r.g}</b>おしい</span><span><b>${r.m}</b>ミス</span><span><b>${r.wrong}</b>違う所</span>`;
  el.querySelector('.fnote').textContent=r.mode==='wait'?'「待ってくれる」モードでは、正しい所を押すまで音符が止まります。慣れたら「リズムに合わせる」に挑戦しよう。':r.hits<3?'':Math.abs(r.avg)<25?'タイミングの傾向：ほぼ真ん中。とても安定しています。':r.avg<0?`タイミングの傾向：平均 ${Math.round(-r.avg)}ミリ秒 早め。音符が線に来るのを待つ意識で。`:`タイミングの傾向：平均 ${Math.round(r.avg)}ミリ秒 遅め。1拍前から次を数えておくと間に合います。`;
  el.hidden=false;
  sayFn(r.stars===3?'すごい！ 完璧な演奏だったよ！':r.stars>=1?'弾けたね！ テンポを上げて、もう一回やってみよう。':'大丈夫、最初はみんなこう。テンポを「ゆっくり」にしてみよう。',r.stars>=2?'happy':r.stars===1?'smile':'oops');
}

/* 全画面（スマホ横向き）で演奏する */
function FullPlay(el,o={}){
  const P={on:false},btn=el.querySelector('.ifull');
  const phone=()=>matchMedia('(pointer:coarse)').matches&&Math.min(innerWidth,innerHeight)<620;
  function lab(){if(btn)btn.textContent=P.on?'✕ 全画面を閉じる':'⤢ 全画面'}
  P.enter=()=>{if(P.on)return;P.on=true;el.classList.add('full');document.body.classList.add('noscroll');lab();
    try{const r=el.requestFullscreen&&el.requestFullscreen({navigationUI:'hide'});if(r&&r.then)r.then(()=>{try{screen.orientation.lock('landscape').catch(()=>{})}catch(e){}}).catch(()=>{})}catch(e){}
    o.change&&o.change(true)};
  P.exit=()=>{if(!P.on)return;P.on=false;el.classList.remove('full');document.body.classList.remove('noscroll');lab();
    try{if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})}catch(e){}
    o.change&&o.change(false)};
  P.auto=()=>{if(phone())P.enter()};
  if(btn)btn.onclick=()=>P.on?(o.close&&o.close(),P.exit()):P.enter();
  return P;
}


/* 楽器モード共通：全画面の中で、レッスン・段階・テンポ（ゆっくり／ふつう／はやい）を選ぶ
   cfg: {nav, list, stg, range, base:()=>そのレッスンの標準テンポ or null, label:(btn)=>表示名, tempoBox} */
const TEMPOS=[['ゆっくり',.8],['ふつう',1],['はやい',1.15]];
function InstNav(cfg){
  const nav=$(cfg.nav),list=$(cfg.list),stg=$(cfg.stg),rg=$(cfg.range);
  let f=+(ls('hk_tf')||1);if(!TEMPOS.some(t=>t[1]===f))f=1;
  const segHTML=()=>cfg.base()==null?'':`<div class="seg tsel">${TEMPOS.map(([n,v])=>`<button data-f="${v}" aria-pressed="${v===f}">${n}</button>`).join('')}</div>`;
  function apply(){const b=cfg.base();if(b==null||!rg)return;rg.value=Math.round(b*f);rg.dispatchEvent(new Event('input'))}
  function draw(){
    const ls_=[...list.querySelectorAll('button')].map(b=>`<button data-i="${b.dataset.i}" aria-pressed="${b.getAttribute('aria-pressed')}">${cfg.label(b)}</button>`).join('');
    const sg=[...stg.querySelectorAll('button')].map(b=>{const t=b.querySelector('b')?.textContent||'',on=b.getAttribute('aria-pressed')==='true';return `<button data-s="${b.dataset.i}" aria-pressed="${on}" class="${b.className}">${on?t:t.slice(0,1)}</button>`}).join('');
    nav.hidden=!!list.closest('[hidden]');
    nav.innerHTML=`<div class="fsl">${ls_}</div><div class="fss">${sg}</div>${segHTML()}`;
    const cur=nav.querySelector('.fsl [aria-pressed="true"]'),fl=nav.querySelector('.fsl');if(cur)fl.scrollLeft=cur.offsetLeft-fl.clientWidth/2+cur.clientWidth/2;
    if(cfg.tempoBox)$(cfg.tempoBox).innerHTML=segHTML();
  }
  const pickF=b=>{f=+b.dataset.f;ls('hk_tf',f);apply();draw()};
  nav.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
    if(b.dataset.f){pickF(b);return}
    if(b.dataset.i!=null)list.querySelector(`button[data-i="${b.dataset.i}"]`)?.click();else stg.querySelector(`button[data-i="${b.dataset.s}"]`)?.click()});
  if(cfg.tempoBox)$(cfg.tempoBox).addEventListener('click',e=>{const b=e.target.closest('button[data-f]');if(b)pickF(b)});
  list.addEventListener('click',()=>setTimeout(()=>{apply();draw()},0));
  [list,stg].forEach(x=>new MutationObserver(()=>draw()).observe(x,{childList:true,subtree:true,attributes:true}));
  if(cfg.mode)$(cfg.mode).addEventListener('click',()=>setTimeout(draw,0));
  setTimeout(()=>{apply();draw()},0);
}
