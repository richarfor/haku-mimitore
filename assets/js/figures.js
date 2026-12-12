/* 教本の図解（SVG）。<figure data-fig="名前"> の .fb に描く */
{
const tx=(x,y,s,o={})=>`<text x="${x}" y="${y}" font-size="${o.fs||14}" fill="${o.c||'var(--ink)'}" text-anchor="${o.a||'start'}" font-weight="${o.w||400}"${o.z?' font-family="Zen Maru Gothic, sans-serif"':''}>${s}</text>`;
const rc=(x,y,w,h,f,o={})=>`<rect x="${x}" y="${y}" width="${Math.max(0,w)}" height="${h}" rx="${o.rx??6}" fill="${f}"${o.s?` stroke="${o.s}" stroke-width="${o.sw||1.5}"`:''}${o.d?` stroke-dasharray="${o.d}"`:''}/>`;
const ln=(x1,y1,x2,y2,c='var(--g3)',w=1.5,d='')=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}"${d?` stroke-dasharray="${d}"`:''} stroke-linecap="round"/>`;
const ci=(x,y,r,f,o={})=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"${o.s?` stroke="${o.s}" stroke-width="${o.sw||2}"`:''}/>`;
function ar(x1,y1,x2,y2,c='var(--ink)',w=2,d=''){const a=Math.atan2(y2-y1,x2-x1),h=9,p=t=>`${(x2-h*Math.cos(a+t)).toFixed(1)},${(y2-h*Math.sin(a+t)).toFixed(1)}`;return ln(x1,y1,x2-5*Math.cos(a),y2-5*Math.sin(a),c,w,d)+`<polygon points="${x2},${y2} ${p(.45)} ${p(-.45)}" fill="${c}"/>`}
const svg=(h,b,label)=>`<svg viewBox="0 0 680 ${h}" role="img" aria-label="${label}">${b}</svg>`;
const gl=(k,x,y,sc=1)=>glyph(k).replace('<svg ',`<svg x="${x}" y="${y}" `).replace('width="48" height="72"',`width="${48*sc}" height="${72*sc}"`);
const head=(x,y,f=1,rx=8)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${rx*.7}" transform="rotate(-20 ${x} ${y})" fill="${f?'var(--ink)':'none'}" stroke="var(--ink)" stroke-width="2"/>`;
const staff=(x1,x2,yb,sp=14)=>Array.from({length:5},(_,i)=>ln(x1,yb-i*sp,x2,yb-i*sp,'var(--g2)',1.2)).join('');
const br=(x1,x2,y,label,c='var(--ink)')=>ln(x1,y,x2,y,c,1.5)+ln(x1,y-6,x1,y+6,c,1.5)+ln(x2,y-6,x2,y+6,c,1.5)+tx((x1+x2)/2,y+20,label,{a:'middle',fs:13,c});
const blk=(x,y,w,h,f,lab,lc='var(--on)',o={})=>rc(x+1.5,y,w-3,h,f,o)+(lab?tx(x+w/2,y+h/2+5,lab,{a:'middle',fs:o.fs||13,c:lc,w:500}):'');
const SOLF={C:'ド',D:'レ',E:'ミ',F:'ファ',G:'ソ',A:'ラ',B:'シ'};
const NN={4:'全音符',3:'付点二分',2:'二分',1.5:'付点四分',1:'四分',.5:'八分'};

const F={};

F.hero=()=>{
  const x0=110,bw=65;let b='';
  [0,1].forEach(k=>{b+=rc(x0+k*4*bw-10,14,4*bw-4,230,'none',{s:'var(--g3)',d:'6 6',rx:16})+tx(x0+k*4*bw,36,`${k+1}小節目`,{fs:13,c:'var(--mut)'})});
  [['メロディ',80],['和音',124],['ドラム',166],['拍',206]].forEach(([s,y])=>b+=tx(20,y,s,{fs:13,c:'var(--mut)'}));
  [[0,1,'C'],[1,1,'C'],[2,1,'G'],[3,1,'G'],[4,1,'A'],[5,1,'A'],[6,2,'G']].forEach(([a,d,p])=>b+=blk(x0+a*bw,60,d*bw,28,'var(--teal)',SOLF[p]));
  [[0,4,'C'],[4,2,'F'],[6,2,'C']].forEach(([a,d,p])=>b+=blk(x0+a*bw,104,d*bw,28,'var(--yel)',p,'var(--ink)'));
  for(let i=0;i<8;i++){b+=rc(x0+i*bw+2,150,i%2?14:22,22,i%2?'var(--g3)':'var(--g2)',{rx:5});b+=ci(x0+i*bw,206,i%4===0?9:5.5,'var(--red)')+tx(x0+i*bw,232,(i%4)+1,{a:'middle',fs:12,c:'var(--mut)'})}
  b+=ar(x0-6,262,648,262,'var(--ink)',2)+tx(648,256,'時間',{a:'end',fs:12,c:'var(--mut)'});
  return svg(276,b,'全パートが同じ拍と小節の上に並んだ図');
};

function wave(x0,cy,len,per,amp,shape){
  let d='';
  for(let t=0;t<=len;t+=1){const e=shape(t/len);d+=(t?'L':'M')+(x0+t)+' '+(cy-amp*e*Math.sin(2*Math.PI*t/per)).toFixed(1)+' '}
  return `<path d="${d}" fill="none" stroke="var(--teal)" stroke-width="2"/>`;
}
F.wave=()=>{
  const x0=130;let b='';
  const env=r=>r<.03?r/.03:r>.82?(1-r)/.18:1-(r-.03)*.25;
  b+=ln(x0,30,x0,222,'var(--red)',2,'5 5')+tx(x0,22,'始まり（鳴り始める瞬間）',{a:'middle',fs:13,c:'var(--red)',w:500});
  b+=tx(20,74,'短い音',{w:700})+wave(x0,70,110,12,26,env)+br(x0,x0+110,110,'長さ');
  b+=tx(20,174,'長い音',{w:700})+wave(x0,170,470,12,26,env)+br(x0,x0+470,210,'長さ');
  return svg(240,b,'短い音と長い音の波の図。始まりは同じ位置で、長さだけが違う');
};

F.ruler=()=>{
  const x0=110,ps=130;let b='';
  const row=(y,bpm,n,lab)=>{
    let s=tx(20,y+5,'BPM '+bpm,{w:700})+ln(x0,y,x0+4*ps,y,'var(--g3)',2);
    const st=ps*60/bpm;
    for(let i=0;i<n;i++){const x=x0+i*st;s+=ci(x,y,i===1?10:6,'var(--red)',i===1?{s:'var(--play)',sw:3}:{})+tx(x,y-16,i+1,{a:'middle',fs:12,c:'var(--mut)'})}
    s+=tx(x0+st+16,y+28,lab,{fs:13,c:'var(--ink)',w:500});
    return s;
  };
  b+=row(50,60,4,'2拍目＝1秒後')+row(130,120,8,'2拍目＝0.5秒後');
  b+=ln(x0,190,x0+4*ps,190,'var(--ink)',1.5);
  for(let i=0;i<=4;i++)b+=ln(x0+i*ps,184,x0+i*ps,196,'var(--ink)',1.5)+tx(x0+i*ps,214,i+'秒',{a:'middle',fs:12});
  return svg(226,b,'BPM60とBPM120の拍の間隔を秒の物差しと比べた図');
};

F.grouping=()=>{
  const x0=130,st=42;let b='';
  [[2,'2拍子',55],[3,'3拍子',130],[4,'4拍子',205]].forEach(([n,lab,y])=>{
    b+=tx(20,y+5,lab,{w:700,z:1,fs:16});
    for(let g=0;g<12/n;g++)b+=rc(x0+g*n*st-18,y-22,n*st-6,44,'none',{s:'var(--g3)',rx:16});
    for(let i=0;i<12;i++)b+=ci(x0+i*st,y,i%n===0?11:6,i%n===0?'var(--red)':'var(--g2)');
  });
  return svg(236,b,'12個の拍を2つ、3つ、4つずつ束ねた図');
};

F.address=()=>{
  const x0=40,bw=150,c=37.5;let b='';
  for(let k=0;k<4;k++){
    b+=tx(x0+k*bw+4,34,`${k+1}小節目`,{fs:13,c:'var(--mut)'});
    for(let i=0;i<4;i++){const hi=k===2&&i===1;b+=rc(x0+k*bw+i*c+1.5,44,c-3,40,hi?'var(--yel)':'var(--g1)',{rx:5})+tx(x0+k*bw+i*c+c/2,69,i+1,{a:'middle',fs:12,c:hi?'var(--ink)':'var(--mut)',w:hi?700:400})}
    if(k)b+=ln(x0+k*bw,38,x0+k*bw,90,'var(--ink)',3);
  }
  const x=x0+2*bw+c*1.5;
  b+=ar(x,128,x,92,'var(--ink)',2)+tx(x,148,'「3小節目の2拍目」と住所のように言える',{a:'middle',fs:13,w:500});
  return svg(160,b,'4つの小節と、3小節目の2拍目を指した図');
};

F.spacing=()=>{
  const ys=112;let b=tx(20,22,'本物の楽譜：長さは「形」で書く。横の間隔は時間に比例しない',{fs:13,c:'var(--mut)'});
  b+=staff(40,640,ys,10)+ln(40,ys-40,40,ys,'var(--ink)',2)+ln(640,ys-40,640,ys,'var(--ink)',2);
  const nx=[130,270,410,530],ks=['h','q','e','e'];
  ks.forEach((k,i)=>b+=gl(k,nx[i]-18,ys-20-52));
  b+=tx(20,168,'時間どおりに並べ直すと：横幅＝長さ',{fs:13,c:'var(--mut)'});
  const x0=100,bw=135,ds=[[0,2,'二分'],[2,1,'四分'],[3,.5,'八分'],[3.5,.5,'八分']];
  ds.forEach(([a,d,l],i)=>{b+=ln(nx[i],ys+8,x0+a*bw+6,180,'var(--g3)',1.5,'4 4')+blk(x0+a*bw,182,d*bw,32,'var(--teal)',l)});
  for(let i=0;i<4;i++)b+=ci(x0+i*bw,232,i?5.5:8,'var(--red)')+tx(x0+i*bw,254,i+1,{a:'middle',fs:12,c:'var(--mut)'});
  return svg(264,b,'楽譜の音符の並びと、時間どおりに並べたブロックを比べた図');
};

F.dot=()=>{
  let b=gl('q',18,8)+blk(80,34,150,32,'var(--teal)','四分音符 1拍');
  b+=tx(246,57,'＋',{a:'middle',fs:20,w:700})+blk(262,34,75,32,'var(--tl)','半分 0.5','var(--ink)');
  b+=tx(354,57,'＝',{a:'middle',fs:20,w:700})+blk(372,34,225,32,'var(--teal)','付点四分音符 1.5拍')+gl('dq',604,8);
  return svg(96,b,'付点四分音符は四分音符とその半分を足した長さ');
};

F.timesig=()=>{
  let b=tx(120,100,'3',{a:'middle',fs:92,w:700,z:1})+tx(120,190,'4',{a:'middle',fs:92,w:700,z:1});
  b+=ar(170,68,250,68,'var(--red)',2)+tx(262,64,'上の数字：1小節に入る拍の数',{fs:16,w:700})+tx(262,88,'3 → 1小節に3拍',{fs:14,c:'var(--mut)'});
  b+=ar(170,158,250,158,'var(--teal)',2)+tx(262,154,'下の数字：1拍として数える音符',{fs:16,w:700})+tx(262,178,'4 → 四分音符（全音符を4つに割った長さ）',{fs:14,c:'var(--mut)'});
  return svg(206,b,'拍子記号3/4の上下の数字の意味');
};

F.capacity=()=>{
  const x0=150,bw=150;let b=tx(x0,22,'3/4 の箱（四分音符3つ分）',{fs:14,w:700});
  for(let i=0;i<3;i++)b+=tx(x0+i*bw+bw/2,44,`${i+1}拍目`,{a:'middle',fs:12,c:'var(--mut)'});
  const P=[[1,1,1],[2,1],[.5,.5,1,1],[3]];
  P.forEach((p,r)=>{const y=56+r*50;let a=0;b+=rc(x0-4,y-4,3*bw+8,44,'none',{s:'var(--g3)',rx:10})+tx(20,y+23,`音 ${p.length}つ`,{w:700});
    p.forEach(d=>{b+=blk(x0+a*bw,y,d*bw,36,'var(--teal)',NN[d]);a+=d});b+=tx(x0+3*bw+16,y+23,'合計3 合格',{fs:13,c:'var(--teal)',w:700})});
  for(let i=1;i<3;i++)b+=ln(x0+i*bw,50,x0+i*bw,250,'var(--red)',1.2,'4 5');
  return svg(256,b,'3拍の箱を、音の数が違う4通りの音符で埋めた図');
};

F.position=()=>{
  const x0=80,bw=140;let b='';
  [[0,.5,'八分'],[.5,.5,'八分'],[1,1,'四分'],[2,2,'二分']].forEach(([a,d,l])=>{b+=blk(x0+a*bw,64,d*bw,34,'var(--teal)',l)+tx(x0+a*bw+4,54,fmt(a)+'から',{fs:12,c:'var(--red)',w:500})+ln(x0+a*bw,100,x0+a*bw,134,'var(--g3)',1.2,'3 4')});
  b+=ln(x0,140,x0+4*bw,140,'var(--ink)',1.5);
  for(let i=0;i<=8;i++){const x=x0+i*bw/2,big=i%2===0;b+=ln(x,big?132:136,x,big?148:144,'var(--ink)',1.5)+tx(x,166,fmt(i/2),{a:'middle',fs:12,c:'var(--mut)'});if(i<8)b+=tx(x,186,big?'表':'裏',{a:'middle',fs:12,c:big?'var(--red)':'var(--mut)',w:big?700:400})}
  return svg(196,b,'音符の始まる位置を、前の音符の長さの合計で求める図');
};

F.cross=()=>{
  const x0=80,bw=140;let b='';
  for(let i=0;i<=4;i++)b+=ln(x0+i*bw,40,x0+i*bw,118,i===1?'var(--red)':'var(--g3)',i===1?2.5:1.2,i===1?'':'4 4');
  [[0,.5],[.5,1],[1.5,.5],[2,1],[3,1]].forEach(([a,d],i)=>{b+=blk(x0+a*bw,58,d*bw,36,i===1?'var(--teal)':'var(--tl)',NN[d],i===1?'var(--on)':'var(--ink)',i===1?{s:'var(--play)',sw:3}:{})+ci(x0+a*bw+9,76,3.5,i===1?'var(--on)':'var(--ink)')});
  for(let i=0;i<4;i++)b+=ci(x0+i*bw,138,i?5.5:8,'var(--red)')+tx(x0+i*bw+12,143,i+1,{fs:12,c:'var(--mut)'});
  b+=ar(x0+bw,186,x0+bw,150,'var(--red)',2)+tx(x0+bw+12,196,'2拍目の目盛り：拍は進むが、新しい音は始まらない',{fs:13,c:'var(--red)',w:500});
  return svg(206,b,'四分音符が2拍目の目盛りをまたいで伸びる図');
};

F.tieslur=()=>{
  let b=tx(40,26,'タイ（同じ高さ）',{w:700,z:1,fs:16})+tx(370,26,'スラー（違う高さ）',{w:700,z:1,fs:16});
  b+=staff(40,310,110,12)+staff(370,640,110,12);
  b+=head(120,86)+ln(127.4,86,127.4,50,'var(--ink)',2)+head(230,86)+ln(237.4,86,237.4,50,'var(--ink)',2);
  b+=`<path d="M122 98 Q175 122 228 98" fill="none" stroke="var(--red)" stroke-width="2.5"/>`;
  b+=head(450,92)+ln(442.6,92,442.6,126,'var(--ink)',2)+head(560,68)+ln(552.6,68,552.6,104,'var(--ink)',2);
  b+=`<path d="M448 76 Q505 30 562 54" fill="none" stroke="var(--red)" stroke-width="2.5"/>`;
  b+=blk(50,150,270,32,'var(--teal)','1つの長い音（1回だけ鳴る）')+ci(62,166,3.5,'var(--on)');
  b+=blk(410,150,110,32,'var(--teal)','音1')+blk(520,150,110,32,'var(--teal)','音2')+ci(420,166,3.5,'var(--on)')+ci(530,166,3.5,'var(--on)');
  b+=tx(520,206,'2回鳴らし、切れ目なくつなぐ',{a:'middle',fs:13,c:'var(--mut)'})+tx(185,206,'長さを足して、鳴らすのは1回',{a:'middle',fs:13,c:'var(--mut)'});
  return svg(216,b,'タイとスラーの見た目と鳴り方の違い');
};

F.syncop=()=>{
  const x0=80,bw=140;let b='';
  b+=tx(x0+2*bw,22,'予測：3拍目で音が来るはず',{a:'middle',fs:13,c:'var(--mut)',w:500})+ar(x0+2*bw,30,x0+2*bw,66,'var(--g2)',2,'5 4');
  [[0,1],[1,.5],[1.5,1.5],[3,1]].forEach(([a,d],i)=>b+=blk(x0+a*bw,72,d*bw,36,i===2?'var(--teal)':'var(--tl)','',null,i===2?{s:'var(--play)',sw:3}:{})+ci(x0+a*bw+9,90,3.5,i===2?'var(--on)':'var(--ink)'));
  for(let i=0;i<4;i++)b+=ln(x0+i*bw,66,x0+i*bw,116,'var(--g3)',1.2,'4 4')+ci(x0+i*bw,134,i===0?9:i===2?7.5:5,'var(--red)')+tx(x0+i*bw+13,139,i+1,{fs:12,c:'var(--mut)'});
  b+=tx(x0+1.5*bw,180,'実際：半拍早く（2拍目の裏で）始まり、3拍目をまたいで伸びる',{fs:13,c:'var(--ink)',w:500})+ar(x0+1.5*bw+6,166,x0+1.5*bw+6,114,'var(--ink)',2);
  return svg(192,b,'シンコペーションで、強い拍の半拍前から音が始まる図');
};

F.groups=()=>{
  const x0=230,st=60;let b='';
  const row=(y,sz,n,t1,t2)=>{
    let s=tx(30,y-2,t1,{w:700,z:1,fs:22})+tx(30,y+20,t2,{fs:13,c:'var(--mut)'});
    for(let g=0;g<6/n;g++){const a=x0+g*n*st-16,z=x0+(g*n+n-1)*st+16;s+=ln(a,y-34,z,y-34,'var(--ink)',1.8)+ln(a,y-34,a,y-26,'var(--ink)',1.8)+ln(z,y-34,z,y-26,'var(--ink)',1.8)}
    sz.forEach((r,i)=>s+=ci(x0+i*st,y,r,r>=9?'var(--red)':'var(--g2)')+tx(x0+i*st,y+32,i+1,{a:'middle',fs:11,c:'var(--mut)'}));
    return s;
  };
  b+=row(70,[13,6,9,6,9,6],2,'3/4','2つずつ × 3組')+row(180,[13,6,6,10,6,6],3,'6/8','3つずつ × 2組');
  return svg(226,b,'同じ6つの八分音符を3/4と6/8で束ねた図');
};

F.triplet=()=>{
  let b=ln(190,20,190,150,'var(--red)',2)+ln(490,20,490,150,'var(--red)',2);
  b+=tx(20,57,'2つに割る',{w:700})+blk(190,36,150,34,'var(--teal)','八分')+blk(340,36,150,34,'var(--teal)','八分');
  b+=tx(20,127,'3つに割る',{w:700})+tx(20,145,'（三連符）',{fs:13,c:'var(--mut)'});
  b+=ln(196,92,484,92,'var(--vio)',1.8)+ln(196,92,196,99,'var(--vio)',1.8)+ln(484,92,484,99,'var(--vio)',1.8)+tx(340,88,'3',{a:'middle',fs:15,w:700,c:'var(--vio)'});
  for(let i=0;i<3;i++)b+=blk(190+i*100,106,100,34,'var(--vio)','1/3');
  b+=tx(340,172,'どちらも合計は1拍',{a:'middle',fs:13,c:'var(--mut)'});
  return svg(182,b,'1拍を2つに割る場合と3つに割る三連符の比較');
};

F.freq=()=>{
  const x0=170,L=450;let b='';
  b+=tx(20,66,'低い音',{w:700})+tx(20,86,'ふるえが遅い',{fs:13,c:'var(--mut)'})+wave(x0,70,L,L/3,28,()=>1);
  b+=tx(20,156,'高い音',{w:700})+tx(20,176,'ふるえが速い',{fs:13,c:'var(--mut)'})+wave(x0,160,L,L/9,28,()=>1);
  b+=br(x0,x0+L,210,'同じ時間の長さ');
  return svg(240,b,'低い音と高い音の振動の速さの違い');
};

const sy=(n,yb=170,sp=14)=>{const d='CDEFGAB'.indexOf(n[0])+7*+n[1];return yb-(d-30)*sp/2};
F.staff=()=>{
  let b=staff(110,620,170)+ln(110,114,110,170,'var(--ink)',2)+ln(620,114,620,170,'var(--ink)',2);
  const N=[['C5',140,1],['C5',200,1],['G5',260,1],['G5',320,1],['A5',410,1],['A5',470,1],['G5',540,0]];
  b+=ln(372,114,372,170,'var(--ink)',2);
  N.forEach(([n,x,f])=>{const y=sy(n);if(n==='A5')b+=ln(x-15,y,x+15,y,'var(--ink)',1.5);b+=head(x,y,f)+ln(x+7.4,y,x+7.4,y-38,'var(--ink)',2)+tx(x,200,SOLF[n[0]],{a:'middle',fs:13,c:'var(--teal)',w:700})});
  b+=ar(70,180,70,56,'var(--ink)',2)+tx(70,46,'高い',{a:'middle',fs:13,w:500})+tx(70,198,'低い',{a:'middle',fs:13,c:'var(--mut)'});
  b+=ar(110,226,630,226,'var(--ink)',2)+tx(630,216,'時間',{a:'end',fs:13,w:500});
  return svg(240,b,'五線の上のきらきら星。縦が高さ、横が時間');
};

F.chords=()=>{
  let b=staff(120,620,160);
  [['C',220,['C4','E4','G4'],'ド・ミ・ソ'],['F',370,['F4','A4','C5'],'ファ・ラ・ド'],['G',520,['G4','B4','D5'],'ソ・シ・レ']].forEach(([c,x,ns,s])=>{
    ns.forEach(n=>{const y=sy(n,160);if(n==='C4')b+=ln(x-16,y,x+16,y,'var(--ink)',1.5);b+=head(x,y,0,9)});
    b+=tx(x,206,c,{a:'middle',fs:20,w:700,z:1,c:'var(--ink)'})+tx(x,228,s,{a:'middle',fs:12,c:'var(--mut)'});
  });
  b+=ar(96,96,96,180,'var(--g2)',1.5)+ar(96,180,96,96,'var(--g2)',1.5)+tx(86,142,'同時',{a:'end',fs:13,w:500});
  return svg(240,b,'C、F、Gの和音を五線に縦に重ねた図');
};

F.form=()=>{
  const x0=40,pb=600/28;let a=0,b=tx(40,26,'1曲の流れ（例）：小節の数でできたブロック',{fs:13,c:'var(--mut)'});
  [['イントロ',4,'var(--vio)'],['Aメロ',8,'var(--teal)'],['Bメロ',8,'var(--vio)'],['サビ',8,'var(--teal)']].forEach(([n,k,c])=>{
    const x=x0+a*pb,w=k*pb;b+=rc(x+1.5,40,w-3,60,c,{rx:10});
    for(let i=1;i<k;i++)b+=ln(x+i*pb,88,x+i*pb,96,'var(--on)',1.5);
    b+=tx(x+12,66,n,{fs:15,w:700,c:'var(--on)'})+tx(x+12,84,`${k}小節`,{fs:12,c:'var(--on)'})+tx(x+w/2,124,`${k*2}秒`,{a:'middle',fs:12,c:'var(--mut)'});
    a+=k;
  });
  b+=tx(40,150,'（4/4・BPM 120 なら 1小節＝2秒）',{fs:12,c:'var(--mut)'});
  return svg(160,b,'イントロ、Aメロ、Bメロ、サビを小節の数のブロックで表した図');
};
F.parts=F.hero;
F.link=()=>{
  const x0=150,bw=100;let b='';
  b+=tx(20,44,'拍（目盛り）',{w:700})+tx(20,62,'テンポで秒数が決まる',{fs:12,c:'var(--mut)'});
  b+=ln(x0,40,x0+4*bw+40,40,'var(--g3)',2);
  for(let i=0;i<4;i++)b+=ci(x0+i*bw,40,i===0?8:5.5,'var(--red)')+tx(x0+i*bw,24,i+1+'拍目',{a:'middle',fs:12,c:'var(--mut)'});
  b+=ln(x0+4*bw,32,x0+4*bw,48,'var(--g2)',2);
  [[86,1,'四分音符＝1拍'],[126,2,'二分音符＝2拍'],[166,4,'全音符＝4拍']].forEach(([y,d,l],i)=>{b+=blk(x0,y,d*bw,30,'var(--teal)',l);if(i===0)b+=tx(20,y+20,'音符',{w:700})+tx(20,y+38,'目盛り何個分か',{fs:12,c:'var(--mut)'})});
  for(let i=0;i<=4;i++)b+=ln(x0+i*bw,52,x0+i*bw,200,'var(--g3)',1,'3 5');
  b+=tx(20,240,'4/4の小節',{w:700})+tx(20,258,'4拍の箱',{fs:12,c:'var(--mut)'});
  b+=rc(x0-6,222,4*bw+12,44,'none',{s:'var(--ink)',sw:2,rx:10})+blk(x0,229,4*bw,30,'var(--teal)','全音符がちょうど入る');
  b+=tx(20,310,'3/4の小節',{w:700})+tx(20,328,'3拍の箱',{fs:12,c:'var(--mut)'});
  b+=blk(x0,299,3*bw,30,'var(--teal)','全音符の3拍分')+rc(x0+3*bw+1.5,299,bw-3,30,'none',{s:'var(--red)',sw:2,d:'5 4'})+tx(x0+3.5*bw,319,'はみ出す',{a:'middle',fs:13,c:'var(--red)',w:700});
  b+=rc(x0-6,292,3*bw+12,44,'none',{s:'var(--ink)',sw:2,rx:10});
  return svg(350,b,'拍の目盛り、音符の長さ、4/4と3/4の小節の関係');
};
/* ===== 音程編の図 ===== */
const DRM=['ド','レ','ミ','ファ','ソ','ラ','シ','ド'],STP=[0,2,4,5,7,9,11,12],LTR=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];
function kbd(x0,y,ww,h,lo,hi,root,lab){
  const W=[],Bk=[];for(let m=lo;m<=hi;m++){const pc=m%12;([1,3,6,8,10].includes(pc)?Bk:W).push({m,wi:W.length})}
  const sc=root==null?[]:STP.map(s=>root+s);let b='';
  W.forEach(k=>{const i=sc.indexOf(k.m);b+=rc(x0+k.wi*ww,y,ww-2,h,i>=0?'#ddd8ca':'#fbfaf6',{rx:4,s:'var(--g3)',sw:1})+tx(x0+k.wi*ww+ww/2-1,y+h-8,LTR[k.m%12],{a:'middle',fs:11,c:'#555'});if(i>=0&&lab)b+=tx(x0+k.wi*ww+ww/2-1,y+h-26,DRM[i],{a:'middle',fs:12,w:700,c:'#22211e'})});
  Bk.forEach(k=>{const i=sc.indexOf(k.m),x=x0+k.wi*ww-ww*.3;b+=rc(x,y,ww*.6-1,h*.6,'#26262b',{rx:3});if(i>=0){b+=ci(x+ww*.3,y+h*.6-12,9,'#8a867b');if(lab)b+=tx(x+ww*.3,y+h*.6-8,DRM[i],{a:'middle',fs:10,w:700,c:'#fff'})}});
  return b;
}
F.p_movable=()=>{
  let b=tx(20,60,'ハ長調',{w:700})+tx(20,80,'Cがド',{fs:13,c:'var(--mut)'})+kbd(140,24,34,92,60,83,60,1);
  b+=tx(20,180,'ト長調',{w:700})+tx(20,200,'Gがド',{fs:13,c:'var(--mut)'})+kbd(140,144,34,92,60,83,67,1);
  return svg(248,b,'ハ長調とト長調で、ドレミの位置が鍵盤の上で動く図');
};
F.p_freq=()=>{
  let b='';const xs=[110,250,390,530],fr=[110,220,440,880];
  xs.forEach((x,i)=>{b+=ci(x,92,i===2?14:11,'var(--teal)')+tx(x,60,'ラ',{a:'middle',fs:18,w:700,z:1})+tx(x,128,fr[i]+'Hz',{a:'middle',fs:13,c:'var(--mut)'});
    if(i<3)b+=`<path d="M${x+16} 80 Q${x+70} 40 ${xs[i+1]-16} 80" fill="none" stroke="var(--red)" stroke-width="2"/>`+tx(x+70,46,'×2',{a:'middle',fs:13,c:'var(--red)',w:700})});
  b+=ar(90,156,600,156,'var(--ink)',1.5)+tx(600,148,'高い',{a:'end',fs:12,c:'var(--mut)'});
  return svg(168,b,'ラの音が2倍ずつ高くなっても同じ名前になる図');
};
F.p_keyboard=()=>{
  const x0=60,ww=70;let b=kbd(x0,40,ww,140,60,72,null,0);
  const W=[60,62,64,65,67,69,71,72],Bk=[61,63,66,68,70];
  const cx=m=>{const wi=W.indexOf(m);if(wi>=0)return x0+wi*ww+ww/2-1;const p=W.filter(w=>w<m).length;return x0+p*ww};
  for(let m=60;m<=72;m++)b+=tx(cx(m),30,m-60,{a:'middle',fs:12,c:Bk.includes(m)?'var(--ink)':'var(--mut)',w:Bk.includes(m)?700:400});
  b+=tx(30,30,'段',{a:'middle',fs:12,c:'var(--mut)'});
  const br2=(a,c,l,col)=>{const x1=cx(a),x2=cx(c);return ln(x1,196,x2,196,col,2)+ln(x1,190,x1,202,col,2)+ln(x2,190,x2,202,col,2)+tx((x1+x2)/2,218,l,{a:'middle',fs:13,c:col,w:700})};
  b+=br2(60,62,'全音（2段）','var(--ink)')+br2(64,65,'半音','var(--red)')+br2(71,72,'半音','var(--red)')+br2(67,69,'全音','var(--ink)');
  return svg(228,b,'鍵盤の12の段と、半音・全音の位置');
};
F.p_scale=()=>{
  let b='';const x0=50,w=70,base=226,u=13;
  STP.forEach((s,i)=>{const x=x0+i*(w+3),top=base-30-s*u;b+=rc(x,top,w,base-top,i===0||i===7?'var(--teal)':'var(--tl)',{rx:8})+tx(x+w/2,top+24,DRM[i],{a:'middle',fs:16,w:700,c:i===0||i===7?'var(--on)':'var(--ink)'});
    if(i<7){const d=STP[i+1]-s,y2=base-30-STP[i+1]*u;b+=tx(x+w+1.5,y2-8,d===1?'半':'全',{a:'middle',fs:14,w:700,c:d===1?'var(--red)':'var(--mut)'})}});
  return svg(236,b,'長音階の階段。全・全・半・全・全・全・半');
};
F.p_tension=()=>{
  const x=230,yb=226,st=28;let b='';
  const y=i=>yb-i*st;
  b+=ln(x,y(0),x,y(7),'var(--g3)',3);
  [[1,0,0],[3,2,1],[5,4,0],[6,7,1]].forEach(([a,c,strong])=>{const x2=x+(a===6||a===5?-48:48);b+=`<path d="M${x2>x?x+16:x-16} ${y(a)} Q${x2} ${(y(a)+y(c))/2} ${x2>x?x+16:x-16} ${y(c)+(c>a?8:-8)}" fill="none" stroke="${strong?'var(--red)':'var(--g2)'}" stroke-width="${strong?3:2}"/>`});
  DRM.forEach((n,i)=>{const s=[0,2,4,7].includes(i);b+=ci(x,y(i),s?14:10,s?'var(--teal)':'var(--g2)')+tx(x-28,y(i)+5,n,{a:'end',fs:15,w:700})});
  b+=tx(x+80,y(6)+5,'シ：上のドへ強く（半音）',{fs:13,c:'var(--red)',w:500})+tx(x+80,y(3)+5,'ファ：下のミへ強く（半音）',{fs:13,c:'var(--red)',w:500});
  b+=tx(x+80,y(1)+5,'レ：下のドへ',{fs:13,c:'var(--mut)'})+tx(x+80,y(5)+5,'ラ：下のソへ（またはシを通って上のドへ）',{fs:13,c:'var(--mut)'});
  b+=tx(x+80,y(0)+5,'ド・ミ・ソ：落ち着いた音',{fs:13,c:'var(--teal)',w:700});
  return svg(240,b,'音階の音の落ち着き方と、引っぱられる方向の図');
};
F.p_interval=()=>{
  const x0=60,st=46,yr=150;let b=ln(x0,yr,x0+12*st,yr,'var(--ink)',2);
  for(let i=0;i<=12;i++){b+=ln(x0+i*st,yr-6,x0+i*st,yr+6,'var(--ink)',1.5)+tx(x0+i*st,yr+22,i,{a:'middle',fs:12,c:'var(--mut)'});const k=STP.indexOf(i);if(k>=0)b+=tx(x0+i*st,yr+42,DRM[k],{a:'middle',fs:13,w:700,c:'var(--teal)'})}
  [['長2度',2,0],['短3度',3,1],['長3度',4,0],['完全4度',5,1],['完全5度',7,0],['長6度',9,1],['完全8度',12,0]].forEach(([n,k,r])=>{const x=x0+k*st,yt=r?78:36;b+=ln(x,yt+8,x,yr-8,'var(--g3)',1.2,'3 4')+ci(x,yr,6,'var(--red)')+tx(x,yt,n,{a:'middle',fs:13,w:700})});
  b+=ci(x0,yr,7,'var(--ink)')+tx(x0,yr-16,'ド',{a:'middle',fs:13,w:700});
  return svg(206,b,'ドから数えた半音の数と音程の名前');
};


$$('figure[data-fig]').forEach(f=>{const fn=F[f.dataset.fig];const box=f.querySelector('.fb');if(fn&&box)box.innerHTML=fn()});
}
