/* はじめの一歩：1ステップ1動作。叩いたらすぐ判定し、合格したら次へ */
(()=>{
const root=document.getElementById('start');if(!root)return;
let DONE={};try{DONE=JSON.parse(ls('hk_step')||'{}')}catch(e){DONE={}}
if(!ls('hk_stepv2')){const o=DONE;DONE={};for(const k in o){const n=+k;DONE[n<=8?n:n+3]=1}ls('hk_step',JSON.stringify(DONE));ls('hk_stepv2','1');const c=+(ls('hk_stepcur')||1);if(c>8)ls('hk_stepcur',c+3)}
const save=()=>ls('hk_step',JSON.stringify(DONE));
let cur=+(ls('hk_stepcur')||1);

/* ---------- 叩く練習の共通部品 ---------- */
let RUN=null;
function stopRun(){if(RUN){RUN.stop();RUN=null}}
function TapEx(box,cfg,onPass){
  const sub=cfg.sub||1,bl=cfg.bl||4,ci=cfg.ci??bl,len=cfg.len,spb=60/cfg.bpm;
  const lab=k=>{const b=k/sub;return Math.abs(b%1)<1e-6?String(Math.round(b)%bl+1):'と'};
  const expAt=new Map(cfg.ev.map(e=>[Math.round(e.b*sub),e]));
  box.innerHTML=`${cfg.notation?`<div class="tx-nt">${cfg.notation}</div>`:''}
   ${cfg.ball?'<div class="tx-ball"><div class="tb-track"><span class="tb-top">と（真ん中）</span><span class="tb-bot">数字（カッ）</span><i class="tb-dot"></i></div></div>':''}
   <div class="tx-cells" style="--n:${len*sub}">${Array.from({length:len*sub},(_,k)=>{const e=expAt.get(k),sil=cfg.audible&&!cfg.audible(Math.floor(k/sub));
     return `<div class="tx-c ${k%(bl*sub)===0?'bar':''} ${sil?'sil':''} ${e?(e.hold?'hold':'tg'):''}" data-k="${k}" ${e&&e.hold?`style="--w:${e.hold*sub}"`:''}><span>${lab(k)}</span>${e?'<em></em>':''}<i></i></div>`}).join('')}</div>
   <div class="tx-st">▶ スタートを押してください</div>
   <button class="tx-pad" type="button">ここを叩く</button>
   <div class="row tx-ctl"><button class="btn tx-go" type="button">▶ スタート</button></div>
   <div class="tx-res"></div>`;
  const cells=[...box.querySelectorAll('.tx-c')],st=box.querySelector('.tx-st'),pad=box.querySelector('.tx-pad'),dot=box.querySelector('.tb-dot');
  let S=null;
  function press(){if(!S||!S.on)return;const t=nowA();S.taps.push({t,r:null});pad.classList.add('dn');S.down=S.taps[S.taps.length-1];
    const p=(t-S.t0)/spb-ci;if(p>-.5&&!cfg.silentHide){}}
  function release(){pad.classList.remove('dn');if(S&&S.down){S.down.r=nowA();S.down=null}}
  pad.addEventListener('pointerdown',e=>{e.preventDefault();au();press()});
  pad.addEventListener('pointerup',release);pad.addEventListener('pointercancel',release);pad.addEventListener('pointerleave',()=>{if(S&&S.down)release()});
  const kd=e=>{if(e.code!=='Space'||e.repeat||root.hidden||!box.isConnected)return;e.preventDefault();press()},ku=e=>{if(e.code==='Space')release()};
  document.addEventListener('keydown',kd);document.addEventListener('keyup',ku);
  function start(){
    au();stopAll();stopRun();try{box.scrollIntoView({behavior:'smooth',block:'start'})}catch(e){}
    const t0=ac.currentTime+.2;S={on:true,t0,taps:[],down:null};
    if(cfg.song){const v=songVariant(cfg.song.id,{from:cfg.song.from,to:cfg.song.to,parts:cfg.song.parts});
      for(let off=0;off<ci+len;off+=v.len)v.lanes.forEach(l=>l.notes.forEach(n=>{if(n[5])return;const at=off+n[0];if(at>=ci+len)return;sound(l.type,t0+at*spb,n[1]*spb,n[2],n[3])}))}
    else{
    for(let i=0;i<ci;i++)sound('click',t0+i*spb,0,null,i%bl===0?.95:.5);
    for(let b=0;b<len;b++){if(!cfg.audible||cfg.audible(b))sound('click',t0+(ci+b)*spb,0,null,(cfg.accent?cfg.accent(b):b%bl===0)?.95:(cfg.accent?.38:.5))}}
    cells.forEach(c=>{c.classList.remove('now');c.querySelector('i').innerHTML='';c.classList.remove('r-ok','r-gd','r-ng')});
    box.querySelector('.tx-res').innerHTML='';box.querySelector('.tx-go').textContent='■ やめる';
    RUN={stop(){S.on=false;cancelAnimationFrame(S.raf);box.querySelector('.tx-go').textContent='▶ もう一回';cells.forEach(c=>c.classList.remove('now'));if(dot)dot.style.bottom='0%'}};
    const loop=()=>{if(!S.on)return;const p=(nowA()-t0)/spb;
      if(p<0)st.innerHTML='よく聞いて…';
      else if(p<ci)st.innerHTML=`<small>${cfg.song?'聞くだけ':'カウント（聞くだけ）'}</small><b>${Math.floor(p)%bl+1}</b>`;
      else if(p<ci+len){const b=p-ci,sil=cfg.audible&&!cfg.audible(Math.floor(b));st.innerHTML=`<small>${sil?'音なし：数え続けて叩く':'あなたの番'}</small><b>${Math.floor(b)%bl+1}</b>`;
        const k=Math.floor(b*sub+1e-6);cells.forEach((c,i)=>c.classList.toggle('now',i===k&&!(sil&&cfg.hideSilent)))}
      else if(p>ci+len+.35){finish();return}
      if(dot){const ph=((p%1)+1)%1;dot.style.bottom=(Math.sin(Math.PI*ph)*100).toFixed(1)+'%'}
      S.raf=requestAnimationFrame(loop)};
    S.raf=requestAnimationFrame(loop);
  }
  function finish(){
    RUN&&RUN.stop();RUN=null;
    const T=b=>S.t0+(ci+b)*spb,used=new Set(),res=[];
    cfg.ev.forEach(e=>{let best=-1,bd=1;S.taps.forEach((x,i)=>{if(used.has(i))return;const d=Math.abs(x.t-T(e.b));if(d<bd&&d<=.15){bd=d;best=i}});
      if(best<0){res.push({e,st:'miss'});return}used.add(best);const x=S.taps[best],dt=x.t-T(e.b);let s=Math.abs(dt)<=.075?'ok':'gd',why='';
      if(e.hold){const rr=(x.r??nowA())-T(e.b+e.hold);if(Math.abs(rr)>.17){s='ng';why=rr<0?'短い':'長い'}}
      res.push({e,st:s,dt,why})});
    const extra=S.taps.filter((_,i)=>!used.has(i)).filter(x=>{const p=(x.t-S.t0)/spb-ci;return p>-.3&&p<len});
    res.forEach(r=>{const k=Math.round(r.e.b*sub),c=cells[k];if(!c)return;c.classList.add(r.st==='ok'?'r-ok':r.st==='gd'?'r-gd':'r-ng');
      c.querySelector('i').innerHTML=r.st==='miss'?'×':r.st==='ng'?r.why:Math.abs(r.dt)>.04?(r.dt<0?'早':'遅'):'◎'});
    extra.forEach(x=>{const k=Math.round(((x.t-S.t0)/spb-ci)*sub),c=cells[Math.max(0,Math.min(cells.length-1,k))];if(c&&!expAt.has(k))c.querySelector('i').innerHTML+='<b class="ex">!</b>'});
    const N=res.length,ok=res.filter(r=>r.st==='ok').length,gd=res.filter(r=>r.st==='gd').length,pass=cfg.pass?cfg.pass(res,extra):((ok+gd)/N>=(cfg.need||.75)&&extra.length<=(cfg.maxEx??2));
    const dts=res.filter(r=>r.dt!=null).map(r=>r.dt),avg=dts.length?dts.reduce((a,b)=>a+b,0)/dts.length:0;
    const hint=pass?'':cfg.audible&&res.some(r=>r.st==='miss'&&!cfg.audible(Math.floor(r.e.b)))?'音が消えた所（点線）で止まっています。カッが聞こえなくても、同じ間隔で叩き続けよう。':res.some(r=>r.why==='短い')?'離すのが早すぎ。離す数字まで、押したまま数えよう。':res.some(r=>r.why==='長い')?'離すのが遅い。離す数字で、すぐ指を上げよう。':extra.length>2?'「!」の所で、叩かなくていいのに叩いています。':avg>.05?'全体に遅れぎみ。カッを待たずに、来る時刻を予想して叩こう。':avg<-.05?'全体に早め。カッを「待つ」つもりで。':'×の所で叩けていません。テンポは変わらないので、落ち着いて同じ間隔で。';
    box.querySelector('.tx-res').innerHTML=`<div class="tx-v ${pass?'pass':''}">${pass?'合格！':'もう一回'}<small>${N}回中 ぴったり${ok}・少しずれ${gd}${extra.length?`・よぶん${extra.length}`:''}</small></div>${hint?`<p>${hint}</p>`:''}<p class="tx-key">◎ぴったり　早・遅＝少しずれ　×＝なし　!＝よぶん</p>`;
    st.innerHTML='';
    if(pass)onPass();
  }
  box.querySelector('.tx-go').onclick=()=>{if(RUN&&S&&S.on){RUN.stop();RUN=null;st.textContent='やめました';return}start()};
}

/* ---------- 音の高さの問題 ---------- */
function PQuiz(box,gen,onPass,n=5,need=4){
  let q=0,ok=0,Q=null;
  function play(){au();stopAll();const t0=ac.currentTime+.1;Q.notes.forEach(([at,m,d])=>sound('pno',t0+at,d,mf(m),.32))}
  function next(){
    if(q>=n){const pass=ok>=need;box.innerHTML=`<div class="tx-res"><div class="tx-v ${pass?'pass':''}">${pass?'合格！':'もう一回'}<small>${n}問中 ${ok}問正解（合格は${need}問）</small></div></div><div class="row"><button class="btn pq-re">もう一度</button></div>`;box.querySelector('.pq-re').onclick=()=>{q=0;ok=0;next()};if(pass)onPass();return}
    Q=gen(q);
    box.innerHTML=`<p class="pq-n">${q+1}問目 / ${n}</p><div class="row"><button class="btn pq-play">▶ 聞く</button></div><div class="pq-o">${Q.opts.map((o,i)=>`<button data-i="${i}">${o}</button>`).join('')}</div><p class="pq-f"></p>`;
    box.querySelector('.pq-play').onclick=play;
    box.querySelector('.pq-o').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||Q.done)return;Q.done=1;const i=+b.dataset.i,good=i===Q.a;if(good)ok++;
      box.querySelectorAll('.pq-o button').forEach((x,j)=>{x.classList.toggle('right',j===Q.a);x.classList.toggle('wrong',j===i&&!good)});
      box.querySelector('.pq-f').innerHTML=`${good?'<b>正解！</b>':'<b>ざんねん。</b>'}${Q.why||''}<br><button class="btn alt pq-again">もう一度聞く</button> <button class="btn pq-next">次へ ▶</button>`;
      box.querySelector('.pq-again').onclick=play;box.querySelector('.pq-next').onclick=()=>{q++;next()}});
    play();
  }
  box.innerHTML='<div class="row"><button class="btn pq-go">▶ 始める</button></div>';box.querySelector('.pq-go').onclick=()=>{au();next()};
}

/* ---------- 楽譜（1つの高さで、リズムだけ） ---------- */
const NT=(du,bl=4,m='4/4')=>{let b=0;const notes=[],rests=[];du.forEach(d=>{if(d<0)rests.push({b,d:-d});else notes.push({b,d,m:71});b+=Math.abs(d)});return pianoScore(notes,rests,{len:b,bl,m,counts:du.includes(.5)?true:'beat',clef:false}).svg};
const rep=(arr,n,per)=>Array.from({length:n},(_,k)=>arr.map(e=>({...e,b:e.b+k*per}))).flat();

/* ---------- 14のステップ ---------- */
const R=Math.random,pick=a=>a[Math.floor(R()*a.length)];
const STEPS=[
 {t:'拍に合わせて叩く',goal:'「カッ」という音と同時に、ボタンを叩けるようになる。',
  why:'音楽には、同じ間隔で進む時間の目盛りがあります。これを<b>拍（はく）</b>と呼びます。メトロノームの「カッ」は、その目盛りの所で鳴る音です。音を聞いてから叩くと必ず少し遅れるので、「次のカッはこのくらいで来る」と予想して、同時に叩きます。',
  how:['▶ スタートで、まず「カッ」が4回鳴ります。ここは聞くだけ。','5回目から、カッと同時に大きなボタンを叩きます（8回）。','足で床をトンと踏みながらやると、合わせやすくなります。'],
  tap:{bpm:80,len:8,ev:Array.from({length:8},(_,b)=>({b})),need:.75}},
 {t:'音が消えても叩き続ける',goal:'「カッ」が聞こえなくなっても、同じ間隔で叩き続けられる。',
  why:'拍は「音」ではなく、等間隔の「時刻」の並びです。同じ間隔の音を何回か聞くと、頭の中に「次はここ」という予想ができます。音が消えても、この予想は続けられます。<b>拍を感じる</b>とは、この予想を続けることです。',
  how:['最初の4回は、カッに合わせて叩きます。','次の4回はカッが消えます（点線の所）。そのまま同じ間隔で叩き続けます。','最後の4回でカッが戻ります。ずれていなければ合格です。'],
  tap:{bpm:80,len:12,ev:Array.from({length:12},(_,b)=>({b})),audible:b=>b<4||b>=8,hideSilent:true,pass:(r,ex)=>{const s=r.filter(x=>x.e.b>=4&&x.e.b<8&&x.st!=='miss').length;return s>=3&&r.filter(x=>x.st!=='miss').length>=9&&ex.length<=2}}},
 {t:'1拍に2回（手の往復）',goal:'カッとカッのちょうど真ん中で、もう1回叩ける。',
  why:'拍と拍のちょうど真ん中の時刻を<b>裏拍（うらはく）</b>と呼びます。数えるときは「と」と言いますが、口で言わなくても大丈夫です。手を「下ろす→上げる」と1拍で1往復させると、上がりきった瞬間が自動的に真ん中になります。',
  how:['画面の玉を見てください。カッのときにいちばん下、カッとカッの真ん中でいちばん上に来ます。','玉がいちばん下のときと、いちばん上のときに叩きます（1拍に2回）。','自分の手も玉と同じように上下させながら叩くと、間隔がそろいます。'],
  tap:{bpm:66,len:8,sub:2,ball:true,ev:Array.from({length:16},(_,k)=>({b:k/2})),need:.75}},
 {t:'4つで1まとまり（4拍子）',goal:'4拍ごとにやってくる「1つ目」が分かる。',
  why:'拍は、強い拍と弱い拍の繰り返しで、まとまりに分かれます。強い拍から次の強い拍の手前までの1まとまりを<b>小節（しょうせつ）</b>、1小節に入る拍の数を<b>拍子（ひょうし）</b>と言います。4つでまとまるのが4拍子です。',
  how:['高い「カッ」が1つ目（強い拍）、低い「カッ」が2〜4つ目です。','1つ目のときだけ叩きます。','2〜4つ目は叩かずに、「に・さん・し」と心の中で数えて待ちます。'],
  tap:{bpm:88,len:16,ev:[0,4,8,12].map(b=>({b})),need:.75,maxEx:1},notation:()=>NT([1,1,1,1])+'<p class="small">1小節＝4拍。叩くのは、各小節の「1」だけ。</p>'},
 {t:'3つで1まとまり（3拍子）',goal:'3拍ごとの「1つ目」が分かり、4拍子との違いを感じられる。',
  why:'3つでまとまるのが3拍子です。「強・弱・弱」の繰り返しになり、ゆったり揺れるような感じになります。ワルツという踊りの曲がこの形です。',
  how:['高いカッが1つ目、低いカッが2〜3つ目です。','1つ目のときだけ叩きます。','「に・さん」は叩かずに数えて待ちます。前のステップより早く「1」が戻ってきます。'],
  tap:{bpm:96,bl:3,len:12,ev:[0,3,6,9].map(b=>({b})),need:.75,maxEx:1}},
 {t:'2拍のばす',goal:'押したまま2拍待って、決まった数字で離せる。',
  why:'音には「鳴り始め」と「長さ」があります。楽譜では長さを音符の形で書き、1拍の音を<b>四分音符（しぶおんぷ）</b>、2拍の音を<b>二分音符（にぶおんぷ）</b>と呼びます。のばしている間も、拍は止まらずに進んでいます。',
  how:['「1」でボタンを押し、そのまま押し続けます。','「2」は押したまま、心の中で数えます。','「3」で指を離します。「3・4」は何もせずに待ちます。'],
  tap:{bpm:80,len:16,ev:[0,4,8,12].map(b=>({b,hold:2})),need:.75,maxEx:1},notation:()=>NT([2,-2])+'<p class="small">白い玉に棒＝二分音符（2拍）。横の四角は「2分休符」（2拍休む）。</p>'},
 {t:'1拍休む',goal:'音を出さない拍でも、数え続けて、次の「1」で正しく叩ける。',
  why:'音を出さない長さを<b>休符（きゅうふ）</b>と言います。休符の間も拍は進んでいるので、叩かずに数えて待ち、次の拍で叩き始めます。',
  how:['「1・2・3」で叩きます。','「4」は叩かずに、心の中で「し」と数えます。','また「1」から叩きます。'],
  tap:{bpm:84,len:16,ev:[0,1,2,4,5,6,8,9,10,12,13,14].map(b=>({b})),need:.8,maxEx:1},notation:()=>NT([1,1,1,-1])+'<p class="small">いなずまのような記号＝四分休符（1拍休む）。</p>'},
 {t:'楽譜を見て叩く',goal:'ここまでの動きを、音符の記号を見て叩ける。',
  why:'楽譜は、ここまで体でやってきた「いつ叩くか」「どのくらいのばすか」「どこで休むか」を、記号で書いたものです。黒い玉に棒（四分音符）＝1拍に1回叩く、白い玉に棒（二分音符）＝押して2拍のばす、2つの玉を横線でつないだもの（八分音符）＝1拍に2回（玉の往復）、いなずまの形（四分休符）＝1拍休む、です。',
  how:['下の4つの楽譜を、1つずつ練習します。','楽譜の下の数字を見て、どの数字で叩くかを先に確かめます。','カウントのあとに叩きます。4つとも合格したら、このステップは合格です。'],
  multi:[{n:'A',du:[1,1,1,1]},{n:'B',du:[2,1,1]},{n:'C',du:[.5,.5,.5,.5,1,1]},{n:'D',du:[1,1,1,-1]}]},
 {t:'曲の拍に乗る',grp:'曲でノる',goal:'「カッ」がなくても、曲の中から拍を見つけて、首を振るタイミングを合わせられる。',
  why:'ふだん聞く曲には「カッ」はありません。代わりに、ドラムのバスドラム（ドン）とスネア（パン）が拍の上で鳴り、ベースも拍に合わせて動いています。曲を聞いて首や肩が自然に動くのは、体がこの拍を予想しているからです。歌（メロディ）は拍の上で鳴るとは限らないので、手がかりにするのはドラムとベースです。',
  how:['最初の1小節は聞くだけ。「ドン・パン」の間隔をつかみます。','2小節目から、首を縦に振るつもりで、拍ごとにボタンを叩きます（12回）。','メロディにつられないように、ドン・パンだけを聞きます。'],
  tap:{song:{id:'lofi',from:1,to:4},bpm:80,ci:4,len:12,ev:Array.from({length:12},(_,b)=>({b})),need:.75}},
 {t:'大きくノる場所（1拍目）',grp:'曲でノる',goal:'曲の中で、肩を大きく揺らしたくなる「1拍目」が分かる。',
  why:'拍は、強い拍と弱い拍の繰り返しです。何拍ごとに強い拍が来るかを決めるのが拍子（4/4なら4拍ごと、3/4なら3拍ごと）です。曲では、1拍目でバスドラムが鳴ったり、伴奏の響き（和音）が変わったりするので、そこが大きく感じられます。ノるときに体を大きく動かすのは、この1拍目です。',
  how:['A（4拍子の曲）とB（3拍子の曲）の2つを練習します。','最初の1小節は聞くだけ。','そのあと、1拍目だけを叩きます（4回）。2つとも合格したら、このステップは合格です。'],
  songs:[{n:'A 4拍子',id:'step',bl:4,bpm:104},{n:'B 3拍子',id:'waltz',bl:3,bpm:132}]},
 {t:'口ずさむタイミング',grp:'曲でノる',goal:'歌（メロディ）の出だしに、早すぎず遅すぎず合わせられる。',
  why:'歌は、拍の上だけでなく、拍と拍の間（裏拍）から始まることもよくあります。口ずさむと出だしがずれるのは、拍を数えずに「なんとなく」入っているからです。拍の目盛りのどこで歌が始まるかが分かると、出だしがそろいます。',
  how:['最初の2小節は聞くだけ。メロディ（歌の代わりの楽器）がどこで鳴り始めるかを聞きます。','もう一度同じ2小節が流れます。メロディの音が鳴り始めるところで叩きます。「と」の所で始まる音もあります。','「ラララ」と小さく口ずさみながら叩くと、そのまま口ずさみの練習になります。'],
  mel:{id:'step',from:1,to:2,bpm:96}},
 {t:'高い音・低い音',goal:'2つの音のどちらが高いか分かる。',
  why:'音の高さは、音を出しているものが1秒間に何回震えるかで決まります。回数が多いほど高い音です。ピアノの鍵盤では、右へ行くほど高い音になります。',
  how:['2つの音が順番に鳴ります。','「1つ目が高い」か「2つ目が高い」を選びます。','5問中4問で合格。後の問題ほど、2つの音の差が小さくなります。'],
  quiz:q=>{const gap=[7,5,4,3,2][q],lo=57+Math.floor(R()*10),first=R()<.5;const a=first?lo+gap:lo,b=first?lo:lo+gap;return{notes:[[0,a,.7],[.9,b,.7]],opts:['1つ目が高い','2つ目が高い'],a:first?0:1,why:` 鍵盤で${gap}つ分（半音${gap}つ）離れた2つの音でした。`}}},
 {t:'上がる・下がる',goal:'3つの音の並びが、上がっていくか、下がっていくか、山か谷かが分かる。',
  why:'メロディは、音の高さが上がったり下がったりしてできています。この「形」が分かれば、ドレミの名前を知らなくても、メロディを覚えたり歌ったりできます。',
  how:['3つの音が順番に鳴ります。','形を選びます：上がる・下がる・山（上がって下がる）・谷（下がって上がる）。','5問中4問で合格。'],
  quiz:()=>{const sh=Math.floor(R()*4),base=60+Math.floor(R()*7),st=pick([2,2,3,4]),seq=[[0,st,2*st],[2*st,st,0],[0,st,0],[st,0,st]][sh].map(x=>base+x);return{notes:seq.map((m,i)=>[i*.6,m,.55]),opts:['↗ 上がる','↘ 下がる','∧ 山','∨ 谷'],a:sh,why:''}}},
 {t:'ドに戻ると落ち着く',goal:'メロディが「終わった」か「まだ続く」かが分かる。',
  why:'「ドレミファソラシド」の最初の音<b>ド</b>は、曲の中心になる音です。メロディがドで止まると「終わった」と感じ、ほかの音で止まると「まだ続く」と感じます。音の高さを聞き分ける練習は、この感じ方から始まります。',
  how:['最初に「ドミソ」の和音が鳴って、ドの高さが決まります。','続けて短いメロディが鳴ります。','最後の音で「終わった」か「まだ続く」かを選びます。5問中4問で合格。'],
  quiz:null}
];
STEPS[10].quiz=()=>{const end=R()<.5,M=[[2,1,0],[4,2,0],[1,2,0],[4,1,0],[2,4,0]],N=[[2,4,1],[0,2,1],[4,2,1],[2,1,-1],[0,4,5]],st=[0,2,4,5,7,9,11],mm=d=>d<0?59:60+st[d];
  const deg=pick(end?M:N),ns=[[0,60,1.1],[0,64,1.1],[0,67,1.1]];deg.forEach((d,i)=>ns.push([1.4+i*.55,mm(d),i===2?1.2:.5]));
  return{notes:ns,opts:['終わった','まだ続く'],a:end?0:1,why:end?' 最後がドだったので、落ち着いて終わりました。':` 最後が${['ド','レ','ミ','ファ','ソ','ラ','シ'][deg[2]<0?6:deg[2]]}だったので、続きがありそうに聞こえました。`}};

/* ---------- 画面 ---------- */
function map(){
  $('#stmap').innerHTML=STEPS.map((s,i)=>`${i===8?'<span class="stsep">曲でノる</span>':''}${i===11?'<span class="stsep">音の高さ</span>':''}${i===0?'<span class="stsep">リズム</span>':''}<button data-i="${i+1}" aria-current="${i+1===cur}" class="${DONE[i+1]?'done':''}"><b>${DONE[i+1]?'✓':i+1}</b><span>${s.t}</span></button>`).join('');
}
function show(n){
  stopRun();cur=Math.max(1,Math.min(STEPS.length,n));ls('hk_stepcur',cur);map();
  const s=STEPS[cur-1];
  $('#stcard').innerHTML=`<p class="st-no">ステップ ${cur} / ${STEPS.length}${DONE[cur]?'　<span class="st-ok">✓ 合格ずみ</span>':''}</p><h2>${s.t}</h2>
   <div class="st-goal"><span class="st-bud">${buddy(DONE[cur]?'happy':'smile')}</span><div><small>できるようになること</small>${s.goal}</div></div>
   <div class="st-why"><h3>しくみ</h3><p>${s.why}</p></div>
   <div class="st-how"><h3>やり方</h3><ol>${s.how.map(h=>`<li>${h}</li>`).join('')}</ol></div>
   <div class="st-prac"></div>
   <div class="st-nav"><button class="btn alt st-prev" ${cur===1?'disabled':''}>◀ 前へ</button><button class="btn st-next ${DONE[cur]?'':'alt'}">${cur===STEPS.length?'おわりに ▶':'次のステップへ ▶'}</button></div>`;
  const pr=$('#stcard .st-prac'),passed=()=>{DONE[cur]=1;$('#stcard .st-bud').innerHTML=buddy('happy');save();map();const nb=$('#stcard .st-next');nb.classList.remove('alt');nb.classList.add('pulse');$('#stcard .st-no').innerHTML=`ステップ ${cur} / ${STEPS.length}　<span class="st-ok">✓ 合格ずみ</span>`};
  if(s.tap){const box=document.createElement('div');box.className='tx';pr.appendChild(box);TapEx(box,{...s.tap,notation:s.notation?s.notation():null},passed)}
  else if(s.multi){let ok=JSON.parse(ls('hk_step8')||'{}');
    pr.innerHTML=`<div class="seg st-m">${s.multi.map((m,i)=>`<button data-i="${i}" aria-pressed="${i===0}">${m.n}${ok[m.n]?' ✓':''}</button>`).join('')}</div><div class="tx"></div>`;
    const run=i=>{const m=s.multi[i];let b=0;const ev=[];m.du.forEach(d=>{if(d>0)ev.push(d>=2?{b,hold:d}:{b});b+=Math.abs(d)});
      TapEx(pr.querySelector('.tx'),{bpm:m.du.includes(.5)?66:76,len:8,ev:rep(ev,2,4),notation:NT(m.du),need:.75,maxEx:1},()=>{ok[m.n]=1;ls('hk_step8',JSON.stringify(ok));pr.querySelector(`.st-m button[data-i="${i}"]`).textContent=m.n+' ✓';if(s.multi.every(x=>ok[x.n]))passed()})};
    pr.querySelector('.st-m').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;stopRun();pr.querySelectorAll('.st-m button').forEach(x=>x.setAttribute('aria-pressed',x===b));run(+b.dataset.i)});run(0)}
  else if(s.songs){let ok=JSON.parse(ls('hk_step10')||'{}');
    pr.innerHTML=`<div class="seg st-m">${s.songs.map((m,i)=>`<button data-i="${i}" aria-pressed="${i===0}">${m.n}${ok[m.n]?' ✓':''}</button>`).join('')}</div><div class="tx"></div>`;
    const run=i=>{const m=s.songs[i],len=m.bl*4;TapEx(pr.querySelector('.tx'),{song:{id:m.id,from:1,to:5},bl:m.bl,bpm:m.bpm,ci:m.bl,len,ev:[0,1,2,3].map(k=>({b:k*m.bl})),need:.75,maxEx:1},()=>{ok[m.n]=1;ls('hk_step10',JSON.stringify(ok));pr.querySelector(`.st-m button[data-i="${i}"]`).textContent=m.n+' ✓';if(s.songs.every(x=>ok[x.n]))passed()})};
    pr.querySelector('.st-m').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;stopRun();pr.querySelectorAll('.st-m button').forEach(x=>x.setAttribute('aria-pressed',x===b));run(+b.dataset.i)});run(0)}
  else if(s.mel){const v=songVariant(s.mel.id,{from:s.mel.from,to:s.mel.to,parts:['mel']}),ev=v.lanes[0].notes.filter(n=>!n[5]).map(n=>({b:n[0]}));
    const box=document.createElement('div');box.className='tx';pr.appendChild(box);
    TapEx(box,{song:{id:s.mel.id,from:s.mel.from,to:s.mel.to},bpm:s.mel.bpm,ci:v.len,len:v.len,sub:2,ev,need:.75,maxEx:2},passed)}
  else if(s.quiz){const box=document.createElement('div');box.className='pq';pr.appendChild(box);PQuiz(box,s.quiz,passed)}
  $('#stcard .st-prev').onclick=()=>{show(cur-1);scrollTo(0,root.offsetTop)};
  $('#stcard .st-next').onclick=()=>{if(cur===STEPS.length){done();return}show(cur+1);scrollTo(0,root.offsetTop)};
}
function done(){
  stopRun();const n=Object.keys(DONE).length,L=$('#stlinks').dataset;
  $('#stcard').innerHTML=`<h2>おつかれさま！</h2><p>${n}/${STEPS.length}ステップに合格しました。ここまでで、拍・小節・拍子・音の長さ・休符・裏拍・音の高さの「体の感覚」の土台ができています。</p>
   <h3>次に進むなら</h3><ul class="st-nextlist"><li><a href="${L.pulse}">ノリ道場</a>：曲に合わせて、拍・裏拍・小節の頭を叩く（ステップ1〜5の続き）</li><li><a href="${L.drums}">ドラムのレッスン1〜4</a>：拍と4拍子を、ドラムで叩く</li><li><a href="${L.ch2}">リズム編 第2章〜第5章</a>：体で覚えたことを、言葉と図で確かめる</li><li><a href="${L.p0}">音程編 序章〜第5章</a>：ステップ9〜11の続き</li></ul><button class="btn alt st-back">ステップ1から見直す</button>`;
  $('#stcard .st-back').onclick=()=>show(1);
}
$('#stmap').addEventListener('click',e=>{const b=e.target.closest('button');if(b)show(+b.dataset.i)});
show(cur);
})();
