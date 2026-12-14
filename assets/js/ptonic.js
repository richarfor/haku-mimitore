/* 音程編① 主音さがし */
(()=>{
if(!document.getElementById('ptonic'))return;
const T={lvl:'easy',t:60,c:[],mel:[],has:false,done:true,n:0,ok:0,st:0,best:+(ls('hk_tbest')||0)};
const FL=Flow($('#tflow'),[['とちゅうの和音（3つ）','曲のとちゅうで止まったような和音が3つ鳴ります。まだ「終わった」感じはしません。'],['A・B・Cを聞く','「聞く」を押すと、最後の和音のあとに、その音が鳴ります。何回聞いてもかまいません。'],['ドを選ぶ','いちばん落ち着いて「終わった」と聞こえる音の「これがド」を押します。'],['答え合わせ','全部の音の名前を表示して、ドで終わる和音を鳴らします。']]);
const LV={easy:'A・B・Cには、ドと、落ち着かない音（レ・ファ・ラ・シ）が出ます。',normal:'A・B・Cに、わりと落ち着いて聞こえる音（ミ・ソ）もまざります。',hard:'和音のかわりに、短いメロディが流れます。A・B・Cも、メロディのあとに1つだけ鳴ります。'};
const MEL=[[0,2,4,2,1],[4,2,0,1],[0,1,2,3,4],[2,0,1,2,1],[0,4,3,2,1],[2,3,4,5,4],[0,2,1,3,2,1]];
const ctxItems=()=>T.lvl==='hard'?T.mel.map((d,i)=>({t:i*.42,m:dm(T.t,d),d:.4})):cadence(T.t).slice(0,3);
const ctxLen=()=>T.lvl==='hard'?T.mel.length*.42:3*.63;
function cards(){
  $('#tcands').innerHTML=T.c.map((d,i)=>`<div class="cand" data-i="${i}"><b>${'ABC'[i]}</b><button class="btn alt" data-l="${i}" ${T.has?'':'disabled'}>▶ 聞く</button><button class="btn" data-p="${i}" ${T.has&&!T.done?'':'disabled'}>これがド</button><p class="cres"></p></div>`).join('')||'<p class="small">「問題を出す」を押すと、A・B・Cの3つの音が出ます。</p>';
}
function listen(i){
  const d=T.c[i],m=dm(T.t,d);
  const items=T.lvl==='hard'?[...ctxItems(),{t:ctxLen()+.3,m,d:1,v:.32}]:[{t:0,ms:[T.t-5,T.t-1,T.t+2,T.t+7],d:.6,v:.1},{t:.75,m,d:1,v:.32}];
  playSeq(items);FL.set(1);
  const el=$(`#tcands .cand[data-i="${i}"]`);if(el){el.classList.remove('lit');void el.offsetWidth;el.classList.add('lit')}
}
$('#tlvl').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;T.lvl=b.dataset.l;$$('#tlvl button').forEach(x=>x.setAttribute('aria-pressed',x===b));$('#tlvld').textContent=LV[T.lvl]});
$('#tlvld').textContent=LV.easy;
$('#tnew').onclick=()=>{
  T.t=randKey();T.mel=rnd(MEL);
  T.c=shuffle([0,...shuffle(T.lvl==='easy'?[1,3,5,6]:[1,2,3,4,5,6]).slice(0,2)]);
  T.has=true;T.done=false;cards();$('#tctx').disabled=false;
  $('#tv').textContent='？';$('#tvd').textContent='A・B・Cの「聞く」を押して聞きくらべ、いちばん「終わった」と聞こえる音を選んでください。';
  const it=ctxItems();it[0].cb=()=>FL.set(0);playSeq(it,()=>FL.set(1));
};
$('#tctx').onclick=()=>playSeq(ctxItems());
$('#tcands').addEventListener('click',e=>{
  const l=e.target.closest('[data-l]'),p=e.target.closest('[data-p]');
  if(l){listen(+l.dataset.l);return}
  if(!p||T.done)return;
  const i=+p.dataset.p,ok=T.c[i]===0;T.done=true;T.n++;FL.set(3);
  if(ok){T.ok++;T.st++;if(T.st>T.best){T.best=T.st;ls('hk_tbest',T.best)}}else T.st=0;
  cards();
  T.c.forEach((d,j)=>{const el=$(`#tcands .cand[data-i="${j}"]`);if(d===0)el.classList.add('right');else if(j===i)el.classList.add('wrong');el.querySelector('.cres').innerHTML=`<b>${DEG[d]}</b>（音名 ${pcName(dm(T.t,d),T.t)}）<br>${ROLE[d]}`});
  const ci=T.c.indexOf(0);
  $('#tv').textContent=ok?'正解！':'ざんねん';
  $('#tvd').textContent=`ドは${'ABC'[ci]}でした。最後に、ドの和音で終わる流れを鳴らします。`;
  $('#tok').textContent=T.ok;$('#tn').textContent=T.n;$('#tst').textContent=T.st;$('#tbest').textContent=T.best;
  playSeq([{t:0,ms:[T.t-5,T.t-1,T.t+2,T.t+7],d:.6,v:.1},{t:.7,ms:[T.t-12,T.t,T.t+4,T.t+7],d:1.2,v:.11},{t:.7,m:T.t,d:1.2,v:.3}]);
});
cards();$('#tbest').textContent=T.best;
})();
