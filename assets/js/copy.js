/* ③ リズムまねっこ：オリジナル曲のフレーズを、流れてくる音符に合わせて叩く */
(()=>{
if(!document.getElementById('copy'))return;
const ST=[
 {s:'march',f:1,t:2,lv:1,hint:'八分・八分・四分の組が2回。まずはここから。'},
 {s:'waltz',f:1,t:4,lv:1,hint:'3拍子。二分音符（2拍）の後に四分音符。長い音でも1回だけ押します。'},
 {s:'step',f:1,t:2,lv:1,hint:'四分音符の間に、八分音符が2つ入る拍があります。'},
 {s:'rock',f:1,t:2,lv:2,hint:'2小節目の2拍目は休符。叩かずに待ちます。'},
 {s:'step',f:3,t:4,lv:2,hint:'最後の音は2拍のばします。押すのは頭の1回だけ。'},
 {s:'edm',f:1,t:2,lv:2,hint:'同じ高さの八分音符が続きます。細かく正確に。'},
 {s:'march',f:5,t:8,lv:2,hint:'2拍子の4小節。後半は八分音符が4つ続きます。'},
 {s:'lofi',f:1,t:2,lv:3,hint:'1拍目は休み。2拍目から入ります。'},
 {s:'reggae',f:1,t:2,lv:3,hint:'休符と付点。裏拍の音に注意。'},
 {s:'drive',f:1,t:2,lv:3,hint:'1拍目の裏から入り、2拍目の裏の音が3拍目をまたぎます（第6章）。'},
 {s:'boat',f:1,t:2,lv:3,hint:'6/8拍子。八分音符を1つ目〜6つ目と数えます（第7章）。'},
 {s:'shuffle',f:1,t:2,lv:4,hint:'1拍を3つに分けた「長・短」。タッタ、タッタ（第7章）。'}
];
const NMS={4:'全音符',3:'付点二分',2:'二分',1.5:'付点四分',1:'四分',.75:'付点八分',.5:'八分',.25:'十六分'};
const nm=d=>NMS[+d.toFixed(2)]||(Math.abs(d*3-Math.round(d*3))<.01?'三連符':'タイ付きの音');
ST.forEach((x,i)=>{
  const s=SONGS[x.s],bl=s.bl,a0=(x.f-1)*bl,a1=x.t*bl;
  x.id=x.s+x.f;x.notes=s.parts.mel.filter(n=>n[0]>=a0-1e-9&&n[0]<a1-1e-9).map(n=>({a:n[0]-a0,d:n[1],p:n[2]}));
  x.len=a1-a0;x.bl=bl;x.six=s.m==='6/8';
  let pos=0,rest=false;const k=new Set();x.notes.forEach(n=>{if(n.a-pos>.01)rest=true;k.add(nm(n.d));pos=n.a+n.d});if(x.len-pos>.01)rest=true;
  x.kinds=[...k].concat(rest?['休符']:[]);
});
let BEST={};try{BEST=JSON.parse(ls('hk_copy2')||'{}')}catch(e){BEST={}}
const G={i:0,spd:.85,run:false,ev:[],k:0,t0:0,spb:.5,notes:[],timer:0,raf:0,res:null,col:{}};
const cv=$('#mcv'),cx=cv.getContext('2d');
const bud=$('#mbud .mbic');
function say(t,m){$('#msay').innerHTML=t;if(m!==G.mood){G.mood=m;bud.innerHTML=buddy(m||'smile')}bud.classList.remove('pop');void bud.offsetWidth;bud.classList.add('pop')}
function flow(i){$$('#mflow li').forEach(li=>li.classList.toggle('now',+li.dataset.i===i))}
function stagesUI(){
  $('#mstages').innerHTML=ST.map((x,i)=>{const s=SONGS[x.s],b=BEST[x.id]||0;
    return `<button data-i="${i}" aria-pressed="${i===G.i}"><b>${i+1}. ${s.t}</b><span class="mg">${s.g}・${s.m}・${x.f}〜${x.t}小節目</span><small>${'★'.repeat(b)}${'☆'.repeat(3-b)}</small><span class="lvl">${'●'.repeat(x.lv)}${'○'.repeat(4-x.lv)}</span></button>`}).join('');
}
function stageUI(){
  const x=ST[G.i],s=SONGS[x.s];
  $('#mname').textContent=`${G.i+1}. ${s.t}（${x.f}〜${x.t}小節目）`;
  $('#minfo').innerHTML=`${s.g}・${s.m}拍子・音の数 ${x.notes.length}個<br>出てくる音符：${x.kinds.join('・')}`;
  say(x.hint+'<br>まずは「お手本を見てからやる」を押してね。','smile');
  $('#mres').hidden=true;flow(-1);G.res=null;G.notes=[];draw(-99);
}
$('#mstages').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;stop();G.i=+b.dataset.i;stagesUI();stageUI()});
$('#mspd').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;G.spd=+b.dataset.s;$$('#mspd button').forEach(x=>x.setAttribute('aria-pressed',x===b))});

/* 色はCSSの変数から読む（テーマ切り替えに追従） */
const probe=document.createElement('i');probe.style.display='none';document.body.appendChild(probe);
function colors(){const g=n=>{probe.style.color=`var(${n})`;return getComputedStyle(probe).color};
  G.col={ink:g('--ink'),mut:g('--mut'),card:g('--card'),line:g('--line'),teal:g('--teal'),play:g('--play'),err:g('--err'),red:g('--red'),paper:g('--paper'),yel:g('--yel')}}
function size(){const w=cv.parentElement.clientWidth,dp=window.devicePixelRatio||1;cv.width=w*dp;cv.height=190*dp;cv.style.width=w+'px';cv.style.height='190px';cx.setTransform(dp,0,0,dp,0,0);G.W=w}
if(window.ResizeObserver)new ResizeObserver(()=>{if(cv.parentElement.clientWidth&&cv.parentElement.clientWidth!==G.W){size();if(!G.run)draw(G.lastB??-99)}}).observe(cv.parentElement);else addEventListener('resize',()=>{size();if(!G.run)draw(G.lastB??-99)});

/* 曲のフレーズから、カウント・お手本・本番の予定表を作る */
function build(withDemo){
  const x=ST[G.i],s=SONGS[x.s],bl=x.bl,P=x.len,ci=bl;
  const v=songVariant(x.s,{from:x.f,to:x.t});
  const demo0=withDemo?ci:null,you0=withDemo?ci+P+ci:ci,end=you0+P+.5;
  const ev=[],cnt=x.six?[1,.3,.3,.7,.3,.3]:SMET[s.m].acc;const step=x.six?.5:1;
  const counts=[];
  const countIn=(b0,label)=>{for(let j=0;j<cnt.length;j++){const at=b0+j*step;ev.push({at,f:'click',v:cnt[j]>=.9?1:.6});counts.push({at,n:j+1,label})}};
  countIn(0,withDemo?'お手本の前':'あなたの番');if(withDemo)countIn(ci+P,'あなたの番');
  const segs=withDemo?[[demo0,'demo'],[you0,'you']]:[[you0,'you']];
  const acc=$('#macc').checked,clk=$('#mclick').checked,gd=$('#mguide').checked;
  const AV={kick:.5,snare:.28,clap:.3,hat:.09,ohat:.06,rim:.16};
  segs.forEach(([b0,kind])=>{
    v.lanes.forEach(l=>{
      if(l.label==='メロディ'){if(kind==='demo'||gd)l.notes.forEach(n=>ev.push({at:b0+n[0],f:'mel',d:n[1],p:n[2],v:kind==='demo'?.07:.035}));return}
      if(!acc)return;
      l.notes.forEach(n=>ev.push({at:b0+n[0],f:'acc',type:l.type,d:n[1],p:n[2],v:AV[l.type]??(l.type==='sub'?.09:l.type==='pad'?.016:.04)}));
    });
    if(clk)for(let j=0;j<P/step;j++)ev.push({at:b0+j*step,f:'click',v:(j*step)%bl===0?.55:.3});
  });
  const notes=[];segs.forEach(([b0,kind])=>x.notes.forEach(n=>notes.push({b:b0+n.a,d:n.d,p:n.p,kind,st:null,dt:null})));
  ev.sort((a,b)=>a.at-b.at);
  return{ev,notes,counts,demo0,you0,end,P,bl,step};
}
function start(withDemo){
  au();stopAll();stop();colors();size();
  const x=ST[G.i],s=SONGS[x.s];
  G.plan=build(withDemo);G.ev=G.plan.ev;G.notes=G.plan.notes;G.k=0;
  G.spb=60/(s.bpm*G.spd);G.t0=ac.currentTime+.25;G.run=true;G.extra=0;G.taps=[];
  $('#mres').hidden=true;$('#mgo').textContent='■ やめる';$('#mgo').classList.add('alt');$('#mquick').disabled=true;
  say(withDemo?'まず、おとまるが叩いてみせるね。見ててね！':'カウントのあとに、あなたの番だよ。','smile');
  G.timer=setInterval(tick,25);tick();G.raf=requestAnimationFrame(frame);
}
function stop(){if(!G.run)return;G.run=false;clearInterval(G.timer);cancelAnimationFrame(G.raf);$('#mgo').textContent='▶ お手本を見てからやる';$('#mgo').classList.remove('alt');$('#mquick').disabled=false;$('#mphase').textContent='';flow(-1)}
function tick(){
  const hz=ac.currentTime+.2;
  while(G.k<G.ev.length){const e=G.ev[G.k],t=G.t0+e.at*G.spb;if(t>hz)break;G.k++;
    if(e.f==='click')click(t,e.v);else if(e.f==='mel')sound('organ',t,e.d*G.spb*.95,e.p,e.v*1.6);else sound(e.type,t,e.d*G.spb,e.p,e.v)}
}
const bNow=()=>(nowA()-G.t0)/G.spb;
function frame(){
  const b=bNow(),pl=G.plan;
  /* お手本：おとまるが叩く */
  G.notes.forEach(n=>{if(n.kind==='demo'&&!n.st&&b>=n.b){n.st='demo';bud.classList.remove('tapb');void bud.offsetWidth;bud.classList.add('tapb')}
    if(n.kind==='you'&&!n.st&&b>n.b+.2/G.spb*1){if((b-n.b)*G.spb>.2){n.st='miss';G.lastJ={t:'ミス',c:'err',b};say(['あっ、今の音を逃しちゃった。','次の音を待とう！'][Math.random()<.5?0:1],'oops')}}});
  /* 表示：いまの場面 */
  const cnt=pl.counts.filter(c=>b>=c.at-.02&&b<c.at+pl.step).pop();
  let ph='',fi=-1;
  if(cnt){ph=`<small>${cnt.label}</small>${cnt.n}`;fi=1;if(cnt.label==='あなたの番'&&cnt.n===1)say('カウントを数えて…次から、あなたの番！','think')}
  else if(pl.demo0!=null&&b>=pl.demo0&&b<pl.demo0+pl.P){ph='<small>お手本</small>見てね';fi=0}
  else if(b>=pl.you0&&b<pl.you0+pl.P){ph='<small>あなたの番</small>タップ！';fi=2;if(!G.youSaid){G.youSaid=true;say('今だよ！ 四角の左端が線に来たら1回タップ！','happy')}}
  if(b<pl.you0)G.youSaid=false;
  $('#mphase').innerHTML=ph;flow(fi);
  draw(b);
  if(b>=pl.end){finish();return}
  G.raf=requestAnimationFrame(frame);
}
function draw(b){
  G.lastB=b;const c=G.col.ink?G.col:(colors(),G.col),W=G.W||(size(),G.W),H=190;
  cx.clearRect(0,0,W,H);cx.fillStyle=c.card;cx.beginPath();cx.roundRect(0,0,W,H,14);cx.fill();
  const lx=Math.max(70,W*.2),ppb=Math.max(78,Math.min(150,W/7)),X=bb=>lx+(bb-b)*ppb;
  const pl=G.plan;
  if(pl){
    /* 拍の線 */
    for(let k=Math.floor(b-lx/ppb/1)-1;k<=b+(W-lx)/ppb+1;k+=pl.step){
      if(k<0)continue;const x=X(k),isBar=Math.abs(k/pl.bl-Math.round(k/pl.bl))<1e-6;
      cx.strokeStyle=isBar?c.mut:c.line;cx.lineWidth=isBar?2:1;cx.beginPath();cx.moveTo(x,26);cx.lineTo(x,H-12);cx.stroke();
      const n=Math.round((k%pl.bl)/pl.step)+1;cx.fillStyle=isBar?c.ink:c.mut;cx.font=`${isBar?700:500} 13px "Zen Maru Gothic",sans-serif`;cx.fillText(n,x-4,18);
    }
    /* 区間の見出し */
    const seg=(b0,t,col)=>{const x=X(b0);if(x<W&&X(b0+pl.P)>0){cx.fillStyle=col;cx.globalAlpha=.08;cx.fillRect(x,26,pl.P*ppb,H-38);cx.globalAlpha=1;cx.font='700 13px "Zen Maru Gothic",sans-serif';cx.fillStyle=col;cx.fillText(t,Math.max(x+6,lx+6),H-16)}};
    if(pl.demo0!=null)seg(pl.demo0,'お手本（おとまる）',c.mut);seg(pl.you0,'あなたの番',c.play);
    /* 音符 */
    G.notes.forEach(n=>{
      const x=X(n.b),w=Math.max(10,n.d*ppb-4);if(x>W||x+w<0)return;
      const y=70,h=52,you=n.kind==='you';
      cx.globalAlpha=you?1:.45;
      cx.fillStyle=n.st==='miss'?c.err:n.st==='good'||n.st==='perfect'||n.st==='demo'?c.play:c.teal;
      cx.beginPath();cx.roundRect(x,y,w,h,10);cx.fill();
      cx.fillStyle=c.paper;cx.beginPath();cx.roundRect(x,y,7,h,[10,0,0,10]);cx.fill();
      cx.fillStyle=c.paper;cx.font='700 14px "Zen Maru Gothic",sans-serif';const lab=nm(n.d);if(w>40)cx.fillText(lab,x+12,y+32);
      cx.globalAlpha=1;
    });
  }
  /* 判定の線 */
  cx.strokeStyle=c.red;cx.lineWidth=4;cx.beginPath();cx.moveTo(lx,30);cx.lineTo(lx,H-24);cx.stroke();
  cx.fillStyle=c.red;cx.beginPath();cx.arc(lx,30,7,0,7);cx.fill();
  if(G.lastJ&&b-G.lastJ.b<1){cx.globalAlpha=Math.max(0,1-(b-G.lastJ.b));cx.fillStyle=c[G.lastJ.c]||c.ink;cx.font='700 22px "Zen Maru Gothic",sans-serif';cx.fillText(G.lastJ.t,lx-30,58-(b-G.lastJ.b)*14);cx.globalAlpha=1}
  if(!pl){cx.fillStyle=c.mut;cx.font='500 15px "Zen Maru Gothic",sans-serif';cx.fillText('▶ を押すと、ここに音符が右から流れてきます',lx+16,104)}
}
function tap(){
  if(!G.run)return;au();const t=nowA(),b=(t-G.t0)/G.spb;
  bud.classList.remove('tapb');
  let best=null;for(const n of G.notes){if(n.kind!=='you'||n.st)continue;const dt=(b-n.b)*G.spb;if(Math.abs(dt)<=.22&&(!best||Math.abs(dt)<Math.abs(best.dt)))best={n,dt}}
  if(!best){if(b>=G.plan.you0-.5&&b<G.plan.you0+G.plan.P+.3){G.extra++;G.lastJ={t:'よぶん',c:'mut',b};say('今は音がない所だよ。四角が来るまで待ってね。','oops')}return}
  const {n,dt}=best;n.dt=dt;
  sound('lead',ac.currentTime+.005,Math.min(n.d*G.spb,.5),n.p,.08);
  if(Math.abs(dt)<=.07){n.st='perfect';G.lastJ={t:'ぴったり！',c:'play',b};say(['ぴったり！','いいね！','その調子！'][Math.floor(Math.random()*3)],'happy')}
  else if(Math.abs(dt)<=.14){n.st='good';G.lastJ={t:dt<0?'おしい（早い）':'おしい（遅い）',c:'teal',b};say(dt<0?'ちょっと早かったよ。線にぴったり重なるまで待ってね。':'ちょっと遅かったよ。少し早めに押してみて。','think')}
  else{n.st='miss';G.lastJ={t:dt<0?'早すぎ':'遅すぎ',c:'err',b};say(dt<0?'早すぎたよ。四角の左端を見てね。':'遅れちゃった。次の四角を待ち構えよう。','oops')}
}
function finish(){
  stop();const ys=G.notes.filter(n=>n.kind==='you'),N=ys.length;
  const p=ys.filter(n=>n.st==='perfect').length,g=ys.filter(n=>n.st==='good').length,m=N-p-g;
  const sc=Math.max(0,Math.min(1,(p+.6*g-.25*G.extra)/N)),st=sc>=.92?3:sc>=.75?2:sc>=.5?1:0;
  const hits=ys.filter(n=>n.dt!=null&&n.st!=='miss'),avg=hits.length?hits.reduce((s,n)=>s+n.dt,0)/hits.length*1000:0;
  const x=ST[G.i];if(st>(BEST[x.id]||0)){BEST[x.id]=st;ls('hk_copy2',JSON.stringify(BEST))}
  stagesUI();flow(3);
  showResult($('#mres'));
  $('#mv').textContent=st===3?'パーフェクト！ ★★★':st===2?'グッド！ ★★☆':st===1?'クリア ★☆☆':'もう一回やってみよう ☆☆☆';
  $('#mstat').innerHTML=`<span><b>${p}</b>ぴったり</span><span><b>${g}</b>おしい</span><span><b>${m}</b>ミス</span><span><b>${G.extra}</b>よぶん</span>`;
  const tend=hits.length<3?'':Math.abs(avg)<25?'タイミングの傾向：ほぼ真ん中。とても安定しています。':avg<0?`タイミングの傾向：平均 ${Math.round(-avg)}ミリ秒 早め。音の頭を「待つ」意識で。`:`タイミングの傾向：平均 ${Math.round(avg)}ミリ秒 遅め。1つ前の拍から次を数えておくと間に合います。`;
  $('#mvd').textContent=tend;
  say(st===3?'すごい！ 曲のリズムが体に入ってるね！ 次のフレーズに進もう。':st>=1?'できたね！ テンポを上げたり、ガイドのメロディを消したりして挑戦してみて。':'大丈夫、最初はみんなこう。「ゆっくり」にして、お手本をもう一度見てみよう。',st>=2?'happy':st===1?'smile':'oops');
  draw(G.lastB);
}
$('#mgo').onclick=()=>{if(G.run){stop();say('また遊んでね。','smile');return}start(true)};$('#mquick').onclick=()=>start(false);$('#mres .fclose').onclick=()=>{$('#mres').hidden=true};
$('#mtap').addEventListener('pointerdown',e=>{e.preventDefault();tap()});cv.addEventListener('pointerdown',e=>{e.preventDefault();tap()});
TAP.copy=tap;
document.addEventListener('click',e=>{if(e.target.closest('.theme'))setTimeout(()=>{colors();if(!G.run)draw(G.lastB??-99)},30)});
stagesUI();colors();size();stageUI();
})();
