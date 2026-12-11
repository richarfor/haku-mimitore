/* 共通：音のエンジン・デモ部品・クイズ・音符の図 */
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
let ac,master,noise;
function au(){
  if(!ac){
    ac=new (window.AudioContext||window.webkitAudioContext)();
    master=ac.createGain();master.gain.value=.8;master.connect(ac.destination);
    noise=ac.createBuffer(1,ac.sampleRate*.5,ac.sampleRate);
    const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  }
  if(ac.state==='suspended')ac.resume();
  return ac;
}
const nowA=()=>ac?ac.currentTime-(ac.outputLatency||0):0;
function vis(t,fn){const d=(t+(ac.outputLatency||0)-ac.currentTime)*1000;setTimeout(fn,Math.max(0,d))}
function env(t,v,dec){const g=ac.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.005);g.gain.exponentialRampToValueAtTime(.0001,t+dec);g.connect(master);return g}
function tone(t,f,dur,v=.3,type='triangle'){
  dur=Math.max(.06,dur);
  const o=ac.createOscillator();o.type=type;o.frequency.value=f;
  const g=ac.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.01);
  g.gain.setValueAtTime(v,Math.max(t+.02,t+dur-.05));g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  o.connect(g);g.connect(master);o.start(t);o.stop(t+dur+.03);
}
function kick(t,v=.9){const o=ac.createOscillator();o.frequency.setValueAtTime(140,t);o.frequency.exponentialRampToValueAtTime(45,t+.12);o.connect(env(t,v,.3));o.start(t);o.stop(t+.32)}
function nz(t,v,dec,type,f){const s=ac.createBufferSource();s.buffer=noise;const fl=ac.createBiquadFilter();fl.type=type;fl.frequency.value=f;s.connect(fl);fl.connect(env(t,v,dec));s.start(t);s.stop(t+dec+.02)}
function snare(t,v=.5){nz(t,v,.18,'highpass',1200);tone(t,190,.08,v*.4)}
function hat(t,v=.16){nz(t,v,.05,'highpass',7000)}
function clap(t,v=.5){nz(t,v,.12,'bandpass',1500)}
function click(t,lv=.5){tone(t,lv>=.9?1568:lv>=.55?1318:1046,.05,.06+.26*lv,'sine')}
const NI={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
function hz(n){const m=/^([A-G])(#|b)?(\d)$/.exec(n);const i=NI[m[1]]+(m[2]==='#'?1:m[2]==='b'?-1:0);return 440*2**((12*(+m[3]+1)+i-69)/12)}
const SOL={C:'ド',D:'レ',E:'ミ',F:'ファ',G:'ソ',A:'ラ',B:'シ'};
function sound(type,t,dur,p,v){
  switch(type){
    case 'tone':tone(t,hz(p||'C5'),dur*.92,v??.22);break;
    case 'bass':tone(t,hz(p),dur*.95,v??.34,'sine');break;
    case 'chord':p.forEach(n=>tone(t,hz(n),dur*.95,v??.06));break;
    case 'click':click(t,v??.5);break;
    case 'kick':kick(t,v??.9);break;
    case 'snare':snare(t,v??.5);break;
    case 'hat':hat(t,v??.16);break;
    case 'clap':clap(t,v??.5);break;
  }
}
function flash(el){if(!el)return;el.classList.remove('fl');void el.offsetWidth;el.classList.add('fl')}

/* 拍単位で予約して鳴らすプレーヤー */
const players=[];
function stopAll(except){players.forEach(p=>p!==except&&p.stop())}
function Player(o){
  let on=false,timer=0,raf=0,aT=0,aB=0,bpm=0,sched=0;
  const bAt=t=>aB+(t-aT)*bpm/60,tAt=b=>aT+(b-aB)*60/bpm;
  function tick(){
    const nb=o.bpm();if(nb!==bpm){const t=tAt(sched);aT=t;aB=sched;bpm=nb}
    const L=o.len(),hb=bAt(ac.currentTime+.15);
    if(o.once&&sched>=L){if(nowA()>tAt(L)+.05)P.stop(true);return}
    const end=o.once?Math.min(hb,L):hb;
    if(end<=sched)return;
    const ev=o.events(),spb=60/bpm;
    for(let k=Math.floor(sched/L);k*L<end;k++)for(const e of ev){const b=k*L+e.at;if(b>=sched&&b<end)o.play(e,tAt(b),spb,k,b)}
    sched=end;
  }
  function frame(){const b=bAt(nowA());if(o.frame){const L=o.len();o.frame(b<0?-1:b%L,Math.floor(b/L),b)}raf=requestAnimationFrame(frame)}
  const P={
    start(){au();stopAll(P);if(on)return;on=true;bpm=o.bpm();aT=ac.currentTime+.12;aB=0;sched=0;tick();timer=setInterval(tick,25);raf=requestAnimationFrame(frame);o.state&&o.state(true)},
    stop(done){if(!on)return;on=false;clearInterval(timer);cancelAnimationFrame(raf);o.state&&o.state(false,done)},
    get on(){return on},
    beatNow:()=>on?bAt(nowA()):-1
  };
  players.push(P);return P;
}

/* 教本用：鳴るタイムライン（音の長さを幅で見せる） */
function Roll(el,cfg){
  const st={v:0,bpm:cfg.bpm,mute:{},click:cfg.click!==false};
  const V=()=>cfg.variants[st.v];
  const L=()=>V().len??cfg.len, BAR=()=>V().bar??cfg.bar??L();
  el.classList.add('roll');
  el.innerHTML=`<div class="rctl"><button class="btn rplay">▶ 再生</button>${cfg.variants.length>1?`<div class="seg rv">${cfg.variants.map((v,i)=>`<button data-i="${i}" aria-pressed="${i===0}">${v.name}</button>`).join('')}</div>`:''}</div>
  <div class="rctl2">${cfg.tempo?`<label class="tempo"><span class="small">テンポ</span><input type="range" min="${cfg.tempo[0]}" max="${cfg.tempo[1]}" value="${cfg.bpm}"><b class="rbv"></b></label>`:''}${cfg.click!==false?`<label class="chip"><input type="checkbox" class="rck" checked>拍のクリック</label>`:''}<span class="rchips"></span></div>
  <p class="rdesc"></p><div class="rbody"></div>`;
  const body=el.querySelector('.rbody'),desc=el.querySelector('.rdesc');
  function pulses(v){
    if(v.pulse)return v.pulse;
    const len=L(),bar=BAR();
    return Array.from({length:len},(_,i)=>[i,v.flat?.45:i%bar===0?1:.35]);
  }
  function lanes(){
    const v=V(),ls=v.lanes.map((l,i)=>({...l,muted:st.mute[l.label]||(v.only&&!v.only.includes(i))}));
    if(cfg.click!==false)ls.push({label:'拍',type:'click',muted:!st.click,notes:pulses(v).map(([a,vol])=>[a,0,null,vol])});
    return ls;
  }
  function draw(){
    const v=V(),len=L(),bar=BAR(),sub=v.sub??cfg.sub??2;
    desc.innerHTML=v.desc||'';
    const g=`background-image:linear-gradient(to right,var(--gb) 2px,transparent 2px),linear-gradient(to right,var(--gl) 1px,transparent 1px),linear-gradient(to right,var(--gs) 1px,transparent 1px);background-size:${100*bar/len}% 100%,${100/len}% 100%,${100/len/sub}% 100%`;
    const nums=(v.nums||Array.from({length:len},(_,i)=>[i,v.flat?i+1:(i%bar)+1])).map(([a,t])=>`<span style="left:${a/len*100}%">${t}</span>`).join('');
    const ls=lanes();
    body.innerHTML=`<div class="rlabels"><div class="rl n"></div>${ls.map(l=>`<div class="rl">${l.label}</div>`).join('')}</div>
    <div class="rtracks"><div class="rnum">${nums}</div>${ls.map((l,li)=>`<div class="rt ${l.muted?'off':''}" style="${g}">${l.notes.map((n,ni)=>{
      if(l.type==='click'){const s=8+12*(n[3]??.5);return `<b class="nb dot" data-k="${li}-${ni}" style="left:calc(${n[0]/len*100}% - ${s/2-1}px);width:${s}px;height:${s}px;top:calc(50% - ${s/2}px)"></b>`}
      const lab=n[4]??(typeof n[2]==='string'&&l.type!=='kick'?SOL[n[2][0]]:'');
      return `<b class="nb t-${l.type} ${n[5]?'tied':''}" data-k="${li}-${ni}" style="left:${n[0]/len*100}%;width:calc(${n[1]/len*100}% - 2px)">${lab}</b>`}).join('')}</div>`).join('')}<i class="rph"></i></div>`;
  }
  function events(){
    const ev=[];
    lanes().forEach((l,li)=>{if(l.muted)return;l.notes.forEach((n,ni)=>{
      if(n[5])return;
      let d=n[1],j=ni+1;while(l.notes[j]&&l.notes[j][5]){d+=l.notes[j][1];j++}
      ev.push({at:n[0],dur:d,type:l.type,p:n[2],v:n[3],k:li+'-'+ni});
    })});
    return ev;
  }
  const P=Player({
    bpm:()=>st.bpm,len:L,events,
    play(e,t,spb){sound(e.type,t,e.dur*spb,e.p,e.v);vis(t,()=>flash(body.querySelector(`[data-k="${e.k}"]`)))},
    frame(pos){const ph=body.querySelector('.rph');if(ph){ph.style.display=pos<0?'none':'block';ph.style.left=pos/L()*100+'%'}},
    state(on){el.querySelector('.rplay').textContent=on?'■ 停止':'▶ 再生';if(!on){const ph=body.querySelector('.rph');if(ph)ph.style.display='none'}}
  });
  el.querySelector('.rplay').onclick=()=>P.on?P.stop():P.start();
  el.querySelector('.rv')?.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const was=P.on,ol=L();st.v=+b.dataset.i;el.querySelectorAll('.rv button').forEach(x=>x.setAttribute('aria-pressed',x===b));if(was&&L()!==ol){P.stop();draw();P.start()}else draw()});
  const r=el.querySelector('input[type=range]');
  if(r){const show=()=>el.querySelector('.rbv').textContent=`${st.bpm}（1拍＝${(60/st.bpm).toFixed(2)}秒）`;r.oninput=()=>{st.bpm=+r.value;show()};show()}
  el.querySelector('.rck')?.addEventListener('change',e=>{st.click=e.target.checked;draw()});
  if(cfg.toggles){const c=el.querySelector('.rchips');c.innerHTML=V().lanes.map(l=>`<label class="chip"><input type="checkbox" data-l="${l.label}" checked>${l.label}</label>`).join('');c.addEventListener('change',e=>{st.mute[e.target.dataset.l]=!e.target.checked;draw()})}
  draw();
}

/* 確認クイズ */
function Quiz(el,items){
  el.classList.add('quizbox');
  el.innerHTML='<h4>確認クイズ</h4>'+items.map((q,i)=>`<div class="qz"><p class="qq">${q.q}</p><div class="qo">${q.o.map((o,j)=>`<button data-i="${i}" data-j="${j}">${o}</button>`).join('')}</div><p class="qe"></p></div>`).join('');
  el.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b)return;const q=items[b.dataset.i],ok=+b.dataset.j===q.a,box=b.closest('.qz');
    box.querySelectorAll('button').forEach((x,j)=>{x.classList.toggle('right',j===q.a&&ok);x.classList.toggle('wrong',x===b&&!ok)});
    box.querySelector('.qe').textContent=(ok?'正解。':'ちがいます。')+q.e;
  });
}

/* 音符・休符の形（簡略化した図） */
function glyph(k){
  const H=(x,y,f)=>`<ellipse cx="${x}" cy="${y}" rx="7.5" ry="5.2" transform="rotate(-20 ${x} ${y})" fill="${f?'currentColor':'none'}" stroke="currentColor" stroke-width="2"/>`;
  const S=(x,y)=>`<line x1="${x+6.6}" y1="${y-1}" x2="${x+6.6}" y2="${y-36}" stroke="currentColor" stroke-width="2"/>`;
  const F=(x,y)=>`<path d="M${x+6.6} ${y-36} C${x+9} ${y-27} ${x+18} ${y-25} ${x+14} ${y-13}" fill="none" stroke="currentColor" stroke-width="2.4"/>`;
  const D=(x,y)=>`<circle cx="${x+14}" cy="${y+1}" r="2.6" fill="currentColor"/>`;
  const x=18,y=52;let s='';
  switch(k){
    case 'w':s=`<ellipse cx="${x+2}" cy="${y}" rx="9.5" ry="6" fill="none" stroke="currentColor" stroke-width="3"/>`;break;
    case 'h':s=H(x,y,0)+S(x,y);break;
    case 'dh':s=H(x,y,0)+S(x,y)+D(x,y);break;
    case 'q':s=H(x,y,1)+S(x,y);break;
    case 'dq':s=H(x,y,1)+S(x,y)+D(x,y);break;
    case 'e':s=H(x,y,1)+S(x,y)+F(x,y);break;
    case 's':s=H(x,y,1)+S(x,y)+F(x,y)+F(x,y+9);break;
    case 'ee':s=H(10,y,1)+S(10,y)+H(34,y,1)+S(34,y)+`<rect x="16" y="13" width="25" height="5" fill="currentColor"/>`;break;
    case 'rw':s=`<line x1="6" y1="30" x2="40" y2="30" stroke="currentColor" stroke-width="1.5"/><rect x="13" y="30" width="20" height="7" fill="currentColor"/>`;break;
    case 'rh':s=`<line x1="6" y1="36" x2="40" y2="36" stroke="currentColor" stroke-width="1.5"/><rect x="13" y="29" width="20" height="7" fill="currentColor"/>`;break;
    case 'rq':s=`<path d="M18 14 L27 25 L19 34 L28 45 Q16 41 21 56" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/>`;break;
    case 're':s=`<circle cx="18" cy="26" r="4" fill="currentColor"/><path d="M18 29 Q24 31 29 24 L20 54" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>`;break;
    case 'tie':s=H(10,y,1)+S(10,y)+H(36,y,1)+S(36,y)+`<path d="M12 60 Q24 70 36 60" fill="none" stroke="currentColor" stroke-width="2.2"/>`;break;
  }
  return `<svg viewBox="0 0 48 72" width="48" height="72" aria-hidden="true">${s}</svg>`;
}

/* 共通の小道具 */
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}}
const rnd=a=>a[Math.floor(Math.random()*a.length)];
function bounce(el,cls){el.classList.remove('hit','big','pop');void el.offsetWidth;el.classList.add(cls)}
const fmt=x=>String(+x.toFixed(2));
/* スペースキーで、いま見えているゲームのタップを呼ぶ */
const TAP={};
document.addEventListener('keydown',e=>{
  if(e.code!=='Space'||e.repeat)return;
  for(const id in TAP){const s=document.getElementById(id);if(s&&!s.hidden){e.preventDefault();TAP[id]();return}}
});
