/* ① ノリ道場 */
(()=>{
if(!document.getElementById('pulse'))return;
const MEL=[[0,.5,'E5'],[.5,.5,'D5'],[1,1,'C5'],[2,2,'G4'],[4,2,'A4'],[6,1,'G4'],[7,1,'E4']];
const P={bpm:96,mode:'free',L:{hat:1,snare:1,kick:1,mel:1,guide:0},tg:[],taps:[],on:[],off:[],combo:0,score:0,best:+(ls('hk_pbest')||0),col:-1,loop:-1,sil:false};
const PEV=[];
for(let i=0;i<16;i++)PEV.push({at:i*.5,k:'hat',v:i%2?.11:.2});
[1,3,5,7].forEach(i=>PEV.push({at:i,k:'snare'}));
[0,2,4,6].forEach(i=>PEV.push({at:i,k:'kick'}));
MEL.forEach(m=>PEV.push({at:m[0],k:'mel',d:m[1],p:m[2]}));
for(let i=0;i<8;i++)PEV.push({at:i,k:'beat',one:i%4===0});
const FADE=[[],['mel'],['mel','hat'],['mel','hat','snare'],['mel','hat','snare','kick'],['mel','hat','snare','kick']];
const FADET=['全部のパートが鳴っています','メロディが消えた','ハイハットも消えた','スネアも消えた','全部消えた！首を振り続けてタップ','まだ無音。次の小節で全部戻ります'];
const layerOn=(k,loop)=>P.mode==='free'?!!P.L[k]:P.mode==='chal'?loop%2===0:!FADE[((loop%6)+6)%6].includes(k);
const silentAt=loop=>P.mode!=='free'&&['hat','snare','kick','mel'].every(k=>!layerOn(k,loop));
const melSt=Array(16).fill('');MEL.forEach(([a,d])=>{const s=a*2;melSt[s]='mel';for(let i=1;i<d*2;i++)melSt[s+i]='hold'});
const ROWS=[['hat','ハイハット',()=>'dot'],['snare','スネア',c=>c%4===2?'dot':''],['kick','バスドラム',c=>c%4===0?'dot':''],['mel','メロディ',c=>melSt[c]],['beat','拍（首）',c=>c%2===0?'bt':'']];
$('#seq').innerHTML='<div class="lab"></div>'+Array.from({length:16},(_,c)=>`<div class="c hd ${c===8?'bar':''}" data-c="${c}">${c%2?'':(c/2%4)+1}</div>`).join('')+
  ROWS.map(([k,n,f])=>`<div class="lab ${k==='beat'?'b':''}">${n}</div>`+Array.from({length:16},(_,c)=>`<div class="c ${f(c)} ${c===8?'bar':''}" data-r="${k}" data-c="${c}"></div>`).join('')).join('');
const cols=Array.from({length:16},(_,c)=>$$(`#seq .c[data-c="${c}"]`));
function rowsState(loop){['hat','snare','kick','mel'].forEach(k=>{const on=layerOn(k,loop);$$(`#seq .c[data-r="${k}"]`).forEach(e=>e.classList.toggle('off',!on))})}
function banner(loop){
  $('#pban').textContent=P.mode==='free'?'':P.mode==='chal'?(loop%2?'無音中：首を振り続けてタップ！':'音あり：ここで拍をつかむ'):FADET[loop%6];
}
const PCH=[['hat','ハイハット'],['snare','スネア'],['kick','バスドラム'],['mel','メロディ'],['guide','拍のクリック音']];
function chips(){$('#pchips').innerHTML=P.mode!=='free'?'':PCH.map(([k,n])=>`<label class="chip"><input type="checkbox" data-k="${k}" ${P.L[k]?'checked':''}>${n}</label>`).join('')}
chips();rowsState(0);
$('#pchips').addEventListener('change',e=>{P.L[e.target.dataset.k]=e.target.checked?1:0;rowsState(0)});
$('#pmode').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;P.mode=b.dataset.m;$$('#pmode button').forEach(x=>x.setAttribute('aria-pressed',x===b));chips();rowsState(0);banner(0);if(pP.on){pP.stop();pP.start()}});
const nod=$('#nod');
const pP=Player({
  bpm:()=>P.bpm,len:()=>8,events:()=>PEV,
  play(e,t,spb,loop){
    if(e.k==='beat'){
      const s=silentAt(loop);P.tg.push({t,s,used:false});if(P.tg.length>40)P.tg.shift();
      if(P.mode==='free'&&P.L.guide)click(t,e.one?1:.4);
      vis(t,()=>{if(!pP.on)return;nod.classList.toggle('ghost',s);if(!s)bounce(nod,e.one?'big':'hit')});
      return;
    }
    if(!layerOn(e.k,loop))return;
    if(e.k==='hat')hat(t,e.v);else if(e.k==='snare')snare(t);else if(e.k==='kick')kick(t);else tone(t,hz(e.p),e.d*spb*.95,.2);
  },
  frame(pos,loop){
    if(pos<0)return;
    const s=silentAt(loop),col=Math.floor(pos*2)%16,nc=s?-1:col;
    if(nc!==P.col){if(P.col>=0)cols[P.col].forEach(x=>x.classList.remove('now'));P.col=nc;if(nc>=0)cols[nc].forEach(x=>x.classList.add('now'))}
    if(loop!==P.loop){P.loop=loop;rowsState(loop);banner(loop)}
  },
  state(on){$('#pplay').textContent=on?'■ 停止':'▶ 再生';if(!on){if(P.col>=0)cols[P.col].forEach(x=>x.classList.remove('now'));P.col=-1;P.loop=-1;nod.classList.remove('ghost');rowsState(0);banner(0)}else{P.combo=0;P.score=0;showScore()}}
});
$('#pplay').onclick=()=>pP.on?pP.stop():pP.start();
$('#pbpm').oninput=e=>{P.bpm=+e.target.value;$('#pbpmv').textContent=P.bpm};
function showScore(pop){
  $('#pscore').textContent=P.score;$('#pbest').textContent=P.best;
  const c=$('#pcombo');c.textContent=P.combo>=2?P.combo+' コンボ':'';if(pop&&P.combo>=2)bounce(c,'pop');
}
showScore();
function pTap(){
  if(!pP.on){$('#pv').textContent='—';$('#pvd').textContent='先に「再生」を押してください';return}
  const n=nowA();let b=null;
  for(const x of P.tg)if(!b||Math.abs(x.t-n)<Math.abs(b.t-n))b=x;
  if(!b)return;
  const d=(n-b.t)*1000,a=Math.abs(d),side=d<0?'早い':'遅い';
  let v,dd;
  if(b.used||a>=180){v='ミス';dd=b.used?'同じ拍で2回叩きました':'拍から離れすぎ（'+side+'）';P.combo=0}
  else{
    b.used=true;
    if(a<50){v='パーフェクト';P.combo++;P.score+=100+P.combo*5;dd='ぴったり（'+Math.round(a)+'ミリ秒）'}
    else if(a<100){v='グッド';P.combo++;P.score+=50+P.combo*2;dd='少し'+side+'（'+Math.round(a)+'ミリ秒）'}
    else{v='おしい';P.combo=0;P.score+=10;dd=side+'（'+Math.round(a)+'ミリ秒）。首の動きに合わせ直して'}
    const arr=b.s?P.off:P.on;arr.push(a);if(arr.length>12)arr.shift();
    P.taps.push([d,b.s]);if(P.taps.length>10)P.taps.shift();
  }
  if(P.combo>P.best){P.best=P.combo;ls('hk_pbest',P.best)}
  $('#pv').textContent=v;$('#pvd').textContent=(b.s?'【無音中】':'')+dd;
  const avg=x=>x.length?'±'+Math.round(x.reduce((p,q)=>p+q,0)/x.length)+'ms':'—';
  $('#pon').textContent=avg(P.on);$('#poff').textContent=avg(P.off);
  $('#ptrack').innerHTML=P.taps.map(([x,s])=>`<span class="${s?'s':''}" style="left:${50+Math.max(-200,Math.min(200,x))/4}%"></span>`).join('');
  showScore(true);
}
$('#ptap').addEventListener('pointerdown',e=>{e.preventDefault();pTap()});

TAP.pulse=pTap;
})();
