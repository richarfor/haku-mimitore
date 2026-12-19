/* ドラム譜を描く（本物の記号。ただし1拍の幅は同じにそろえる）
   bars: [{hh:[0,.5,...], sn:[...], ...}, ...]  位置は拍（四分音符＝1）
   o: {m:'4/4', tri:bool, snd:{hh:'hat'|'ohat', sn:'snare'|'rim'|'clap'}, ts:true, counts:true, shade:true, hide:false, names:['…','…'], dim:{hh:true}} */
const DPOS={cr:10,hh:9,rd:8,t1:7,t2:6,sn:5,ft:3,bd:1};
const DX={cr:1,hh:1,rd:1};
function drumScore(bars,o){
  const m=o.m||'4/4',six=m==='6/8',bl=SMET[m].bl,unit=o.tri?1/3:.5,ns=Math.round(bl/unit),grp=o.tri?3:six?3:2;
  const SW=o.tri?20:30,head=o.ts?58:30,BW=ns*SW+18,W=head+bars.length*BW+8,H=o.counts?118:100,Y=p=>78-p*5;
  const ink='currentColor';let g='';
  /* 拍ごとの色帯 */
  const bx=(bi,s)=>head+bi*BW+10+s*SW+SW/2;
  if(o.shade)bars.forEach((_,bi)=>{for(let k=0;k<ns;k+=grp)if((k/grp)%2===0)g+=`<rect class="dsband" x="${bx(bi,k)-SW/2}" y="26" width="${grp*SW}" height="${o.counts?86:62}" rx="4"/>`});
  /* 五線 */
  for(let i=0;i<5;i++)g+=`<line x1="4" x2="${W-4}" y1="${38+i*10}" y2="${38+i*10}" class="dsl"/>`;
  g+=`<rect x="12" y="48" width="4" height="20" fill="${ink}"/><rect x="20" y="48" width="4" height="20" fill="${ink}"/>`;
  if(o.ts){const[a,b]=m.split('/');g+=`<text x="40" y="56" class="dts">${a}</text><text x="40" y="76" class="dts">${b}</text>`}
  bars.forEach((_,bi)=>{const x=head+bi*BW;g+=`<line x1="${x}" x2="${x}" y1="38" y2="78" class="dbar"/>`});
  g+=`<line x1="${W-5}" x2="${W-5}" y1="38" y2="78" class="dbar"/>`;
  if(o.names)bars.forEach((_,bi)=>{if(o.names[bi])g+=`<text x="${head+bi*BW+6}" y="16" class="dname">${o.names[bi]}</text>`});
  if(o.counts)bars.forEach((_,bi)=>{for(let k=0;k<ns;k++){const lab=six?String(k+1):o.tri?(k%3===0?String(k/3+1):'・'):(k%2===0?String(k/2+1):'と');g+=`<text x="${bx(bi,k)}" y="110" class="dcnt${/^\d/.test(lab)?' b':''}" text-anchor="middle">${lab}</text>`}});
  if(!o.hide)bars.forEach((bar,bi)=>{['up','dn'].forEach(v=>{
    const parts=Object.keys(bar).filter(k=>(v==='dn')===(k==='bd')&&DPOS[k]!=null);
    const on=Array.from({length:ns},(_,s)=>parts.filter(k=>bar[k].some(p=>Math.abs(p/unit-s)<1e-6)));
    for(let g0=0;g0<ns;g0+=grp){
      const bits=Array.from({length:grp},(_,j)=>on[g0+j].length>0),evs=[];
      /* 音符と休符の長さを決める（1拍の中で） */
      for(let j=0;j<grp;j++){if(bits[j]){let d=1;while(j+d<grp&&!bits[j+d])d++;evs.push({s:g0+j,d,note:true})}}
      const first=bits.indexOf(true);
      if(first<0)evs.push({s:g0,d:grp,note:false});else if(first>0)evs.unshift({s:g0,d:first,note:false});
      const isTri=o.tri&&grp===3&&!(bits[0]&&!bits[1]&&!bits[2])&&bits.some(Boolean);
      const beamable=evs.filter(e=>e.note&&e.d===1).length>=2;
      const up=v==='up',stemLen=28;
      const noteEvs=evs.filter(e=>e.note);
      let beamY=null;if(beamable){const hs=noteEvs.flatMap(e=>on[e.s].map(k=>Y(DPOS[k])));beamY=up?Math.min(...hs)-stemLen:Math.max(...hs)+stemLen}
      evs.forEach(e=>{
        const x=bx(bi,e.s);
        if(!e.note){/* 休符 */const ry=up?(bar.bd?50:58):70;
          if(e.d===grp&&!(six||o.tri)||(o.tri&&e.d===3)){g+=`<path class="drest" d="M${x-3} ${ry-10} l6 7 l-5 5 l6 6 c-5 -2 -8 1 -4 5" />`}
          else if(six&&e.d===3){g+=`<path class="drest" d="M${x-3} ${ry-10} l6 7 l-5 5 l6 6 c-5 -2 -8 1 -4 5" /><circle cx="${x+8}" cy="${ry-2}" r="1.6" fill="${ink}"/>`}
          else if(e.d===2&&(six||o.tri)){g+=`<path class="drest" d="M${x-3} ${ry-10} l6 7 l-5 5 l6 6 c-5 -2 -8 1 -4 5" />`}
          else g+=`<circle cx="${x-2}" cy="${ry-6}" r="2.4" fill="${ink}"/><path class="drest" d="M${x-2} ${ry-5} q4 1 6 -3 l-5 14"/>`;
          return}
        const ks=on[e.s],ys=ks.map(k=>Y(DPOS[k])),top=Math.min(...ys),bot=Math.max(...ys);
        const sx=up?x+5:x-5,sy0=up?bot:top,sy1=beamable&&e.d===1?beamY:(up?top-stemLen:bot+stemLen);
        let hg='';
        ks.forEach(k=>{const y=Y(DPOS[k]),xh=DX[k]||(k==='sn'&&o.snd&&o.snd.sn==='rim');
          if(k==='cr')hg+=`<line x1="${x-9}" x2="${x+9}" y1="28" y2="28" class="dsl"/>`;
          hg+=`<g class="nh" data-bar="${bi}" data-k="${k}" data-s="${e.s}">${xh?`<path d="M${x-5} ${y-4.5} L${x+5} ${y+4.5} M${x-5} ${y+4.5} L${x+5} ${y-4.5}" class="xh"/>`:`<ellipse cx="${x}" cy="${y}" rx="5.6" ry="4.1" transform="rotate(-20 ${x} ${y})" class="hd"/>`}${k==='hh'&&o.snd&&o.snd.hh==='ohat'?`<circle cx="${x}" cy="${y-12}" r="3" class="oh"/>`:''}</g>`;
          if(six&&e.d===3)hg+=`<circle cx="${x+10}" cy="${y-2}" r="1.8" fill="${ink}"/>`});
        g+=`<g class="dnote${o.dim&&ks.every(k=>o.dim[k])?' dim':''}">${hg}<line x1="${sx}" x2="${sx}" y1="${sy0}" y2="${sy1}" class="stem"/>`;
        const quarterish=e.d>=2||(o.tri?false:e.d===grp);
        if(!beamable&&e.d===1&&!(grp===2&&e.d===2)){/* 旗 */g+=up?`<path d="M${sx} ${sy1} q10 6 6 18" class="flag"/>`:`<path d="M${sx} ${sy1} q10 -6 6 -18" class="flag"/>`}
        g+='</g>';
      });
      if(beamable){const be=noteEvs.filter(e=>e.d===1);const x1=bx(bi,noteEvs[0].s)+(up?5:-5),x2=bx(bi,noteEvs[noteEvs.length-1].s)+(up?5:-5);
        g+=`<line x1="${x1}" x2="${x2}" y1="${beamY}" y2="${beamY}" class="beam"/>`;
        /* 1つだけ2スロットの音（タッ・タ）が混ざるときは、その音の棒も梁まで */
      }
      if(isTri&&up)g+=`<text x="${bx(bi,g0+1)}" y="${(beamY??22)-5}" class="dtri" text-anchor="middle">3</text>`;
    }
  })});
  if(o.hide)bars.forEach((_,bi)=>g+=`<text x="${head+bi*BW+BW/2}" y="62" class="dq" text-anchor="middle">？</text>`);
  g+=`<line class="dph" x1="0" x2="0" y1="24" y2="${o.counts?114:84}" style="display:none"/>`;
  return {svg:`<svg class="dstaff" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMinYMid meet" role="img" aria-label="ドラム譜">${g}</svg>`,
    xAt:(bi,pos)=>head+bi*BW+10+(pos/unit)*SW+SW/2, W, slot:pos=>Math.round(pos/unit)};
}
