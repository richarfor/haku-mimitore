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
/* シンセの音色（オリジナル曲用） */
function synth(t,f,dur,o={}){
  const{type='sawtooth',v=.1,cut=1800,q=1,att=.006,rel=.08,dest,det=0}=o;
  const osc=ac.createOscillator();osc.type=type;osc.frequency.value=f;osc.detune.value=det;
  const fl=ac.createBiquadFilter();fl.type='lowpass';fl.frequency.value=cut;fl.Q.value=q;
  const g=ac.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+att);
  g.gain.setValueAtTime(v,Math.max(t+att+.01,t+dur-rel));g.gain.exponentialRampToValueAtTime(.0001,t+dur+.02);
  osc.connect(fl);fl.connect(g);g.connect(dest||master);osc.start(t);osc.stop(t+dur+.06);
}
function pluck(t,f,dur,v=.16,type='triangle'){
  const o=ac.createOscillator();o.type=type;o.frequency.value=f;const g=ac.createGain();
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.005);g.gain.exponentialRampToValueAtTime(.0001,t+Math.min(Math.max(dur,.15),.9));
  o.connect(g);g.connect(master);o.start(t);o.stop(t+1);
}
function sound(type,t,dur,p,v){
  const F=n=>typeof n==='number'?n:hz(n);
  switch(type){
    case 'lead':synth(t,F(p),dur*.9,{type:'square',v:v??.06,cut:2600});synth(t,F(p),dur*.9,{type:'triangle',v:(v??.06)*1.2,cut:4000});break;
    case 'pad':p.forEach(n=>{synth(t,F(n),dur*.98,{v:v??.028,cut:1100,att:.05,rel:.15,det:-7});synth(t,F(n),dur*.98,{v:v??.028,cut:1100,att:.05,rel:.15,det:7})});break;
    case 'keys':p.forEach(n=>pluck(t,F(n),dur,v??.07,'sine'));p.forEach(n=>pluck(t,F(n)*2,dur*.6,(v??.07)*.25,'triangle'));break;
    case 'gtr':p.forEach(n=>synth(t,F(n),dur*.85,{v:v??.045,cut:1700,q:2}));break;
    case 'sub':synth(t,F(p),dur*.92,{v:v??.16,cut:520,q:3});tone(t,F(p),dur*.92,(v??.16)*1.2,'sine');break;
    case 'pluck':pluck(t,F(p),dur,v??.18);break;
    case 'ohat':nz(t,v??.1,.22,'highpass',6500);break;
    case 'rim':nz(t,v??.28,.04,'bandpass',2600);break;
    case 'crash':nz(t,v??.22,1.4,'highpass',4200);nz(t,(v??.22)*.6,.5,'bandpass',7000);break;
    case 'ride':nz(t,v??.1,.7,'bandpass',8000);tone(t,3150,.4,(v??.1)*.5,'sine');tone(t,4720,.25,(v??.1)*.3,'sine');break;
    case 'tom1':case 'tom2':case 'ftom':{const f={tom1:210,tom2:160,ftom:105}[type],o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.setValueAtTime(f*1.6,t);o.frequency.exponentialRampToValueAtTime(f,t+.06);
      g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v??.7,t+.005);g.gain.exponentialRampToValueAtTime(.0001,t+.45);o.connect(g);g.connect(master);o.start(t);o.stop(t+.5);nz(t,(v??.7)*.15,.06,'lowpass',1800);break}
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
function stopAll(except){players.forEach(p=>p!==except&&p.stop());if(typeof stopSeq==='function')stopSeq()}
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
  el.innerHTML=`<div class="rctl"><button class="btn rplay">▶ 再生</button><span class="rbud"></span><span class="rpos"></span>${cfg.variants.length>1?`<div class="seg rv">${cfg.variants.map((v,i)=>`<button data-i="${i}" aria-pressed="${i===0}">${v.name}</button>`).join('')}</div>`:''}</div>
  <div class="rctl2">${cfg.tempo?`<label class="tempo"><span class="small">テンポ</span><input type="range" min="${cfg.tempo[0]}" max="${cfg.tempo[1]}" value="${cfg.bpm}"><b class="rbv"></b></label>`:''}${cfg.click!==false?`<label class="chip"><input type="checkbox" class="rck" checked>拍のクリック</label>`:''}<span class="rchips"></span></div>
  <p class="rdesc"></p><div class="rscroll"><div class="rbody"></div></div>`;
  const body=el.querySelector('.rbody'),desc=el.querySelector('.rdesc');
  el.querySelector('.rbud').innerHTML=buddy('smile');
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
    body.style.minWidth=len>8?`calc(5.4em + ${len*26}px)`:'';
    const marks=(v.marks||[]).map(m=>`<i class="rmark" style="left:${m.from/len*100}%;width:${(m.to-m.from)/len*100}%">${m.label?`<span>${m.label}</span>`:''}</i>`).join('');
    const ls=lanes();
    body.innerHTML=`<div class="rlabels"><div class="rl n"></div>${ls.map(l=>`<div class="rl">${l.label}</div>`).join('')}</div>
    <div class="rtracks"><div class="rnum">${nums}</div>${ls.map((l,li)=>`<div class="rt ${l.muted?'off':''}" style="${g}">${l.notes.map((n,ni)=>{
      if(l.type==='click'){const s=8+12*(n[3]??.5);return `<b class="nb dot" data-k="${li}-${ni}" style="left:calc(${n[0]/len*100}% - ${s/2-1}px);width:${s}px;height:${s}px;top:calc(50% - ${s/2}px)"></b>`}
      const lab=n[4]??(typeof n[2]==='string'&&!['kick','sub','bass'].includes(l.type)&&!cfg.nolab?SOL[n[2][0]]:'');
      return `<b class="nb t-${l.type} ${n[5]?'tied':''} ${n[6]?'focus':''}" data-k="${li}-${ni}" style="left:${n[0]/len*100}%;width:calc(${n[1]/len*100}% - 2px)">${lab}</b>`}).join('')}</div>`).join('')}${marks}<i class="rph"></i></div>`;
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
    frame(pos){const ph=body.querySelector('.rph');if(ph){ph.style.display=pos<0?'none':'block';ph.style.left=pos/L()*100+'%'}
      if(pos>=0){const gq=V().unit===.5?1.5:1,kb=Math.floor(pos/gq+1e-6),rb=el.querySelector('.rbud');if(rb&&kb!==st.lb){st.lb=kb;const big=Math.abs((kb*gq)%BAR())<1e-6;rb.classList.remove('tapb','tapb2');void rb.offsetWidth;rb.classList.add(big?'tapb2':'tapb')}}
      if(pos>=0){const v=V(),bar=BAR(),u=v.unit||1,b=Math.floor(pos/bar+1e-6)+(v.bar0||1),n=Math.floor((pos%bar)/u+1e-6)+1;el.querySelector('.rpos').textContent=u===.5?`${b}小節目・${n}つ目の八分音符`:`${b}小節目・${n}拍目`}},
    state(on){el.querySelector('.rplay').textContent=on?'■ 停止':'▶ 再生';const rb=el.querySelector('.rbud');if(rb){rb.innerHTML=typeof buddy==='function'?buddy(on?'happy':'smile'):'';st.lb=-1}if(!on){const ph=body.querySelector('.rph');if(ph)ph.style.display='none';el.querySelector('.rpos').textContent=''}}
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
    box.querySelector('.qe').innerHTML=`<span class="qbud">${buddy(ok?'happy':'oops')}</span><span>${ok?'<b>正解！</b> ':'<b>おしい！</b> '}${q.e}</span>`;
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

/* ライト／ダーク表示の切り替え（初期はライト） */
document.addEventListener('click',e=>{
  if(!e.target.closest('.theme'))return;
  const r=document.documentElement,t=r.dataset.theme==='dark'?'light':'dark';
  r.dataset.theme=t;try{localStorage.setItem('hk_theme',t)}catch(err){}
});

/* ===== キャラクター「おとまる」（音符の形のオリジナルキャラクター） ===== */
function buddy(mood='smile'){
  const eyes={happy:'<path d="M39 70 Q44 63 49 70M58 64 Q63 57 68 64" stroke="#2b2620" stroke-width="3.6" fill="none" stroke-linecap="round"/>',
    oops:'<circle cx="45" cy="70" r="3.4" fill="#2b2620"/><circle cx="64" cy="64" r="3.4" fill="#2b2620"/>',
    think:'<circle cx="45" cy="69" r="4.4" fill="#2b2620"/><circle cx="64" cy="63" r="4.4" fill="#2b2620"/><circle cx="46.5" cy="67.5" r="1.4" fill="#fff"/><circle cx="65.5" cy="61.5" r="1.4" fill="#fff"/>',
    smile:'<circle cx="45" cy="70" r="4.6" fill="#2b2620"/><circle cx="64" cy="64" r="4.6" fill="#2b2620"/><circle cx="46.6" cy="68.4" r="1.5" fill="#fff"/><circle cx="65.6" cy="62.4" r="1.5" fill="#fff"/>'}[mood]||'';
  const mouth={happy:'<path d="M48 77 Q57 92 66 72 Z" fill="#a8483a" stroke="#2b2620" stroke-width="2.6" stroke-linejoin="round"/>',
    oops:'<path d="M49 81 q3 -4 6 0 t6 0 t6 -1" stroke="#2b2620" stroke-width="3" fill="none" stroke-linecap="round"/>',
    think:'<circle cx="57" cy="80" r="3.2" fill="none" stroke="#2b2620" stroke-width="2.6"/>',
    smile:'<path d="M50 78 Q57 86 64 75" stroke="#2b2620" stroke-width="3.4" fill="none" stroke-linecap="round"/>'}[mood]||'';
  const extra={oops:'<path d="M98 40 q-7 10 0 14 q7 -4 0 -14z" fill="#86c5e6" stroke="#2b2620" stroke-width="1.6"/>',
    think:'<text x="100" y="44" font-size="26" font-weight="700" fill="currentColor" font-family="Zen Maru Gothic,sans-serif">?</text>',
    happy:'<path d="M14 40l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#f2b84b" stroke="#2b2620" stroke-width="1.4"/>'}[mood]||'';
  return `<svg class="otomaru" viewBox="0 0 120 120" aria-hidden="true">
<path d="M80.5 70V14" stroke="currentColor" stroke-width="5.5" stroke-linecap="round"/>
<path d="M80.5 14 C95 22 104 32 97 48" stroke="currentColor" stroke-width="5.5" fill="none" stroke-linecap="round"/>
<ellipse cx="44" cy="105" rx="9" ry="5" fill="currentColor"/><ellipse cx="70" cy="101" rx="9" ry="5" fill="currentColor"/>
<ellipse cx="56" cy="74" rx="34" ry="27" transform="rotate(-18 56 74)" fill="#f6d06a" stroke="currentColor" stroke-width="4"/>
<ellipse cx="36" cy="80" rx="6" ry="4" fill="#f1a49a" opacity=".85"/><ellipse cx="74" cy="69" rx="6" ry="4" fill="#f1a49a" opacity=".85"/>
${eyes}${mouth}${extra}</svg>`;
}
/* data-buddy="表情" data-say="ひとこと" の要素に描く */
$$('[data-buddy]').forEach(el=>{el.classList.add('buddy');el.innerHTML=buddy(el.dataset.buddy)+(el.dataset.say?`<p class="bubble">${el.dataset.say}</p>`:'')});
/* 章のまとめに小さなおとまる */
$$('.concl>b').forEach(b=>{b.innerHTML=`<span class="mini">${buddy('smile')}</span>おとまるのまとめ`});
/* ゲームの結果に合わせて表情を変える */
$$('.card .verdict').forEach(v=>{
  const card=v.closest('.card');card.classList.add('has-vb');
  const s=document.createElement('span');s.className='vb';s.innerHTML=buddy('smile');card.prepend(s);
  const upd=()=>{const t=v.textContent;const m=/正解|パーフェクト|ジャスト|かんぺき|クリア|グッド/.test(t)&&!/ざんねん/.test(t)?'happy':/ざんねん|ミス|ずれ|もう一回|あと少し|おしい|音がない/.test(t)?'oops':/？|\?|数える/.test(t)?'think':'smile';
    if(s.dataset.m!==m){s.dataset.m=m;s.innerHTML=buddy(m);s.classList.remove('pop');void s.offsetWidth;s.classList.add('pop')}};
  new MutationObserver(upd).observe(v,{childList:true,characterData:true,subtree:true});
});
