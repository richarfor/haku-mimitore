/* ③ リズムまねっこ */
(()=>{
if(!document.getElementById('copy'))return;
const T3=1/3;
const STG=[
 ['四分音符×4','1拍に1つ。拍とぴったり重ねます。',[[0,1],[1,1],[2,1],[3,1]]],
 ['二分音符','2拍ずつ伸ばします。2拍目と4拍目では叩きません。',[[0,2],[2,2]]],
 ['四分と二分','最後の音だけ2拍伸ばします。',[[0,1],[1,1],[2,2]]],
 ['休符あり','2拍目は休み。叩かなくても拍は進んでいます。',[[0,1],[2,1],[3,1]]],
 ['八分音符が入る','1拍目だけを2つに割ります。',[[0,.5],[.5,.5],[1,1],[2,1],[3,1]]],
 ['八分あちこち','2拍目と4拍目を2つに割ります。',[[0,1],[1,.5],[1.5,.5],[2,1],[3,.5],[3.5,.5]]],
 ['付点四分','ターン・タ。1.5拍伸ばして、2拍目の裏で1つ。',[[0,1.5],[1.5,.5],[2,2]]],
 ['裏から入る','拍の頭では叩かず、裏拍で叩くところがあります。',[[.5,.5],[1,1],[2.5,.5],[3,1]]],
 ['拍をまたぐ','タ・ター・タ。真ん中の音が2拍目の始まりをこえてのびます。',[[0,.5],[.5,1],[1.5,.5],[2,1],[3,1]]],
 ['3＋3＋2','八分音符3つ分・3つ分・2つ分。2つ目が3拍目をまたぎます。',[[0,1.5],[1.5,1.5],[3,1]]],
 ['十六分音符','3拍目を4つに割ります（タカタカ）。',[[0,1],[1,1],[2,.25],[2.25,.25],[2.5,.25],[2.75,.25],[3,1]]],
 ['三連符','1拍目と3拍目を3つに割ります（タタタを均等に）。',[[0,T3],[T3,T3],[2*T3,T3],[1,1],[2,T3],[2+T3,T3],[2+2*T3,T3],[3,1]]]
];
const NM=d=>({4:'全音符',3:'付点二分',2:'二分',1.5:'付点四分',1:'四分',.75:'付点八分',.5:'八分',.25:'十六分'})[+d.toFixed(2)]||'三連符';
let CS=[];try{CS=JSON.parse(ls('hk_copy')||'[]')}catch(e){CS=[]}
const CP={i:0,bpm:76,taps:[],res:null};
const unlocked=i=>i===0||(CS[i-1]||0)>=1;
function stagesUI(){$('#cstages').innerHTML=STG.map((s,i)=>`<button data-i="${i}" aria-pressed="${i===CP.i}" class="${unlocked(i)?'':'lock'}"><b>${i+1}. ${s[0]}</b><small>${'★'.repeat(CS[i]||0)}${'☆'.repeat(3-(CS[i]||0))}</small></button>`).join('')}
const laneBg=`background-image:linear-gradient(to right,var(--gb) 2px,transparent 2px),linear-gradient(to right,var(--gs) 1px,transparent 1px);background-size:25% 100%,12.5% 100%`;
function stageUI(){
  const [n,h,notes]=STG[CP.i];
  $('#cname').textContent=`ステージ${CP.i+1}：${n}`;$('#chint').textContent=h;
  let pos=0;const seq=[];notes.forEach(([a,d])=>{if(a-pos>.01)seq.push('休み');seq.push(NM(d));pos=a+d});if(4-pos>.01)seq.push('休み');
  $('#cnotes').textContent='並び：'+seq.join('・');
  $('#clnum').innerHTML=Array.from({length:8},(_,i)=>`<span style="left:${i*12.5}%">${i%2?'と':i/2+1}</span>`).join('');
  $('#ctarget').style.cssText=laneBg;$('#cmine').style.cssText=laneBg;
  $('#ctarget').innerHTML=notes.map(([a,d],j)=>`<b class="nb t-tone" data-j="${j}" style="left:${a/4*100}%;width:calc(${d/4*100}% - 2px)">${d<.4?'':NM(d)}</b>`).join('')+'<i class="rph"></i>';
  $('#cmine').innerHTML='<i class="rph"></i>';
  $('#cphase').textContent='';$('#cphase').className='phase';$('#cstars').textContent='';$('#cres').textContent='';
}
stagesUI();stageUI();
$('#cstages').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.i;if(!unlocked(i)){$('#cres').textContent='前のステージで星を1つ取ると開きます。';return}cP.stop();CP.i=i;stagesUI();stageUI()});
$('#cbpm').oninput=e=>{CP.bpm=+e.target.value;$('#cbpmv').textContent=CP.bpm};
const cP=Player({
  bpm:()=>CP.bpm,len:()=>12,once:true,
  events:()=>[...Array.from({length:12},(_,i)=>({at:i,ty:'c',v:i%4===0?1:.4})),...STG[CP.i][2].map(([a,d],j)=>({at:4+a,ty:'n',d,j}))],
  play(e,t,spb){
    if(e.ty==='c')click(t,e.v);
    else{tone(t,hz('E5'),Math.max(.08,e.d*spb*.9),.28);vis(t,()=>flash($(`#ctarget [data-j="${e.j}"]`)))}
  },
  frame(pos,loop,b){
    if(b<0)return;
    const ph=$('#cphase');
    if(b<4){ph.textContent='準備 '+(4-Math.floor(b));ph.className='phase'}
    else if(b<8){ph.textContent='聞く';ph.className='phase'}
    else{ph.textContent='あなたの番！';ph.className='phase you'}
    const t=$('#ctarget .rph'),m=$('#cmine .rph');
    if(b>=4&&b<8){t.style.display='block';t.style.left=(b-4)/4*100+'%';m.style.display='none'}
    else if(b>=8){m.style.display='block';m.style.left=Math.min(100,(b-8)/4*100)+'%';t.style.display='none'}
  },
  state(on,done){
    $('#cgo').textContent=on?'■ やめる':'▶ スタート';
    $$('#copy .rph').forEach(x=>x.style.display='none');
    if(on){CP.taps=[];$('#cmine').innerHTML='<i class="rph"></i>';$('#cstars').textContent='';$('#cres').textContent=''}
    else if(done)judge();else{$('#cphase').textContent='';}
  }
});
$('#cgo').onclick=()=>cP.on?cP.stop():cP.start();
function cTap(){
  if(!cP.on){$('#cres').textContent='「スタート」を押して、「あなたの番！」の間にタップします。';return}
  const b=cP.beatNow();if(b<7.6)return;
  const x=b-8;CP.taps.push(x);
  $('#cmine').insertAdjacentHTML('beforeend',`<i class="tick" style="left:${Math.max(0,Math.min(100,x/4*100))}%"></i>`);
}
$('#ctap').addEventListener('pointerdown',e=>{e.preventDefault();cTap()});
function judge(){
  const notes=STG[CP.i][2],spb=60/CP.bpm;
  let gap=1;for(let j=1;j<notes.length;j++)gap=Math.min(gap,notes[j][0]-notes[j-1][0]);
  const tol=Math.min(.22,gap*.45),used=new Set(),errs=[];
  notes.forEach(([a])=>{let bi=-1;CP.taps.forEach((x,k)=>{if(used.has(k))return;if(Math.abs(x-a)<=tol&&(bi<0||Math.abs(x-a)<Math.abs(CP.taps[bi]-a)))bi=k});if(bi>=0){used.add(bi);errs.push(Math.abs(CP.taps[bi]-a)*spb*1000)}});
  const h=errs.length,n=notes.length,x=CP.taps.length-used.size,avg=h?Math.round(errs.reduce((p,q)=>p+q,0)/h):0;
  let s=0;if(h===n&&x===0&&avg<70)s=3;else if(h===n&&x<=1)s=2;else if(h/n>=.6)s=1;
  if(s>(CS[CP.i]||0)){CS[CP.i]=s;ls('hk_copy',JSON.stringify(CS))}
  $('#cmine').innerHTML=CP.taps.map((t,k)=>`<i class="tick ${used.has(k)?'':'bad'}" style="left:${Math.max(0,Math.min(100,t/4*100))}%"></i>`).join('')+'<i class="rph"></i>';
  $('#cphase').textContent=s===3?'かんぺき！':s===2?'クリア！':s===1?'あと少し':'もう一回';$('#cphase').className='phase';
  $('#cstars').textContent='★'.repeat(s)+'☆'.repeat(3-s);
  $('#cres').textContent=`合った音 ${h}/${n}・余分なタップ ${x}${h?'・平均のずれ '+avg+'ミリ秒':''}`+(s===0?'。お手本のブロックの位置と、あなたのタップの線を見比べてみてください。':'');
  stagesUI();
}

TAP.copy=cTap;
})();
