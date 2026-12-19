/* このサイトのオリジナル曲（すべてこのサイトのために作曲した短い曲）
   曲データ → 音の鳴るプレーヤー（Roll）の設定に変換する */
const SMET={'4/4':{bl:4,acc:[1,.35,.6,.35]},'3/4':{bl:3,acc:[1,.35,.35]},'2/4':{bl:2,acc:[1,.4]},'6/8':{bl:3,six:1}};
const CHV={C:['C4','E4','G4'],G:['G3','B3','D4'],Am:['A3','C4','E4'],F:['F3','A3','C4'],Dm:['D4','F4','A4'],D:['D4','F#4','A4'],E:['E3','G#3','B3'],
  Fmaj7:['F3','A3','C4','E4'],Em7:['E3','G3','B3','D4'],Dm7:['D4','F4','A4','C5'],G7:['G3','B3','D4','F4'],Cmaj7:['C4','E4','G4','B4'],Am7:['A3','C4','E4','G4'],
  C7:['C4','E4','G4','Bb4'],Em:['E3','G3','B3'],F7:['F3','A3','C4','Eb4'],A5:['A2','E3','A3'],D5:['D3','A3','D4'],E5:['E3','B3','E4']};
const num=x=>x.includes('/')?(+x.split('/')[0])/(+x.split('/')[1]):+x;
function sline(bars,bl,name){
  const out=[];bars.forEach((str,i)=>{let t=i*bl;str.trim().split(/\s+/).forEach(x=>{const [n,d]=x.split(':');const du=num(d);if(n!=='r')out.push([t,du,n]);t+=du});
    if(Math.abs(t-(i+1)*bl)>1e-6)console.warn('小節の長さが合わない',name,i+1,t-i*bl)});
  return out;
}
const SONG_SRC=[
 {id:'step',t:'ステップ・アップ',g:'ポップ',m:'4/4',bpm:112,ch:['C','G','Am','F'],ct:'keys',comp:[[0,1],[1,1],[2,1],[3,1]],
  bs:['C2:.5 C2:.5 C2:.5 C2:.5 C2:.5 C2:.5 C2:.5 C2:.5','G2:.5 G2:.5 G2:.5 G2:.5 G2:.5 G2:.5 G2:.5 G2:.5','A2:.5 A2:.5 A2:.5 A2:.5 A2:.5 A2:.5 A2:.5 A2:.5','F2:.5 F2:.5 F2:.5 F2:.5 F2:.5 F2:.5 F2:.5 F2:.5'],
  dr:{kick:'x.......x.x.....',snare:'....x.......x...',hat:'x.x.x.x.x.x.x.x.'},
  mel:['E5:1 E5:.5 G5:.5 E5:1 D5:1','D5:1 D5:.5 G5:.5 D5:1 B4:1','C5:1 C5:.5 E5:.5 A5:1 G5:1','F5:1 E5:1 D5:2']},
 {id:'drive',t:'ミッドナイト・ドライブ',g:'シティポップ',m:'4/4',bpm:98,ch:['Fmaj7','Em7','Dm7','G7'],ct:'keys',comp:[[0,.75],[1.5,.5],[2.5,1]],
  bs:['F2:.75 F2:.25 r:.5 F3:.5 F2:1 C3:1','E2:.75 E2:.25 r:.5 E3:.5 E2:1 B2:1','D2:.75 D2:.25 r:.5 D3:.5 D2:1 A2:1','G2:.75 G2:.25 r:.5 G3:.5 G2:1 F2:.5 D2:.5'],
  dr:{kick:'x......x..x.....',snare:'....x.......x...',hat:'xoxoxoxoxoxoxoxo'},
  mel:['r:.5 A4:.5 C5:.5 E5:1 D5:.5 C5:1','r:.5 G4:.5 B4:.5 D5:1.5 C5:1','r:.5 F4:.5 A4:.5 C5:.5 D5:.5 E5:1.5','D5:.5 C5:.5 B4:.5 G4:1 r:.5 B4:.5 C5:.5']},
 {id:'rock',t:'ハイウェイ・ロック',g:'ロック',m:'4/4',bpm:144,ch:['A5','A5','D5','E5'],ct:'gtr',comp:[[0,.5],[.5,.5],[1,.5],[1.5,.5],[2,.5],[2.5,.5],[3,.5],[3.5,.5]],
  bs:['A2:.5 A2:.5 A2:.5 A2:.5 A2:.5 A2:.5 A2:.5 A2:.5','A2:.5 A2:.5 A2:.5 A2:.5 A2:.5 A2:.5 A2:.5 A2:.5','D2:.5 D2:.5 D2:.5 D2:.5 D2:.5 D2:.5 D2:.5 D2:.5','E2:.5 E2:.5 E2:.5 E2:.5 E2:.5 E2:.5 E2:.5 E2:.5'],
  dr:{kick:'x.....x.x.......',snare:'....x.......x...',hat:'x.x.x.x.x.x.x.x.'},
  mel:['A4:.5 C5:.5 D5:.5 E5:1.5 D5:.5 C5:.5','A4:1 r:1 C5:.5 D5:.5 E5:1','D5:1 E5:.5 D5:.5 C5:1 A4:1','E5:2 r:1 G4:1']},
 {id:'waltz',t:'ひかりのワルツ',g:'ワルツ',m:'3/4',bpm:150,ch:['C','Am','F','G','C','Am',['Dm','G'],'C'],ct:'keys',comp:[[1,.8],[2,.8]],
  bs:['C3:1 r:2','A2:1 r:2','F2:1 r:2','G2:1 r:2','C3:1 r:2','A2:1 r:2','D3:1 r:1 G2:1','C3:1 r:2'],
  dr:{kick:'x...........',hat:'....o...o...'},
  mel:['E5:2 G5:1','A5:2 E5:1','F5:1.5 E5:.5 D5:1','D5:3','E5:2 G5:1','C6:2 A5:1','F5:1 E5:1 D5:1','C5:3']},
 {id:'boat',t:'ゆらゆらボート',g:'6/8バラード',m:'6/8',bpm:100,ch:['C','Am','F','G'],ct:'pad',comp:[[0,3]],
  arp:['C4:.5 G4:.5 C5:.5 E5:.5 C5:.5 G4:.5','A3:.5 E4:.5 A4:.5 C5:.5 A4:.5 E4:.5','F3:.5 C4:.5 F4:.5 A4:.5 F4:.5 C4:.5','G3:.5 D4:.5 G4:.5 B4:.5 G4:.5 D4:.5'],
  bs:['C3:1.5 G2:1.5','A2:1.5 E2:1.5','F2:1.5 C3:1.5','G2:1.5 D3:1.5'],
  dr:{kick:'x...........',rim:'......x.....',hat:'o.o.o.o.o.o.'},
  mel:['G4:1 E5:.5 D5:1 C5:.5','A4:1.5 C5:1 B4:.5','A4:1 F5:.5 E5:1 D5:.5','D5:1.5 r:1 G4:.5']},
 {id:'shuffle',t:'シャッフル・キャット',g:'シャッフル',m:'4/4',bpm:108,res:3,ch:['C7','F7','C7','G7'],ct:'keys',comp:[[0,2/3],[5/3,1/3],[2,2/3],[11/3,1/3]],
  bs:['C3:1 E3:1 G3:1 A3:1','F2:1 A2:1 C3:1 D3:1','C3:1 E3:1 G3:1 A3:1','G2:1 B2:1 D3:1 F3:1'],
  dr:{kick:'x.....x.....',snare:'...x.....x..',hat:'x.xx.xx.xx.x'},
  mel:['C5:2/3 E5:1/3 G5:2/3 E5:1/3 G5:1 r:1','F5:2/3 A5:1/3 C6:2/3 A5:1/3 F5:2','E5:2/3 G5:1/3 C6:1 Bb5:2/3 G5:1/3 E5:1','D5:2/3 F5:1/3 B4:2/3 D5:1/3 C5:2']},
 {id:'lofi',t:'ローファイ・モーニング',g:'ローファイ',m:'4/4',bpm:80,ch:['Dm7','G7','Cmaj7','Am7'],ct:'keys',comp:[[0,4]],
  bs:['D2:1.5 r:.5 A2:.5 D2:1.5','G2:1.5 r:.5 D3:.5 G2:1.5','C3:1.5 r:.5 G2:.5 C3:1.5','A2:1.5 r:.5 E2:.5 A2:1.5'],
  dr:{kick:'x......x..x.....',snare:'....x.......x...',hat:'o.o.o.o.o.o.o.o.'},
  mel:['r:1 A4:.5 C5:.5 F5:2','r:.5 D5:.5 F5:.5 B4:2.5','r:1 E5:1 G5:.5 E5:1.5','C5:4']},
 {id:'edm',t:'ダンスフロア',g:'EDM',m:'4/4',bpm:124,ch:['Am','F','C','G'],ct:'pad',comp:[[0,4]],
  bs:['r:.5 A2:.5 r:.5 A2:.5 r:.5 A2:.5 r:.5 A2:.5','r:.5 F2:.5 r:.5 F2:.5 r:.5 F2:.5 r:.5 F2:.5','r:.5 C3:.5 r:.5 C3:.5 r:.5 C3:.5 r:.5 C3:.5','r:.5 G2:.5 r:.5 G2:.5 r:.5 G2:.5 r:.5 G2:.5'],
  dr:{kick:'x...x...x...x...',clap:'....x.......x...',ohat:'..x...x...x...x.'},
  mel:['A4:.5 A4:.5 C5:.5 A4:.5 E5:1 D5:1','C5:.5 C5:.5 D5:.5 C5:.5 A4:2','E5:.5 E5:.5 G5:.5 E5:.5 C6:1 B5:1','G5:1 E5:1 D5:2']},
 {id:'reggae',key:7,t:'サンシャイン・レゲエ',g:'レゲエ',m:'4/4',bpm:88,ch:['G','C','D','C'],ct:'keys',comp:[[.5,.3],[1.5,.3],[2.5,.3],[3.5,.3]],
  bs:['G2:1.5 r:.5 D3:.5 G2:.5 r:1','C3:1.5 r:.5 G2:.5 C3:.5 r:1','D3:1.5 r:.5 A2:.5 D3:.5 r:1','C3:1.5 r:.5 G2:.5 C3:.5 r:1'],
  dr:{kick:'........x.......',rim:'........x.......',hat:'o.o.o.o.o.o.o.o.'},
  mel:['r:1 B4:.5 D5:.5 G5:1 E5:1','E5:1.5 G5:.5 E5:1 C5:1','r:.5 A4:.5 D5:.5 F#5:.5 A5:1 F#5:1','E5:1 D5:1 B4:2']},
 {id:'march',t:'おもちゃのマーチ',g:'マーチ',m:'2/4',bpm:112,ch:['C','G','C','G','C','F','G','C'],ct:'keys',comp:[[1,.6]],
  bs:['C3:1 r:1','G2:1 r:1','C3:1 r:1','G2:1 r:1','C3:1 r:1','F2:1 r:1','G2:1 r:1','C3:1 r:1'],
  dr:{kick:'x.......',snare:'....x...',hat:'x.x.x.x.'},
  mel:['C5:.5 E5:.5 G5:1','G4:.5 B4:.5 D5:1','C5:.5 E5:.5 G5:.5 C6:.5','B5:1 G5:1','E5:.5 G5:.5 C6:1','A5:.5 F5:.5 C5:1','D5:.5 E5:.5 F5:.5 D5:.5','C5:2']}
,
 /* ドラムで1曲通して叩く用の曲（32小節・ドラムは drums.js で場面ごとに組み立てる） */
 {id:'first',t:'ファースト・ステージ',g:'ポップロック',m:'4/4',bpm:116,bs8:1,dr:{},ct:'gtr',comp:[[0,.5],[.5,.5],[1,.5],[1.5,.5],[2,.5],[2.5,.5],[3,.5],[3.5,.5]],
  ch:['C','G','Am','F', 'C','G','Am','F','C','G','F','G', 'Am','F','G','G', 'F','G','Em','Am','F','G','C','C', 'F','G','Em','Am','F','G','C','C'],
  mel:['E5:.5 G5:.5 C6:1 B5:.5 G5:1.5','D5:.5 G5:.5 B5:1 A5:.5 G5:1.5','C5:.5 E5:.5 A5:1 G5:.5 E5:1.5','F5:1 E5:1 D5:1 r:1',
   'r:1 E5:.5 E5:.5 E5:1 D5:1','D5:1 r:.5 B4:.5 D5:1 G4:1','r:1 C5:.5 C5:.5 C5:1 E5:1','D5:1.5 C5:.5 A4:2','r:1 E5:.5 E5:.5 G5:1 E5:1','D5:1 r:.5 D5:.5 E5:1 D5:1','C5:1 A4:1 C5:1 D5:1','D5:3 r:1',
   'A4:1 C5:1 E5:1 A5:1','A5:1.5 G5:.5 F5:2','G5:1 F5:1 E5:1 D5:1','D5:2 r:2',
   'A5:1 G5:.5 F5:.5 F5:1 C5:1','G5:1 F5:.5 E5:.5 E5:1 D5:1','E5:1 G5:.5 B5:.5 B5:1 G5:1','A5:3 r:1','A5:1 G5:.5 F5:.5 F5:1 C5:1','G5:1 F5:.5 E5:.5 D5:1 G5:1','E5:1 D5:.5 C5:.5 C5:2','r:4',
   'A5:1 G5:.5 F5:.5 F5:1 C5:1','G5:1 F5:.5 E5:.5 E5:1 D5:1','E5:1 G5:.5 B5:.5 B5:1 G5:1','A5:3 r:1','A5:1 G5:.5 F5:.5 F5:1 C5:1','G5:1 F5:.5 E5:.5 D5:1 G5:1','E5:1 D5:.5 C5:.5 C5:2','C5:4']},
 /* 著作権の切れた曲（メロディのみ。和音・ベースはこのサイトで付けたもの） */
 {id:'twinkle',pd:'フランス民謡',t:'きらきら星',g:'童謡',m:'4/4',bpm:96,ch:['C',['F','C'],['F','C'],['G','C'],['C','F'],['C','G'],['C','F'],['C','G'],'C',['F','C'],['F','C'],['G','C']],ct:'keys',comp:[[0,1],[1,1],[2,1],[3,1]],
  mel:['C5:1 C5:1 G5:1 G5:1','A5:1 A5:1 G5:2','F5:1 F5:1 E5:1 E5:1','D5:1 D5:1 C5:2','G5:1 G5:1 F5:1 F5:1','E5:1 E5:1 D5:2','G5:1 G5:1 F5:1 F5:1','E5:1 E5:1 D5:2','C5:1 C5:1 G5:1 G5:1','A5:1 A5:1 G5:2','F5:1 F5:1 E5:1 E5:1','D5:1 D5:1 C5:2']},
 {id:'mary',pd:'アメリカ民謡',t:'メリーさんのひつじ',g:'童謡',m:'4/4',bpm:104,ch:['C','C','G','C','C','C','G','C'],ct:'keys',comp:[[0,1],[1,1],[2,1],[3,1]],
  mel:['E5:1 D5:1 C5:1 D5:1','E5:1 E5:1 E5:2','D5:1 D5:1 D5:2','E5:1 G5:1 G5:2','E5:1 D5:1 C5:1 D5:1','E5:1 E5:1 E5:1 E5:1','D5:1 D5:1 E5:1 D5:1','C5:4']},
 {id:'frog',pd:'ドイツ民謡',t:'かえるの合唱',g:'童謡',m:'4/4',bpm:100,ch:['C','C',['C','F'],'C','C','C','C',['G','C']],ct:'keys',comp:[[0,1],[1,1],[2,1],[3,1]],
  mel:['C5:1 D5:1 E5:1 F5:1','E5:1 D5:1 C5:2','E5:1 F5:1 G5:1 A5:1','G5:1 F5:1 E5:2','C5:1 r:1 C5:1 r:1','C5:1 r:1 C5:1 r:1','C5:.5 C5:.5 D5:.5 D5:.5 E5:.5 E5:.5 F5:.5 F5:.5','E5:1 D5:1 C5:2']},
 {id:'joy',pd:'ベートーヴェン作曲',t:'歓喜の歌',g:'クラシック',m:'4/4',bpm:112,ch:['C','G','C','G','C','G','C',['G','C'],'G','C','G','G','C','G','C',['G','C']],ct:'keys',comp:[[0,1],[1,1],[2,1],[3,1]],
  mel:['E5:1 E5:1 F5:1 G5:1','G5:1 F5:1 E5:1 D5:1','C5:1 C5:1 D5:1 E5:1','E5:1.5 D5:.5 D5:2','E5:1 E5:1 F5:1 G5:1','G5:1 F5:1 E5:1 D5:1','C5:1 C5:1 D5:1 E5:1','D5:1.5 C5:.5 C5:2',
   'D5:1 D5:1 E5:1 C5:1','D5:1 E5:.5 F5:.5 E5:1 C5:1','D5:1 E5:.5 F5:.5 E5:1 D5:1','C5:1 D5:1 G4:2','E5:1 E5:1 F5:1 G5:1','G5:1 F5:1 E5:1 D5:1','C5:1 C5:1 D5:1 E5:1','D5:1.5 C5:.5 C5:2']}
];
const ROOT={C:'C3',D:'D3',E:'E2',F:'F2',G:'G2',A:'A2',B:'B2'};
SONG_SRC.forEach(s=>{const bl=SMET[s.m].bl;
  if(!s.bs)s.bs=s.ch.map((c,i)=>{const l=typeof c==='string'?[c]:c,seg=bl/l.length;if(s.bs8&&i<s.ch.length-1)return l.map(x=>Array(seg*2).fill(ROOT[x[0]]+':.5').join(' ')).join(' ');return l.map(x=>ROOT[x[0]]+':'+seg).join(' ')});
  if(!s.dr){const n=bl*4;s.dr={kick:'x'+'.'.repeat(n-1),hat:Array.from({length:n},(_,i)=>i%4?'.':'o').join('')}}});
const DRN={kick:'バスドラム',snare:'スネア',clap:'クラップ',hat:'ハイハット',ohat:'オープンハット',rim:'リム'};
const SONGS={};
SONG_SRC.forEach(s=>{
  const mt=SMET[s.m],bl=mt.bl,n=s.mel.length,res=s.res||4,P={};
  P.mel=sline(s.mel,bl,s.t);P.bass=sline(s.bs,bl,s.t);if(s.arp)P.arp=sline(s.arp,bl,s.t);
  P.chords=[];s.ch.forEach((c,i)=>{const list=typeof c==='string'?[c]:c,seg=bl/list.length;s.comp.forEach(([a,d])=>{const nm=list[Math.min(list.length-1,Math.floor(a/seg+1e-9))];P.chords.push([i*bl+a,d,CHV[nm],nm])})});
  P.drums={};for(const k in s.dr){const pat=s.dr[k],st=1/res;P.drums[k]=[];for(let b=0;b<n;b++)[...pat].forEach((c,j)=>{if(c!=='.')P.drums[k].push([b*bl+j*st,c==='o'?.55:c==='X'?1.2:1])})}
  SONGS[s.id]={...s,bl,bars:n,len:n*bl,parts:P};
});
/* 音名を半音ずつずらす（調を変える） */
const NI3={C:0,D:2,E:4,F:5,G:7,A:9,B:11},SH=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
const DEGN=['ド','ド♯','レ','ミ♭','ミ','ファ','ファ♯','ソ','ソ♯','ラ','シ♭','シ'],LETN=['C','C♯','D','E♭','E','F','F♯','G','G♯','A','B♭','B'];
const midi=n=>{const m=/^([A-G])(#|b)?(\d)$/.exec(n);return 12*(+m[3]+1)+NI3[m[1]]+(m[2]==='#'?1:m[2]==='b'?-1:0)};
const tp=(n,k)=>{if(!k)return n;const m=/^([A-G])(#|b)?(\d)$/.exec(n),mi=12*(+m[3]+1)+NI3[m[1]]+(m[2]==='#'?1:m[2]==='b'?-1:0)+k;return SH[mi%12]+(Math.floor(mi/12)-1)};
/* 曲（の一部）をプレーヤーの設定にする
   o: {from,to:小節番号, parts:['mel','chords','bass','arp','drums'], marks:[{bar,at,len,label}], focus:[[bar,at]], tp:半音, name, desc} */
function songVariant(id,o={}){
  const s=SONGS[id],bl=s.bl,from=o.from||1,to=o.to||s.bars,a0=(from-1)*bl,a1=to*bl,len=a1-a0,sh=o.tp||0;
  const inR=x=>x[0]>=a0-1e-9&&x[0]<a1-1e-9,mv=x=>x[0]-a0;
  const parts=o.parts||['mel','chords','arp','bass','drums'],lanes=[];
  const fset=(o.focus||[]).map(([b,a])=>(b-1)*bl+a);
  const lab=n=>o.lab==='name'?LETN[(midi(n)+sh+120)%12]:o.lab==='none'?'':DEGN[(midi(n)-(s.key||0)+120)%12];
  if(parts.includes('mel'))lanes.push({label:'メロディ',type:s.lt||'lead',notes:s.parts.mel.filter(inR).map(x=>[mv(x),x[1],tp(x[2],sh),null,lab(x[2]),0,fset.some(f=>Math.abs(f-x[0])<1e-6)?1:0])});
  if(parts.includes('chords'))lanes.push({label:'和音',type:s.ct,notes:s.parts.chords.filter(inR).map(x=>[mv(x),x[1],x[2].map(n=>tp(n,sh)),null,x[3]])});
  if(parts.includes('arp')&&s.parts.arp)lanes.push({label:'アルペジオ',type:'pluck',notes:s.parts.arp.filter(inR).map(x=>[mv(x),x[1],tp(x[2],sh),null,''])});
  if(parts.includes('bass'))lanes.push({label:'ベース',type:'sub',notes:s.parts.bass.filter(inR).map(x=>[mv(x),x[1],tp(x[2],sh),null,''])});
  if(parts.includes('drums'))for(const k in s.parts.drums)lanes.push({label:DRN[k],type:k,notes:s.parts.drums[k].filter(inR).map(x=>[mv(x),.25,null,{kick:.9,snare:.5,clap:.5,hat:.15,ohat:.1,rim:.28}[k]*x[1]])});
  const v={name:o.name||'全体',desc:o.desc||'',len,bar:bl,lanes,bar0:from,
    marks:(o.marks||[]).map(m=>({from:(m.bar-from)*bl+m.at,to:(m.bar-from)*bl+m.at+m.len,label:m.label}))};
  if(SMET[s.m].six){v.unit=.5;v.sub=2;v.pulse=[];v.nums=[];for(let b=0;b<to-from+1;b++)[1,.25,.25,.7,.25,.25].forEach((acc,j)=>{v.pulse.push([b*3+j*.5,acc]);v.nums.push([b*3+j*.5,j+1])})}
  else{v.pulse=[];for(let b=0;b<to-from+1;b++)SMET[s.m].acc.forEach((acc,j)=>v.pulse.push([b*bl+j,acc]))}
  if(s.res===3)v.sub=3;
  return v;
}
function songCfg(id,vars){const s=SONGS[id];return{bpm:s.bpm,len:s.len,bar:s.bl,toggles:true,tempo:[50,170],variants:(vars||[{}]).map(o=>songVariant(id,o))}}
const songLabel=id=>`「${SONGS[id].t}」（${SONGS[id].g}・${SONGS[id].m}拍子）`;

/* 教本のページで、曲の部分を鳴らすプレーヤーを置く： <div class="song" data-song="id" data-v='[{...}]'></div> */
$$('.song[data-song]').forEach(el=>{const s=SONGS[el.dataset.song];el.insertAdjacentHTML('beforebegin',`<p class="songttl"><b>♪ ${s.t}</b><span>${s.g}・${s.m}拍子・テンポ${s.bpm}・${s.bars}小節（${s.pd?s.pd+'・著作権の切れた曲':'このサイトのオリジナル曲'}）</span></p>`);Roll(el,songCfg(el.dataset.song,JSON.parse(el.dataset.v||'[{}]')))});
