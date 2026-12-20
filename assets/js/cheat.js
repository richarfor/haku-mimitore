/* 図解の早見表：1枚の楽譜に「ここが拍」「ここが小節」を直接書き込む。▶で鳴らせる */
(()=>{
const NS='http://www.w3.org/2000/svg';
const inner=svg=>svg.replace(/^<svg[^>]*>/,'').replace(/<\/svg>$/,'');
const T=(x,y,t,c='',a='middle')=>`<text x="${x}" y="${y}" class="cf-t ${c}" text-anchor="${a}">${t}</text>`;
const AR=(x1,y1,x2,y2,c='')=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="cf-ar ${c}" marker-end="url(#cfa)"/>`;
const DEFS='<defs><marker id="cfa" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 10 5 0 10z" class="cf-ah"/></marker></defs>';
/* 拍子の楽譜と書き込み（pianoScore と同じ座標の計算） */
const BW=46,PAD=14,HEAD=64;
function rhythmFig(o){
  const ox=180,oy=44,len=o.bl*o.bars,X=b=>ox+HEAD+Math.floor(b/o.bl+1e-9)*PAD+b*BW+PAD/2+12,BX=k=>ox+HEAD+k*(o.bl*BW+PAD);
  const sc=pianoScore(o.notes.map(([b,d])=>({b,d,m:69})),o.rests||[],{len,bl:o.bl,m:o.m,counts:o.counts||'beat',clef:false});
  const W=ox+sc.W+10,H=oy+172;let g=DEFS+`<g transform="translate(${ox},${oy})" class="cf-sc dstaff pstaff">${inner(sc.svg)}</g>`;
  const [top,bot]=o.m.split('/');
  /* 拍子記号の説明（左） */
  g+=T(ox+8,oy+52,`上の<tspan class="cf-k">${top}</tspan>＝1小節に${top}拍`,'cf-l','end')+AR(ox+12,oy+48,ox+38,oy+48);
  g+=T(ox+8,oy+76,`下の<tspan class="cf-k">${bot}</tspan>＝1拍は四分音符`,'cf-l','end')+AR(ox+12,oy+72,ox+38,oy+72);
  /* 小節のかっこ（上） */
  for(let k=0;k<o.bars;k++){const a=BX(k)+5,b=BX(k+1)-5;g+=`<path d="M${a} ${oy+26} v-8 H${b} v8" class="cf-br"/>`+T((a+b)/2,oy+10,o.barLab[k],'cf-b')}
  /* 小節線（下） */
  for(let k=1;k<o.bars;k++)g+=T(BX(k),oy+97,'↑小節線','cf-s');
  /* 左の見出し */
  g+=T(ox+20,oy+113,'拍を数える','cf-h','end')+T(ox+20,oy+132,o.row2[0],'cf-h','end')+T(ox+20,oy+156,'音の長さ','cf-h','end');
  /* 2段目（強弱・表裏など） */
  o.row2[1].forEach(([b,t,c])=>g+=T(X(b),oy+132,t,'cf-s '+(c||'')));
  /* 長さの帯：横幅＝長さ */
  o.notes.forEach(([b,d,lab],j)=>{const x1=X(b)-9,x2=x1+d*BW-4;g+=`<g class="cf-len" data-j="${j}"><rect x="${x1}" y="${oy+143}" width="${x2-x1}" height="20" rx="6"/>${T((x1+x2)/2,oy+157,lab,'cf-lt')}</g>`});
  (o.rests||[]).forEach(([b,d,lab])=>{const x1=X(b)-9,x2=x1+d*BW-4;g+=`<g class="cf-len rest"><rect x="${x1}" y="${oy+143}" width="${x2-x1}" height="20" rx="6"/>${T((x1+x2)/2,oy+157,lab,'cf-lt')}</g>`});
  g+=`<line class="cf-ph" x1="0" x2="0" y1="${oy+20}" y2="${oy+166}" style="display:none"/>`;
  return {svg:`<svg viewBox="0 0 ${W} ${H}" class="cfsvg" role="img" aria-label="${o.alt}">${g}</svg>`,X,len};
}
/* 音符と休符の長さの一覧（4拍の目盛りの上に帯で） */
function valueFig(){
  const R=[['w','全音符',4,'4拍'],['dh','付点二分音符',3,'3拍'],['h','二分音符',2,'2拍'],['dq','付点四分音符',1.5,'1拍半'],['q','四分音符',1,'1拍'],['e','八分音符',.5,'半拍'],['s','十六分音符',.25,'¼']];
  const RS={w:'rw',h:'rh',q:'rq',e:'re'},gx=250,bw=92,rh=58,W=gx+bw*4+20,H=40+R.length*rh;
  let g=DEFS;
  for(let i=0;i<=4;i++)g+=`<line x1="${gx+i*bw}" x2="${gx+i*bw}" y1="24" y2="${H-4}" class="cf-grid ${i%4?'':'bar'}"/>`+(i<4?T(gx+i*bw+bw/2,18,`${i+1}拍目`,'cf-s'):'');
  R.forEach(([k,n,d,l],i)=>{const y=34+i*rh;
    g+=`<g transform="translate(6,${y-14}) scale(.8)" class="cf-gl">${inner(glyph(k))}</g>`;
    if(RS[k])g+=`<g transform="translate(46,${y-14}) scale(.8)" class="cf-gl rs">${inner(glyph(RS[k]))}</g>`;
    g+=T(96,y+18,n,'cf-l','start')+T(96,y+36,RS[k]?'（右は同じ長さの休符）':'',`cf-s`,'start');
    const n1=Math.floor(4/d+1e-9);for(let r=0;r<Math.min(n1,16);r++){const x=gx+r*d*bw+2;g+=`<rect x="${x}" y="${y+8}" width="${d*bw-4}" height="22" rx="6" class="cf-bar"/>`}
    g+=T(gx+Math.min(d,4)*bw/2,y+24,l,'cf-lt')});
  return `<svg viewBox="0 0 ${W} ${H}" class="cfsvg" role="img" aria-label="音符と休符の長さ">${g}</svg>`;
}
/* 音階：楽譜＋鍵盤＋全・半 */
const NM=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'],DG=['ド','レ','ミ','ファ','ソ','ラ','シ','ド'],ST=[0,2,4,5,7,9,11,12];
const nn=m=>NM[m%12]+(Math.floor(m/12)-1);
function scaleFig(t,o){
  const ox=150,oy=20,X=b=>ox+HEAD+b*BW+PAD/2+12;
  const ms=ST.map(s=>t+s);
  const sc=pianoScore(ms.map((m,i)=>({b:i,d:1,m})),[],{len:8,bl:8,m:'8/4',nots:true});
  const W=ox+sc.W+20,ky=oy+190,kh=96;let g=DEFS+`<g transform="translate(${ox},${oy})" class="cf-sc dstaff pstaff">${inner(sc.svg)}</g>`;
  ms.forEach((m,i)=>{g+=T(X(i),oy+112,DG[i],'cf-dg'+(i===0||i===7?' do':''))});
  for(let i=0;i<7;i++){const half=ST[i+1]-ST[i]===1,a=X(i)+4,b=X(i+1)-4,y=oy+132;
    g+=`<path d="M${a} ${y-6} Q${(a+b)/2} ${y+6} ${b} ${y-6}" class="cf-arc ${half?'half':''}"/>`+T((a+b)/2,y+16,half?'半':'全','cf-s '+(half?'cf-red':''))}
  g+=T(ox+30,oy+112,'ドレミ','cf-h','end')+T(ox+30,oy+148,'間隔','cf-h','end')+T(ox+30,ky+kh/2,'鍵盤','cf-h','end');
  /* 鍵盤：普通の並び。音階に入る鍵盤に色とドレミを付ける */
  const BL=[1,3,6,8,10],wh=[];let m0=t;while(BL.includes(m0%12))m0--;for(let m=m0;m<=t+12;m++)if(!BL.includes(m%12))wh.push(m);
  const kx0=X(0)-BW/2,kw=(X(7)+BW/2-kx0)/wh.length,deg=m=>ms.indexOf(m);
  wh.forEach((m,i)=>{const x=kx0+i*kw,d=deg(m);g+=`<rect x="${x+1}" y="${ky}" width="${kw-2}" height="${kh}" rx="5" class="cf-wk ${d>=0?'in':''}" data-m="${m}"/>`+(d>=0?T(x+kw/2,ky+kh-26,DG[d],'cf-dg sm'+(d%7===0?' do':'')):'')+T(x+kw/2,ky+kh-9,nn(m).replace(/\d/,''),'cf-kn')});
  wh.forEach((m,i)=>{if(i===wh.length-1||!BL.includes((m+1)%12))return;const x=kx0+(i+1)*kw,bm=m+1,d=deg(bm);g+=`<rect x="${x-kw*.3}" y="${ky}" width="${kw*.6}" height="${kh*.58}" rx="3" class="cf-bk ${d>=0?'in':''}" data-m="${bm}"/>`+(d>=0?T(x,ky+16,DG[d],'cf-kn w b')+T(x,ky+kh*.58-8,nn(bm).replace(/\d/,''),'cf-kn w'):'')});
  (o.notes||[]).forEach(([x,y,t2,c])=>g+=T(x,y,t2,c||'cf-l','start'));
  return {svg:`<svg viewBox="0 0 ${W} ${ky+kh+8}" class="cfsvg" role="img" aria-label="音階">${g}</svg>`,ms,X};
}
/* 落ち着く音と、戻りたくなる音 */
function pullFig(){
  const x0=150,y0=24,h=40,W=640,y=d=>y0+(7-d)*h;let g=DEFS;
  [0,1,2,3,4,5,6,7].forEach(d=>{const st=[0,2,4,7].includes(d);g+=`<g class="cf-step ${st?'st':''}" data-d="${d}"><rect x="${x0}" y="${y(d)}" width="120" height="${h-6}" rx="9"/>${T(x0+60,y(d)+23,DG[d]+(d===7?'（上）':''),'cf-dg')}</g>`});
  g+=T(x0-14,y(4)+23,'落ち着く','cf-h','end')+T(x0-14,y(4)+41,'＝ド・ミ・ソ','cf-s','end');
  const P=[[6,7,'シ→上のド：半音1つで、強く引っぱられる'],[1,0,'レ→ド：ドのすぐ上。降りたくなる'],[3,2,'ファ→ミ：半音1つ下のミへ'],[5,4,'ラ→ソ：となりのソへ']];
  P.forEach(([a,b,t],i)=>{const xa=x0+128,ya=y(a)+17,yb=y(b)+17,cx=xa+40+i*14;g+=`<path d="M${xa} ${ya} C${cx} ${ya} ${cx} ${yb} ${xa+4} ${yb}" class="cf-pull" marker-end="url(#cfa)"/>`+T(xa+70+i*14,ya+(b>a?-2:6),t,'cf-s','start')});
  return `<svg viewBox="0 0 ${W} ${y0+8*h+6}" class="cfsvg" role="img" aria-label="落ち着く音と戻りたくなる音">${g}</svg>`;
}


/* 全体図：音楽は「時間（リズム）」と「高さ（音程）」の2つの軸 */
const OVM=[[0,1,0],[1,1,0],[2,1,7],[3,1,7],[4,1,9],[5,1,9],[6,2,7]];
function overviewFig(){
  const x0=150,y0=40,cw=68,rh=15,len=8,W=x0+len*cw+70,gy=y0+13*rh,H=gy+92;
  const X=b=>x0+b*cw+Math.floor(b/4)*8,Y=st=>y0+(12-st)*rh;
  let g=DEFS;
  /* 縦軸：1オクターブの鍵盤（下のドから上のドまで13段） */
  for(let st=0;st<=12;st++){const blk=[1,3,6,8,10].includes(st%12),y=Y(st);
    g+=`<rect x="${x0-44}" y="${y}" width="${blk?26:40}" height="${rh-1}" rx="3" class="${blk?'cf-bk':'cf-wk'}" data-m="${60+st}"/>`;
    g+=`<rect x="${x0}" y="${y}" width="${X(len)-x0}" height="${rh-1}" class="ov-row ${blk?'b':''}"/>`;
    if(!blk)g+=T(x0-52,y+11,['ド','','レ','','ミ','ファ','','ソ','','ラ','','シ','ド'][st],'cf-s ov-k','end')}
  g+=`<path d="M${x0-88} ${Y(12)} v${13*rh-1}" class="cf-br"/>`+T(x0-96,Y(6)+4,'1オクターブ＝12段','cf-b ov-vt','middle');
  /* 横軸：拍の目盛りと小節 */
  for(let b=0;b<=len;b++){g+=`<line x1="${X(b)}" x2="${X(b)}" y1="${y0}" y2="${gy+6}" class="${b%4===0?'ov-bar':'ov-beat'}"/>`;
    if(b<len){const strong=b%4===0;g+=`<circle cx="${X(b)}" cy="${gy+16}" r="${strong?7:4.5}" class="ov-dot ${strong?'s':''}"/>`+T(X(b),gy+38,String(b%4+1),strong?'cf-b':'cf-s')}}
  [0,1].forEach(k=>{const a=X(k*4)+2,b=X(k*4+4)-6;g+=`<path d="M${a} ${gy+48} v8 H${b} v-8" class="cf-br"/>`+T((a+b)/2,gy+74,`${k+1}小節目（強・弱・弱・弱）`,'cf-s')});
  g+=T(x0-10,gy+20,'拍','cf-h','end')+T(x0-10,gy+60,'小節','cf-h','end');
  /* 音符：横＝始まりと長さ、縦＝高さ */
  OVM.forEach(([b,d,st],j)=>{g+=`<rect x="${X(b)+2}" y="${Y(st)-2}" width="${d*cw+(b<4&&b+d>4?8:0)-6}" height="${rh+3}" rx="7" class="ov-n" data-j="${j}"/>`});
  /* 書き込み */
  const n=OVM[6],nx=X(n[0])+2,ny=Y(n[2])-2,nw=n[1]*cw-6;
  g+=`<path d="M${nx} ${ny-10} H${nx+nw}" class="cf-br"/>`+T(nx+nw/2,ny-16,'② どのくらい続くか','cf-b');
  const m=OVM[2];g+=AR(X(m[0])-30,Y(m[2])-34,X(m[0])+1,Y(m[2])-4)+T(X(m[0])-34,Y(m[2])-38,'① いつ始まるか','cf-b','middle');
  const q=OVM[4];g+=AR(X(q[0])+40,Y(q[2])-30,X(q[0])+20,Y(q[2])-4)+T(X(q[0])+44,Y(q[2])-34,'③ どの高さか','cf-b','start');
  g+=T(X(len)+4,gy+20,'時間→','cf-h','start')+T(x0-44,y0-14,'高さ↑','cf-h','start');
  return `<svg viewBox="0 0 ${W} ${H}" class="cfsvg ov" role="img" aria-label="音楽の2つの軸">${g}</svg>`;
}

/* なぜ：音符は拍を半分ずつに割ってできている */
function splitFig(){
  const gx=150,bw=120,W=gx+bw*4+20,R=[['w','全音符',1],['h','二分音符',2],['q','四分音符',4],['e','八分音符',8]],rh=58,H=40+R.length*rh;
  let g=DEFS;
  for(let i=0;i<=4;i++)g+=`<line x1="${gx+i*bw}" x2="${gx+i*bw}" y1="24" y2="${H-6}" class="cf-grid ${i%4?'':'bar'}"/>`+(i<4?T(gx+i*bw+bw/2,18,`${i+1}拍目`,'cf-s'):'');
  R.forEach(([k,n,c],i)=>{const y=34+i*rh,w=bw*4/c;
    g+=`<g transform="translate(6,${y-12}) scale(.75)" class="cf-gl">${inner(glyph(k))}</g>`+T(48,y+22,n,'cf-l','start');
    for(let j=0;j<c;j++)g+=`<rect x="${gx+j*w+2}" y="${y+6}" width="${w-4}" height="24" rx="7" class="cf-bar"/>`;
    g+=T(gx+w/2,y+22,c===1?'4拍':c===2?'2拍':c===4?'1拍':'半拍','cf-lt');
    if(i<R.length-1)g+=T(W-4,y+48,'↓ 半分に割る','cf-s','end')});
  return `<svg viewBox="0 0 ${W} ${H}" class="cfsvg" role="img" aria-label="音符は半分ずつに割ってできている">${g}</svg>`;
}
/* なぜ：2倍の周波数は同じ音に聞こえる／12段と7段 */
function freqFig(){
  const W=760,H=292,x0=96,ww=330,y=[50,120,190],A=20;let g=DEFS;
  const wave=(yy,f,cls)=>{let d='';for(let i=0;i<=200;i++){const x=x0+ww*i/200,t=i/200*2;d+=(i?'L':'M')+x.toFixed(1)+' '+(yy-A*Math.sin(2*Math.PI*f*t)).toFixed(1)}return `<path d="${d}" class="${cls}"/>`};
  [[0,1,'ド','1倍','fw1'],[1,1.5,'ソ','1.5倍','fw2'],[2,2,'上のド','2倍','fw3']].forEach(([i,f,n,m,c])=>{g+=wave(y[i],f,'fw '+c)+T(x0-10,y[i]-2,n,'cf-b','end')+T(x0-10,y[i]+15,m,'cf-s','end')});
  [0,.5,1,1.5,2].forEach(t=>{const x=x0+ww*t/2;g+=`<line x1="${x}" x2="${x}" y1="22" y2="214" class="fw-al ${t%1?'h':''}"/>`});
  g+=T(x0+ww/2,238,'点線＝波の山がそろう所','cf-s')+T(x0+ww/2,258,'2倍：毎回そろう → 同じ音の高い版（オクターブ）','cf-s')+T(x0+ww/2,278,'1.5倍：2回に1回そろう → よく響き合う','cf-s');
  /* 12段の輪と、選んだ7段 */
  const cx=600,cy=125,r=86,ST=[0,2,4,5,7,9,11],NMJ=['ド','レ','ミ','ファ','ソ','ラ','シ'];
  g+=`<circle cx="${cx}" cy="${cy}" r="${r}" class="fr-ring"/>`;
  for(let k=0;k<12;k++){const a=-Math.PI/2+k*Math.PI/6,px=cx+r*Math.cos(a),py=cy+r*Math.sin(a),i=ST.indexOf(k);
    g+=`<circle cx="${px}" cy="${py}" r="${i>=0?15:7}" class="fr-d ${i>=0?'on':''}" data-st="${k}"/>`+(i>=0?T(px,py+4.5,NMJ[i],'fr-t'):'')}
  for(let i=0;i<7;i++){const k1=ST[i],k2=i<6?ST[i+1]:12,am=-Math.PI/2+((k1+k2)/2)*Math.PI/6,px=cx+(r+26)*Math.cos(am),py=cy+(r+26)*Math.sin(am),half=k2-k1===1;g+=T(px,py+4,half?'半':'全','cf-s '+(half?'cf-red':''))}
  g+=T(cx,cy-6,'1オクターブ','cf-h')+T(cx,cy+12,'＝12段','cf-h')+T(cx,268,'黄色＝12段から選んだ7段（音階）','cf-s');
  return `<svg viewBox="0 0 ${W} ${H}" class="cfsvg" role="img" aria-label="周波数とオクターブ、12段と7段">${g}</svg>`;
}
const WHY=`<table class="whyt"><thead><tr><th>決まり</th><th>何のためにあるか</th></tr></thead><tbody>
<tr><td><b>拍</b>（等間隔の時間の目盛り）</td><td>次の音が来る時刻を予想できるようにして、何人で演奏しても、踊っても、同じ時刻にそろえるため。</td></tr>
<tr><td><b>小節・拍子</b>（強い拍ごとの区切り）</td><td>長い曲でも「いまどこか」が分かり、覚えやすくするため。伴奏の響きが変わる場所も、ここでそろう。</td></tr>
<tr><td><b>音符の長さ</b>（拍を半分ずつに割る）</td><td>どの音も拍の目盛りにぴったり乗るようにして、数えられるようにするため。</td></tr>
<tr><td><b>オクターブ</b>（周波数が2倍）</td><td>2倍の音は波の山が毎回そろい、同じ音の高い版に聞こえる。だから高さを「12段で1周」と、繰り返しで扱える。</td></tr>
<tr><td><b>12段</b>（1オクターブを12に分ける）</td><td>よく響き合う音（1.5倍など）をほぼ全部入れ、しかもどの段から始めても同じ形の音階を作れるようにするため。</td></tr>
<tr><td><b>7段の音階</b>（全全半全全全半）</td><td>12段を全部使うと隣どうしがぶつかって濁る。ドとよく響く音を多く含み、半の位置が片寄っているので「どこがドか」が耳で分かる7つを選んだ。</td></tr>
<tr><td><b>ドレミ（階名）</b></td><td>選んだ7段の「何段目か」の名前。曲ごとに中心の音（ド）が変わっても、同じ名前で同じ感じ方ができるようにするため。決まった周波数の名前は別にあり、C・D・E…（音名）と呼ぶ。</td></tr>
<tr><td><b>楽譜</b></td><td>時間（横）と高さ（縦）を書き残して、だれでも同じ演奏を再現できるようにするため。</td></tr></tbody></table>`;

/* 音名・周波数・ドレミの対応表（押すと鳴る） */
function freqTable(){
  const N=[['C','ハ'],['C♯<br>D♭','嬰ハ／変ニ'],['D','ニ'],['D♯<br>E♭','嬰ニ／変ホ'],['E','ホ'],['F','ヘ'],['F♯<br>G♭','嬰ヘ／変ト'],['G','ト'],['G♯<br>A♭','嬰ト／変イ'],['A','イ'],['A♯<br>B♭','嬰イ／変ロ'],['B','ロ'],['C','ハ']];
  const DG=k=>{const r=(k%12+12)%12,i=[0,2,4,5,7,9,11].indexOf(r);return i<0?'—':['ド','レ','ミ','ファ','ソ','ラ','シ'][i]};
  const rows=N.map(([a,j],i)=>{const m=60+i,hz=(440*Math.pow(2,(m-69)/12)).toFixed(2).replace(/\.?0+$/,''),blk=[1,3,6,8,10].includes(i%12);
    return `<tr data-m="${m}" class="${blk?'bkey':''} ${i===9?'a4':''}"><td><b>${a}</b>${i===12?'（上）':''}</td><td>${j}</td><td class="hz">${hz}</td><td>${DG(i)}</td><td>${DG(i-7)}</td></tr>`}).join('');
  return `<table class="ftab"><thead><tr><th>音名</th><th>日本語の音名</th><th>周波数（Hz）</th><th>ドレミ<br><small>ドをCにしたとき</small></th><th>ドレミ<br><small>ドをGにしたとき</small></th></tr></thead><tbody>${rows}</tbody></table>`;
}
document.querySelectorAll('.ftab-slot').forEach(el=>el.innerHTML=freqTable());
document.addEventListener('click',e=>{const r=e.target.closest('.ftab tr[data-m]');if(!r)return;au();stopAll();sound('pno',ac.currentTime+.03,.9,nn(+r.dataset.m),.32);r.classList.remove('lit');void r.offsetWidth;r.classList.add('lit')});
/* ---- 早見表の中身（パネル） ---- */
const PANELS={
 o2:()=>({h:'決まりごとは、なぜあるのか',svg:WHY,cap:'音楽の決まりは、覚えるための暗記項目ではなく、「みんなで同じ時刻・同じ高さにそろえる」「聞いて分かる・覚えられる」ために作られた道具です。目的が分かると、決まりの形にも納得がいきます。'}),
 r0:()=>({h:'まずここ：リズムの決まりは、なぜこうなっているか',svg:splitFig(),cap:'<b>拍</b>：等間隔の目盛りがあると、次の音の時刻を予想できます。だから何人でも同じ時刻にそろえられ、体も合わせられます。<br><b>小節・拍子</b>：強い拍ごとに区切ると、長い曲でも「いまどこか」が分かります。4/4なら4拍ごと、3/4なら3拍ごとに強い拍が来ます。<br><b>音符</b>：長さは、拍を半分ずつに割ってできています（上の図）。こうすると、どの音も拍の目盛りにぴったり乗るので、数えて合わせられます。'}),
 pt:()=>({h:'音名・周波数・ドレミの対応表',svg:freqTable(),cap:'<b>音名（C・D・E…）</b>は、周波数が決まっている名前です。基準は<b>A（ラ）＝440Hz</b>（国際的な取り決め）で、半音1つ上がるごとに周波数が約1.0595倍（12回かけると2倍）になるように、ほかの音が決まります。表は真ん中の高さ（ピアノの中央のC＝C4から）です。1オクターブ下は周波数が半分、上は2倍です。<br><b>ドレミ（階名）</b>は、どの音を「ド」にするかで変わります。右の2列のように、同じGでも、ドがCなら「ソ」、ドがGなら「ド」です。行を押すと、その音が鳴ります。'}),
 p0:()=>({h:'まずここ：音の高さの決まりは、なぜこうなっているか',svg:freqFig(),btns:[['ドと上のド（2倍）',[60,72]],['ドとソ（1.5倍）',[60,67]],['ドとド♯（ぶつかる）',[60,61]]],cap:'<b>① 音の高さ＝周波数</b>：音は空気の振動で、1秒間に震える回数（周波数、単位はHz）が多いほど高い音です。<br><b>② 2倍は同じ音</b>：周波数が2倍の音は波の山が毎回そろうので、「同じ音の高い版」に聞こえます。これが1オクターブです。<br><b>③ 12段</b>：1オクターブを12段（半音）に分けると、よく響き合う音（1.5倍など）をほぼ全部含められ、どの段から始めても同じ形を作れます。<br><b>④ 7段（音階）</b>：12段から「全全半全全全半」の7つを選ぶと、ドとよく響く音が多く、半の位置が片寄っているので、どこがドかが耳で分かります。<br><b>⑤ ドレミは「何段目か」の名前</b>：決まった周波数の名前はC・D・E…（音名）で、たとえばA（ラ）＝440Hzです。ドレミ（階名）は、その曲で中心に選んだ音を「ド」として、そこから何段目かを呼ぶ名前です。だから、声で「ド」と言っても高さは決まりません。'}),
 o1:()=>({h:'まずここ：音楽は「時間」と「高さ」の2つの軸',svg:overviewFig(),ov:true,cap:'<b>リズム（横の軸）</b>＝拍の目盛りの上に、音が<b>①いつ始まり、②どのくらい続き</b>、どのくらい強いかを並べたもの。<b>拍</b>は等間隔に進む時間の目盛り、<b>小節</b>は拍を「強・弱…」のまとまりで区切ったもの。何拍で1まとまりにするか（強い拍が何拍ごとに来るか）を決めるのが<b>拍子</b>（4/4の上の4）。<br><b>音程（縦の軸）</b>＝<b>③どの高さか</b>。高さは1オクターブ（震える回数が2倍になるまで）を12段に分けたもので、上にも下にも同じ並びが繰り返す。ふつうの曲は、そのうち7段（ドレミファソラシ）を主に使う。<br><b>音符1つ</b>＝横の位置と長さ（リズム）＋縦の位置（音程）。'}),
 r1:()=>{const f=rhythmFig({m:'4/4',bl:4,bars:2,alt:'4/4拍子の楽譜の読み方',
   notes:[[0,1,'1拍'],[1,1,'1拍'],[2,1,'1拍'],[3,1,'1拍'],[4,.5,'½'],[4.5,.5,'½'],[5,1,'1拍'],[6,2,'2拍']],counts:true,
   barLab:['1小節＝4拍','1小節＝4拍（½＋½＋1＋2）'],row2:['表と裏',[[4,'表'],[4.5,'裏','cf-blue']]]});
   return {h:'① 4/4拍子の楽譜を読む',svg:f.svg,play:f,cap:'「拍」は、音が鳴っていてもいなくても同じ間隔で進む時間の目盛りです（足踏み1回＝1拍）。2小節目の二分音符は、鳴りながら3拍目と4拍目をまたいでいます。「と」は拍と拍のちょうど真ん中（裏拍）。'}},
 r2:()=>{const f=rhythmFig({m:'3/4',bl:3,bars:2,alt:'3/4拍子の楽譜の読み方',
   notes:[[0,1,'1拍'],[1,1,'1拍'],[2,1,'1拍'],[3,3,'3拍（付点二分音符）']],
   barLab:['1小節＝3拍','付点二分音符1つで3拍'],row2:['強い・弱い',[[0,'強','cf-red'],[1,'弱'],[2,'弱'],[3,'強','cf-red'],[4,'弱'],[5,'弱']]]});
   return {h:'② 3/4拍子だと？（上の数字が3）',svg:f.svg,play:f,cap:'拍子記号の上の数字だけが変わり、1小節に入る拍が3つになります。1拍目がいちばん強く、「強・弱・弱」の繰り返しになります。付点（右の点）は「1.5倍」。二分音符2拍×1.5＝3拍。'}},
 r3:()=>({h:'③ 音符と休符の長さ（四分音符＝1拍のとき）',svg:valueFig(),cap:'帯の横幅が長さです。休符は、同じ長さのあいだ音を止める記号です。1小節の音符と休符を足すと、必ず拍子の拍数（4/4なら4拍）になります。'}),
 p1:()=>{const f=scaleFig(60,{});return {h:'① 音階：ドから「全・全・半・全・全・全・半」',svg:f.svg,pitch:f,cap:'「全」は半音2つ（鍵盤で1つ飛ばし）、「半」は半音1つ（すぐ隣）。ミ→ファとシ→ドの間には黒鍵がないので、白鍵どうしでも半音です。'}},
 p2:()=>{const f=scaleFig(67,{});return {h:'② ドを動かす（移動ド）：ドをGにすると',svg:f.svg,pitch:f,cap:'間隔の並び（全・全・半・全・全・全・半）を守るために、シの段は白鍵のFではなく黒鍵のF♯になります。名前（ドレミ）を決めるのは鍵盤の場所ではなく、ドから何段目かです。①でミだったEは、ここではラです。'}},
 p3:()=>({h:'③ 落ち着く音・戻りたくなる音',svg:pullFig(),tap:true,cap:'段を押すと、その音のあとに、引っぱられる先の音が鳴ります。ドミソで止まると落ち着き、シやレで止まるとドへ動きたくなります。'})
};
const SETS={overview:['o1','o2'],rhythm:['r0','r1','r2','r3'],pitch:['p0','pt','p1','p2','p3']};
function playRhythm(box,f){
  const sv=box.querySelector('svg'),ph=sv.querySelector('.cf-ph'),ls=[...sv.querySelectorAll('.cf-len:not(.rest)')],ns=[...sv.querySelectorAll('.nh')];
  const P=Player({bpm:()=>80,len:()=>f.len,once:true,
    events:()=>{const ev=[];for(let b=0;b<f.len;b++)ev.push({at:b,k:'c',v:b%(f.len/2)===0?.9:.45});
      box._n.forEach(([b,d],j)=>ev.push({at:b,d,k:'n',j}));return ev},
    play(e,t,spb){if(e.k==='c')sound('click',t,0,null,e.v);else{sound('organ',t,e.d*spb*.96,'A4',.1);vis(t,()=>{[ls[e.j],ns[e.j]].forEach(x=>{if(!x)return;x.classList.remove('lit');void x.getBoundingClientRect();x.classList.add('lit')})})}},
    frame(pos){if(pos<0){ph.style.display='none';return}ph.style.display='';ph.setAttribute('x1',f.X(Math.floor(pos))+(pos%1)*BW);ph.setAttribute('x2',f.X(Math.floor(pos))+(pos%1)*BW)},
    state(on){box.querySelector('.cf-play').textContent=on?'■ 止める':'▶ 鳴らす';if(!on)ph.style.display='none'}});
  return P;
}
function render(el){
  const set=SETS[el.dataset.cf];if(!set||el.dataset.done)return;el.dataset.done=1;
  el.innerHTML=set.map(k=>{const p=PANELS[k]();return `<figure class="cfp" data-k="${k}"><figcaption class="cfh"><b>${p.h}</b>${p.play||p.pitch||p.ov?'<button class="btn alt cf-play" type="button">▶ 鳴らす</button>':''}${p.btns?`<span class="cf-bts">${p.btns.map((b,i)=>`<button class="btn alt cf-bt" type="button" data-i="${i}">▶ ${b[0]}</button>`).join('')}</span>`:''}</figcaption><div class="cfw">${p.svg}</div><p class="cfc">${p.cap}</p></figure>`}).join('');
  set.forEach(k=>{const box=el.querySelector(`.cfp[data-k="${k}"]`),p=PANELS[k]();
    if(p.play){const src={r1:[[0,1],[1,1],[2,1],[3,1],[4,.5],[4.5,.5],[5,1],[6,2]],r2:[[0,1],[1,1],[2,1],[3,3]]}[k];box._n=src;
      let P=null;box.querySelector('.cf-play').onclick=()=>{P=P||playRhythm(box,p.play);P.on?P.stop():P.start()}}
    if(p.btns){box.querySelector('.cf-bts').addEventListener('click',e=>{const b=e.target.closest('.cf-bt');if(!b)return;au();stopAll();const ms=p.btns[+b.dataset.i][1],t0=ac.currentTime+.05;
      ms.forEach((m,i)=>sound('pno',t0+i*.6,.55,nn(m),.3));ms.forEach(m=>sound('pno',t0+1.3,1.4,nn(m),.26))})}
    if(p.ov){const sv=box.querySelector('svg');let on=false;
      box.querySelector('.cf-play').onclick=()=>{au();stopAll();const t0=ac.currentTime+.1,spb=60/84;for(let b=0;b<8;b++)sound('click',t0+b*spb,0,null,b%4===0?.9:.45);
        OVM.forEach(([b,d,st],j)=>{sound('pno',t0+b*spb,d*spb*.95,nn(60+st),.3);vis(t0+b*spb,()=>{const r=sv.querySelector(`.ov-n[data-j="${j}"]`),k=sv.querySelector(`[data-m="${60+st}"]`);[r,k].forEach(x=>{if(!x)return;x.classList.remove('lit');void x.getBoundingClientRect();x.classList.add('lit')})})})};
      sv.addEventListener('pointerdown',e=>{const r=e.target.closest('[data-m]');if(!r)return;au();sound('pno',ac.currentTime+.03,.6,nn(+r.dataset.m),.3)})}
    if(p.pitch){const sv=box.querySelector('svg'),ns=[...sv.querySelectorAll('.nh')];
      box.querySelector('.cf-play').onclick=()=>{au();const t0=ac.currentTime+.08;p.pitch.ms.forEach((m,i)=>{sound('pno',t0+i*.42,.4,nn(m),.3);vis(t0+i*.42,()=>{const n=ns[i],k2=sv.querySelector(`[data-m="${m}"]`);[n,k2].forEach(x=>{if(!x)return;x.classList.remove('lit');void x.getBoundingClientRect();x.classList.add('lit')})})})};
      sv.addEventListener('pointerdown',e=>{const r=e.target.closest('[data-m]');if(!r)return;au();const m=+r.dataset.m;sound('pno',ac.currentTime+.03,.6,nn(m),.3);r.classList.remove('lit');void r.getBoundingClientRect();r.classList.add('lit')})}
    if(p.tap){const sv=box.querySelector('svg');sv.addEventListener('pointerdown',e=>{const s=e.target.closest('.cf-step');if(!s)return;au();const d=+s.dataset.d,to={6:7,1:0,3:2,5:4}[d],t0=ac.currentTime+.05;
      sound('pno',t0,.7,nn(60+ST[d]),.3);s.classList.remove('lit');void s.getBoundingClientRect();s.classList.add('lit');
      if(to!=null){sound('pno',t0+.75,1,nn(60+ST[to]),.3);vis(t0+.75,()=>{const s2=sv.querySelector(`.cf-step[data-d="${to}"]`);s2.classList.remove('lit');void s2.getBoundingClientRect();s2.classList.add('lit')})}})}
  });
}
document.querySelectorAll('.cfig[data-cf]').forEach(render);
})();
