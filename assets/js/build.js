/* ④ 小節工場 */
(()=>{
if(!document.getElementById('build'))return;
const MT={'2/4':{len:2,pul:[[0,1],[1,.4]]},'3/4':{len:3,pul:[[0,1],[1,.4],[2,.4]]},'4/4':{len:4,pul:[[0,1],[1,.35],[2,.65],[3,.35]]},'6/8':{len:3,e:1,pul:[[0,1],[.5,.3],[1,.3],[1.5,.7],[2,.3],[2.5,.3]]}};
const NT={s16:['十六分音符','十六分',.25],de8:['付点八分音符','付点八分',.75],e8:['八分音符','八分',.5],q:['四分音符','四分',1],dq:['付点四分音符','付点四分',1.5],h:['二分音符','二分',2],dh:['付点二分音符','付点二分',3],w:['全音符','全音符',4],tri:['三連符（3つで1拍）','3連',1,'tri'],r8:['八分休符','休み',.5,'rest'],r4:['四分休符','休み',1,'rest'],r2:['二分休符','休み',2,'rest']};
const PRE={'2/4':[['四分×2',['q','q']],['八分×4',['e8','e8','e8','e8']],['付点リズム',['dq','e8']],['十六分',['s16','s16','s16','s16','q']]],
 '3/4':[['音3つ',['q','q','q']],['伸ばす＋1つ',['h','q']],['細かく',['e8','e8','q','q']],['ずっと伸ばす',['dh']],['休みあり',['q','r4','q']],['三連符',['tri','q','q']]],
 '4/4':[['音4つ',['q','q','q','q']],['タ・ター・タ',['e8','q','e8','q','q']],['同じ音をタイで書く',['e8','e8~','e8','e8','q','q']],['3＋3＋2',['dq','dq','q']],['十六分',['s16','s16','e8','q','h']],['小節線をタイでまたぐ',['h','q','q~','q','q','h'],2]],
 '6/8':[['八分×6',['e8','e8','e8','e8','e8','e8']],['付点四分×2',['dq','dq']],['ター・タ×2',['q','e8','q','e8']],['全部伸ばす',['dh']],['2小節',['dq','e8','e8','e8','dh'],2]]};
const B={m:'3/4',bars:1,items:[{k:'q'},{k:'q'},{k:'q'}],bpm:80,click:true,onsets:[],pos:[],li:-1};
const EPS=1e-6,len=()=>MT[B.m].len,cap=()=>len()*B.bars,dur=it=>NT[it.k][2],kind=it=>NT[it.k][3]||'note';
const used=()=>B.items.reduce((a,it)=>a+dur(it),0);
$('#bmeter').innerHTML=Object.keys(MT).map(m=>`<button data-m="${m}" aria-pressed="${m===B.m}">${m}</button>`).join('');
$('#bpal').innerHTML=Object.entries(NT).map(([k,[n,,l,c]])=>`<button data-k="${k}" class="${c||''}"><b>${n}</b><span style="width:${l/4*100}%"></span><small class="small">${fmt(l)}${c==='rest'?'（音を出さない）':''}</small></button>`).join('');
function remTxt(r){if(Math.abs(r)<EPS)return '0（ぴったり）';return fmt(r)+(Math.abs(r*2-Math.round(r*2))<EPS?`（八分音符${Math.round(r*2)}個分）`:'')}
function renderB(){
  const C=cap(),L=len(),e=MT[B.m].e;let p=0,h='';B.pos=[];
  for(let x=.5;x<C-EPS;x+=.5){const bar=Math.abs(x/L-Math.round(x/L))<EPS;if(bar)continue;const strong=e?Math.abs(x%1.5)<EPS:Math.abs(x%1)<EPS;h+=strong?`<i class="bl" style="left:${x/C*100}%"></i>`:`<i class="hl" style="left:${x/C*100}%"></i>`}
  for(let b=1;b<B.bars;b++)h+=`<i class="bb" style="left:${b*L/C*100}%"></i>`;
  B.items.forEach((it,i)=>{
    const d=dur(it),c=kind(it),prev=B.items[i-1],tiedIn=prev&&prev.tie&&kind(prev)==='note'&&c==='note';B.pos.push(p);
    h+=`<div class="blk ${c==='rest'?'r':c==='tri'?'tri':'n'} ${tiedIn?'tied':''}" data-i="${i}" title="${NT[it.k][0]}" style="left:calc(${p/C*100}% + 2px);width:calc(${d/C*100}% - 4px)">${NT[it.k][1]}<span style="font-size:11px;opacity:.85">${fmt(d)}</span></div>`;
    if(it.tie)h+=`<i class="tiemk" style="left:${(p+d)/C*100}%"></i>`;
    p+=d;
  });
  if(p<C-EPS)h+=`<div class="empty" style="left:calc(${p/C*100}% + 2px);width:calc(${(C-p)/C*100}% - 4px)">空き</div>`;
  h+='<div class="ph" id="bph"></div>';
  $('#bbar').innerHTML=h;
  const n=e?6*B.bars:C;
  $('#bbeats').style.gridTemplateColumns=`repeat(${n},minmax(0,1fr))`;
  $('#bbeats').innerHTML=Array.from({length:n},(_,i)=>{const k=e?i%6:i%L;return `<div class="${k===0||(e&&k===3)?'st':''}">${k+1}</div>`}).join('');
  const rem=C-p;$('#brem').textContent=remTxt(rem);
  let att=0;B.items.forEach((it,i)=>{const c=kind(it),pr=B.items[i-1];if(c==='tri')att+=3;else if(c==='note'&&!(pr&&pr.tie&&kind(pr)==='note'))att++});
  $('#bsn').textContent=att;$('#bbn').textContent=e?`大きな拍${2*B.bars}（細かく${6*B.bars}）`:C;
  const sums=Array(B.bars).fill(0);B.items.forEach((it,i)=>sums[Math.floor(B.pos[i]/L+EPS)]+=dur(it));
  $('#bqa').innerHTML=sums.map((s,i)=>`<span class="${Math.abs(s-L)<EPS?'ok':''}">${i+1}小節目の合計：${fmt(s)} / ${L}${Math.abs(s-L)<EPS?' 合格':''}</span>`).join('');
  const bl=Math.min(C-p,(Math.floor(p/L+EPS)+1)*L-p);
  $$('#bpal button').forEach(b=>b.classList.toggle('no',NT[b.dataset.k][2]>bl+EPS));
  $('#bpre').innerHTML=PRE[B.m].map(([nm,,bs],i)=>`<button class="btn alt" data-p="${i}">${nm}${bs===2?'（2小節）':''}</button>`).join('');
  $('#btie').disabled=!(B.items.length&&kind(B.items[B.items.length-1])==='note');
}
function msg(m,ok){const e=$('#berr');e.textContent=m;e.className='err'+(ok?' ok':'');if(!ok){void e.offsetWidth;e.classList.add('shake')}}
$('#bpal').addEventListener('click',ev=>{
  const b=ev.target.closest('button');if(!b)return;
  const k=b.dataset.k,d=NT[k][2],p=used(),C=cap(),L=len();
  if(p+d>C+EPS){msg(C-p<EPS?`小節はもういっぱいです（合計がちょうど${C}）。`:`入りません。残りは${remTxt(C-p)}だけです。`);return}
  const toBar=(Math.floor(p/L+EPS)+1)*L-p;
  if(d>toBar+EPS){msg(`このままだと小節線をまたぎます。小節線までは残り${remTxt(toBar)}。1つの音符は1つの小節の中にしか書けないので、ここを埋めてから、次の小節の音とタイでつなぎます。`);return}
  const last=B.items[B.items.length-1],nk=NT[k][3];
  let note='';if(last&&last.tie&&nk){last.tie=false;note='（休符や三連符とはタイでつなげないので、タイを外しました）'}
  B.items.push({k});
  const r=C-used();msg(r<EPS?'ぴったりうまりました。長さの合計が合っています！再生してみてください。'+note:note,r<EPS);renderB();
});
$('#btie').onclick=()=>{const last=B.items[B.items.length-1];if(!last||kind(last)!=='note')return;last.tie=!last.tie;msg(last.tie?'タイをつけました。次に入れる音符と1つの長い音になります（同じ音を伸ばすだけで、新しく鳴らしません）。':'タイを外しました。',true);renderB()};
$('#bundo').onclick=()=>{B.items.pop();msg('');renderB()};
$('#bclr').onclick=()=>{B.items=[];msg('');renderB()};
$('#bpre').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const [,arr,bs]=PRE[B.m][+b.dataset.p];bP.stop();B.bars=bs||1;$$('#bbars button').forEach(x=>x.setAttribute('aria-pressed',+x.dataset.b===B.bars));B.items=arr.map(s=>({k:s.replace('~',''),tie:s.endsWith('~')}));msg('');renderB()});
$('#bmeter').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;bP.stop();B.m=b.dataset.m;B.items=[];$$('#bmeter button').forEach(x=>x.setAttribute('aria-pressed',x===b));msg('');renderB()});
$('#bbars').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;bP.stop();B.bars=+b.dataset.b;$$('#bbars button').forEach(x=>x.setAttribute('aria-pressed',x===b));if(used()>cap()+EPS)B.items=[];msg('');renderB()});
$('#bclick').onchange=e=>B.click=e.target.checked;
$('#bbpm').oninput=e=>{B.bpm=+e.target.value;$('#bbpmv').textContent=B.bpm};
function bEvents(){
  const ev=[],L=len();
  if(B.click)for(let b=0;b<B.bars;b++)MT[B.m].pul.forEach(([a,v])=>ev.push({at:b*L+a,ty:'c',v}));
  let p=0;
  B.items.forEach((it,i)=>{
    const c=kind(it),pr=B.items[i-1];
    if(c==='tri')for(let j=0;j<3;j++)ev.push({at:p+j/3,ty:'n',d:1/3,i});
    else if(c==='note'&&!(pr&&pr.tie&&kind(pr)==='note')){let d=dur(it),j=i;while(B.items[j].tie&&B.items[j+1]&&kind(B.items[j+1])==='note'){j++;d+=dur(B.items[j])}ev.push({at:p,ty:'n',d,i})}
    p+=dur(it);
  });
  return ev;
}
const bP=Player({
  bpm:()=>B.bpm,len:cap,events:bEvents,
  play(e,t,spb){
    if(e.ty==='c'){click(t,e.v);return}
    tone(t,hz('E5'),e.d*spb*.92,.26);B.onsets.push(t);if(B.onsets.length>40)B.onsets.shift();
    vis(t,()=>flash($(`#bbar .blk[data-i="${e.i}"]`)));
  },
  frame(pos){
    if(pos<0)return;
    const ph=$('#bph');if(ph){ph.style.display='block';ph.style.left=pos/cap()*100+'%'}
    const u=MT[B.m].e?.5:1,i=Math.floor(pos/u);
    if(i!==B.li){B.li=i;$$('#bbeats div').forEach((d,j)=>d.classList.toggle('lit',j===i))}
  },
  state(on){$('#bplay').textContent=on?'■ 停止':'▶ 再生';if(!on){B.li=-1;$$('#bbeats div').forEach(d=>d.classList.remove('lit'));const ph=$('#bph');if(ph)ph.style.display='none'}}
});
$('#bplay').onclick=()=>bP.on?bP.stop():bP.start();
function bTap(){
  if(!bP.on){$('#bv').textContent='—';$('#bvd').textContent='先に「再生」を押してください';return}
  const n=nowA();let b=null;for(const x of B.onsets)if(b===null||Math.abs(x-n)<Math.abs(b-n))b=x;
  if(b===null||Math.abs(b-n)>.3){$('#bv').textContent='音がない所';$('#bvd').textContent='ここでは新しい音が始まっていません。拍は進んでいても、音は伸びているか休みです。';return}
  const d=(n-b)*1000,a=Math.abs(d);
  $('#bv').textContent=a<50?'ジャスト！':a<100?'おしい':'ずれてる';$('#bvd').textContent=a<50?'音の始まりにぴったり':(d<0?'早い':'遅い')+'（'+Math.round(a)+'ミリ秒）';
}
$('#btap').addEventListener('pointerdown',e=>{e.preventDefault();bTap()});
renderB();

TAP.build=bTap;
})();
