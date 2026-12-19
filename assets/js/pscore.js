/* ピアノの楽譜（ト音記号の五線譜）を描く。1拍の幅はそろえる
   notes: [{b,d,m}], rests: [{b,d}], o: {len, bl, m:'4/4', names:true, counts:true, hide:false, key:0} */
const PS_DEGN=['ド','ド♯','レ','ミ♭','ミ','ファ','ファ♯','ソ','ソ♯','ラ','シ♭','シ'];
const LET_IDX={C:0,D:1,E:2,F:3,G:4,A:5,B:6};
const SHARP_SP=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
function pianoScore(notes,rests,o){
  const bl=o.bl,len=o.len,nb=Math.round(len/bl),BW=46,PAD=14,head=64,W=head+len*BW+nb*PAD+10,H=o.counts||o.names?128:104;
  const X=b=>head+Math.floor(b/bl+1e-9)*PAD+b*BW+PAD/2+12;
  const step=m=>{const n=SHARP_SP[((m%12)+12)%12],oc=Math.floor(m/12)-1;return (oc*7+LET_IDX[n[0]])-(4*7+2)};/* E4＝0（いちばん下の線） */
  const Y=st=>78-st*5;
  let g='';
  for(let i=0;i<5;i++)g+=`<line x1="4" x2="${W-4}" y1="${38+i*10}" y2="${38+i*10}" class="dsl"/>`;
  /* ト音記号（簡略化した形） */
  if(o.clef!==false)g+=`<path class="gclef" d="M27 94 Q19 96 19 89 Q20 84 25 86 M25 88 L29 24 Q31 12 36 16 Q40 24 28 40 Q14 54 18 68 Q23 80 35 74 Q41 68 35 60 Q27 55 23 64"/>`;
  if(!o.nots){const[a,b]=o.m.split('/');g+=`<text x="50" y="56" class="dts">${a}</text><text x="50" y="76" class="dts">${b}</text>`}
  for(let k=0;k<=nb;k++){const x=k===nb?W-5:head+k*(bl*BW+PAD);g+=`<line x1="${x}" x2="${x}" y1="38" y2="78" class="dbar"/>`}
  if(o.counts){for(let k=0;k<len;k+=o.counts==='beat'?1:.5){const inb=k%bl,lab=Math.abs(k%1)<1e-9?String(inb+1):'と';g+=`<text x="${X(k)}" y="${o.names?124:112}" class="dcnt${/^\d/.test(lab)?' b':''}" text-anchor="middle">${lab}</text>`}}
  if(!o.hide){
    /* 休符（拍にそろえて分ける） */
    rests.forEach(r=>{let p=r.b,rem=r.d;while(rem>1e-6){const inb=p%bl;let d;
        if(inb<1e-9&&rem>=bl-1e-9)d=bl;else if(Math.abs(inb%2)<1e-9&&rem>=2-1e-9&&bl!==3)d=2;else if(Math.abs(p%1)<1e-9&&rem>=1-1e-9)d=1;else d=Math.min(.5,rem);
        const x=d===bl?X(p)+(bl*BW)/2-12:X(p);
        if(d===bl)g+=`<rect x="${x-7}" y="48" width="14" height="5" class="rfill"/>`;
        else if(d===2)g+=`<rect x="${x-7}" y="53" width="14" height="5" class="rfill"/>`;
        else if(d>=1)g+=`<path class="drest" d="M${x-3} ${48} l6 7 l-5 5 l6 6 c-5 -2 -8 1 -4 5"/>`;
        else g+=`<circle cx="${x-2}" cy="52" r="2.4" class="rfill"/><path class="drest" d="M${x-2} 53 q4 1 6 -3 l-5 14"/>`;
        p+=d;rem-=d}});
    /* 音符 */
    const beam=new Set();
    notes.forEach((n,j)=>{if(n.d===.5){const nx=notes[j+1];if(nx&&nx.d===.5&&Math.floor(n.b+1e-9)===Math.floor(nx.b+1e-9)&&Math.abs(n.b%1)<1e-9&&Math.abs(nx.b-n.b-.5)<1e-9){beam.add(j);beam.add(j+1);n.bp=j+1}}});
    notes.forEach((n,j)=>{
      const st=step(n.m),y=Y(st),x=X(n.b),hollow=n.d>=2,stemUp=st<4,sharp=SHARP_SP[((n.m%12)+12)%12].length>1;
      let h='';
      /* 加線 */
      for(let s=-2;s>=st;s-=2)h+=`<line x1="${x-9}" x2="${x+9}" y1="${Y(s)}" y2="${Y(s)}" class="dsl"/>`;
      for(let s=10;s<=st;s+=2)h+=`<line x1="${x-9}" x2="${x+9}" y1="${Y(s)}" y2="${Y(s)}" class="dsl"/>`;
      if(sharp)h+=`<text x="${x-15}" y="${y+5}" class="acc">♯</text>`;
      h+=`<ellipse cx="${x}" cy="${y}" rx="6" ry="4.4" transform="rotate(-20 ${x} ${y})" class="${hollow?'hh2':'hd'}"/>`;
      if([3,1.5].includes(n.d))h+=`<circle cx="${x+11}" cy="${st%2===0?y-3:y}" r="2" class="rfill"/>`;
      if(n.d<4){const sx=stemUp?x+5.6:x-5.6;let ey=stemUp?y-30:y+30;
        if(beam.has(j)){const pair=n.bp!=null?[n,notes[n.bp]]:[notes[j-1],n],ys=pair.map(q=>Y(step(q.m))),up=(step(pair[0].m)+step(pair[1].m))/2<4;
          ey=up?Math.min(...ys)-30:Math.max(...ys)+30;const sx2=up?x+5.6:x-5.6;h+=`<line x1="${sx2}" x2="${sx2}" y1="${y}" y2="${ey}" class="stem"/>`;
          if(n.bp!=null){const x2=X(notes[n.bp].b)+(up?5.6:-5.6);h+=`<line x1="${sx2}" x2="${x2}" y1="${ey}" y2="${ey}" class="beam"/>`}}
        else{h+=`<line x1="${sx}" x2="${sx}" y1="${y}" y2="${ey}" class="stem"/>`;if(n.d<1)h+=stemUp?`<path d="M${sx} ${ey} q10 6 6 18" class="flag"/>`:`<path d="M${sx} ${ey} q10 -6 6 -18" class="flag"/>`}}
      if(o.names)h+=`<text x="${x}" y="${o.counts?110:100}" class="pnm" text-anchor="middle">${PS_DEGN[((n.m-(o.key||0))%12+12)%12]}</text>`;
      g+=`<g class="nh pnh" data-j="${j}">${h}</g>`;
    });
  }else{for(let k=0;k<nb;k++)g+=`<text x="${head+k*(bl*BW+PAD)+(bl*BW+PAD)/2}" y="64" class="dq" text-anchor="middle">？</text>`}
  g+=`<line class="dph" x1="0" x2="0" y1="20" y2="${H-6}" style="display:none"/>`;
  return{svg:`<svg class="dstaff pstaff" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMinYMid meet" role="img" aria-label="ピアノの楽譜">${g}</svg>`,xAt:b=>X(Math.min(b,len-1e-6)),W};
}
