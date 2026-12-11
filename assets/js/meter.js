/* ② 拍子あて */
(()=>{
if(!document.getElementById('meter'))return;
const CH3=[{r:'C3',t:['C4','E4','G4']},{r:'F2',t:['F4','A4','C5']},{r:'G2',t:['G4','B4','D5']}];
const PROG=[0,1,2,0];
const BL={3:3,4:4,6:3};
const PUL={3:[[0,'S'],[1,'w'],[2,'w']],4:[[0,'S'],[1,'w'],[2,'M'],[3,'w']],6:[[0,'S'],[.5,'w'],[1,'w'],[1.5,'M'],[2,'w'],[2.5,'w']]};
const CELLS={3:[[1,1,1],[2,1],[1,.5,.5,1],[3],[.5,.5,1,1],[1.5,.5,1],[1,2]],
  4:[[1,1,1,1],[2,1,1],[1,1,2],[.5,.5,1,1,1],[2,2],[1.5,.5,1,1],[1,.5,.5,2],[4],[1,1,.5,.5,1]],
  6:[[1.5,1.5],[.5,.5,.5,1.5],[1,.5,1,.5],[1.5,.5,.5,.5],[3],[.5,.5,.5,.5,.5,.5],[1,.5,1.5]]};
const up=n=>n.replace(/\d/,d=>+d+1);
const LVD={easy:'ドラム付き。1拍目に低いドンと高いクリックが入ります。',normal:'ドラムなし。強い拍にベース、残りの拍に伴奏の「チャッ」が入ります。',hard:'メロディと、小節ごとに変わる和音だけ。手がかりは和音の切り替わりとメロディの区切りです。'};
const ANS={4:['4拍子','てくてく歩く感じ'],3:['3拍子','ゆらゆら揺れる感じ'],6:['6/8拍子','大きく2つに揺れ、中が3つ']};
const FBK={3:'3拍子：（強 弱 弱）の繰り返し。体が左右にゆらゆら揺れる感じです。',4:'4拍子：（強 弱 中 弱）の繰り返し。前にてくてく歩く感じです。',6:'6/8拍子：（強 弱 弱）（中 弱 弱）。大きな拍2つで揺れ、その中が3つずつに割れます。'};
const M={lvl:'easy',meter:4,bpm:100,ev:[],has:false,done:false,n:0,ok:0,st:0,best:+(ls('hk_mbest')||0),m68:false,li:-1};
function ansBtns(){
  const ms=M.m68?[4,3,6]:[4,3];
  $('#mans').innerHTML=ms.map(m=>`<button data-m="${m}" ${M.has&&!M.done?'':'disabled'}>${ANS[m][0]}<small>${ANS[m][1]}</small></button>`).join('');
}
function gen(){
  const ms=M.m68?[3,4,6]:[3,4];M.meter=rnd(ms);
  M.bpm=M.meter===6?78+Math.floor(Math.random()*22):92+Math.floor(Math.random()*26);
  const bl=BL[M.meter],ev=[];
  PROG.forEach((ci,bar)=>{
    const base=bar*bl,ch=CH3[ci],bd=M.meter===6?1.5:1;
    if(M.lvl==='hard'){ev.push({at:base,ty:'pad',d:bl,p:ch.t},{at:base,ty:'bass',d:bl,p:ch.r,v:.16})}
    else PUL[M.meter].forEach(([a,lv])=>{
      const at=base+a;
      if(M.lvl==='easy'){
        if(lv==='S')ev.push({at,ty:'kick',v:.9},{at,ty:'click',v:1},{at,ty:'bass',d:bd,p:ch.r,v:.32});
        else if(lv==='M')ev.push({at,ty:'kick',v:.5},M.meter===6?{at,ty:'bass',d:bd,p:ch.r,v:.24}:{at,ty:'stab',p:ch.t,v:.06});
        else ev.push({at,ty:'hat',v:.14},{at,ty:'stab',p:ch.t,v:M.meter===6?.04:.06});
      }else{
        if(lv==='S')ev.push({at,ty:'bass',d:bd,p:ch.r,v:.38});
        else if(lv==='M'&&M.meter===6)ev.push({at,ty:'bass',d:bd,p:ch.r,v:.26});
        else ev.push({at,ty:'stab',p:ch.t,v:M.meter===6?.045:.06});
      }
    });
    let pos=base;rnd(CELLS[M.meter]).forEach((d,i)=>{ev.push({at:pos,ty:'mel',d,p:up(i===0?ch.t[0]:rnd(ch.t))});pos+=d});
  });
  M.ev=ev;
}
const DOTS={3:['h','',''],4:['h','','m',''],6:['h','s','s','m gap','s','s']};
function drawDots(){M.li=-1;$('#mdots').innerHTML=M.done?DOTS[M.meter].map(c=>`<i class="${c}"></i>`).join(''):'<i class="h note" id="mone"></i><p class="q" style="flex-basis:100%">緑の丸はメロディの音が始まるたびに光ります（拍ではありません）</p>'}
const mP=Player({
  bpm:()=>M.bpm,len:()=>4*BL[M.meter],events:()=>M.ev,
  play(e,t,spb){
    switch(e.ty){
      case 'kick':kick(t,e.v);break;case 'click':click(t,e.v);break;case 'hat':hat(t,e.v);break;
      case 'bass':tone(t,hz(e.p),e.d*spb*.95,e.v,'sine');break;
      case 'stab':e.p.forEach(f=>tone(t,hz(f),spb*.4,e.v));break;
      case 'pad':e.p.forEach(f=>tone(t,hz(f),e.d*spb*.97,.045,'sine'));break;
      case 'mel':tone(t,hz(e.p),e.d*spb*.92,.17);if(!M.done)vis(t,()=>{const o=$('#mone');if(o){o.classList.add('lit');setTimeout(()=>o.classList.remove('lit'),120)}});break;
    }
  },
  frame(pos){
    if(pos<0||!M.done)return;
    const u=M.meter===6?.5:1,i=Math.floor((pos%BL[M.meter])/u);
    if(i!==M.li){M.li=i;$$('#mdots i').forEach((e,j)=>e.classList.toggle('lit',j===i))}
  },
  state(on){$('#mplay').textContent=on?'■ 停止':'▶ もう一度聞く';$('#mplay').disabled=!M.has}
});
$('#mlvl').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;M.lvl=b.dataset.l;$$('#mlvl button').forEach(x=>x.setAttribute('aria-pressed',x===b));$('#mlvld').textContent=LVD[M.lvl]});
$('#mlvld').textContent=LVD.easy;
$('#m68').onchange=e=>{M.m68=e.target.checked;M.has=false;mP.stop();ansBtns();$('#mv').textContent='—';$('#mvd').textContent='「新しい問題」を押してください。'};
$('#mnew').onclick=()=>{
  mP.stop();gen();M.has=true;M.done=false;drawDots();ansBtns();
  $('#mv').textContent='？';$('#mvd').textContent='体を揺らして、重い拍が戻ってくる揺れ方を感じたら答えを選んでください。';
  mP.start();
};
$('#mplay').onclick=()=>mP.on?mP.stop():mP.start();
$('#mans').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||!M.has||M.done)return;
  const n=+b.dataset.m,ok=n===M.meter;M.done=true;M.n++;
  if(ok){M.ok++;M.st++;if(M.st>M.best){M.best=M.st;ls('hk_mbest',M.best)}}else M.st=0;
  ansBtns();$(`#mans [data-m="${M.meter}"]`).classList.add('right');if(!ok)b.classList.add('wrong');
  $('#mv').textContent=ok?'正解！':'ざんねん';
  $('#mvd').textContent=FBK[M.meter]+' 大きい丸が光るときに体が沈む感じを、聞きながら確かめてください。';
  $('#mok').textContent=M.ok;$('#mn').textContent=M.n;$('#mst').textContent=M.st;$('#mbest').textContent=M.best;
  drawDots();if(!mP.on)mP.start();
});
ansBtns();$('#mbest').textContent=M.best;
})();
