/* 音程編② 階名あて */
(()=>{
if(!document.getElementById('pdeg'))return;
const Q={1:[0,2,4],2:[0,1,2,3,4],3:[0,1,2,3,4,5,6],4:[0,1,2,3,4,5,6]};
const ALLOW={1:[0,2,4,7],2:[0,1,2,3,4,7],3:null,4:null};
let ST={};try{ST=JSON.parse(ls('hk_dstat')||'{}')}catch(e){ST={}}
const S={lvl:'1',t:randKey(),q:0,oct:0,wait:false,has:false,n:0,ok:0,st:0,best:+(ls('hk_dbest')||0)};
const L=Ladder($('#dlad'));L.allow(ALLOW[1]);
const FL=Flow($('#dflow'),[['じゅんびの和音（4つ）','毎回同じ形の4つの和音が鳴ります。これで、その問題の「ド」の高さが決まります。'],['問題の音（1つ）','和音のあとに、音が1つだけ鳴ります。これが問題です。'],['答える','その音がドレミのどれかを、ドレミのボタンから選びます。'],['答え合わせ','正解を表示して、その音からドまで1つずつ鳴らします。']]);
function stats(){
  const s=ST[S.lvl]||{};
  $('#dstat').innerHTML=Q[S.lvl].map(d=>{const [o,n]=s[d]||[0,0],p=n?Math.round(o/n*100):0;return `<div><b>${DEG[d]}</b><span class="bar"><i style="width:${p}%"></i></span><small>${n?p+'%（'+o+'/'+n+'）':'—'}</small></div>`}).join('');
}
const note=()=>dm(S.t,S.q)+S.oct;
function play(withCad=true){
  const items=withCad?cadence(S.t):[];
  if(withCad)items[0].cb=()=>FL.set(0);
  items.push({t:withCad?cadLen()+.35:0,m:note(),d:1.1,v:.32,cb:()=>FL.set(1)});
  playSeq(items,()=>{if(S.wait)FL.set(2)});
}
function next(){
  if($('#dkey').checked||!S.has)S.t=randKey();
  const prev=S.q;let q;do{q=rnd(Q[S.lvl])}while(q===prev&&Q[S.lvl].length>1&&Math.random()<.7);
  S.q=q;S.oct=S.lvl==='4'&&Math.random()<.5?-12:0;S.wait=true;S.has=true;
  L.clear();L.names(S.t,false);
  $('#dagain').disabled=$('#donly').disabled=false;
  $('#dv').textContent='？';$('#dvd').textContent='和音のあとに鳴った1つの音は、ドレミのどれでしょう。落ち着いて聞こえたか、落ち着かなかったかを手がかりにします。';
  play();
}
function pick(d){
  if(!S.wait)return;
  S.wait=false;FL.set(3);const ok=d%7===S.q;S.n++;
  if(ok){S.ok++;S.st++;if(S.st>S.best){S.best=S.st;ls('hk_dbest',S.best)}}else S.st=0;
  const s=ST[S.lvl]=ST[S.lvl]||{};const r=s[S.q]=s[S.q]||[0,0];r[1]++;if(ok)r[0]++;ls('hk_dstat',JSON.stringify(ST));
  L.clear();L.names(S.t,true);L.mark(S.q,'ok');if(S.q===0)L.mark(7,'ok');if(!ok)L.mark(d,'ng');
  $('#dv').textContent=ok?'正解！':'ざんねん';
  $('#dvd').textContent=(ok?'':`あなたの答えは「${DEG[d]}」。`)+`正解は「${DEG[S.q]}」（音名 ${nameOf(note(),S.t)}）。${ROLE[S.q]}`;
  $('#dok').textContent=S.ok;$('#dn').textContent=S.n;$('#dst').textContent=S.st;$('#dbest').textContent=S.best;stats();
  if($('#dres').checked){const p=RES[S.q];playSeq(p.map((x,i)=>({t:i*.5+(i?.25:0),m:dm(S.t,x)+S.oct,d:i?.45:.8,v:.3,cb:()=>L.flash(x)})))}
}
L.onPick(d=>{if(S.wait)pick(d);else{playSeq([{t:0,m:dm(S.t,d),d:.7,v:.3}]);L.flash(d)}});
DIGIT.pdeg=d=>{if(S.wait)pick(d)};
$('#dnext').onclick=next;
$('#ddemo').onclick=()=>{
  S.wait=false;if(!S.has)S.t=randKey();L.clear();L.names(S.t,true);
  const items=cadence(S.t);items[0].cb=()=>{FL.set(0);$('#dvd').textContent='まず、じゅんびの和音が鳴ります。';};
  const at=cadLen()+.4;
  Q[S.lvl].forEach((d,i)=>items.push({t:at+i*1.6,m:dm(S.t,d),d:1.2,v:.3,cb:()=>{FL.set(1);L.flash(d);$('#dvd').textContent=`いま鳴っているのは「${DEG[d]}」。${ROLE[d]}`}}));
  $('#dv').textContent='お手本';playSeq(items,()=>{FL.set(-1);$('#dvd').textContent='お手本はここまで。「問題を出す」で、聞き分けてみましょう。'});
};$('#dagain').onclick=()=>play(true);$('#donly').onclick=()=>play(false);
$('#dlvl').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;S.lvl=b.dataset.l;$$('#dlvl button').forEach(x=>x.setAttribute('aria-pressed',x===b));L.allow(ALLOW[S.lvl]);S.wait=false;L.clear();stats()});
$('#dbest').textContent=S.best;stats();
})();
