/* 楽器モード：ピアノ */
(()=>{
if(!document.getElementById('piano'))return;
const ORDER=['twinkle','mary','frog','joy','march','waltz','step','rock','edm','lofi','reggae','drive','boat','shuffle'];
const LV={twinkle:1,mary:1,frog:1,joy:2,march:2,waltz:2,step:2,rock:3,edm:3,lofi:3,reggae:3,drive:4,boat:3,shuffle:4};
const IV=['ド（主音）','短2度上','長2度上','短3度上','長3度上','完全4度上','増4度上','完全5度上','短6度上','長6度上','短7度上','長7度上'];
const IVN=['同じ音','短2度','長2度','短3度','長3度','完全4度','増4度','完全5度','短6度','長6度','短7度','長7度','完全8度'];
const KEYS='awsedftgyhujkolp;';
const isBlack=m=>[1,3,6,8,10].includes(((m%12)+12)%12);
const fq=m=>440*2**((m-69)/12);
let BEST={};try{BEST=JSON.parse(ls('hk_piano')||'{}')}catch(e){BEST={}}
const P={mode:'song',id:'twinkle',way:'wait',spd:.8,lab:'do',key:0,lo:60,hi:84,base:72,act:{},prev:null,back:null};
const bud=$('#pbud .mbic');
function say(t,m='smile'){$('#psay').innerHTML=t;if(P.mood!==m){P.mood=m;bud.innerHTML=buddy(m)}bud.classList.remove('pop');void bud.offsetWidth;bud.classList.add('pop')}
const lab=m=>P.lab==='name'?LETN[((m%12)+12)%12]:DEGN[((m-P.key)%12+12)%12];

/* 鍵盤 */
let KL=[];
function kb(){
  const whites=[];for(let m=P.lo;m<=P.hi;m++)if(!isBlack(m))whites.push(m);
  const ww=100/whites.length,bw=ww*.62;KL=[];
  whites.forEach((m,i)=>KL.push({m,l:i*ww,w:ww,b:0}));
  for(let m=P.lo+1;m<P.hi;m++)if(isBlack(m)){const i=whites.indexOf(m-1);KL.push({m,l:(i+1)*ww-bw/2,w:bw,b:1})}
  const sc=[0,2,4,5,7,9,11];
  const keyOf=m=>{const d=m-P.base;return d>=0&&d<KEYS.length?KEYS[d]:''};
  $('#pkb').innerHTML=KL.map(k=>{const deg=((k.m-P.key)%12+12)%12,inS=sc.includes(deg);
    return `<button class="k ${k.b?'bk':'wk'} ${deg===0?'do':''} ${P.mode==='free'&&$('#pscale').checked&&inS?'insc':''}" data-m="${k.m}" style="left:${k.l}%;width:${k.w}%"><span class="kl">${!k.b||P.mode==='free'?lab(k.m):''}</span><span class="kk">${keyOf(k.m).toUpperCase()}</span></button>`}).join('');
  $('#pstage').style.minWidth=whites.length*34+'px';
  F.size();
}
function range(id){
  if(!id){P.lo=60;P.hi=84;P.base=72;return}
  const ms=SONGS[id].parts.mel.map(n=>midi(n[2])),mn=Math.min(...ms),mx=Math.max(...ms);
  let lo=mn-2,hi=mx+2;while(isBlack(lo))lo--;while(isBlack(hi))hi++;
  while(hi-lo<16){hi++;if(isBlack(hi))hi++;if(hi-lo<16){lo--;if(isBlack(lo))lo--}}
  P.lo=lo;P.hi=hi;
  let bb=60,bc=-1;[48,60,72].forEach(c=>{const n=ms.filter(m=>m>=c&&m<c+KEYS.length).length;if(n>bc){bc=n;bb=c}});P.base=bb;
}
/* 落ちてくる音符 */
const F=Fall($('#pcv'),{
  lanes:()=>{const W=$('#pcv').clientWidth;return KL.map(k=>({id:k.m,x:k.l/100*W,w:k.w/100*W,col:k.b?getVio():null,bg:k.b?null:(KL.indexOf(k)%2?null:'rgba(127,127,127,.035)')}))},
  say,target:set=>$$('#pkb .k').forEach(b=>b.classList.toggle('tg',set.has(+b.dataset.m))),
  phase:h=>$('#pphase').innerHTML=h,
  waitMsg:g=>`光っている鍵盤「${lab(g[0].lane)}」を押してね。`,
  wrongMsg:g=>g?`そこは「${lab(P.lastPress)}」。押すのは「${lab(g[0].lane)}」だよ。`:'違う鍵盤を押したよ。落ちてくる音符の真下の鍵盤を押してね。',
  idle:'▶ スタートを押すと、ここに音符が落ちてきます',
  end:r=>{fallResult($('#pres'),r,say);const b=BEST[P.id]||{};if(r.mode==='wait')b.w=1;else b.s=Math.max(b.s||0,r.stars);BEST[P.id]=b;ls('hk_piano',JSON.stringify(BEST));listUI();running(false);$('#pphase').innerHTML=''}
});
let VIO='';function getVio(){if(!VIO){const p=document.createElement('i');p.style.color='var(--vio)';document.body.appendChild(p);VIO=getComputedStyle(p).color;p.remove()}return VIO}
document.addEventListener('click',e=>{if(e.target.closest('.theme'))VIO=''});

function press(m){
  if(P.act[m])return;P.lastPress=m;P.act[m]=pianoOn(fq(m));
  const el=$(`#pkb .k[data-m="${m}"]`);if(el)el.classList.add('on');
  if(F.run)F.hit(m);
  if(P.mode==='free')showNow(m);
}
function release(m){if(!P.act[m])return;P.act[m].off();delete P.act[m];const el=$(`#pkb .k[data-m="${m}"]`);if(el)el.classList.remove('on')}
function showNow(m){
  const deg=((m-P.key)%12+12)%12,name=LETN[((m%12)+12)%12]+(Math.floor(m/12)-1);
  let pv='';if(P.prev!=null&&P.prev!==m){const d=m-P.prev,a=Math.abs(d);pv=`<span>前の音から：${d>0?'上':'下'}に${a<=12?IVN[a]:a+'半音'}（半音${a}つ）</span>`}
  P.prev=m;$('#pnow').hidden=false;
  $('#pnow').innerHTML=`<b>${DEGN[deg]}</b><span>音名 ${name}</span><span>ドから見て：${IV[deg]}</span>${pv}`;
}
const ptr={};
$('#pkb').addEventListener('pointerdown',e=>{const k=e.target.closest('.k');if(!k)return;e.preventDefault();const m=+k.dataset.m;ptr[e.pointerId]=m;press(m)});
$('#pkb').addEventListener('pointerover',e=>{if(!(e.pointerId in ptr)||e.pointerType!=='mouse'&&e.pointerType!=='touch')return;const k=e.target.closest('.k');if(!k)return;const m=+k.dataset.m;if(ptr[e.pointerId]!==m&&e.buttons){release(ptr[e.pointerId]);ptr[e.pointerId]=m;press(m)}});
const up=e=>{if(e.pointerId in ptr){release(ptr[e.pointerId]);delete ptr[e.pointerId]}};
addEventListener('pointerup',up);addEventListener('pointercancel',up);
const visible=()=>{const s=$('#piano');return s&&!s.hidden};
document.addEventListener('keydown',e=>{if(!visible()||e.repeat||e.metaKey||e.ctrlKey||e.target.closest('input,select,textarea'))return;const i=KEYS.indexOf(e.key.toLowerCase());if(i<0)return;const m=P.base+i;if(m<P.lo||m>P.hi)return;e.preventDefault();press(m)});
document.addEventListener('keyup',e=>{const i=KEYS.indexOf(e.key.toLowerCase());if(i>=0)release(P.base+i)});

/* 曲の一覧 */
function listUI(){
  $('#plist').innerHTML=ORDER.map(id=>{const s=SONGS[id],b=BEST[id]||{};
    return `<button data-id="${id}" aria-pressed="${id===P.id}"><b>${s.t}</b><span class="mg">${s.pd?s.pd:'オリジナル・'+s.g}・${s.m}</span><small>${b.w?'✓練習':''} ${'★'.repeat(b.s||0)}${'☆'.repeat(3-(b.s||0))}</small><span class="lvl">${'●'.repeat(LV[id])}${'○'.repeat(4-LV[id])}</span></button>`}).join('');
}
$('#plist').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;F.stop();running(false);P.id=b.dataset.id;listUI();songSel()});
function songSel(){const s=SONGS[P.id];P.key=s.key||0;range(P.id);kb();$('#pres').hidden=true;
  say(`「${s.t}」（${s.m}拍子・${s.bars}小節）を弾くよ。${P.way==='wait'?'「待ってくれる」では、正しい鍵盤を押すまで音符が止まって待ってくれるよ。':'カウントの後に音符が落ちてくるよ。線に届いた瞬間に押してね。'}`,'smile')}
const seg=(id,fn)=>$(id).addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;$$(id+' button').forEach(x=>x.setAttribute('aria-pressed',x===b));fn(b)});
seg('#pway',b=>{P.way=b.dataset.w;songSel()});seg('#pspd',b=>P.spd=+b.dataset.s);
seg('#plab',b=>{P.lab=b.dataset.l;kb()});seg('#plab2',b=>{P.lab=b.dataset.l;kb()});

/* スタート */
function running(on){$('#pgo').hidden=on;$('#pstop').hidden=!on}
const FS=FullPlay($('#pplay'),{close:()=>{F.stop();backStop();running(false);$('#pphase').innerHTML=''}});
$('#pres .fagain').onclick=()=>$('#pgo').click();$('#pres .fclose').onclick=()=>{$('#pres').hidden=true};
$('#pgo').onclick=()=>{
  FS.auto();
  if(P.mode==='free'){backPlay();return}
  const s=SONGS[P.id],bl=s.bl,six=s.m==='6/8',step=six?.5:1,beat=P.way==='beat',ci=beat?bl:0;
  const notes=s.parts.mel.map(n=>({b:n[0]+ci,d:n[1],lane:midi(n[2]),label:lab(midi(n[2]))}));
  const ev=[];
  if(beat){
    const acc=six?[1,.3,.3,.7,.3,.3]:SMET[s.m].acc;for(let j=0;j<bl/step;j++)ev.push({at:j*step,fn:t=>click(t,acc[j]>=.9?1:.6)});
    if($('#pacc').checked){const v=songVariant(P.id,{});v.lanes.forEach(l=>{if(l.label==='メロディ')return;l.notes.forEach(n=>ev.push({at:ci+n[0],fn:(t,spb)=>sound(l.type,t,n[1]*spb,n[2],n[3]!=null?n[3]*.8:undefined)}))})}
    else for(let k=0;k<s.len;k+=step)ev.push({at:ci+k,fn:t=>click(t,.3)});
    ev.sort((a,b)=>a.at-b.at);
  }
  $('#pres').hidden=true;running(true);
  F.start({notes,ev,bpm:s.bpm*P.spd,mode:P.way,bl,step,countIn:ci});
  say(beat?'カウント「1・2・3・4」の後に始まるよ。':'音符が鍵盤まで落ちてきたら、その鍵盤を押してね。','smile');
};
$('#pstop').onclick=()=>{F.stop();backStop();running(false);$('#pphase').innerHTML='';say('また弾いてね。','smile')};

/* 自由に弾く：伴奏のループ */
let BP=null;
function backPlay(){
  const id=$('#pback').value;if(!id){say('伴奏を選ぶと、曲のドラム・ベース・和音がくり返し流れるよ。その上で自由に弾いてみて！','think');return}
  const v=songVariant(id,{}),s=SONGS[id],ev=[];v.lanes.forEach(l=>{if(l.label==='メロディ')return;l.notes.forEach(n=>ev.push({type:l.type,at:n[0],d:n[1],p:n[2],v:n[3]!=null?n[3]*.8:undefined}))});
  au();stopAll();BP=Player({bpm:()=>s.bpm,len:()=>v.len,events:()=>ev,play(e,t,spb){sound(e.type,t,e.d*spb,e.p,e.v)},
    frame(pos){const bar=Math.floor(pos/s.bl+1e-6)+1,chs=s.parts.chords.filter(c=>c[0]<=pos+1e-6).pop();$('#pphase').innerHTML=pos<0?'':`<small>${bar}小節目</small>和音 ${chs?chs[3]:''}`},
    state(on){running(on);if(!on)$('#pphase').innerHTML=''}});
  BP.start();say(`「${s.t}」の伴奏を流すよ。印の付いた鍵盤（ドレミファソラシ）だけで弾くと、どこを押しても曲に合うよ。和音の音（いま表示されている和音）を弾くと、もっとぴったり合うよ。`,'happy');
}
function backStop(){if(BP&&BP.on)BP.stop()}
$('#pback').innerHTML='<option value="">伴奏なし</option>'+ORDER.filter(id=>!SONGS[id].pd).map(id=>`<option value="${id}">${SONGS[id].t}（${SONGS[id].g}）</option>`).join('');
$('#pback').onchange=()=>{const id=$('#pback').value;backStop();if(id){P.key=SONGS[id].key||0;$$('#pkey button').forEach(x=>x.setAttribute('aria-pressed',+x.dataset.k===P.key));kb()}say(id?`「${SONGS[id].t}」はドが${LETN[P.key]}の曲だよ。▶ スタートで伴奏が流れるよ。`:'伴奏なしで自由に弾けるよ。','smile')};
$('#pkey').innerHTML=[0,2,4,5,7,9,11].map(k=>`<button data-k="${k}" aria-pressed="${k===0}">${LETN[k]}</button>`).join('');
seg('#pkey',b=>{P.key=+b.dataset.k;kb();say(`ドの位置を${LETN[P.key]}にしたよ。印の付いた鍵盤を順番に弾くと、どれも「ドレミファソラシド」に聞こえるよ。`,'smile')});
$('#pscale').onchange=kb;

seg('#pmode',b=>{F.stop();backStop();running(false);P.mode=b.dataset.m;const fr=P.mode==='free';$('#psong').hidden=fr;$('#pfree').hidden=!fr;$('#pres').hidden=true;$('#pnow').hidden=true;$('#pphase').innerHTML='';
  $('#pcv').classList.toggle('mini',fr);
  if(fr){range(null);P.key=+($('#pkey [aria-pressed=true]').dataset.k);kb();say('好きな鍵盤を押してみて。押した音が「ドから見て何の音か」と、前の音からの音程を表示するよ。','happy')}else songSel()});

listUI();songSel();F.draw();
})();
