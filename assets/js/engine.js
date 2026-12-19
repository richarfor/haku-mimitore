/* 共通：音のエンジン・デモ部品・クイズ・音符の図 */
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
let ac,master,noise;
function au(){
  if(!ac){
    ac=new (window.AudioContext||window.webkitAudioContext)();
    master=ac.createGain();master.gain.value=.8;const comp=ac.createDynamicsCompressor();comp.threshold.value=-12;comp.knee.value=10;comp.ratio.value=4;comp.attack.value=.003;comp.release.value=.15;master.connect(comp);comp.connect(ac.destination);
    noise=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);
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
/* ピアノの音：押している間は鳴り続け（ゆっくり小さくなる）、離すとダンパー（音を止めるフェルト）で止まる */
function pno(t,f,dur,v=.2){const g=ac.createGain(),fl=ac.createBiquadFilter();fl.type='lowpass';fl.frequency.setValueAtTime(Math.min(9000,f*9),t);fl.frequency.exponentialRampToValueAtTime(Math.max(700,f*2.5),t+1.5);
  g.gain.value=0;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(v*.5,t+.25);g.gain.exponentialRampToValueAtTime(v*.18,t+3);
  const e=t+Math.max(.08,dur);g.gain.cancelScheduledValues(e);g.gain.setTargetAtTime(.0001,e,.025);
  fl.connect(g);g.connect(master);[[1,'triangle',1],[2,'sine',.35],[3,'sine',.08]].forEach(([m,ty,a])=>{const o=ac.createOscillator(),gg=ac.createGain();o.type=ty;o.frequency.value=f*m;gg.gain.value=a;o.connect(gg);gg.connect(fl);o.start(t);o.stop(e+.3)})}
/* ドラムの音（本物のドラムに近づけた合成） */
function vca(t,v,att,dec){const g=ac.createGain();g.gain.value=0;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,v),t+att);g.gain.exponentialRampToValueAtTime(.0001,t+dec);g.connect(master);return g}
function noiseSrc(t,dur){const s=ac.createBufferSource();s.buffer=noise;s.loop=true;s.start(t);s.stop(t+dur+.05);return s}
function filt(type,f,q=.7){const x=ac.createBiquadFilter();x.type=type;x.frequency.value=f;x.Q.value=q;return x}
function osc(t,type,f0,f1,glide,g,dur){const o=ac.createOscillator();o.type=type;o.frequency.setValueAtTime(f0,t);if(f1)o.frequency.exponentialRampToValueAtTime(f1,t+glide);o.connect(g);o.start(t);o.stop(t+dur+.05);return o}
function metal(t,dur,v,hp,bp){const out=vca(t,v,.002,dur),h=filt('highpass',hp),b=filt('bandpass',bp,.6);b.connect(h);h.connect(out);
  [205.3,304.4,369.6,522.7,540,800].forEach(f=>osc(t,'square',f,0,0,b,dur))}
function kick(t,v=.9){osc(t,'sine',165,48,.07,vca(t,v*.85,.003,.48),.5);osc(t+.06,'sine',48,40,.3,vca(t+.06,v*.35,.01,.42),.4);osc(t,'triangle',2200,180,.02,vca(t,v*.3,.001,.025),.04)}
function snare(t,v=.5){const n=noiseSrc(t,.25),h=filt('highpass',1800),bp=filt('bandpass',5000,.5);n.connect(h);h.connect(vca(t,v*.9,.001,.2));n.connect(bp);bp.connect(vca(t,v*.45,.001,.12));
  osc(t,'triangle',240,185,.03,vca(t,v*.6,.001,.11),.13);osc(t,'triangle',420,330,.02,vca(t,v*.3,.001,.07),.09)}
function hat(t,v=.16){metal(t,.07,v*2.6,7500,10500);const n=noiseSrc(t,.06),h=filt('highpass',9000);n.connect(h);h.connect(vca(t,v*1.1,.001,.045))}
function ohat(t,v=.12){metal(t,.42,v*2.4,7000,10000);const n=noiseSrc(t,.45),h=filt('highpass',8000);n.connect(h);h.connect(vca(t,v*1,.002,.38))}
function clap(t,v=.5){v*=2.4;const b=filt('bandpass',1200,1.1),n=noiseSrc(t,.25),g=ac.createGain();n.connect(b);b.connect(g);g.connect(master);g.gain.setValueAtTime(.0001,t);
  [0,.011,.022].forEach(d=>{g.gain.setValueAtTime(v,t+d);g.gain.exponentialRampToValueAtTime(v*.12,t+d+.009)});g.gain.setValueAtTime(v*.8,t+.033);g.gain.exponentialRampToValueAtTime(.0001,t+.22)}
function rimshot(t,v=.3){v*=1.3;osc(t,'triangle',1750,0,0,vca(t,v,.001,.035),.05);osc(t,'square',820,0,0,vca(t,v*.25,.001,.02),.03);const n=noiseSrc(t,.03),b=filt('bandpass',3200,2);n.connect(b);b.connect(vca(t,v*.6,.001,.025))}
function crash(t,v=.22){metal(t,1.7,v*1.1,5000,8000);const n=noiseSrc(t,1.7),h=filt('highpass',4000);n.connect(h);h.connect(vca(t,v*.9,.002,1.6))}
function ride(t,v=.12){metal(t,.9,v*1.7,6000,9000);osc(t,'sine',3150,0,0,vca(t,v*.4,.001,.5),.55);osc(t,'sine',4720,0,0,vca(t,v*.25,.001,.3),.35)}
function tomS(t,f,v=.7){osc(t,'sine',f*1.6,f,.08,vca(t,v,.002,.6),.65);osc(t,'triangle',f*2.4,f*1.5,.05,vca(t,v*.22,.001,.15),.2);const n=noiseSrc(t,.05),l=filt('lowpass',2600);n.connect(l);l.connect(vca(t,v*.25,.001,.04))}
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
    case 'pno':pno(t,F(p),dur,v??.2);break;
    case 'organ':{/* 鳴らしている間ずっと同じ大きさ。止める瞬間がはっきり聞こえる音色 */const g=ac.createGain(),vv=v??.12,e=t+Math.max(.06,dur);g.gain.value=0;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vv,t+.012);g.gain.setValueAtTime(vv,e-.02);g.gain.exponentialRampToValueAtTime(.0001,e+.02);g.connect(master);
      [[1,'sine',1],[2,'sine',.45],[3,'triangle',.18],[4,'sine',.1]].forEach(([m,ty,a])=>{const o=ac.createOscillator(),gg=ac.createGain();o.type=ty;o.frequency.value=F(p)*m;gg.gain.value=a;o.connect(gg);gg.connect(g);o.start(t);o.stop(e+.05)});break}
    case 'ohat':ohat(t,v??.12);break;
    case 'rim':rimshot(t,v??.3);break;
    case 'crash':crash(t,v??.22);break;
    case 'ride':ride(t,v??.12);break;
    case 'tom1':tomS(t,175,v??.7);break;case 'tom2':tomS(t,135,v??.7);break;case 'ftom':tomS(t,92,v??.75);break;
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
  <div class="rctl2">${cfg.tempo?`<label class="tempo"><span class="small">テンポ</span><input type="range" min="${cfg.tempo[0]}" max="${cfg.tempo[1]}" value="${cfg.bpm}"><b class="rbv"></b></label>`:''}</div>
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
    body.style.minWidth=len>=6?`calc(5.4em + ${len*34}px)`:'';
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

/* 結果を、スクロールしなくても見える位置に出す */
function showResult(el){
  el.hidden=false;el.classList.remove('sheet');
  if(el.closest('.iplay.full'))return;
  if(matchMedia('(max-width:760px)').matches){el.classList.add('sheet');return}
  setTimeout(()=>el.scrollIntoView({behavior:'smooth',block:'nearest'}),30);
}

/* 読み進めた章の記録（章の最後まで読んだら「読了」） */
const READ=(()=>{try{return JSON.parse(ls('hk_read')||'{}')}catch(e){return{}}})();
const CH_ALL={rhythm:['ch0','ch1','ch2','ch3','ch4','ch5','ch6','ch7','ch8','ch9','ch10'],pitch:['p0','p1','p2','p3','p4','p5','p6'],mix:['m0','m1','m2','m3']};
function readMarks(){
  $$('[data-ch]').forEach(el=>el.classList.toggle('read',!!READ[el.dataset.ch]));
  $$('[data-prog]').forEach(el=>{const list=CH_ALL[el.dataset.prog],n=list.filter(k=>READ[k]).length;let b=el.querySelector('.pg');if(!b){b=document.createElement('small');b.className='pg';el.appendChild(b)}b.textContent=`${n}/${list.length}`;b.classList.toggle('done',n===list.length)});
}
if('IntersectionObserver' in window){const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){const a=e.target.closest('article.ch');if(a&&!READ[a.id]&&a.offsetParent!==null){READ[a.id]=1;ls('hk_read',JSON.stringify(READ));readMarks()}}}),{threshold:.6});
  $$('article.ch').forEach(a=>{const end=a.querySelector('.next')||a.lastElementChild;if(end)io.observe(end)})}
readMarks();

/* 要点の早見表（どのページからでも開ける） */
function cheatTab(c){const d=$('.cheatdlg');if(!d)return;d.querySelectorAll('.cd-tab button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.c===c));d.querySelectorAll('.cheat').forEach(x=>x.hidden=x.dataset.c!==c)}
document.addEventListener('click',e=>{
  const d=$('.cheatdlg');
  if(e.target.closest('.cheatbtn')&&d){d.hidden=false;const tp=$('.tpop');if(tp)tp.hidden=true;cheatTab({pitch:'pitch',rhythm:'rhythm'}[document.body.dataset.course]||'overview');return}
  if(d&&!d.hidden){if(e.target.closest('.cd-x')||e.target===d){d.hidden=true;return}const tb=e.target.closest('.cd-tab button');if(tb){cheatTab(tb.dataset.c);return}}
  /* 用語のポップアップ */
  const t=e.target.closest('.term'),pop=$('.tpop');
  if(t){const p=pop||document.body.appendChild(Object.assign(document.createElement('div'),{className:'tpop'}));
    p.innerHTML=`<b>${t.dataset.name}</b><span>${t.dataset.def}</span><small>くわしくは ${t.dataset.ch}</small>`;p.hidden=false;
    const r=t.getBoundingClientRect(),w=Math.min(320,innerWidth-16);p.style.width=w+'px';p.style.left=Math.max(8,Math.min(innerWidth-w-8,r.left+r.width/2-w/2))+'px';p.style.top=(r.bottom+8)+'px';
    if(r.bottom+8+p.offsetHeight>innerHeight)p.style.top=(r.top-8-p.offsetHeight)+'px';return}
  if(pop)pop.hidden=true;
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){const d=$('.cheatdlg');if(d)d.hidden=true;const p=$('.tpop');if(p)p.hidden=true}});
addEventListener('scroll',()=>{const p=$('.tpop');if(p)p.hidden=true},{passive:true});
/* 本文の中の用語に印を付ける（前の章までに出てきた言葉だけ。各章で最初の1回） */
function termify(prefix,G){
  const arts=$$('article.ch').filter(a=>new RegExp('^'+prefix+'\\d+$').test(a.id));
  const T=[];G.forEach(([name,def,ch])=>{const n=parseInt(String(ch).replace(/\D/g,''))||0;name.replace(/（.*?）/g,'').split('・').forEach(t=>{t=t.trim();if(t&&!/^(二分|四分|八分)$/.test(t))T.push({t,def,ch,n,full:name})})});
  T.sort((a,b)=>b.t.length-a.t.length);
  arts.forEach(a=>{const num=parseInt(a.id.replace(/\D/g,''));const terms=T.filter(x=>x.n<num);if(!terms.length)return;
    const re=new RegExp(terms.map(x=>x.t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|'),'g'),used=new Set();
    const w=document.createTreeWalker(a,NodeFilter.SHOW_TEXT,{acceptNode:n=>{const p=n.parentElement;if(!p||p.closest('h2,h3,h4,dfn,.term,.calc,figure,.demo,.song,.quiz,.quizbox,.concl,button,table,.otalk,.cheat,a'))return NodeFilter.FILTER_REJECT;return p.closest('p,li')?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT}});
    const nodes=[];while(w.nextNode())nodes.push(w.currentNode);
    nodes.forEach(node=>{const txt=node.nodeValue;re.lastIndex=0;let m,last=0,frag=null;
      while((m=re.exec(txt))){const tt=m[0];if(used.has(tt))continue;used.add(tt);const x=terms.find(y=>y.t===tt);
        frag=frag||document.createDocumentFragment();frag.appendChild(document.createTextNode(txt.slice(last,m.index)));
        const sp=document.createElement('span');sp.className='term';sp.tabIndex=0;sp.dataset.def=x.def;sp.dataset.ch=x.ch;sp.dataset.name=x.full;sp.textContent=tt;frag.appendChild(sp);last=m.index+tt.length}
      if(frag){frag.appendChild(document.createTextNode(txt.slice(last)));node.replaceWith(frag)}});
  });
}

/* カウントの大きな表示：表示欄が画面の外にあるときだけ、画面の上のほうに重ねて出す */
const CDO=(()=>{const d=document.createElement('div');d.className='cdov';d.setAttribute('aria-hidden','true');(document.body||document.documentElement).appendChild(d);return d})();
let cdT=0;
function cdo(sub,big,ms=700,anchor){
  if(anchor){const r=anchor.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight&&r.height>0)return}
  CDO.innerHTML=`<small>${sub}</small><b>${big}</b>`;CDO.classList.add('on');clearTimeout(cdT);cdT=setTimeout(()=>CDO.classList.remove('on'),ms);
}
['dphase','pphase','mphase'].forEach(id=>{const el=document.getElementById(id);if(!el)return;let was='';
  new MutationObserver(()=>{const sm=el.querySelector('small'),sub=sm?sm.textContent:'',big=el.textContent.slice(sub.length).trim();
    const counting=sub==='カウント'||(id==='mphase'&&/^\d+$/.test(big));
    if(counting)cdo(sub,big,700,el);else if(was&&/あなたの番/.test(sub))cdo('','あなたの番！',900,el);
    was=counting?sub:'';
  }).observe(el,{childList:true,subtree:true,characterData:true});
});
