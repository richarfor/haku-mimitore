/* 音程編の共通部品：ピアノ風の音・調・和音・鍵盤・移動ドの階段 */
const DEG=['ド','レ','ミ','ファ','ソ','ラ','シ','ド'];
const STEPS=[0,2,4,5,7,9,11,12];
const LET=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];
const KEYN=['C','D♭','D','E♭','E','F','F♯','G','A♭','A','B♭','B'];
const STABLE=[1,0,1,0,1,0,0,1];
const mf=m=>440*2**((m-69)/12);
const FLT=['C','D♭','D','E♭','E','F','G♭','G','A♭','A','B♭','B'];
const nameOf=(m,t)=>{const pc=((m%12)+12)%12,fl=t!=null&&[1,3,5,8,10].includes(((t%12)+12)%12);return (fl?FLT:LET)[pc]+(Math.floor(m/12)-1)};
const pcName=(m,t)=>nameOf(m,t).replace(/-?\d+$/,'');
const RES={0:[0],1:[1,0],2:[2,1,0],3:[3,2,1,0],4:[4,5,6,7],5:[5,6,7],6:[6,7],7:[7]};
const randKey=()=>57+Math.floor(Math.random()*12);
const dm=(t,d)=>t+STEPS[d];
let seqBus=null,seqTimers=[];
function stopSeq(){if(seqBus){try{seqBus.disconnect()}catch(e){}seqBus=null}seqTimers.forEach(clearTimeout);seqTimers=[]}
function piano(t,f,dur,v,dest){
  const g=ac.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.008);
  g.gain.exponentialRampToValueAtTime(v*.35,t+.3);g.gain.exponentialRampToValueAtTime(.0001,t+Math.max(.35,dur));
  const a=ac.createOscillator(),b=ac.createOscillator(),gb=ac.createGain();a.type='triangle';b.type='sine';a.frequency.value=f;b.frequency.value=f*2;gb.gain.value=.22;
  a.connect(g);b.connect(gb);gb.connect(g);g.connect(dest||master);a.start(t);b.start(t);a.stop(t+dur+.05);b.stop(t+dur+.05);
}
/* items: {t:秒, m:MIDI番号 または ms:[...], d:秒, v, cb} */
function playSeq(items,onEnd){
  au();stopAll();
  const bus=ac.createGain();bus.connect(master);seqBus=bus;
  const t0=ac.currentTime+.08,lat=(ac.outputLatency||0);let end=0;
  items.forEach(it=>{
    (it.ms||[it.m]).forEach(m=>piano(t0+it.t,mf(m),it.d,it.v??(it.ms?.11:.3),bus));
    end=Math.max(end,it.t+it.d);
    if(it.cb)seqTimers.push(setTimeout(it.cb,(it.t+lat)*1000+80));
  });
  if(onEnd)seqTimers.push(setTimeout(onEnd,(end+lat)*1000+120));
  return end;
}
/* 調をはっきりさせる和音の流れ（I → IV → V → I） */
function cadence(t,at=0,len=.55){
  const C=[[t-12,t,t+4,t+7],[t-7,t,t+5,t+9],[t-5,t-1,t+2,t+7],[t-12,t,t+4,t+7]];
  return C.map((ms,i)=>({t:at+i*(len+.08),ms,d:len,v:i===3?.12:.1}));
}
const cadLen=(len=.55)=>4*(len+.08);
/* 基準の聞かせ方（初心者向け）：ドだけを長く → 音階で上って → もう一度ド */
function refScale(t,at=0){const it=[{t:at,m:t,d:1,v:.3}];STEPS.forEach((s,i)=>it.push({t:at+1.15+i*.3,m:t+s,d:.28,v:.24}));it.push({t:at+1.15+8*.3+.1,m:t,d:.9,v:.3});return it}
const refLen=()=>1.15+8*.3+1.1;

/* 移動ドの階段（下がド、上がド） */
function Ladder(el,o={}){
  el.classList.add('ladder');
  const top=o.top??7;
  el.innerHTML=Array.from({length:top+1},(_,i)=>top-i).map(d=>`<button data-d="${d}" class="${STABLE[d]?'stb':''}"><b>${DEG[d]}${d===7?'<small>（上）</small>':''}</b><span class="abs"></span></button>`).join('');
  const L={
    el,
    allow(list){el.querySelectorAll('button').forEach(b=>b.disabled=list?!list.includes(+b.dataset.d):false)},
    names(t,show){el.querySelectorAll('button').forEach(b=>b.querySelector('.abs').textContent=show?pcName(dm(t,+b.dataset.d),t):'')},
    mark(d,cls,on=true){const b=el.querySelector(`[data-d="${d}"]`);if(b)b.classList.toggle(cls,on)},
    clear(...cls){el.querySelectorAll('button').forEach(b=>b.classList.remove(...(cls.length?cls:['ok','ng','lit','pick'])))},
    flash(d){const b=el.querySelector(`[data-d="${d}"]`);if(b){b.classList.remove('lit');void b.offsetWidth;b.classList.add('lit');setTimeout(()=>b.classList.remove('lit'),380)}},
    onPick(fn){el.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&!b.disabled)fn(+b.dataset.d,b)})}
  };
  return L;
}

/* 教本：2オクターブの鍵盤。ドの位置（調）を選ぶと、移動ドの読み方が変わる */
function Keys(el,cfg={}){
  el.classList.add('keysdemo');
  const st={k:cfg.key??0,lo:60};
  el.innerHTML=`<div class="row"><span class="small">ドの位置（調）</span><div class="seg kk">${KEYN.map((n,i)=>`<button data-k="${i}" aria-pressed="${i===st.k}">${n}</button>`).join('')}</div></div>
  <div class="kb"></div><div class="row" style="margin-top:10px"><button class="btn kscale">▶ この調の音階（ド〜ド）</button>${cfg.chrom?'<button class="btn alt kchrom">▶ 12の半音を全部</button>':''}</div><p class="kinfo">鍵盤を押すと音が鳴り、名前が表示されます。</p>`;
  const kb=el.querySelector('.kb');
  function draw(){
    const W=[],B=[];
    for(let m=st.lo;m<st.lo+24;m++){const pc=m%12,black=[1,3,6,8,10].includes(pc),rel=((m-st.lo-st.k)%12+12)%12,di=STEPS.indexOf(rel);(black?B:W).push({m,di,wi:W.length})}
    const ww=100/W.length;
    kb.innerHTML=W.map(k=>`<button class="w ${k.di>=0?'in':''}" data-m="${k.m}" style="left:${k.wi*ww}%;width:${ww}%"><span>${k.di>=0?DEG[k.di]:''}</span><small>${pcName(k.m,st.lo+st.k)}</small></button>`).join('')+
      B.map(k=>`<button class="b ${k.di>=0?'in':''}" data-m="${k.m}" style="left:${k.wi*ww-ww*.3}%;width:${ww*.6}%"><span>${k.di>=0?DEG[k.di]:''}</span></button>`).join('');
  }
  const tonic=()=>st.lo+st.k;
  function hit(m){const b=kb.querySelector(`[data-m="${m}"]`);if(b){b.classList.remove('hit');void b.offsetWidth;b.classList.add('hit')}}
  kb.addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(!b)return;e.preventDefault();const m=+b.dataset.m;playSeq([{t:0,m,d:.9,cb:()=>hit(m)}]);
    const rel=((m-tonic())%12+12)%12,di=STEPS.indexOf(rel);
    el.querySelector('.kinfo').innerHTML=`音名：<b>${nameOf(m,tonic())}</b>（${mf(m).toFixed(1)}Hz）　この調での読み方（階名）：<b>${di>=0?DEG[di]:'音階に入っていない音'}</b>`});
  el.querySelector('.kk').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;st.k=+b.dataset.k;el.querySelectorAll('.kk button').forEach(x=>x.setAttribute('aria-pressed',x===b));draw()});
  el.querySelector('.kscale').onclick=()=>playSeq(STEPS.map((s,i)=>({t:i*.4,m:tonic()+s,d:.38,cb:()=>hit(tonic()+s)})));
  el.querySelector('.kchrom')?.addEventListener('click',()=>playSeq(Array.from({length:13},(_,i)=>({t:i*.3,m:st.lo+i,d:.3,cb:()=>hit(st.lo+i)}))));
  draw();
}

/* 教本：ドと音階でドの高さを聞かせてから1音を鳴らし、ドまでの道のりを鳴らす */
function DegDemo(el){
  el.classList.add('degdemo');
  let t=60;
  el.innerHTML=`<div class="row"><button class="btn alt dk">調をランダムに変える</button><span class="small dkey"></span></div><div class="dwrap"><div class="dl"></div><p class="dinfo">ドレミのボタンを押すと、初めに「ド」だけが長く鳴り、ドレミファソラシドと上ってもう一度ドが鳴ります（これでドの高さが決まります）。続けて押した音が鳴り、最後にその音からドまで1つずつ鳴ります。</p></div>`;
  const L=Ladder(el.querySelector('.dl'));
  const show=()=>{el.querySelector('.dkey').textContent=`いまのドの高さ：${KEYN[t%12]}`;L.names(t,true)};
  el.querySelector('.dk').onclick=()=>{t=randKey();show()};
  L.onPick(d=>{
    const at=refLen()+.3,path=RES[d],items=refScale(t);
    path.forEach((x,i)=>items.push({t:at+i*.5+(i?.25:0),m:dm(t,x),d:i?.45:.8,v:.3,cb:()=>L.flash(x)}));
    playSeq(items);
    el.querySelector('.dinfo').innerHTML=`<b>${DEG[d]}</b>：${{0:'ドは、この曲の中心の音です。ここで止まると、落ち着いて「終わった」と感じます。',1:'レは、ドのすぐ上の音です。このまま止まると落ち着かず、次にドが鳴ると落ち着きます。',2:'ミはドの和音の一員。明るく落ち着いていますが、ドほどは終わった感じがしません。',3:'ファは、このまま止まると落ち着きません。すぐ下のミが鳴ると落ち着きます。',4:'ソも、ドミソの和音に入っている音です。落ち着いて聞こえますが、まだ続きそうな感じもします。',5:'ラは、このまま止まると落ち着きません。下のソか、シを通って上のドが鳴ると落ち着きます。',6:'シは、いちばん落ち着かない音です。すぐ上のドが鳴ると、とても落ち着きます。',7:'上のドです。下のドと同じ名前で、同じように落ち着いて聞こえます。'}[d]}`;
  });
  show();
}

const shuffle=a=>a.map(x=>[Math.random(),x]).sort((p,q)=>p[0]-q[0]).map(x=>x[1]);
const ROLE={0:'ドは、この曲の中心の音です。ここで止まると、落ち着いて「終わった」と感じます。',1:'レは、ドのすぐ上の音です。このまま止まると落ち着かず、次にドが鳴ると落ち着きます。',2:'ミは、ドミソの和音に入っている音です。明るく落ち着いて聞こえますが、ドほど「終わった」感じはしません。',3:'ファは、このまま止まると落ち着きません。すぐ下のミが鳴ると落ち着きます。',4:'ソも、ドミソの和音に入っている音です。落ち着いて聞こえますが、まだ続きそうな感じもします。',5:'ラは、このまま止まると落ち着きません。下のソか、シを通って上のドが鳴ると落ち着きます。',6:'シは、いちばん落ち着かない音です。すぐ上のドが鳴ると、とても落ち着きます。',7:'上のドです。下のドと同じ名前で、同じように落ち着いて聞こえます。'};
/* 数字キー（1＝ド … 8＝上のド）で答える */
const DIGIT={};
document.addEventListener('keydown',e=>{const n=+e.key;if(!(n>=1&&n<=8)||e.target.matches('input'))return;for(const id in DIGIT){const s=document.getElementById(id);if(s&&!s.hidden){e.preventDefault();DIGIT[id](n-1);return}}});

/* 問題の流れ（手順）を表示し、いまの手順を光らせる */
function Flow(el,steps){
  el.classList.add('flow');
  el.innerHTML=steps.map(([t,d],i)=>`<li data-i="${i}"><b>${i+1}</b><span><strong>${t}</strong>${d}</span></li>`).join('');
  return{set(i){el.querySelectorAll('li').forEach(li=>li.classList.toggle('now',+li.dataset.i===i))}};
}

/* 同じ鍵盤の音が、ドの基準しだいで「ミ」にも「ド」にもなることを鳴らして見せる */
function SameNote(el){
  el.classList.add('samenote');
  const LO=60,TG=64,K=[{t:60,n:'ドの基準をCにする'},{t:64,n:'ドの基準をEにする'}];
  el.innerHTML=`<div class="sn-k">${K.map((k,i)=>`<button class="btn ${i?'alt':''}" data-i="${i}">▶ ${k.n}</button>`).join('')}</div><div class="kb sn-kb"></div><p class="sn-say">ボタンを押すと、①ドの基準の音階 → ②黄色の鍵盤（いつも同じE）の順に鳴ります。</p>`;
  const kb=el.querySelector('.sn-kb');let cur=-1;
  function draw(t){
    const W=[],B=[];
    for(let m=LO;m<LO+20;m++){const pc=m%12,black=[1,3,6,8,10].includes(pc),rel=t==null?-1:((m-t)%12+12)%12,di=t==null||m<t||m>t+12?-1:STEPS.indexOf(rel);(black?B:W).push({m,di,wi:W.length})}
    const ww=100/W.length;
    kb.innerHTML=W.map(k=>`<button class="w ${k.di>=0?'in':''} ${k.m===TG?'tg':''}" data-m="${k.m}" style="left:${k.wi*ww}%;width:${ww}%"><span>${k.di>=0?DEG[k.di]:''}</span><small>${pcName(k.m)}</small></button>`).join('')+
      B.map(k=>`<button class="b ${k.di>=0?'in':''}" data-m="${k.m}" style="left:${k.wi*ww-ww*.3}%;width:${ww*.6}%"><span>${k.di>=0?DEG[k.di]:''}</span></button>`).join('');
  }
  const hit=m=>{const b=kb.querySelector(`[data-m="${m}"]`);if(b){b.classList.remove('hit');void b.offsetWidth;b.classList.add('hit')}};
  const say=h=>el.querySelector('.sn-say').innerHTML=h;
  el.querySelector('.sn-k').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const k=K[+b.dataset.i];cur=+b.dataset.i;draw(k.t);
    const items=STEPS.map((s,i)=>({t:i*.42,m:k.t+s,d:.4,cb:()=>{hit(k.t+s);say(`① 基準の音階：いま鳴ったのは<strong>${DEG[i]}</strong>（鍵盤は${pcName(k.t+s)}）`)}}));
    items.push({t:STEPS.length*.42+.15,m:k.t,d:.9,cb:()=>{hit(k.t);say('① いちばん下の音に戻りました。ここが「ド」＝この問題の基準です。')}});
    const d=STEPS.indexOf(((TG-k.t)%12+12)%12),half=TG-k.t;
    items.push({t:STEPS.length*.42+1.45,m:TG,d:1.4,v:.36,cb:()=>{hit(TG);say(`② 黄色の鍵盤（E・${mf(TG).toFixed(1)}Hz）が鳴りました。この基準では、ドから半音${half}つ上なので<strong>「${DEG[d]}」</strong>です。${cur===0?'次に「ドの基準をEにする」を押して、同じ鍵盤がどう呼ばれるか比べてください。':'さっきと<strong>まったく同じ音</strong>なのに、名前は「ミ」から「ド」に変わりました。名前を決めたのは音そのものではなく、どこをドにしたかです。'}`)}});
    playSeq(items);
  });
  kb.addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(!b)return;e.preventDefault();const m=+b.dataset.m;playSeq([{t:0,m,d:.8,cb:()=>hit(m)}])});
  draw(null);
}
document.querySelectorAll('.samenote-slot').forEach(el=>SameNote(el));

/* ドから和音へ：ドだけ → 1つずつ → 同時に → 和音の流れ */
function ChordDo(el){
  el.classList.add('chorddo');
  const KS=[[60,'C'],[67,'G'],[64,'E']];let k=0;
  el.innerHTML=`<div class="row"><span class="small lbl">ドの高さ</span><div class="seg cd-k">${KS.map(([m,n],i)=>`<button data-i="${i}" aria-pressed="${i===0}">ド＝${n}</button>`).join('')}</div></div>
   <div class="row cd-b"><button class="btn" data-a="do">① ドだけ</button><button class="btn alt" data-a="arp">② 1つずつ（ド→ミ→ソ）</button><button class="btn alt" data-a="all">③ 3つを同時に（和音）</button><button class="btn alt" data-a="cad">④ 和音の流れ（ドミソに戻る）</button></div>
   <div class="kb cd-kb"></div><p class="cd-say">①から順に押してください。</p>`;
  const kb=el.querySelector('.cd-kb'),say=h=>el.querySelector('.cd-say').innerHTML=h;
  function draw(){const t=KS[k][0],W=[],B=[];for(let m=60;m<60+20;m++){const bl=[1,3,6,8,10].includes(m%12),rel=m-t,lab=rel===0?'ド':rel===4?'ミ':rel===7?'ソ':'';(bl?B:W).push({m,lab,wi:W.length})}
    const ww=100/W.length;kb.innerHTML=W.map(x=>`<button class="w ${x.lab?'in':''}" data-m="${x.m}" style="left:${x.wi*ww}%;width:${ww}%"><span>${x.lab}</span><small>${pcName(x.m)}</small></button>`).join('')+B.map(x=>`<button class="b ${x.lab?'in':''}" data-m="${x.m}" style="left:${x.wi*ww-ww*.3}%;width:${ww*.6}%"><span>${x.lab}</span></button>`).join('')}
  const hit=m=>{const b=kb.querySelector(`[data-m="${m}"]`);if(b){b.classList.remove('hit');void b.offsetWidth;b.classList.add('hit')}};
  el.querySelector('.cd-k').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;k=+b.dataset.i;el.querySelectorAll('.cd-k button').forEach(x=>x.setAttribute('aria-pressed',x===b));draw();say('ドの高さを変えました。もう一度①から押してください。')});
  el.querySelector('.cd-b').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const t=KS[k][0],a=b.dataset.a,tri=[t,t+4,t+7];
    if(a==='all'){playSeq(tri.map(m=>({t:0,m,d:1.6,v:.24,cb:()=>hit(m)})));say('3つの音が混ざって1つの響きに聞こえます。最初は「どれがドか分からない」で当たり前です。①のドを覚えたまま聞いて、「さっきのドがこの中に入っている」と感じられれば十分です。')}
    if(a==='arp'){playSeq(tri.map((m,i)=>({t:i*.55,m,d:.5,v:.28,cb:()=>hit(m)})));say(`下から ド（${pcName(t)}）→ ミ（${pcName(t+4)}）→ ソ（${pcName(t+7)}）。いちばん下の音がドです。`)}
    if(a==='do'){playSeq([{t:0,m:t,d:1.4,v:.32,cb:()=>hit(t)}]);say(`これがド（${pcName(t)}・${mf(t).toFixed(1)}Hz）。この高さを小さくハミングして覚えておきます。`)}
    if(a==='cad'){const C=[[0,4,7],[5,9,12],[7,11,14],[0,4,7]];playSeq(C.flatMap((c,i)=>c.map(r=>({t:i*.75,m:t+r,d:i===3?1.4:.7,v:.2,cb:()=>hit(t+r)}))));say('ドミソ → ファラド → ソシレ → ドミソ。3つ目で「戻りたい」感じが強まり、4つ目のドミソで落ち着きます。落ち着いた最後の和音のいちばん下がドです。')}
  });
  kb.addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(!b)return;e.preventDefault();const m=+b.dataset.m;playSeq([{t:0,m,d:.8,v:.3,cb:()=>hit(m)}])});
  draw();
}
document.querySelectorAll('.chorddo-slot').forEach(el=>ChordDo(el));
