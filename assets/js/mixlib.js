/* 総合編の共通部品：ドレミ（段）と拍で書いたメロディを、楽譜に描き、鳴らす
   メロディ：[[拍の位置, 長さ, 段], ...]  段は 0＝ド … 7＝上のド（-1＝下のシ など）。休符は段を null */
const MX={key:60,bpm:84};
const degM=(d,key=MX.key)=>key+Math.floor(d/7)*12+[0,2,4,5,7,9,11][((d%7)+7)%7];
const DEGJ=d=>['ド','レ','ミ','ファ','ソ','ラ','シ'][((d%7)+7)%7]+(d>=7?'（上）':d<0?'（下）':'');
function mxScore(mel,o){
  const notes=[],rests=[];
  mel.forEach(([b,d,g])=>g==null?rests.push({b,d}):notes.push({b,d,m:degM(g)}));
  return pianoScore(notes,rests,{len:o.len,bl:o.bl||4,m:o.m||'4/4',names:o.names!==false,counts:o.counts??true,hide:o.hide,key:0});
}
let mxRun=null;
function mxStop(){if(mxRun){mxRun.forEach(clearTimeout);mxRun=null}}
/* mode：'both'＝リズムと高さ、'rhythm'＝同じ高さで長さだけ、'pitch'＝高さだけ（全部1拍ずつ） */
function mxPlay(mel,o={}){
  au();stopAll();mxStop();mxRun=[];
  const spb=60/(o.bpm||MX.bpm),t0=ac.currentTime+.12;let at=0;
  if(o.ref){/* 基準：ドレミファソラシドとド */
    [0,1,2,3,4,5,6,7].forEach((d,i)=>sound('pno',t0+i*.3,.28,mf(degM(d)),.22));sound('pno',t0+8*.3+.1,.7,mf(degM(0)),.26);at=8*.3+1.2}
  const ci=o.countIn??(o.bl||4);
  for(let i=0;i<ci;i++){sound('click',t0+at+i*spb,0,null,i===0?.9:.5);if(o.onCount){const k=i;vis(t0+at+i*spb,()=>o.onCount(k+1))}}
  at+=ci*spb;
  const ev=o.mode==='pitch'?mel.filter(x=>x[2]!=null).map((x,i)=>[i,.9,x[2],mel.indexOf(x)]):mel.map((x,i)=>[x[0],x[1],x[2],i]);
  ev.forEach(([b,d,g,j])=>{if(g==null)return;const t=t0+at+b*spb,dur=d*spb*.94;
    if(o.mode==='rhythm')sound('organ',t,dur,'A4',.11);else sound('pno',t,dur,mf(degM(g)),.3);
    if(o.onNote)vis(t,()=>o.onNote(j))});
  const end=ev.length?Math.max(...ev.map(([b,d])=>b+d)):0;
  if(o.onEnd)mxRun.push(setTimeout(o.onEnd,(at+end*spb+.3)*1000));
  return at;
}
const mxFlash=(root,j)=>{const n=root.querySelector(`.pnh[data-j="${j}"]`);if(n){n.classList.remove('lit');void n.getBoundingClientRect();n.classList.add('lit')}};
/* 曲名つきのメロディ（著作権の切れた曲と、このサイトの例） */
const MXS={
  twinkle:{t:'きらきら星（フランス民謡）',len:16,mel:[[0,1,0],[1,1,0],[2,1,4],[3,1,4],[4,1,5],[5,1,5],[6,2,4],[8,1,3],[9,1,3],[10,1,2],[11,1,2],[12,1,1],[13,1,1],[14,2,0]]},
  mary:{t:'メリーさんのひつじ（アメリカ民謡）',len:32,mel:[[0,1,2],[1,1,1],[2,1,0],[3,1,1],[4,1,2],[5,1,2],[6,2,2],[8,1,1],[9,1,1],[10,2,1],[12,1,2],[13,1,4],[14,2,4],[16,1,2],[17,1,1],[18,1,0],[19,1,1],[20,1,2],[21,1,2],[22,1,2],[23,1,2],[24,1,1],[25,1,1],[26,1,2],[27,1,1],[28,4,0]]},
  joy:{t:'よろこびの歌（ベートーヴェン）',len:16,mel:[[0,1,2],[1,1,2],[2,1,3],[3,1,4],[4,1,4],[5,1,3],[6,1,2],[7,1,1],[8,1,0],[9,1,0],[10,1,1],[11,1,2],[12,1.5,2],[13.5,.5,1],[14,2,1]]},
  frog:{t:'かえるの合唱（ドイツ民謡）',len:16,mel:[[0,1,0],[1,1,1],[2,1,2],[3,1,3],[4,1,2],[5,1,1],[6,2,0],[8,1,2],[9,1,3],[10,1,4],[11,1,5],[12,1,4],[13,1,3],[14,2,2]]}
};
/* 教本のデモ：楽譜を見ながら「両方」「リズムだけ」「高さだけ」を鳴らし比べる */
function MixDemo(el,cfg){
  el.classList.add('mixdemo');let vi=0;
  const V=()=>cfg.variants[vi];
  el.innerHTML=`${cfg.variants.length>1?`<div class="seg mx-v">${cfg.variants.map((v,i)=>`<button data-i="${i}" aria-pressed="${i===0}">${v.name}</button>`).join('')}</div>`:''}
  <div class="mx-b">${(cfg.modes||['both']).map(m=>`<button class="btn ${m==='both'?'':'alt'}" data-m="${m}">▶ ${{both:'リズムと高さ（両方）',rhythm:'リズムだけ（高さを1つに）',pitch:'高さだけ（長さをそろえる）'}[m]}</button>`).join('')}</div>
  <div class="mx-sc"></div><p class="mx-d"></p>`;
  const sc=el.querySelector('.mx-sc');
  function draw(){const v=V(),r=mxScore(v.mel,{len:v.len||cfg.len,bl:cfg.bl,m:cfg.m});sc.innerHTML=r.svg;sc.querySelector('svg').style.width=Math.round(r.W*.95)+'px';
    if(cfg.strong){v.mel.forEach(([b,d,g],j)=>{if(g!=null&&cfg.strong.includes(b%(cfg.bl||4)))sc.querySelector(`.pnh[data-j="${v.mel.filter(x=>x[2]!=null).indexOf(v.mel[j])}"]`)?.classList.add('strong')})}
    el.querySelector('.mx-d').innerHTML=v.desc||''}
  el.querySelector('.mx-v')?.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;vi=+b.dataset.i;el.querySelectorAll('.mx-v button').forEach(x=>x.setAttribute('aria-pressed',x===b));mxStop();draw()});
  el.querySelector('.mx-b').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const v=V(),idx=v.mel.filter(x=>x[2]!=null);
    mxPlay(v.mel,{bl:cfg.bl,mode:b.dataset.m,ref:cfg.ref,onNote:j=>mxFlash(sc,idx.indexOf(v.mel[j]))})});
  draw();
}
function mxMount(){document.querySelectorAll('.mxdemo[data-mx]').forEach(el=>{
  const k=el.dataset.mx,s=MXS[k];if(s){MixDemo(el,{len:s.len,variants:[{name:s.t,mel:s.mel,desc:el.dataset.desc||''}],modes:['both','rhythm','pitch'],ref:true});return}
  const C=(window.MXD||{})[k];if(C)MixDemo(el,C);
});}

/* ---- 問題づくり：1小節ずつ、リズムの型と、なめらかに動く高さを組み合わせる ---- */
const MXR={
  1:{2:[[2,2],[3,1],[1,3]],3:[[2,1,1],[1,1,2],[1,2,1]],4:[[1,1,1,1]]},
  2:{3:[[2,1,1],[1,1,2],[1,2,1]],4:[[1,1,1,1],[.5,.5,1,2],[1,.5,.5,2],[2,.5,.5,1]],5:[[.5,.5,1,1,1],[1,1,.5,.5,1],[1,.5,.5,1,1]]},
  3:{3:[[1.5,.5,2],[2,1.5,.5],[1,1,2]],4:[[1.5,.5,1,1],[1,1.5,.5,1],[.5,.5,1,2],[1,.5,.5,2]],5:[[.5,.5,1,1,1],[1.5,.5,.5,.5,1],[.5,.5,.5,.5,2]]}
};
const mxRnd=a=>a[Math.floor(Math.random()*a.length)];
function mxDurs(lv,cnt){const g=MXR[lv];const c=cnt&&g[cnt]?cnt:+mxRnd(Object.keys(g));return mxRnd(g[c]).slice()}
function mxPitches(n,lv,start,end){
  const hi=lv===1?4:7,out=[];let p=start??mxRnd([0,2,4]);
  for(let i=0;i<n;i++){
    if(i===0){out.push(p);continue}
    let q;do{const r=Math.random();const st=r<.5?1:r<.75?2:r<.85?0:mxRnd([3,4]);q=p+(Math.random()<.5?-st:st)}while(q<0||q>hi);
    out.push(q);p=q}
  if(end!=null)out[n-1]=end;
  return out;
}
/* bars小節のメロディ。最後は「強い拍でドを長く」で終える */
function mxGen(lv,bars){
  const mel=[];let pos=0,prev=null;
  for(let k=0;k<bars;k++){
    let du=mxDurs(lv);
    if(k===bars-1&&bars>1){du=mxRnd([[1,1,2],[2,2],[1,.5,.5,2],[1,1,2]].filter(x=>lv>1||!x.includes(.5)))}
    const ps=mxPitches(du.length,lv,prev==null?undefined:Math.max(0,Math.min(lv===1?4:7,prev+mxRnd([-1,1,0,-2,2]))),k===bars-1&&bars>1?0:undefined);
    if(k===bars-1&&bars>1&&du.length>1&&Math.abs(ps[du.length-2]-0)>3)ps[du.length-2]=mxRnd([1,2,4]);
    let b=pos;du.forEach((d,i)=>{mel.push([b,d,ps[i]]);b+=d});pos+=4;prev=ps[ps.length-1];
  }
  return mel;
}
/* リズムだけ変える：同じ音の数の、別のリズムの型にする（1小節だけ） */
function mxAltRhythm(mel,lv){
  const bars=Math.ceil(Math.max(...mel.map(x=>x[0]+x[1]))/4);
  for(let tries=0;tries<40;tries++){
    const k=Math.floor(Math.random()*bars),inB=mel.filter(x=>x[0]>=k*4&&x[0]<k*4+4),cur=inB.map(x=>x[1]).join(),n=inB.length;
    const pool=[...(MXR[lv][n]||[]),...(MXR[Math.min(3,lv+1)][n]||[])].filter(p=>p.join()!==cur);
    if(!pool.length)continue;
    const du=mxRnd(pool);let b=k*4;const rep=inB.map((x,i)=>{const r=[b,du[i],x[2]];b+=du[i];return r});
    return {mel:mel.map(x=>{const i=inB.indexOf(x);return i>=0?rep[i]:x}),bar:k+1};
  }
  return null;
}
/* 高さだけ変える：1〜2個の音を1〜2段動かす */
function mxAltPitch(mel,lv){
  const hi=lv===1?4:7,out=mel.map(x=>x.slice()),idx=out.map((x,i)=>i).filter(i=>out[i][2]!=null&&i!==out.length-1);
  const n=Math.random()<.5?1:2,ch=[];
  for(let t=0;t<n&&idx.length;t++){const i=idx.splice(Math.floor(Math.random()*idx.length),1)[0];let q;do{q=out[i][2]+mxRnd([-2,-1,1,2])}while(q<0||q>hi);out[i][2]=q;ch.push(i)}
  return {mel:out,idx:ch.sort((a,b)=>a-b)};
}
