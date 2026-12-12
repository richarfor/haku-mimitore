/* 音程編① 主音さがし */
(()=>{
if(!document.getElementById('ptonic'))return;
const T={lvl:'easy',t:60,c:[],mel:[],has:false,done:true,n:0,ok:0,st:0,best:+(ls('hk_tbest')||0)};
const LV={easy:'候補には、ドと、落ち着かない音（レ・ファ・ラ・シ）が出ます。',normal:'候補に、落ち着いた音（ミ・ソ）も混ざります。いちばん「終わった」感じの音を選びます。',hard:'和音の代わりに、短いメロディだけで調を聞かせます。候補もメロディのあとに単独で鳴ります。'};
const MEL=[[0,2,4,2,1],[4,2,0,1],[0,1,2,3,4],[2,0,1,2,1],[0,4,3,2,1],[2,3,4,5,4],[0,2,1,3,2,1]];
const ctxItems=()=>T.lvl==='hard'?T.mel.map((d,i)=>({t:i*.42,m:dm(T.t,d),d:.4})):cadence(T.t).slice(0,3);
const ctxLen=()=>T.lvl==='hard'?T.mel.length*.42:3*.63;
function cards(){
  $('#tcands').innerHTML=T.c.map((d,i)=>`<div class="cand" data-i="${i}"><b>${'ABC'[i]}</b><button class="btn alt" data-l="${i}" ${T.has?'':'disabled'}>▶ 聞く</button><button class="btn" data-p="${i}" ${T.has&&!T.done?'':'disabled'}>これがド</button><p class="cres"></p></div>`).join('')||'<p class="small">「新しい問題」を押すと、候補が3つ出ます。</p>';
}
function listen(i){
  const d=T.c[i],m=dm(T.t,d);
  const items=T.lvl==='hard'?[...ctxItems(),{t:ctxLen()+.3,m,d:1,v:.32}]:[{t:0,ms:[T.t-5,T.t-1,T.t+2,T.t+7],d:.6,v:.1},{t:.75,m,d:1,v:.32}];
  playSeq(items);
  const el=$(`#tcands .cand[data-i="${i}"]`);if(el){el.classList.remove('lit');void el.offsetWidth;el.classList.add('lit')}
}
$('#tlvl').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;T.lvl=b.dataset.l;$$('#tlvl button').forEach(x=>x.setAttribute('aria-pressed',x===b));$('#tlvld').textContent=LV[T.lvl]});
$('#tlvld').textContent=LV.easy;
$('#tnew').onclick=()=>{
  T.t=randKey();T.mel=rnd(MEL);
  T.c=shuffle([0,...shuffle(T.lvl==='easy'?[1,3,5,6]:[1,2,3,4,5,6]).slice(0,2)]);
  T.has=true;T.done=false;cards();$('#tctx').disabled=false;
  $('#tv').textContent='？';$('#tvd').textContent='候補を聞き比べて、いちばん「着いた」と感じる音を選んでください。';
  playSeq(ctxItems());
};
$('#tctx').onclick=()=>playSeq(ctxItems());
$('#tcands').addEventListener('click',e=>{
  const l=e.target.closest('[data-l]'),p=e.target.closest('[data-p]');
  if(l){listen(+l.dataset.l);return}
  if(!p||T.done)return;
  const i=+p.dataset.p,ok=T.c[i]===0;T.done=true;T.n++;
  if(ok){T.ok++;T.st++;if(T.st>T.best){T.best=T.st;ls('hk_tbest',T.best)}}else T.st=0;
  cards();
  T.c.forEach((d,j)=>{const el=$(`#tcands .cand[data-i="${j}"]`);if(d===0)el.classList.add('right');else if(j===i)el.classList.add('wrong');el.querySelector('.cres').innerHTML=`<b>${DEG[d]}</b>（音名 ${pcName(dm(T.t,d),T.t)}）<br>${ROLE[d]}`});
  const ci=T.c.indexOf(0);
  $('#tv').textContent=ok?'正解！':'ざんねん';
  $('#tvd').textContent=`ドは${'ABC'[ci]}でした。最後に、和音が家（ドの和音）へ帰る流れを鳴らします。`;
  $('#tok').textContent=T.ok;$('#tn').textContent=T.n;$('#tst').textContent=T.st;$('#tbest').textContent=T.best;
  playSeq([{t:0,ms:[T.t-5,T.t-1,T.t+2,T.t+7],d:.6,v:.1},{t:.7,ms:[T.t-12,T.t,T.t+4,T.t+7],d:1.2,v:.11},{t:.7,m:T.t,d:1.2,v:.3}]);
});
cards();$('#tbest').textContent=T.best;
})();
