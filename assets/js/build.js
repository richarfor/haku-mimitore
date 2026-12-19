/* ④ 小節工場：聞いたリズムを音符ブロックで組み立てる */
(()=>{
if(!document.getElementById('build'))return;
const PAL=[
 {k:'w',n:'全音符',d:4},{k:'dh',n:'付点二分音符',d:3},{k:'h',n:'二分音符',d:2},{k:'dq',n:'付点四分音符',d:1.5},{k:'q',n:'四分音符',d:1},{k:'e',n:'八分音符',d:.5},{k:'s',n:'十六分音符',d:.25},
 {k:'rh',n:'二分休符',d:2,r:1},{k:'rq',n:'四分休符',d:1,r:1},{k:'re',n:'八分休符',d:.5,r:1},
 {k:'tri',n:'三連符（1拍に3つ）',d:1,tri:1,free:1}
];
const PK=Object.fromEntries(PAL.map(p=>[p.k,p]));
const MET={'2/4':{bl:2,step:1},'3/4':{bl:3,step:1},'4/4':{bl:4,step:1},'6/8':{bl:3,step:.5}};
const Q=[
 {m:'4/4',a:'q q q q',t:'四分音符だけ',h:'足踏みと同じ間隔で、音が4回。'},
 {m:'4/4',a:'h h',t:'長い音が2つ',h:'1つの音が2拍ずつのびます。'},
 {m:'4/4',a:'q q h',s:['step',4],t:'最後だけ長い',h:'最後の音は何拍分のびている？'},
 {m:'4/4',a:'q rq q q',t:'休みが1つ',h:'音が鳴らない拍があります。休符を使います。'},
 {m:'4/4',a:'e e q q q',t:'細かい音が入る',h:'1拍目だけ、音が2つ入っています。'},
 {m:'4/4',a:'q e e q q',s:['step',1],t:'ポップスの出だし',h:'細かい音が入るのは何拍目？'},
 {m:'2/4',a:'e e q',s:['march',1],t:'2拍子のマーチ',h:'2/4拍子。1小節は2拍です。'},
 {m:'3/4',a:'h q',s:['waltz',1],t:'3拍子のワルツ',h:'3/4拍子。1小節は3拍です。'},
 {m:'3/4',a:'dq e q',s:['waltz',3],t:'付点のリズム',h:'「ターッ・タ・ター」。長い音は1.5拍です。'},
 {m:'4/4',a:'q rq e e q',s:['rock',2],t:'ロックの休符',h:'休み・細かい音・普通の音が全部入っています。'},
 {m:'4/4',a:'e e e e q q',s:['edm',1],t:'EDMの連打',h:'前半は細かい音が続きます。いくつ？'},
 {m:'4/4',a:'rq e e h',s:['lofi',1],t:'休みから始まる',h:'1拍目には音がありません。'},
 {m:'4/4',a:'re e e q e q',s:['drive',1],t:'裏から入る',h:'最初の半拍は休み。真ん中の音は拍をまたぎます（第6章）。'},
 {m:'4/4',a:'rq e e q q',s:['reggae',1],t:'レゲエの出だし',h:'1拍目は休み。'},
 {m:'6/8',a:'q e q e',s:['boat',1],t:'6/8の「長・短」',h:'6/8拍子。八分音符6つ分を、3つずつ2組で数えます。'}
];
const parse=s=>s.split(' ').map(k=>({...PK[k]}));
let SV={};try{SV=JSON.parse(ls('hk_build2')||'{}')}catch(e){SV={}}
const B={mode:'q',qi:0,m:'4/4',bars:1,items:[],listened:false,wrong:0,bpm:84};
const bud=$('#bbud .mbic');
function say(t,m='smile'){$('#bsay').innerHTML=t;if(B.mood!==m){B.mood=m;bud.innerHTML=buddy(m)}bud.classList.remove('pop');void bud.offsetWidth;bud.classList.add('pop')}
const cap=()=>MET[B.m].bl*B.bars,used=()=>B.items.reduce((s,x)=>s+x.d,0),rem=()=>cap()-used();
const bn=x=>fmt(x)+'拍';

/* 小節の絵 */
function drawMeas(){
  const mt=MET[B.m],bl=mt.bl,C=cap();
  let h='';
  for(let i=0;i<B.bars;i++){
    let g='';for(let k=0;k<bl;k+=mt.step){const big=B.m==='6/8'?(k===0||k===1.5):true;g+=`<i class="${big?'bt':'bt sm'}" style="left:${k/bl*100}%"><span>${Math.round(k/mt.step)+1}</span></i>`;
      if(B.m!=='6/8')g+=`<i class="hb2" style="left:${(k+.5)/bl*100}%"></i>`}
    h+=`<div class="bbar">${g}</div>`;
  }
  /* ブロック */
  let pos=0,blk='';
  B.items.forEach((x,j)=>{
    let a=pos,rest=x.d;
    while(rest>1e-9){const barEnd=(Math.floor(a/bl+1e-9)+1)*bl,seg=Math.min(rest,barEnd-a),cont=rest-seg>1e-9,from=a>pos+1e-9;
      blk+=`<button class="bblk ${x.r?'rest':''} ${x.tri?'tri':''} ${from?'tied':''}" data-j="${j}" style="left:${a/C*100}%;width:calc(${seg/C*100}% - 3px)" title="押すと消せます">${!from?`<span class="g">${glyph(x.tri?'ee':x.k)}</span>`:''}<span class="l">${from?(x.r?'（休みの続き）':'（タイで続く）'):`${x.tri?'三連符':x.n.replace('音符','').replace('休符','休')}<small>${bn(x.d)}</small>`}</span>${cont&&!x.r?'<i class="tiearc"></i>':''}</button>`;
      a+=seg;rest-=seg}
    pos+=x.d;
  });
  const r=rem();
  if(r>1e-9)blk+=`<div class="bempty" style="left:${used()/C*100}%;width:${r/C*100}%"><span>あと ${bn(r)}</span></div>`;
  $('#bmeas').innerHTML=`<div class="bbars">${h}</div><div class="bblks">${blk}</div><i class="bph"></i>`;
  $('#bsum').innerHTML=Array.from({length:B.bars},(_,i)=>{const s=Math.max(0,Math.min(bl,used()-i*bl));return `<span class="${Math.abs(s-bl)<1e-9?'ok':''}">${B.bars>1?(i+1)+'小節目：':'長さの合計：'}${fmt(s)} / ${bl}拍</span>`}).join('');
  $$('#bpal button').forEach(b=>{const p=PAL[+b.dataset.i];b.classList.toggle('no',p.d>r+1e-9)});
  guide();
}
function palUI(){
  $('#bpal').innerHTML=PAL.map((p,i)=>(p.free&&B.mode==='q')||(B.m==='6/8'&&p.k==='w')?'':`<button data-i="${i}" class="${p.r?'rest':''} ${p.tri?'tri':''}"><span class="g">${glyph(p.tri?'ee':p.k)}</span><b>${p.n}</b><small>${p.tri?'1拍（⅓拍×3）':bn(p.d)}</small></button>`).join('');
}
$('#bpal').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const p=PAL[+b.dataset.i];
  if(p.d>rem()+1e-9){say(rem()<1e-9?'小節はもういっぱいだよ。「答え合わせ」か「▶ 自分のを聞く」を押してね。':`${p.n}（${bn(p.d)}）は入りきらないよ。空いているのは あと${bn(rem())}だよ。`,'oops');return}
  au();if(!p.r){const spb=60/(B.m==='6/8'?B.bpm*.75:B.bpm);if(p.tri)[0,1,2].forEach(j=>sound('organ',ac.currentTime+.01+j*spb/3,spb/3*.9,'C5',.15));else sound('organ',ac.currentTime+.01,p.d*spb*.95,'C5',.15)}
  B.items.push({...p});$('#bres').hidden=true;drawMeas()});
$('#bmeas').addEventListener('click',e=>{const b=e.target.closest('.bblk');if(!b)return;B.items.splice(+b.dataset.j,1);$('#bres').hidden=true;drawMeas();say('ブロックを消したよ。後ろのブロックは左に詰めたよ。','smile')});
$('#bundo').onclick=()=>{B.items.pop();$('#bres').hidden=true;drawMeas()};
$('#bclr').onclick=()=>{B.items=[];$('#bres').hidden=true;drawMeas()};
$('#bbpm').oninput=e=>{B.bpm=+e.target.value;$('#bbpmv').textContent=B.bpm};

/* 案内（いま何をすればいいか） */
function flow(i){$$('#bflow li').forEach(li=>li.classList.toggle('now',+li.dataset.i===i))}
function pulse(id){$$('#build .pulse').forEach(x=>x.classList.remove('pulse'));if(id)$(id).classList.add('pulse')}
function guide(){
  if(B.busy)return;
  if(B.mode==='f'){flow(-1);pulse(null);
    say(B.items.length?`あと${bn(rem())}。「▶ 自分のを聞く」で鳴らしてみよう。${B.bars>1?'小節線をまたぐ音は、自動で2つに分けてタイでつなぐよ。':''}`:'好きなブロックを押して小節を埋めてみよう。2小節にすると、小節線をまたぐ音がタイになる様子も見られるよ。','smile');return}
  const r=rem();
  if(!B.listened){flow(0);pulse('#blisten');say(B.qi===0?'はじめまして！ まず「▶ お題を聞く」を押してね。「1・2・3・4」とカウントした後に、リズムが2回流れるよ。':'「▶ お題を聞く」を押して、リズムを聞いてね。何回聞いてもいいよ。','smile')}
  else if(!B.items.length){flow(1);pulse('#bpal');say(B.qi===0?'聞こえた音は、どれも足踏み1回分（1拍）の長さだったね。1拍の音は「四分音符」。四分音符のブロックを押してみよう！':'最初の音は何拍分だった？ そのブロックを押してね。音がない所は休符を使うよ。','think')}
  else if(r>1e-9){flow(1);pulse(null);say(`いいね！ あと${bn(r)}。続きを置いてね。間違えたブロックは、押すと消せるよ。`,'smile')}
  else{flow(B.played?3:2);pulse(B.played?'#bcheck':'#bplay');say(B.played?'お題と同じに聞こえた？ よければ「答え合わせ」を押そう！':'小節がぴったり埋まったね！ まず「▶ 自分のを聞く」で、お題と同じに聞こえるか確かめよう。','happy')}
}

/* 鳴らす */
function evts(items,b0){const ev=[];let p=0;items.forEach(x=>{if(x.tri){for(let j=0;j<3;j++)ev.push({at:b0+p+j/3,d:1/3})}else if(!x.r)ev.push({at:b0+p,d:x.d});p+=x.d});return ev}
let PL=null;
function play(items,label,reps){
  au();stopAll();if(PL&&PL.on)PL.stop();
  const mt=MET[B.m],bl=mt.bl,L=cap(),ci=bl,len=ci+L*reps,ev=[];
  for(let k=0;k<len-1e-9;k+=mt.step){const inBar=((k-ci)%bl+bl)%bl;ev.push({at:k,c:1,v:k<ci?(k===0?1:.6):(Math.abs(inBar)<1e-9?.55:(B.m==='6/8'&&Math.abs(inBar-1.5)<1e-9)?.45:.3),cnt:k<ci})}
  for(let r=0;r<reps;r++)ev.push(...evts(items,ci+r*L));
  const spd=B.m==='6/8'?B.bpm*.75:B.bpm;
  B.busy=true;
  PL=Player({bpm:()=>spd,len:()=>len,once:true,events:()=>ev,
    play(e,t,spb){if(e.c){if(e.cnt||$('#bclick').checked)click(t,e.v)}else sound('organ',t,e.d*spb*.95,'C5',.17)},
    frame(pos){const ph=$('#bmeas .bph');if(!ph)return;
      if(pos<ci){ph.style.display='none';const n=Math.floor(pos/mt.step)+1;$('#bsay').innerHTML=`${label}<br><b class="bcount">${pos<0?'':n}</b>`;return}
      ph.style.display='block';ph.style.left=((pos-ci)%L)/L*100+'%';$('#bsay').innerHTML=`${label}<br><b class="bcount">♪</b>`},
    state(on){$('#blisten').textContent=on&&label.startsWith('お題')?'■ 止める':'▶ お題を聞く';$('#bplay').textContent=on&&!label.startsWith('お題')?'■ 止める':'▶ 自分のを聞く';
      if(!on){const ph=$('#bmeas .bph');if(ph)ph.style.display='none';B.busy=false;guide()}}});
  PL.start();
}
$('#blisten').onclick=()=>{if(PL&&PL.on){PL.stop();return}B.listened=true;play(parse(Q[B.qi].a),'お題を聞いてね。カウントの後にリズムが2回。',2)};
$('#bplay').onclick=()=>{if(PL&&PL.on){PL.stop();return}if(!B.items.length){say('まだブロックがないよ。先にブロックを置いてね。','oops');return}B.played=true;play(B.items,'あなたが作ったリズムだよ。',B.mode==='f'?4:2)};

/* 答え合わせ */
const norm=items=>{const o=[];items.forEach(x=>{if(x.tri){for(let j=0;j<3;j++)o.push([1/3,0])}else if(x.r&&o.length&&o[o.length-1][1])o[o.length-1][0]+=x.d;else o.push([x.d,x.r?1:0])});return o.map(([d,r])=>fmt(d)+(r?'r':''))};
function onsets(items){const s=[];let p=0;items.forEach(x=>{if(!x.r)s.push(+p.toFixed(3));p+=x.d});return s}
$('#bcheck').onclick=()=>{
  const q=Q[B.qi],r=rem();
  if(B.mode==='f'){say('自由モードには答えがないよ。いろいろ並べて鳴らしてみてね！','smile');return}
  if(r>1e-9){say(`まだ小節が埋まっていないよ。あと${bn(r)}。音がない所は休符で埋めてね。`,'oops');return}
  const ans=parse(q.a),ok=norm(ans).join()===norm(B.items).join();
  $('#bres').hidden=false;$('#bextra').innerHTML='';setTimeout(()=>$('#bres').scrollIntoView({behavior:'smooth',block:'nearest'}),30);
  if(ok){
    $('#bv').textContent='正解！';SV[B.qi]=1;ls('hk_build2',JSON.stringify(SV));qUI(true);
    const s=q.s?SONGS[q.s[0]]:null;
    $('#bvd').textContent=s?`このリズムは「${s.t}」（${s.g}）の${q.s[1]}小節目のメロディだよ。曲で聞いてみよう！`:'次のお題に進もう。';
    if(s)$('#bextra').innerHTML=`<button class="btn" id="bsong">▶ 「${s.t}」${q.s[1]}小節目を聞く</button>`;
    $('#bextra').insertAdjacentHTML('beforeend',B.qi<Q.length-1?'<button class="btn alt" id="bgo">次のお題へ ▶</button>':'');
    say(B.qi===Q.length-1?'全部のお題をクリア！ すごい！ 自由モードでも遊んでみてね。':'やったね！ 正解！','happy');pulse(s?'#bsong':'#bgo');
  }else{
    B.wrong++;$('#bv').textContent='ざんねん、どこかが違うよ';
    const a=onsets(ans),m=onsets(B.items),st=MET[B.m].step;let p=null;
    const all=[...new Set([...a,...m])].sort((x,y)=>x-y);for(const t of all)if(a.includes(t)!==m.includes(t)){p=t;break}
    const where=p==null?'音が鳴り始める場所は合っているけど、音と休符の使い方':`${Math.floor(p/st+1e-9)+1}${B.m==='6/8'?'つ目の八分音符':'拍目'}のあたり`;
    $('#bvd').textContent=`${where}が違うみたい。もう一度お題を聞いて、そこだけ注意して聞いてみよう。`;
    $('#bextra').innerHTML=B.wrong>=2?'<button class="btn alt" id="bans">答えを見る</button>':'';
    say(`おしい！ ${where}をもう一度聞いてみて。`,'oops');
  }
};
$('#bextra').addEventListener('click',e=>{
  if(e.target.id==='bsong'){const q=Q[B.qi],v=songVariant(q.s[0],{from:q.s[1],to:q.s[1]}),s=SONGS[q.s[0]];au();stopAll();
    const ev=[];v.lanes.forEach(l=>l.notes.forEach(n=>ev.push({type:l.type,at:n[0],d:n[1],p:n[2],v:n[3]})));
    const P=Player({bpm:()=>s.bpm,len:()=>v.len*3,once:true,events:()=>[0,1,2].flatMap(r=>ev.map(x=>({...x,at:x.at+r*v.len}))),play(e,t,spb){sound(e.type,t,e.d*spb,e.p,e.v)}});P.start();
    say(`「${s.t}」の${q.s[1]}小節目を3回鳴らすよ。メロディが、さっき組み立てたリズムになっているね！`,'happy')}
  if(e.target.id==='bgo'){B.qi++;newQ()}
  if(e.target.id==='bans'){B.items=parse(Q[B.qi].a);drawMeas();say('これが答えだよ。「▶ 自分のを聞く」で、お題と同じか確かめてみてね。','think')}
});

/* お題・モードの切り替え */
function qUI(){const q=Q[B.qi];$('#bqno').textContent=`お題 ${B.qi+1} / ${Q.length}　${SV[B.qi]?'★クリア':''}`;$('#bqinfo').innerHTML=`<b>${q.t}</b>（${q.m}拍子・1小節）　ヒント：${q.h}`;$('#bprev').disabled=B.qi===0;$('#bnext').disabled=B.qi===Q.length-1}
function newQ(){if(PL&&PL.on)PL.stop();const q=Q[B.qi];B.m=q.m;B.bars=1;B.items=[];B.listened=false;B.played=false;B.wrong=0;$('#bres').hidden=true;qUI();palUI();drawMeas()}
$('#bprev').onclick=()=>{if(B.qi>0){B.qi--;newQ()}};$('#bnext').onclick=()=>{if(B.qi<Q.length-1){B.qi++;newQ()}};
$('#bmeter').innerHTML=Object.keys(MET).map(m=>`<button data-m="${m}" aria-pressed="${m==='4/4'}">${m}</button>`).join('');
$('#bmeter').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;B.m=b.dataset.m;B.items=[];$$('#bmeter button').forEach(x=>x.setAttribute('aria-pressed',x===b));palUI();drawMeas()});
$('#bbars').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;B.bars=+b.dataset.b;B.items=[];$$('#bbars button').forEach(x=>x.setAttribute('aria-pressed',x===b));drawMeas()});
$('#bmode').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;B.mode=b.dataset.m;$$('#bmode button').forEach(x=>x.setAttribute('aria-pressed',x===b));
  const q=B.mode==='q';$('#bqhead').hidden=!q;$('#bfhead').hidden=q;$('#bhow').hidden=!q;$('#blisten').hidden=!q;$('#bcheck').hidden=!q;$('#bres').hidden=true;
  if(q){B.qi=Math.min(B.qi,Q.length-1);newQ()}else{if(PL&&PL.on)PL.stop();B.m=$('#bmeter [aria-pressed=true]').dataset.m;B.bars=+$('#bbars [aria-pressed=true]').dataset.b;B.items=[];palUI();drawMeas()}});
B.qi=Math.max(0,Q.findIndex((_,i)=>!SV[i]));if(B.qi<0)B.qi=0;
newQ();
})();
