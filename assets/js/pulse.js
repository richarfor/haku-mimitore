/* ① ノリ道場 */
(()=>{
if(!document.getElementById('pulse'))return;
const H=(n,i)=>Array.from({length:n},(_,k)=>[k*.5,null,null,i(k)]);
const PAT={
 '4/4':{len:8,bar:4,beat:1,rows:[
   ['hat','ハイハット',H(16,k=>k%2?.11:.2)],
   ['snare','スネア',[1,3,5,7].map(a=>[a])],
   ['kick','バスドラム',[0,2,4,6].map(a=>[a])],
   ['mel','メロディ',[[0,.5,'E5'],[.5,.5,'D5'],[1,1,'C5'],[2,2,'G4'],[4,2,'A4'],[6,1,'G4'],[7,1,'E4']]]]},
 '3/4':{len:6,bar:3,beat:1,rows:[
   ['hat','ハイハット',H(12,k=>k%2?.08:.15)],
   ['chord','伴奏',[[1,.5,['E4','G4','C5']],[2,.5,['E4','G4','C5']],[4,.5,['D4','G4','B4']],[5,.5,['D4','G4','B4']]]],
   ['bass','ベース',[[0,1,'C3'],[3,1,'G2']]],
   ['mel','メロディ',[[0,1,'C5'],[1,1,'C5'],[2,1,'C5'],[3,1.5,'D5'],[4.5,.5,'E5'],[5,1,'D5']]]]},
 '6/8':{len:6,bar:3,beat:1.5,rows:[
   ['hat','ハイハット',H(12,k=>k%3?.08:.18)],
   ['snare','スネア',[[1.5],[4.5]]],
   ['kick','バスドラム',[[0],[3]]],
   ['mel','メロディ',[[0,1.5,'G4'],[1.5,.5,'A4'],[2,1,'G4'],[3,3,'E4']]]]}
};
const INFO={
 '4/4':{beat:'1小節に4回。拍ごと（首を振るタイミング）に叩きます。1回目が小節の頭です。',sub:'1小節に8回。拍の頭と、拍と拍のちょうど真ん中（裏拍）で叩きます。',bar:'1小節に1回。小節の頭（1拍目）だけ叩きます。'},
 '3/4':{beat:'1小節に3回。拍ごとに叩きます。「強・弱・弱」の揺れを感じながら。',sub:'1小節に6回。拍の頭と裏拍で叩きます。',bar:'1小節に1回。小節の頭だけ叩きます。'},
 '6/8':{beat:'1小節に2回。八分音符3つ分（付点四分音符）を1つの大きな拍として叩きます。6/8で体が揺れる単位はこれです。',sub:'1小節に6回。八分音符ごとに叩きます。1回目と4回目が強い拍で、3つずつのまとまりを感じます。',bar:'1小節に1回。小節の頭だけ叩きます。'}
};
const P={m:'4/4',u:'beat',mode:'free',bpm:92,L:{guide:0},tg:[],taps:[],on:[],off:[],combo:0,score:0,best:+(ls('hk_pbest')||0),col:-1,loop:-2};
const pat=()=>PAT[P.m],step=()=>P.u==='beat'?pat().beat:P.u==='sub'?.5:pat().bar;
const keys=()=>pat().rows.map(r=>r[0]);
const fadeOrder=()=>{const k=keys();return ['mel','hat',k[1],k[2]]};
const layerOn=(k,kk)=>P.mode==='free'?P.L[k]!==0:P.mode==='chal'?kk%2===0:fadeOrder().indexOf(k)>=Math.min(4,((kk%6)+6)%6);
const silentAt=kk=>P.mode!=='free'&&keys().every(k=>!layerOn(k,kk));
const FADET=['全部のパートが鳴っています','メロディが消えた','ハイハットも消えた','もう1つ消えた','全部消えた！そのまま叩き続ける','まだ無音。次の小節で全部戻ります'];
function events(){
  const p=pat(),ev=[];
  p.rows.forEach(([k,,list])=>list.forEach(n=>ev.push({at:n[0],k,d:n[1],p:n[2],v:n[3]})));
  for(let a=0;a<p.len-1e-9;a+=p.beat)ev.push({at:a,k:'beat',n:Math.round((a%p.bar)/p.beat)+1,first:Math.abs(a%p.bar)<1e-9});
  const s=step();for(let a=0;a<p.len-1e-9;a+=s)ev.push({at:a,k:'tg'});
  return ev;
}
const nod=$('#nod'),seq=$('#seq');let cols=[];
function grid(){
  const p=pat(),N=p.len*2,six=P.m==='6/8';
  seq.style.gridTemplateColumns=`var(--lw) repeat(${N},minmax(0,1fr))`;
  const bar=c=>c&&c%(p.bar*2)===0?'bar':'';
  const at=(list,c)=>list.some(n=>Math.abs(n[0]*2-c)<1e-6);
  let h='<div class="lab"></div>'+Array.from({length:N},(_,c)=>{const t=six?(c%6)+1:c%2?'':(c/2%p.bar)+1;return `<div class="c hd ${bar(c)} ${six&&(c%6===0||c%6===3)?'st':''}" data-c="${c}">${t}</div>`}).join('');
  p.rows.forEach(([k,n,list])=>{
    let st=Array(N).fill('');
    if(k==='mel')list.forEach(([a,d])=>{st[a*2]='mel';for(let i=1;i<d*2;i++)st[a*2+i]='hold'});
    else for(let c=0;c<N;c++)if(at(list,c))st[c]='dot';
    h+=`<div class="lab">${n}</div>`+st.map((x,c)=>`<div class="c ${x} ${bar(c)}" data-r="${k}" data-c="${c}"></div>`).join('');
  });
  h+='<div class="lab b">拍</div>'+Array.from({length:N},(_,c)=>{const a=c/2,on=Math.abs(a/p.beat-Math.round(a/p.beat))<1e-6;return `<div class="c ${on?'bt':''} ${on&&Math.abs(a%p.bar)<1e-6?'big':''} ${bar(c)}" data-c="${c}"></div>`}).join('');
  const s=step();
  h+='<div class="lab b">叩く</div>'+Array.from({length:N},(_,c)=>{const a=c/2,on=Math.abs(a/s-Math.round(a/s))<1e-6;return `<div class="c ${on?'tg':''} ${on&&Math.abs(a%p.bar)<1e-6?'big':''} ${bar(c)}" data-c="${c}"></div>`}).join('');
  seq.innerHTML=h;
  cols=Array.from({length:N},(_,c)=>$$(`#seq .c[data-c="${c}"]`));P.col=-1;
  $('#pinfo').textContent=`${P.m}・${{beat:'拍ごと',sub:'細かく',bar:'小節の頭'}[P.u]}：${INFO[P.m][P.u]}`;
  chips();rows(0);
}
function rows(kk){keys().forEach(k=>{const on=layerOn(k,kk);$$(`#seq .c[data-r="${k}"]`).forEach(e=>e.classList.toggle('off',!on))})}
function banner(loop){
  const kk=loop-1;
  $('#pban').textContent=loop<0?'':loop===0?'カウントイン：数えるだけ。次の小節から黄色い丸の印で叩きます':P.mode==='free'?'黄色い丸の印のところで叩く':P.mode==='chal'?(kk%2?'無音中：拍を感じたまま叩き続ける！':'音あり：ここで拍をつかむ'):FADET[kk%6];
}
function chips(){
  $('#pchips').innerHTML=P.mode!=='free'?'':pat().rows.map(([k,n])=>`<label class="chip"><input type="checkbox" data-k="${k}" ${P.L[k]!==0?'checked':''}>${n}</label>`).join('')+`<label class="chip"><input type="checkbox" data-k="guide" ${P.L.guide?'checked':''}>拍のクリック音</label>`;
}
$('#pchips').addEventListener('change',e=>{const k=e.target.dataset.k;P.L[k]=e.target.checked?1:0;rows(0)});
const seg=(id,key,attr)=>$(id).addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;P[key]=b.dataset[attr];$$(id+' button').forEach(x=>x.setAttribute('aria-pressed',x===b));const was=pP.on;pP.stop();grid();banner(-1);if(was)pP.start()});
seg('#pmeter','m','m');seg('#punit','u','u');seg('#pmode','mode','m');
const pP=Player({
  bpm:()=>P.bpm,len:()=>pat().len,events,
  play(e,t,spb,loop){
    const kk=loop-1,s=loop>0&&silentAt(kk);
    if(e.k==='beat'){
      if(loop===0||(P.mode==='free'&&P.L.guide))click(t,e.first?1:.45);
      vis(t,()=>{if(!pP.on)return;nod.classList.toggle('ghost',s);nod.textContent=e.n;if(!s)bounce(nod,e.first?'big':'hit');if(loop===0)cdo('カウント',e.n,700,nod);else if(loop===1&&e.first)cdo('','叩こう！',800,nod)});
      return;
    }
    if(e.k==='tg'){if(loop>0){P.tg.push({t,s,used:false});if(P.tg.length>60)P.tg.shift()}return}
    if(loop===0||!layerOn(e.k,kk))return;
    switch(e.k){
      case 'hat':hat(t,e.v);break;case 'snare':snare(t);break;case 'kick':kick(t);break;
      case 'chord':e.p.forEach(f=>tone(t,hz(f),e.d*spb*.8,.06));break;
      case 'bass':tone(t,hz(e.p),e.d*spb*.95,.34,'sine');break;
      default:tone(t,hz(e.p),e.d*spb*.95,.2);
    }
  },
  frame(pos,loop){
    if(pos<0)return;
    const s=loop>0&&silentAt(loop-1),col=Math.floor(pos*2+1e-6)%cols.length,nc=s?-1:col;
    if(nc!==P.col){if(P.col>=0)cols[P.col].forEach(x=>x.classList.remove('now'));P.col=nc;if(nc>=0)cols[nc].forEach(x=>x.classList.add('now'))}
    if(loop!==P.loop){P.loop=loop;rows(loop>0?loop-1:0);banner(loop)}
  },
  state(on){
    $('#pplay').textContent=on?'■ 停止':'▶ 再生';
    if(on){P.combo=0;P.score=0;P.tg=[];show()}
    else{if(P.col>=0)cols[P.col]?.forEach(x=>x.classList.remove('now'));P.col=-1;P.loop=-2;nod.classList.remove('ghost');nod.textContent='▶';rows(0);banner(-1)}
  }
});
$('#pplay').onclick=()=>pP.on?pP.stop():pP.start();
nod.onclick=()=>pP.on?null:pP.start();
$('#pbpm').oninput=e=>{P.bpm=+e.target.value;$('#pbpmv').textContent=P.bpm};
function show(pop){
  $('#pscore').textContent=P.score;$('#pbest').textContent=P.best;
  const c=$('#pcombo');c.textContent=P.combo>=2?P.combo+' コンボ':'';if(pop&&P.combo>=2)bounce(c,'pop');
}
function tap(){
  if(!pP.on){$('#pv').textContent='—';$('#pvd').textContent='先に「再生」を押してください';return}
  if(P.loop<=0){$('#pv').textContent='数える時間';$('#pvd').textContent='カウントインの間は数えるだけ。次の小節から叩きます';return}
  const n=nowA();let b=null;for(const x of P.tg)if(!b||Math.abs(x.t-n)<Math.abs(b.t-n))b=x;
  if(!b)return;
  const spb=60/P.bpm,win=Math.min(180,step()*spb*1000*.45),d=(n-b.t)*1000,a=Math.abs(d),side=d<0?'早い':'遅い';
  let v,dd;
  if(b.used||a>=win){v='ミス';dd=b.used?'同じ印で2回叩きました':'印から離れすぎ（'+side+'）';P.combo=0}
  else{
    b.used=true;
    if(a<Math.min(50,win*.4)){v='パーフェクト';P.combo++;P.score+=100+P.combo*5;dd='ぴったり（'+Math.round(a)+'ミリ秒）'}
    else if(a<Math.min(100,win*.75)){v='グッド';P.combo++;P.score+=50+P.combo*2;dd='少し'+side+'（'+Math.round(a)+'ミリ秒）'}
    else{v='おしい';P.combo=0;P.score+=10;dd=side+'（'+Math.round(a)+'ミリ秒）。首の動きに合わせ直して'}
    const arr=b.s?P.off:P.on;arr.push(a);if(arr.length>12)arr.shift();
    P.taps.push([d,b.s]);if(P.taps.length>10)P.taps.shift();
  }
  if(P.combo>P.best){P.best=P.combo;ls('hk_pbest',P.best)}
  $('#pv').textContent=v;$('#pvd').textContent=(b.s?'【無音中】':'')+dd;
  const avg=x=>x.length?'±'+Math.round(x.reduce((p,q)=>p+q,0)/x.length)+'ms':'—';
  $('#pon').textContent=avg(P.on);$('#poff').textContent=avg(P.off);
  $('#ptrack').innerHTML=P.taps.map(([x,s])=>`<span class="${s?'s':''}" style="left:${50+Math.max(-200,Math.min(200,x))/4}%"></span>`).join('');
  show(true);
}
$('#ptap').addEventListener('pointerdown',e=>{e.preventDefault();tap()});
TAP.pulse=tap;
grid();banner(-1);show();
})();
