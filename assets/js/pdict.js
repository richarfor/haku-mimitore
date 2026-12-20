/* 音程編③ メロディ書き取り */
(()=>{
if(!document.getElementById('pdict'))return;
const SET={2:[0,2,4],3:[0,1,2,3,4],4:[0,1,2,3,4,5,6,7],5:[0,1,2,3,4,5,6,7]};
const X={n:2,t:60,mel:[],inp:[],wait:false,has:false,tot:0,ok:0,st:0};
const L=Ladder($('#xlad'));L.allow([0,2,4,7]);
const FL=Flow($('#xflow'),[['基準のド','まず「ド」だけが長く鳴り、続けてドレミファソラシド、最後にもう一度ドが鳴ります。この高さを覚えておきます（小さくハミングすると覚えやすい）。'],['メロディ（2〜5音）','和音のあとに、短いメロディが流れます。'],['入力する','聞こえた順に、ドレミのボタンを押します。押した音も鳴ります。'],['答え合わせ','合っていたかを表示して、正しいメロディを光らせながら鳴らします。']]);
function gen(){
  const set=SET[X.n],m=[rnd([0,2,4])];
  while(m.length<X.n){const p=m[m.length-1];const c=set.filter(d=>d!==p&&Math.abs(d-p)<=(set.length<=3?4:2));m.push(rnd(c.length?c:set.filter(d=>d!==p)))}
  return m;
}
function slots(reveal){
  $('#xslots').innerHTML=X.mel.map((d,i)=>{const a=X.inp[i],ok=a!==undefined&&a%7===d%7;return `<div class="slot ${reveal?(ok?'ok':'ng'):''}"><b>${a!==undefined?DEG[a]:'？'}</b>${reveal?`<small>正解 ${DEG[d]}${d===7?'（上）':''}<br>${pcName(dm(X.t,d),X.t)}</small>`:''}</div>`}).join('');
}
const melItems=(at=0,flash=false)=>X.mel.map((d,i)=>({t:at+i*.65,m:dm(X.t,d),d:.6,v:.3,cb:flash?()=>L.flash(d):null}));
function newQ(){
  X.t=randKey();X.mel=gen();X.inp=[];X.wait=true;X.has=true;
  L.clear();L.names(X.t,false);slots(false);
  $('#xagain').disabled=$('#xclr').disabled=false;
  $('#xv').textContent='？';$('#xvd').textContent=`${X.n}つの音を、聞こえた順にドレミのボタンで入力してください。`;
  const c=refScale(X.t);c[0].cb=()=>FL.set(0);const m=melItems(refLen()+.4);m[0].cb=()=>FL.set(1);
  playSeq([...c,...m],()=>{if(X.wait)FL.set(2)});
}
function pick(d){
  if(!X.wait)return;
  X.inp.push(d);playSeq([{t:0,m:dm(X.t,d),d:.5,v:.26}]);L.flash(d);slots(false);
  if(X.inp.length<X.mel.length)return;
  X.wait=false;X.tot++;FL.set(3);
  const all=X.mel.every((d,i)=>X.inp[i]%7===d%7);
  if(all){X.ok++;X.st++}else X.st=0;
  L.names(X.t,true);slots(true);
  $('#xv').textContent=all?'全問正解！':'ざんねん';
  $('#xvd').textContent=(all?'':'赤い枠が違っていた音です。')+'正しいメロディを、ボタンを光らせながらもう一度鳴らします。';
  $('#xok').textContent=X.ok;$('#xn').textContent=X.tot;$('#xst').textContent=X.st;
  setTimeout(()=>playSeq([{t:0,ms:[X.t-12,X.t,X.t+4,X.t+7],d:.6,v:.1},...melItems(.8,true)]),550);
}
L.onPick(d=>{if(X.wait)pick(d);else if(X.has){playSeq([{t:0,m:dm(X.t,d),d:.6,v:.3}]);L.flash(d)}});
DIGIT.pdict=d=>pick(d);
$('#xnew').onclick=newQ;
$('#xagain').onclick=()=>playSeq([{t:0,ms:[X.t-12,X.t,X.t+4,X.t+7],d:.6,v:.1},...melItems(.8)]);
$('#xclr').onclick=()=>{if(!X.wait)return;X.inp=[];slots(false)};
$('#xlvl').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;X.n=+b.dataset.l;$$('#xlvl button').forEach(x=>x.setAttribute('aria-pressed',x===b));L.allow(X.n===2?[0,2,4,7]:X.n===3?[0,1,2,3,4,7]:null);X.wait=false;X.mel=[];slots(false)});
})();
