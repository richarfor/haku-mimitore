/* 楽器モード：ピアノ ― 音符の長さ・休符・音程を指で覚えるレッスン */
(()=>{
if(!document.getElementById('piano'))return;
const IV=['ド（主音）','短2度上','長2度上','短3度上','長3度上','完全4度上','増4度上','完全5度上','短6度上','長6度上','短7度上','長7度上'];
const IVN=['同じ音','短2度','長2度','短3度','長3度','完全4度','増4度','完全5度','短6度','長6度','短7度','長7度','完全8度'];
const KEYS='awsedftgyhujkolp;';
const NMS={4:'全音符',3:'付点二分',2:'二分音符',1.5:'付点四分',1:'四分音符',.75:'付点八分',.5:'八分音符',.25:'十六分'};
const nm=d=>NMS[+d.toFixed(2)]||`${fmt(d)}拍`;
const isBlack=m=>[1,3,6,8,10].includes(((m%12)+12)%12);
const fq=m=>440*2**((m-69)/12);
const L=[
 {t:'拍で弾く（四分音符）',m:'4/4',bpm:80,ch:'リズム編 第2章・第4章',mel:['C5:1 C5:1 C5:1 C5:1','E5:1 E5:1 E5:1 E5:1'],chords:['C','C'],
  what:'1小節目はドを1拍に1回ずつ4回、2小節目はミを4回。鍵盤を押す瞬間を、クリック（拍）に合わせます。',
  feel:'次の音の直前に指を上げて、また押す。「押す・離す」を拍ごとに繰り返します。'},
 {t:'のばす音と止める音（二分音符と休符）',m:'4/4',bpm:72,ch:'リズム編 第4章',mel:['C5:2 E5:2','C5:1 r:1 E5:1 r:1'],chords:['C','C'],
  what:'1小節目は二分音符（2拍のばす）。2小節目は四分音符と四分休符（1拍弾いて、1拍止める）。どちらも2拍ごとに新しい音が始まりますが、鍵盤を押している長さが違います。',
  feel:'二分音符は、次の音の直前まで鍵盤を押したまま。休符では指を上げて音を止めます。2つの小節の響きの違い（音がつながるか、すき間ができるか）を聞いてください。'},
 {t:'小節いっぱいの音（全音符・付点二分音符）',m:'4/4',bpm:76,ch:'リズム編 第4章・第5章',mel:['G5:4','E5:3 r:1','C5:4'],chords:['C','C','C'],
  what:'全音符は4拍、付点二分音符は3拍のばします。2小節目は3拍のばした後、4拍目は休符です。',
  feel:'指が止まっていても拍は進みます。押したまま「いち・に・さん・し」と数え、決まった拍で離します。'},
 {t:'拍を2つに分ける（八分音符）',m:'4/4',bpm:72,ch:'リズム編 第4章・第5章',mel:['C5:.5 C5:.5 D5:.5 D5:.5 E5:1 D5:1','E5:.5 E5:.5 F5:.5 F5:.5 G5:2'],chords:['C','C'],
  what:'八分音符は1拍に2つ。「いち・と」の「と」（裏拍）でも鍵盤を押します。',
  feel:'「いち・と・に・と」と数えて、「と」が拍のちょうど真ん中に来るように。'},
 {t:'付点のリズム（付点四分音符と八分音符）',m:'4/4',bpm:72,ch:'リズム編 第4章',mel:['E5:1.5 D5:.5 C5:2','E5:1.5 F5:.5 G5:2'],chords:['C','C'],
  what:'付点四分音符は1.5拍。「ターン・タ・ター」と、長い音の後に短い音が来ます。',
  feel:'2つ目の音は「に・と」の「と」（2拍目の裏）で弾きます。1つ目の音は、そこまで押したまま。'},
 {t:'楽譜を読んで弾く（きらきら星）',m:'4/4',bpm:84,song:'twinkle',bars:4,ch:'リズム編 第8章',
  what:'きらきら星の最初の4小節。四分音符と二分音符だけでできています。',
  feel:'2小節目と4小節目の最後は二分音符。次の小節の頭まで押したまま、しっかりのばします。'},
 {t:'となりの音と、1つ飛ばしの音（音程）',m:'4/4',bpm:76,ch:'音程編 第2章・第6章',mel:['C5:1 D5:1 E5:1 F5:1','G5:2 r:2','C5:1 E5:1 G5:2','E5:1 C5:1 r:2'],chords:['C','C','C','C'],
  what:'1〜2小節目は、となりの音へ1つずつ上がる（2度）。3〜4小節目は、1つ飛ばしでドミソ（3度）。',
  feel:'③では鍵盤の文字が消えます。「となりへ動いた」か「1つ飛んだ」かを耳で聞き分けて弾きます。'},
 {t:'ドから見た場所で弾く（メリーさんのひつじ）',m:'4/4',bpm:96,song:'mary',bars:4,ch:'音程編 第5章',
  what:'ミ・レ・ド・ソの4つの音でできたメロディです。',
  feel:'③では文字が消えます。ドで落ち着く感じ、ミで明るく止まる感じを手がかりに、ドから見た場所で鍵盤を探します。'},
 {t:'曲を弾く（歓喜の歌）',m:'4/4',bpm:96,song:'joy',bars:4,ch:'リズム編 第4章・第8章',
  what:'歓喜の歌の最初の4小節。4小節目に付点のリズムがあります。',
  feel:'4小節目「ミー・レ｜レー」を、「ターン・タ・ター」と弾き分けます。最後のレは2拍のばします。'}
];
L.forEach(l=>{l.bl=SMET[l.m].bl;
  if(l.song){const s=SONGS[l.song];l.notes=s.parts.mel.filter(n=>n[0]<l.bars*l.bl-1e-9).map(n=>({b:n[0],d:n[1],m:midi(n[2])}));l.nb=l.bars}
  else{l.notes=sline(l.mel,l.bl,l.t).map(n=>({b:n[0],d:n[1],m:midi(n[2])}));l.nb=l.mel.length}
  l.len=l.nb*l.bl;l.key=0;
  /* 休符（音と音のすき間） */
  l.rests=[];let p=0;l.notes.forEach(n=>{if(n.b-p>1e-6)l.rests.push({b:p,d:n.b-p});p=n.b+n.d});if(l.len-p>1e-6)l.rests.push({b:p,d:l.len-p});
});
const STG=[
 {n:'見て弾く',ex:'楽譜の上を山吹色の線が進み、弾く鍵盤が光ります。光っている間は押したまま、光が消えたら離します。「いま何拍目か」も表示されます。'},
 {n:'数えて弾く',ex:'楽譜と鍵盤の文字は見えますが、線も光もありません。クリックを聞きながら自分で数え、音符の長さだけ押し続けます。'},
 {n:'聞いて弾く',ex:'楽譜と鍵盤の文字が消えます（ドの印だけ残ります）。おとまるのお手本を聞いて、高さと長さを耳で覚えて弾きます。'},
 {n:'曲と弾く',ex:'伴奏（和音・ベース・ドラム）に合わせて弾きます。楽譜は見えますが、目印はありません。'}
];
let PROG={};try{PROG=JSON.parse(ls('hk_ples')||'{}')}catch(e){PROG={}}
const P={mode:'les',li:0,si:0,bpm:76,lab:'do',key:0,lo:60,hi:84,base:72,act:{},prev:null,hideLab:false};
const bud=$('#pbud .mbic');
function say(t,m='smile'){$('#psay').innerHTML=t;if(P.mood!==m){P.mood=m;bud.innerHTML=buddy(m)}bud.classList.remove('pop');void bud.offsetWidth;bud.classList.add('pop')}
const stars=(li,si)=>((PROG[li]||[])[si]||0);
const unlocked=(li,si)=>si===0||stars(li,si-1)>=1;
const lab=m=>P.lab==='name'?LETN[((m%12)+12)%12]:DEGN[((m-P.key)%12+12)%12];
const doName=m=>DEGN[((m-P.key)%12+12)%12];
function posName(l,b){const bar=Math.floor(b/l.bl+1e-6)+1,in_=b-(bar-1)*l.bl,k=Math.round(in_*2);return `${bar}小節目の${Math.floor(k/2)+1}拍目${k%2?'の裏':''}`}

/* 鍵盤 */
let KL=[];
function kb(){
  const whites=[];for(let m=P.lo;m<=P.hi;m++)if(!isBlack(m))whites.push(m);
  const ww=100/whites.length,bw=ww*.62;KL=[];
  whites.forEach((m,i)=>KL.push({m,l:i*ww,w:ww,b:0}));
  for(let m=P.lo+1;m<P.hi;m++)if(isBlack(m)){const i=whites.indexOf(m-1);KL.push({m,l:(i+1)*ww-bw/2,w:bw,b:1})}
  const sc=[0,2,4,5,7,9,11],keyOf=m=>{const d=m-P.base;return d>=0&&d<KEYS.length?KEYS[d]:''};
  $('#pkb').innerHTML=KL.map(k=>{const deg=((k.m-P.key)%12+12)%12,inS=sc.includes(deg),txt=P.hideLab?(deg===0?'ド':''):(!k.b||P.mode==='free'?lab(k.m):'');
    return `<button class="k ${k.b?'bk':'wk'} ${deg===0?'do':''} ${P.mode==='free'&&$('#pscale').checked&&inS?'insc':''}" data-m="${k.m}" style="left:${k.l}%;width:${k.w}%"><span class="kl">${txt}</span><span class="kk">${keyOf(k.m).toUpperCase()}</span></button>`}).join('');
  $('#pstage').style.minWidth=whites.length*34+'px';
}
function rangeFor(ms){
  if(!ms){P.lo=60;P.hi=84;P.base=72;return}
  const mn=Math.min(...ms),mx=Math.max(...ms);let lo=mn-3,hi=mx+3;while(isBlack(lo))lo--;while(isBlack(hi))hi++;
  while(hi-lo<16){hi++;if(isBlack(hi))hi++;if(hi-lo<16){lo--;if(isBlack(lo))lo--}}
  P.lo=lo;P.hi=hi;let bb=60,bc=-1;[48,60,72].forEach(c=>{const n=ms.filter(m=>m>=c&&m<c+KEYS.length).length;if(n>bc){bc=n;bb=c}});P.base=bb;
}

/* 楽譜（ブロックの長さ＝音の長さ。休符は点線） */
function scoreUI(mode){/* mode: 'show' | 'hide' | 'res' */
  const l=L[P.li],aid=P.si===0,res=mode==='res',hide=mode==='hide';
  const sc=pianoScore(l.notes,l.rests,{len:l.len,bl:l.bl,m:l.m,names:aid||res,counts:aid,hide,key:l.key});P.sc=sc;
  const guide=hide?'③では楽譜をかくしています。お手本を聞いて、高さと長さを覚えよう。':aid?'上が本物の楽譜（ト音記号の五線譜）。下は、音の長さを横幅で表した図です。音符の下のドレミと数字は①だけの手がかりです。':res?'楽譜と下の図に結果を表示しました。':'②からは楽譜だけ。音符の形で長さを、五線の高さで音を読みます（読み方は上の「ピアノ譜の読み方」）。';
  const strip=aid||res?stripHTML(mode):'';
  $('#pscore').innerHTML=`<p class="schid">${guide}</p><div class="dsw">${sc.svg}</div>${strip}`;
}
function phMove(b,show){const ln=$('#pscore .dph');if(ln&&P.sc){ln.style.display=show?'':'none';if(show){const x=P.sc.xAt(b);ln.setAttribute('x1',x);ln.setAttribute('x2',x)}}
  const ph=$('#pscore .scph'),l=L[P.li];if(ph){ph.style.display=show?'block':'none';if(show)ph.style.left=`${Math.min(1,b/l.len)*100}%`}}
function stripHTML(mode){
  const l=L[P.li],cols=l.len*2,W=x=>x/l.len*100;
  let head='';for(let i=0;i<cols;i++){const inb=(i/2)%l.bl;head+=`<span class="${i%2===0?'bt':''} ${Math.abs(inb)<1e-6?'bar':''}" style="left:${W(i/2)}%;width:${W(.5)}%">${i%2===0?inb+1:'と'}</span>`}
  let body='';for(let b=0;b<l.nb;b++)body+=`<i class="pbl" style="left:${W(b*l.bl)}%"></i>`;
  for(let k=0;k<l.len;k++)body+=`<i class="pbt" style="left:${W(k)}%"></i>`;
  if(mode!=='hide'){
    l.notes.forEach((n,j)=>{const r=P.res&&P.res[j];
      body+=`<b class="pn ${r?'r-'+r.cls:''}" data-j="${j}" style="left:${W(n.b)}%;width:calc(${W(n.d)}% - 3px)"><span>${mode==='res'||!P.hideLab?doName(n.m):'？'}</span><small>${nm(n.d)}</small>${r&&r.mark?`<em>${r.mark}</em>`:''}</b>`});
    l.rests.forEach(r=>body+=`<b class="pr" style="left:${W(r.b)}%;width:calc(${W(r.d)}% - 3px)"><span>休</span><small>${nm(r.d).replace('音符','休符')}</small></b>`);
  }
  const minW=Math.max(0,l.len*34);
  return `<div class="pscw"><div class="psc" style="min-width:${minW}px"><div class="psh">${head}</div><div class="psb">${body}<i class="scph"></i></div></div></div>`;
}
function lessonUI(){
  const l=L[P.li];P.key=l.key;P.bpm=l.bpm;$('#pbpm').value=l.bpm;$('#pbpmv').textContent=l.bpm;P.res=null;
  $('#plesson').innerHTML=`<h3>${P.li+1}. ${l.t}<span class="small">（${l.m}拍子・${l.ch}）</span></h3><p><b>何をする？</b>${l.what}</p><p><b>何を感じる？</b>${l.feel}</p>`;
  rangeFor(l.notes.map(n=>n.m));stgSel();$('#pres').hidden=true;$('#pphase').innerHTML='';
  say(`レッスン${P.li+1}「${l.t}」。まず「お手本」を聞いてみよう。それから ▶ スタート！`,'smile');
}
function stgSel(){P.hideLab=P.si===2;kb();scoreUI(P.si===2?'hide':'show');stgUI()}
function listUI(){
  $('#plist').innerHTML=L.map((l,i)=>{const s=[0,1,2,3].map(j=>stars(i,j));return `<button data-i="${i}" aria-pressed="${i===P.li}"><b>${i+1}. ${l.t}${i>=4?'<em class="adv">発展</em>':''}</b><span class="mg">${l.m}拍子・${l.ch}</span><small>${s.map(x=>x?'●':'○').join('')}${s[3]?' 完了':''}</small></button>`}).join('');
}
function stgUI(){
  $('#pstg').innerHTML=STG.map((s,i)=>{const ok=unlocked(P.li,i),st=stars(P.li,i);return `<button data-i="${i}" aria-pressed="${i===P.si}" class="${ok?'':'lock'}"><b>${['①','②','③','④'][i]} ${s.n}</b><small>${'★'.repeat(st)}${'☆'.repeat(3-st)}</small></button>`}).join('')+`<p class="small dstgx">${STG[P.si].ex}</p>`;
}
$('#plist').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;stop();P.li=+b.dataset.i;P.si=0;for(let j=1;j<4;j++)if(unlocked(P.li,j)&&stars(P.li,j)===0){P.si=j;break}listUI();lessonUI()});
$('#pstg').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.i;if(!unlocked(P.li,i)){say('前の段階で星を1つ取ると、この段階に進めるよ。','think');return}stop();P.si=i;P.res=null;stgSel();$('#pres').hidden=true;
  say(['光っている間は押したまま、光が消えたら離してね。','今度は目印なし。数えながら、音符の長さだけ押し続けてね。','文字と楽譜を消したよ。お手本をよく聞いてね。','伴奏と一緒に弾こう！'][i],'smile')});
$('#pbpm').oninput=e=>{P.bpm=+e.target.value;$('#pbpmv').textContent=P.bpm};

/* 鍵盤を押す・離す */
function press(m){
  if(P.act[m])return;P.act[m]=pianoOn(fq(m));
  const el=$(`#pkb .k[data-m="${m}"]`);if(el)el.classList.add('on');
  if(R&&R.on)onPress(m);
  if(P.mode==='free')showNow(m);
}
function release(m){if(!P.act[m])return;P.act[m].off();delete P.act[m];const el=$(`#pkb .k[data-m="${m}"]`);if(el)el.classList.remove('on');if(R&&R.on)onRelease(m)}
function showNow(m){
  const deg=((m-P.key)%12+12)%12,name=LETN[((m%12)+12)%12]+(Math.floor(m/12)-1);
  let pv='';if(P.prev!=null&&P.prev!==m){const d=m-P.prev,a=Math.abs(d);pv=`<span>前の音から：${d>0?'上':'下'}に${a<=12?IVN[a]:a+'半音'}（半音${a}つ）</span>`}
  P.prev=m;$('#pnow').hidden=false;$('#pnow').innerHTML=`<b>${DEGN[deg]}</b><span>音名 ${name}</span><span>ドから見て：${IV[deg]}</span>${pv}`;
}
const ptr={};
$('#pkb').addEventListener('pointerdown',e=>{const k=e.target.closest('.k');if(!k)return;e.preventDefault();const m=+k.dataset.m;ptr[e.pointerId]=m;press(m)});
const up=e=>{if(e.pointerId in ptr){release(ptr[e.pointerId]);delete ptr[e.pointerId]}};
addEventListener('pointerup',up);addEventListener('pointercancel',up);
$('#pkb').addEventListener('contextmenu',e=>e.preventDefault());
const visible=()=>{const s=$('#piano');return s&&!s.hidden};
document.addEventListener('keydown',e=>{if(!visible()||e.repeat||e.metaKey||e.ctrlKey||e.target.closest('input,select,textarea'))return;const i=KEYS.indexOf(e.key.toLowerCase());if(i<0)return;const m=P.base+i;if(m<P.lo||m>P.hi)return;e.preventDefault();press(m)});
document.addEventListener('keyup',e=>{const i=KEYS.indexOf(e.key.toLowerCase());if(i>=0)release(P.base+i)});

/* レッスンの進行 */
let R=null;
function setRun(on){$('#pgo').textContent=on?'■ やめる':'▶ スタート';$('#pdemo').disabled=on;$('#pgo').classList.toggle('alt',on)}
function start(demoOnly){
  au();stopAll();stop();
  const l=L[P.li],si=P.si,bl=l.bl,spb=60/P.bpm,ci=bl,demo=demoOnly||si===2,U=ci+(demo?l.len:0)+(demo&&!demoOnly?bl:0),end=demoOnly?ci+l.len:U+l.len;
  const ev=[];
  for(let k=0;k<end-1e-9;k+=1){const inb=k%bl;ev.push({at:k,c:inb<1e-9?1:.35})}
  if(demo)l.notes.forEach(n=>ev.push({at:ci+n.b,demo:n}));
  if(si===3&&!demoOnly){
    if(l.song){const v=songVariant(l.song,{from:1,to:l.nb});v.lanes.forEach(ln=>{if(ln.label==='メロディ')return;ln.notes.forEach(n=>ev.push({at:U+n[0],type:ln.type,d:n[1],p:n[2],v:n[3]!=null?n[3]*.7:undefined}))})}
    else l.chords.forEach((c,i)=>{for(let k=0;k<bl;k++)ev.push({at:U+i*bl+k,type:'keys',d:1,p:CHV[c],v:.05});ev.push({at:U+i*bl,type:'sub',d:bl,p:({C:'C3',G:'G2',F:'F2'})[c[0]]||'C3',v:.12})});
  }
  ev.sort((a,b)=>a.at-b.at);
  const exp=demoOnly?[]:l.notes.map((n,j)=>({j,b:U+n.b,d:n.d,m:n.m,st:null,dt:null,rel:null,wrong:null}));
  R={on:true,l,si,demoOnly,spb,t0:ac.currentTime+.25,ev,k:0,exp,U,end,ci,extra:0,act:{},timer:0,raf:0};
  R.timer=setInterval(tick,25);tick();R.raf=requestAnimationFrame(frame);
  setRun(true);$('#pres').hidden=true;P.res=null;scoreUI(si===2&&!demoOnly?'hide':'show');
  if(!demoOnly)FS.auto();
  say(demoOnly?'お手本を弾くよ。鍵盤が光っている長さが、音の長さだよ。':si===2?'カウントの後、ぼくが1回弾くよ。よく聞いて、続けて同じように弾いてね。':'カウント「1・2・3・4」の後に、あなたの番だよ。','smile');
}
function tick(){
  const hz=ac.currentTime+.2;
  while(R.k<R.ev.length){const e=R.ev[R.k],t=R.t0+e.at*R.spb;if(t>hz)break;R.k++;
    if(e.c!=null)click(t,e.c);
    else if(e.demo){const n=e.demo;sound('pno',t,n.d*R.spb*.96,fq(n.m),.2);if(R.si!==2||R.demoOnly){vis(t,()=>{const el=$(`#pkb .k[data-m="${n.m}"]`);if(el)el.classList.add('demo')});vis(t+n.d*R.spb*.96,()=>{const el=$(`#pkb .k[data-m="${n.m}"]`);if(el)el.classList.remove('demo')})}}
    else sound(e.type,t,e.d*R.spb,e.p,e.v)}
}
const bNow=()=>(nowA()-R.t0)/R.spb;
function frame(){
  if(!R||!R.on)return;
  const b=bNow(),l=R.l,si=R.si;
  R.exp.forEach(x=>{if(!x.st&&(b-x.b)*R.spb>.22){x.st='miss';mark(x,'miss')}});
  let sub='',label='';
  if(b>=0&&b<R.ci){sub='カウント';label=Math.floor(b)+1}
  else if(R.demoOnly||(si===2&&b<R.U)){if(b>=R.ci&&b<R.ci+l.len){sub='お手本';label=Math.floor((b-R.ci)%l.bl)+1}else if(b>=R.ci+l.len&&b<R.U){sub='カウント';label=Math.floor(b-R.ci-l.len)+1}}
  else if(b>=R.U&&b<R.end){sub='あなたの番';label=si===0?Math.floor((b-R.U)%l.bl)+1:'';if(!R.said){R.said=1;say(si===0?'光った鍵盤を押して、光が消えるまで押したまま！':si===1?'数えながら、長さを守って弾こう！':si===2?'あなたの番！ お手本と同じように。':'伴奏に乗って弾こう！','happy')}}
  $('#pphase').innerHTML=sub?`<small>${sub}</small><b>${label}</b>`:'';
  {const from=R.demoOnly?R.ci:R.U,show=((R.demoOnly&&b>=R.ci)||(si===0&&b>=R.U))&&b<R.end;phMove(Math.max(0,b-from),show)}
  const tg=new Set();if(si===0&&!R.demoOnly)R.exp.forEach(x=>{if(b>=x.b-.25&&b<x.b+x.d-.08&&x.st!=='miss')tg.add(x.m)});
  $$('#pkb .k').forEach(el=>el.classList.toggle('tg',tg.has(+el.dataset.m)));
  if(b>=R.end+.4){R.demoOnly?endDemo():finish();return}
  R.raf=requestAnimationFrame(frame);
}
function mark(x,cls){if(R.si===2)return;const nh=$(`#pscore .pnh[data-j="${x.j}"]`);if(nh){nh.classList.remove('ok','good','miss');void nh.getBoundingClientRect();nh.classList.add(cls)}const el=$(`#pscore .pn[data-j="${x.j}"]`);if(el){el.classList.remove('f-ok','f-good','f-miss');void el.offsetWidth;el.classList.add('f-'+cls)}}
function onPress(m){
  const b=bNow();if(R.demoOnly||b<R.U-.6)return;
  let best=null;for(const x of R.exp){if(x.st)continue;const dt=(b-x.b)*R.spb;if(Math.abs(dt)<=.22&&(!best||Math.abs(dt)<Math.abs(best.dt)))best={x,dt}}
  if(!best){R.extra++;return}
  const{x,dt}=best;
  if(x.m!==m){const other=R.exp.find(y=>!y.st&&y.m===m&&Math.abs((b-y.b)*R.spb)<=.22);if(!other){x.st='wrong';x.wrong=m;x.dt=dt;mark(x,'miss');
    say(`そこは「${doName(m)}」。弾くのは「${P.hideLab?'？':doName(x.m)}」だよ。`,'oops');return}best.x=other}
  const y=best.x;y.dt=(b-y.b)*R.spb;y.st=Math.abs(y.dt)<=.07?'ok':Math.abs(y.dt)<=.14?'good':'off';R.act[m]=y;mark(y,y.st==='ok'?'ok':y.st==='good'?'good':'miss');
}
function onRelease(m){const y=R.act[m];if(!y)return;delete R.act[m];y.rel=bNow()}
function stop(){if(!R)return;R.on=false;clearInterval(R.timer);cancelAnimationFrame(R.raf);setRun(false);$('#pphase').innerHTML='';$$('#pkb .k').forEach(el=>el.classList.remove('tg','demo'));phMove(0,false);R=null}
function endDemo(){stop();say('今のがお手本。光っていた長さだけ、鍵盤を押したままにするのがポイントだよ。▶ スタートで、あなたの番！','happy')}

/* 結果 */
function finish(){
  const r=R;Object.keys(r.act).forEach(m=>{r.act[m].rel=r.act[m].rel??bNow()});stop();const l=r.l;
  const res=[],tips=[];let pts=0;
  const nextIsRest=x=>{const e=x.b+x.d;return !r.exp.some(y=>Math.abs(y.b-e)<1e-6)};
  r.exp.forEach(x=>{
    const o={cls:'miss',mark:''};let p=0;
    if(x.st==='wrong'){o.mark='音';o.cls='miss'}
    else if(x.st==='miss'||x.st==null){o.mark='×'}
    else{p=x.st==='ok'?1:x.st==='good'?.6:.25;o.cls=x.st==='ok'?'ok':x.st==='good'?'good':'miss';if(Math.abs(x.dt)>=.07)o.mark=x.dt<0?'早':'遅';
      if(x.rel!=null&&x.d>=.99){const dr=(x.rel-(x.b+x.d))*r.spb;
        if(dr<-Math.min(.22,x.d*r.spb*.35)){x.len='short';o.mark+=(o.mark?'・':'')+'短';p*=.6}
        else if(dr>.16&&nextIsRest(x)){x.len='long';o.mark+=(o.mark?'・':'')+'長';p*=.75}}}
    pts+=p;res[x.j]=o});
  const N=r.exp.length,sc=pts/N,st=sc>=.9?3:sc>=.72?2:sc>=.5?1:0;
  PROG[P.li]=PROG[P.li]||[0,0,0,0];if(st>PROG[P.li][r.si])PROG[P.li][r.si]=st;ls('hk_ples',JSON.stringify(PROG));
  /* 言葉のまとめ */
  const wr=r.exp.filter(x=>x.st==='wrong');
  if(wr.length){const x=wr[0],d=x.wrong-x.m,a=Math.abs(d);tips.push(`${posName(l,x.b-r.U)}は「${doName(x.m)}」。「${doName(x.wrong)}」を押していました（正しい音より${d>0?'上':'下'}に半音${a}つ${a<=12?'、'+IVN[a]:''}）。${a<=2?'となりの音と間違えやすい所です。ドから数えて確かめましょう（音程編 第5章）。':'音の上がり方・下がり方の大きさを、耳で比べてみましょう（音程編 第6章）。'}${wr.length>1?`（ほかに${wr.length-1}か所）`:''}`)}
  const sh=r.exp.filter(x=>x.len==='short');
  if(sh.length){const x=sh[0];tips.push(`${posName(l,x.b-r.U)}の${nm(x.d)}（${doName(x.m)}）を、${fmt(x.d)}拍もたずに離しています。${nm(x.d)}は、${fmt(x.d)}拍のあいだ鍵盤を押したままにします。押したまま「いち・に…」と数え続けましょう（リズム編 第4章）。${sh.length>1?`（ほかに${sh.length-1}か所）`:''}`)}
  const lg=r.exp.filter(x=>x.len==='long');
  if(lg.length){const x=lg[0];tips.push(`${posName(l,x.b-r.U)}の${doName(x.m)}の後の休符で、音が鳴り続けています。休符は「鍵盤から指を上げて、音を止める」という指示です（リズム編 第4章）。`)}
  const hits=r.exp.filter(x=>x.dt!=null&&x.st!=='wrong'&&x.st!=='miss'),avg=hits.length?hits.reduce((s,x)=>s+x.dt,0)/hits.length*1000:0;
  const offs=hits.filter(x=>Math.abs((x.b-r.U)%1)>1e-6),offAvg=offs.length?offs.reduce((s,x)=>s+x.dt,0)/offs.length*1000:0;
  if(offs.length>=2&&Math.abs(offAvg)>=40)tips.push(`裏拍（「と」）の音が平均${Math.round(Math.abs(offAvg))}ミリ秒${offAvg<0?'早い':'遅い'}です。「と」は拍と拍のちょうど真ん中です（リズム編 第5章）。`);
  else if(hits.length>=3&&Math.abs(avg)>=40)tips.push(`全体に平均${Math.round(Math.abs(avg))}ミリ秒${avg<0?'早め（急ぎがち）':'遅め'}です。${avg<0?'次の拍を「待つ」つもりで。':'1つ前の拍のうちに、次の鍵盤の上に指を準備しておきましょう。'}`);
  const ms=r.exp.filter(x=>x.st==='miss'||x.st==null).length;if(ms)tips.push(`${ms}個の音を弾き逃しました。表の「×」の場所です。`);
  if(!tips.length)tips.push('高さ・押す瞬間・離す瞬間、すべて合っています！');
  if(st===3)tips.push(r.si<3?'次の段階では目印が減ります。今の感覚を、数えることと耳で再現してみましょう。':'このレッスンは完了です！ 次のレッスンに進みましょう。');
  P.res=res;scoreUI('res');res.forEach((o,j)=>{const nh=$(`#pscore .pnh[data-j="${j}"]`);if(nh)nh.classList.add(o.cls)});
  $('#pana').innerHTML='<p class="small" style="margin:0">上の楽譜に結果を表示しました。色：山吹＝ぴったり、緑＝少しずれ、赤＝ずれ・ミス。文字：「早」「遅」＝押すのが早い・遅い、「短」＝早く離した、「長」＝休符に音がかかった、「音」＝違う鍵盤、「×」＝弾かなかった。</p>';
  if($('#ptips'))$('#ptips').innerHTML=tips.map(t=>`<li>${t}</li>`).join('');
  const okN=r.exp.filter(x=>x.st==='ok').length;
  $('#pres .verdict').textContent=`${STG[r.si].n}：${st===3?'パーフェクト！ ★★★':st===2?'グッド！ ★★☆':st===1?'クリア ★☆☆':'もう一回 ☆☆☆'}（${N}音中 ぴったり${okN}）`;
  $('#pres .fnext').hidden=!(st>=1&&(r.si<3||P.li<L.length-1));$('#pres .fnext').textContent=r.si<3?'次の段階へ ▶':'次のレッスンへ ▶';
  showResult($('#pres'));listUI();stgUI();
  say(st>=2?'いいね！ 楽譜の色で、どこが合っていたか見てみよう。':st===1?'できたね！ 楽譜の「短」「長」の所を確かめよう。':'大丈夫。テンポを下げて、もう一回！',st>=2?'happy':st===1?'smile':'oops');
}
InstNav({mode:'#pmode',nav:'#pfsnav',list:'#plist',stg:'#pstg',range:'#pbpm',tempoBox:'#ptsel',base:()=>L[P.li].bpm,
  label:b=>(+b.dataset.i+1)+'. '+L[+b.dataset.i].t+(b.querySelector('.adv')?'<em class="adv">発展</em>':'')+`<small>${(b.querySelector('small')?.textContent||'').replace(' 完了','✓')}</small>`});
const FS=FullPlay($('#pplay'),{close:()=>{stop();backStop()}});
$('#pres .fagain').onclick=()=>{$('#pres').hidden=true;start(false)};
$('#pres .fnext').onclick=()=>{$('#pres').hidden=true;if(P.si<3){P.si++;P.res=null;stgSel()}else{P.li++;P.si=0;listUI();lessonUI()}};
$('#pres .fclose').onclick=()=>{$('#pres').hidden=true;P.res=null;scoreUI(P.si===2?'hide':'show')};
$('#pgo').onclick=()=>{if(R&&R.on){stop();say('また弾いてね。','smile');return}if(BP&&BP.on){backStop();return}if(P.mode==='free'){FS.auto();backPlay();return}start(false)};
$('#pdemo').onclick=()=>{if(!R)start(true)};

/* 自由に弾く */
let BP=null;
const ORDER=['step','drive','rock','waltz','boat','shuffle','lofi','edm','reggae','march'];
function backPlay(){
  const id=$('#pback').value;if(!id){say('伴奏を選ぶと、曲のドラム・ベース・和音がくり返し流れるよ。伴奏なしでも、鍵盤はいつでも弾けるよ。','think');return}
  const v=songVariant(id,{}),s=SONGS[id],ev=[];v.lanes.forEach(l=>{if(l.label==='メロディ')return;l.notes.forEach(n=>ev.push({type:l.type,at:n[0],d:n[1],p:n[2],v:n[3]!=null?n[3]*.8:undefined}))});
  au();stopAll();BP=Player({bpm:()=>s.bpm,len:()=>v.len,events:()=>ev,play(e,t,spb){sound(e.type,t,e.d*spb,e.p,e.v)},
    frame(pos){const bar=Math.floor(pos/s.bl+1e-6)+1,chs=s.parts.chords.filter(c=>c[0]<=pos+1e-6).pop();$('#pphase').innerHTML=pos<0?'':`<small>${bar}小節目</small><b>${chs?chs[3]:''}</b>`},
    state(on){$('#pgo').textContent=on?'■ 止める':'▶ 伴奏を流す';$('#pgo').classList.toggle('alt',on);if(!on)$('#pphase').innerHTML=''}});
  BP.start();say(`「${s.t}」の伴奏を流すよ。印の付いた鍵盤（ドレミファソラシ）だけで弾くと、どこを押しても曲に合うよ。`,'happy');
}
function backStop(){if(BP&&BP.on)BP.stop()}
$('#pback').innerHTML='<option value="">伴奏なし</option>'+ORDER.map(id=>`<option value="${id}">${SONGS[id].t}（${SONGS[id].g}）</option>`).join('');
$('#pback').onchange=()=>{const id=$('#pback').value;backStop();if(id){P.key=SONGS[id].key||0;$$('#pkey button').forEach(x=>x.setAttribute('aria-pressed',+x.dataset.k===P.key));kb()}};
$('#pkey').innerHTML=[0,2,4,5,7,9,11].map(k=>`<button data-k="${k}" aria-pressed="${k===0}">${LETN[k]}</button>`).join('');
const seg=(id,fn)=>$(id).addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;$$(id+' button').forEach(x=>x.setAttribute('aria-pressed',x===b));fn(b)});
seg('#pkey',b=>{P.key=+b.dataset.k;kb()});seg('#plab2',b=>{P.lab=b.dataset.l;kb()});
$('#pscale').onchange=kb;
seg('#pmode',b=>{stop();backStop();P.mode=b.dataset.m;const fr=P.mode==='free';$('#ples').hidden=fr;$('#pfree').hidden=!fr;$('#pres').hidden=true;$('#pnow').hidden=true;$('#pscore').hidden=fr;$('#pdemo').hidden=fr;$('#pphase').innerHTML='';
  $('#pgo').textContent=fr?'▶ 伴奏を流す':'▶ スタート';$('#pgo').classList.remove('alt');
  if(fr){P.hideLab=false;rangeFor(null);P.key=+($('#pkey [aria-pressed=true]').dataset.k);kb();say('好きな鍵盤を押してみて。押した音が「ドから見て何の音か」と、前の音からの音程を表示するよ。押している間、音が鳴り続けるよ。','happy')}else{P.lab='do';lessonUI()}});

/* ピアノ譜の読み方（楽器モード専用の教材） */
(()=>{
  const sc=[60,62,64,65,67,69,71,72,74,76,77,79,81,83,84],scale=pianoScore(sc.map((m,i)=>({b:i,d:1,m})),[{b:15,d:1}],{len:16,bl:4,m:'4/4',names:true});
  const vals=pianoScore([{b:0,d:4,m:72},{b:4,d:2,m:72},{b:6,d:2,m:76},{b:8,d:1,m:72},{b:9,d:1,m:74},{b:10,d:1,m:76},{b:11,d:1,m:77},{b:12,d:.5,m:79},{b:12.5,d:.5,m:79},{b:13,d:.5,m:77},{b:13.5,d:.5,m:77},{b:14,d:1.5,m:76},{b:15.5,d:.5,m:74},{b:16,d:1,m:72},{b:20,d:3,m:72}],[{b:17,d:1},{b:18,d:2},{b:23,d:1}],{len:24,bl:4,m:'4/4',names:false,counts:true});
  $('#preadc').innerHTML=`<p><b>1. 高さ：五線の上ほど高い音</b>ト音記号（左のくるっとした記号）の五線譜では、玉が上にあるほど高い音です。線の上と、線と線の間（間）に交互に音が並びます。五線からはみ出す音は、短い線（加線）を足して書きます。下はド（C4）から2オクターブ上のド（C6）までです。このサイトのレッスンでは、主に真ん中あたりのド（3つ目の間）〜ラを使います。</p>
  <div class="dsw">${scale.svg}</div>
  <p><b>2. 長さ：玉の色・棒・旗</b>リズム編の第4章と同じ記号です。</p>
  <ul><li><b>全音符</b>（白い玉・棒なし）＝4拍、<b>二分音符</b>（白い玉＋棒）＝2拍、<b>四分音符</b>（黒い玉＋棒）＝1拍、<b>八分音符</b>（旗1本、2つ並ぶと横線＝連桁でつながる）＝半拍。</li><li><b>付点</b>（玉の右の点）＝その長さの1.5倍。付点二分音符＝3拍、付点四分音符＝1.5拍。</li><li><b>休符</b>＝その長さのあいだ、鍵盤から指を上げて音を止める。全休符は線からぶら下がる四角、二分休符は線の上に乗る四角です。</li></ul>
  <div class="dsw">${vals.svg}</div>
  <p class="small">左から：全音符｜二分音符2つ｜四分音符4つ｜八分音符4つ・付点四分音符・八分音符｜四分音符・四分休符・二分休符｜付点二分音符・四分休符。ピアノでは、音符の長さ＝「鍵盤を押したままにする長さ」です。楽器モードの楽譜は、1拍の幅がそろうように並べています。</p>`;
  const d=$('#pread');if(!ls('hk_pread'))d.open=true;d.addEventListener('toggle',()=>{if(!d.open)ls('hk_pread','1')});
})();
P.li=Math.max(0,L.findIndex((_,i)=>stars(i,3)<1));if(P.li<0)P.li=0;
for(let j=1;j<4;j++)if(unlocked(P.li,j)&&stars(P.li,j)===0){P.si=j;break}
listUI();lessonUI();
})();

$('#pfsgo').onclick=()=>{if(!$('#pplay').classList.contains('full'))$('#pfull').click()};
