/* 音程編② 階名あて：毎問、基準の音階を鳴らしてから1つの音を聞き、ドから何段上かで答える */
(()=>{
if(!document.getElementById('pdeg'))return;
const Q={1:[0,2,4],2:[0,1,2,3,4],3:[0,1,2,3,4,5,6],4:[0,1,2,3,4,5,6]};
const ALLOW={1:[0,2,4,7],2:[0,1,2,3,4,7],3:null,4:null};
let ST={};try{ST=JSON.parse(ls('hk_dstat')||'{}')}catch(e){ST={}}
const S={lvl:'1',t:randKey(),q:0,oct:0,wait:false,has:false,n:0,ok:0,st:0,sel:-1,best:+(ls('hk_dbest')||0)};
const L=Ladder($('#dlad'));L.allow(ALLOW[1]);
const FL=Flow($('#dflow'),[
  ['基準を聞く','「ドレミファソラシド」と、最後にもう一度「ド」が鳴ります。光っている段の名前を見ながら聞き、最後のドの高さを覚えます（小さくハミングすると覚えやすい）。'],
  ['問題の音（1つ）','音が1つだけ鳴ります。'],
  ['段を探す','覚えたドから1段ずつ上がって、同じ高さになる段を探します。「試してから決める」がオンなら、段を押すとその音が鳴るので、問題の音と比べられます。'],
  ['答え合わせ','ドから正解の段まで、1段ずつ上って鳴らします。']]);
function stats(){
  const s=ST[S.lvl]||{};
  $('#dstat').innerHTML=Q[S.lvl].map(d=>{const [o,n]=s[d]||[0,0],p=n?Math.round(o/n*100):0;return `<div><b>${DEG[d]}</b><span class="bar"><i style="width:${p}%"></i></span><small>${n?p+'%（'+o+'/'+n+'）':'—'}</small></div>`}).join('');
}
const note=()=>dm(S.t,S.q)+S.oct;
const trial=()=>$('#dtry').checked;
/* 基準：音階を上って、ドに戻る。段の名前を光らせる */
function refItems(at=0){
  const it=STEPS.map((s,i)=>({t:at+i*.36,m:S.t+s,d:.34,v:.28,cb:()=>{if(i===0)FL.set(0);L.flash(i);if(i===0)$('#dvd').innerHTML='基準の音階：光っている段の音が鳴っています。いちばん下が<b>ド</b>です。'}}));
  it.push({t:at+8*.36+.12,m:S.t,d:.9,v:.32,cb:()=>{L.flash(0);$('#dvd').innerHTML='もう一度<b>ド</b>。この高さを覚えておきます。'}});
  if($('#dcad').checked){const c=cadence(S.t,at+8*.36+1.2);it.push(...c);return{it,end:at+8*.36+1.2+cadLen()}}
  return{it,end:at+8*.36+1.1};
}
function play(withRef=true){
  let items=[],at=0;
  if(withRef){const r=refItems();items=r.it;at=r.end+.35}
  items.push({t:at,m:note(),d:1.2,v:.34,cb:()=>{FL.set(1);$('#dvd').innerHTML='いま鳴ったのが<b>問題の音</b>です。ドから何段上でしょう。'}});
  playSeq(items,()=>{if(S.wait){FL.set(2);$('#dvd').innerHTML=trial()?'段を押すと、その音が鳴ります。問題の音と同じ高さの段を見つけたら「これに決める」。':'ドから何段上かを考えて、段を押して答えます。'}});
}
function next(){
  if($('#dkey').checked||!S.has)S.t=randKey();
  const prev=S.q;let q;do{q=rnd(Q[S.lvl])}while(q===prev&&Q[S.lvl].length>1&&Math.random()<.7);
  S.q=q;S.oct=S.lvl==='4'&&Math.random()<.5?-12:0;S.wait=true;S.has=true;S.sel=-1;
  L.clear();L.names(S.t,false);
  $('#dagain').disabled=$('#donly').disabled=false;$('#ddecide').hidden=!trial();$('#ddecide').disabled=true;
  $('#dv').textContent='？';
  play();
}
function pick(d){
  if(!S.wait)return;
  S.wait=false;$('#ddecide').hidden=true;FL.set(3);const ok=d%7===S.q;S.n++;
  if(ok){S.ok++;S.st++;if(S.st>S.best){S.best=S.st;ls('hk_dbest',S.best)}}else S.st=0;
  const s=ST[S.lvl]=ST[S.lvl]||{};const r=s[S.q]=s[S.q]||[0,0];r[1]++;if(ok)r[0]++;ls('hk_dstat',JSON.stringify(ST));
  L.clear();L.names(S.t,true);L.mark(S.q,'ok');if(S.q===0)L.mark(7,'ok');if(!ok)L.mark(d,'ng');
  $('#dv').textContent=ok?'正解！':'ざんねん';
  const half=STEPS[S.q];
  $('#dvd').innerHTML=(ok?'':`あなたの答えは「${DEG[d]}」。`)+`正解は「<b>${DEG[S.q]}</b>」＝ドから${S.q}段上（半音${half}つ）。鍵盤では${nameOf(note(),S.t)}。${ROLE[S.q]}`;
  $('#dok').textContent=S.ok;$('#dn').textContent=S.n;$('#dst').textContent=S.st;$('#dbest').textContent=S.best;stats();
  if($('#dres').checked){const path=Array.from({length:S.q+1},(_,i)=>i);
    playSeq(path.map((x,i)=>({t:i*.42,m:dm(S.t,x)+S.oct,d:i===path.length-1?.9:.38,v:.3,cb:()=>L.flash(x)})))}
}
L.onPick(d=>{
  if(S.wait&&trial()){S.sel=d;L.clear('pick');L.mark(d,'pick');$('#ddecide').disabled=false;playSeq([{t:0,m:dm(S.t,d)+(d===7?0:S.oct),d:.8,v:.3}]);L.flash(d);return}
  if(S.wait)pick(d);else{playSeq([{t:0,m:dm(S.t,d),d:.7,v:.3}]);L.flash(d)}});
$('#ddecide').onclick=()=>{if(S.sel>=0)pick(S.sel)};
DIGIT.pdeg=d=>{if(S.wait)pick(d)};
$('#dnext').onclick=next;
$('#ddemo').onclick=()=>{
  S.wait=false;if(!S.has)S.t=randKey();L.clear();L.names(S.t,true);
  const r=refItems(),at=r.end+.5,items=r.it;
  Q[S.lvl].forEach((d,i)=>items.push({t:at+i*1.7,m:dm(S.t,d),d:1.2,v:.3,cb:()=>{FL.set(1);L.flash(d);$('#dvd').innerHTML=`いま鳴っているのは「<b>${DEG[d]}</b>」（ドから${d}段上）。${ROLE[d]}`}}));
  $('#dv').textContent='お手本';playSeq(items,()=>{FL.set(-1);$('#dvd').textContent='お手本はここまで。「問題を出す」で、聞き分けてみましょう。'});
};
$('#dagain').onclick=()=>play(true);$('#donly').onclick=()=>play(false);
$('#dlvl').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;S.lvl=b.dataset.l;$$('#dlvl button').forEach(x=>x.setAttribute('aria-pressed',x===b));L.allow(ALLOW[S.lvl]);if(S.lvl>='3')$('#dtry').checked=false;S.wait=false;L.clear();stats()});
$('#dtry').addEventListener('change',()=>{$('#ddecide').hidden=!(trial()&&S.wait)});
{const d=$('#pdread');if(d){if(!ls('hk_pdread'))d.open=true;d.addEventListener('toggle',()=>{if(!d.open)ls('hk_pdread','1')})}}
$('#dbest').textContent=S.best;stats();
})();
