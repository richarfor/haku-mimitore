/* 教本：目次・図・デモ・クイズ・用語集（存在する要素だけ動かす） */
{
const go=id=>{const el=document.getElementById(id);if(el)el.scrollIntoView({behavior:'smooth',block:'start'})};
{const a=$('#toc a[aria-current]');if(a)a.scrollIntoView({block:'nearest'})}
document.addEventListener('click',e=>{const b=e.target.closest('button[data-id]');if(b){go(b.dataset.id);const d=b.closest('details');if(d)d.open=false}});
/* 教本の目次：4つの段階に分けた章カード */
const W='stroke="currentColor" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"';
const HD=(x,y)=>`<ellipse cx="${x}" cy="${y}" rx="4.6" ry="3.4" transform="rotate(-20 ${x} ${y})" fill="currentColor"/>`;
const ICON={
 ch1:`<path d="M3 17 Q6.5 5 10 17 T17 17 T24 17 T31 17" ${W}/>`,
 ch2:`<path d="M3 25 H31 M5 25 V13 M12.3 25 V17 M19.6 25 V13 M27 25 V17" ${W}/>`,
 ch3:`<rect x="3" y="10" width="13" height="14" rx="3" ${W}/><rect x="18" y="10" width="13" height="14" rx="3" ${W}/><circle cx="7.5" cy="17" r="2.2" fill="currentColor"/><circle cx="22.5" cy="17" r="2.2" fill="currentColor"/>`,
 ch4:`${HD(13,25)}<path d="M17.3 24 V6 C19 11 25 12 23 18" ${W}/>`,
 ch5:`<text x="17" y="15" text-anchor="middle" font-size="13" font-weight="700" fill="currentColor" font-family="sans-serif">3</text><text x="17" y="30" text-anchor="middle" font-size="13" font-weight="700" fill="currentColor" font-family="sans-serif">4</text>`,
 ch6:`${HD(9,20)}${HD(25,20)}<path d="M8 26 Q17 33 26 26" ${W}/>`,
 ch7:`<path d="M5 12 V8 H29 V12" ${W}/><circle cx="7" cy="22" r="3.2" fill="currentColor"/><circle cx="17" cy="22" r="3.2" fill="currentColor"/><circle cx="27" cy="22" r="3.2" fill="currentColor"/>`,
 ch8:`<path d="M3 11 H31 M3 18 H31 M3 25 H31" stroke="currentColor" stroke-width="1.2" opacity=".6"/>${HD(8,25)}${HD(17,18)}${HD(26,11)}`,
 ch9:`<path d="M5 11 H29 M5 18 H29 M5 25 H29" stroke="currentColor" stroke-width="1.2" opacity=".6"/>${HD(17,11)}${HD(17,18)}${HD(17,25)}`,
 ch10:`<rect x="3" y="6" width="28" height="5" rx="2.5" fill="currentColor"/><rect x="3" y="14.5" width="18" height="5" rx="2.5" fill="currentColor" opacity=".85"/><rect x="3" y="23" width="24" height="5" rx="2.5" fill="currentColor" opacity=".7"/>`
};
const STG=[
 ['音と時間','音の長さと、時間の区切り方','#2b2b33',[['ch1','第1章','音の始まりと長さ','リズムは、音の始まりと長さの並び'],['ch2','第2章','拍とテンポ','同じ間隔で繰り返す時間の区切り']]],
 ['小節と音符','楽譜の長さの読み方','#e0412a',[['ch3','第3章','小節と拍子','拍をいくつかずつまとめる'],['ch4','第4章','音符：音の長さの書き方','何拍分鳴るかを形で書く'],['ch5','第5章','拍子記号の読み方','1小節の長さと、長さの合計']]],
 ['リズムを広げる','拍をまたぐ・3つに分ける','#6a4fd6',[['ch6','第6章','拍をまたぐ音・タイ','裏拍・タイ・シンコペーション'],['ch7','第7章','三連符と6/8拍子','2つに分けるか、3つに分けるか']]],
 ['音楽にする','高さ・重なり・曲の組み立て','#0c8578',[['ch8','第8章','メロディ：高さと長さ','五線は上下が高さ、左右が時間'],['ch9','第9章','ハーモニー：重なる音','和音が変わる場所と拍'],['ch10','第10章','曲の組み立て','全部のパートが同じ拍で数える']]]
];
const ly=$('#layers');
if(ly){
  const CL=window.CH_LINKS;
  const item=([id,no,t,d],c)=>{const inner=`<span class="ic" style="background:${c}"><svg viewBox="0 0 34 34" aria-hidden="true">${ICON[id]}</svg></span><span><small>${no}</small><b>${t}</b><span>${d}</span></span>`;return CL?`<a href="${CL[id]}" data-ch="${id}">${inner}</a>`:`<button data-id="${id}" data-ch="${id}">${inner}</button>`};
  ly.className='stoc';
  ly.innerHTML=STG.map(([t,sub,c,list],i)=>`<div class="stg ${i>=2?'advstg':''}"><h3><i>${i+1}</i>${t}<small>${sub}</small>${i>=2?'<em class="adv">発展</em>':''}</h3>${i===2?'<p class="advnote">ここから先は発展です。「はじめの一歩」と第1〜5章ができてから進めば十分です。</p>':''}<div class="chc">${list.map(x=>item(x,c)).join('')}</div></div>`).join('')+
    (ly.dataset.edge!==undefined?`<div class="edge">${CL?`<a href="${CL.ch0}">序章：この本の全体</a><a href="${CL.ch11}">付録：用語集</a>`:'<button data-id="ch0">序章：この本の全体</button><button data-id="ch11">付録：用語集</button>'}</div>`:'');
}
const TR=[['全音符',1,'4拍'],['二分音符',2,'2拍'],['四分音符',4,'1拍'],['八分音符',8,'0.5拍'],['十六分音符',16,'0.25拍']];
if($('#tree'))$('#tree').innerHTML=TR.map(([n,k,l])=>`<p>${n}（全音符の${k===1?'1つ分':k+'分の1'}）＝${l}</p><div style="grid-template-columns:repeat(${k},1fr)">${Array.from({length:k},()=>`<span>${k<=8?l:''}</span>`).join('')}</div>`).join('');

if($('#anat'))$('#anat').innerHTML=glyph('e');
const GL=[['w','全音符','4拍'],['dh','付点二分音符','3拍'],['h','二分音符','2拍'],['dq','付点四分音符','1.5拍'],['q','四分音符','1拍'],['e','八分音符','0.5拍'],['ee','八分音符2つ（連桁）','0.5拍＋0.5拍'],['s','十六分音符','0.25拍'],['tie','タイでつないだ2音','長さを足して1音'],['rw','全休符','1小節まるごと休む'],['rh','二分休符','2拍休む'],['rq','四分休符','1拍休む'],['re','八分休符','0.5拍休む']];
if($('#glyphs'))$('#glyphs').innerHTML=GL.map(([k,n,l])=>`<div>${glyph(k)}<span><b>${n}</b>${l}</span></div>`).join('');

/* デモ */
const C='C5';
const quarters=(p=C,n=4)=>Array.from({length:n},(_,i)=>[i,1,p]);
const eighths=(n,p=C,o=0)=>Array.from({length:n},(_,i)=>[o+i*.5,.5,p]);
const TW=[[0,1,'C5'],[1,1,'C5'],[2,1,'G5'],[3,1,'G5'],[4,1,'A5'],[5,1,'A5'],[6,2,'G5']];
const TWC=[[0,4,['C4','E4','G4'],null,'C'],[4,2,['F4','A4','C5'],null,'F'],[6,2,['C4','E4','G4'],null,'C']];
const TWB=[[0,2,'C3'],[2,2,'C3'],[4,2,'F2'],[6,2,'C3']];
const D={
 d1:{bpm:84,len:4,bar:4,click:false,variants:[
   {name:'短く切る',desc:'音の始まりは0・1・2・3拍目の位置。1つ1つは短く切っています。',lanes:[{label:'音',type:'tone',notes:quarters().map(n=>[n[0],.22,C])}]},
   {name:'長くのばす',desc:'音の始まりは同じ位置。長さだけを、次の音の直前まで伸ばしました。',lanes:[{label:'音',type:'tone',notes:quarters()}]},
   {name:'始まりをずらす',desc:'音の数は同じ4つですが、始まりの位置を変えました。リズムがまったく別物になります。',lanes:[{label:'音',type:'tone',notes:[[0,1.5,C],[1.5,.5,C],[2,1,C],[3,1,C]]}]}
 ]},
 d2:{bpm:80,len:8,bar:8,tempo:[40,200],variants:[{name:'拍',flat:true,desc:'赤い丸が拍です。テンポを変えると、1拍の秒数が変わります。',lanes:[]}]},
 d3:{bpm:110,len:12,bar:12,variants:[
   {name:'強弱なし',flat:true,bar:12,desc:'12回とも同じ強さ。まとまりがはっきりしません。',lanes:[]},
   {name:'2つずつ',bar:2,desc:'強・弱の繰り返し＝2拍子。',lanes:[]},
   {name:'3つずつ',bar:3,desc:'強・弱・弱の繰り返し＝3拍子。左右に揺れる感じ。',lanes:[]},
   {name:'4つずつ',bar:4,desc:'強・弱・弱・弱の繰り返し＝4拍子。前に歩く感じ。',lanes:[]}
 ]},
 d4b:{bpm:72,len:8,bar:4,tempo:[50,120],variants:[
   {name:'二分音符',desc:'ドとミを2拍ずつのばします。鍵盤を押したままなので、音が次の音までつながります。',lanes:[{label:'ピアノ',type:'pno',notes:[[0,2,'C5'],[2,2,'E5'],[4,2,'C5'],[6,2,'E5']]}]},
   {name:'四分音符＋四分休符',desc:'1拍弾いて、1拍止めます。鍵盤を離すとダンパーが弦を押さえ、音がぴたっと消えます。',lanes:[{label:'ピアノ',type:'pno',notes:[[0,1,'C5'],[2,1,'E5'],[4,1,'C5'],[6,1,'E5']]}]},
   {name:'続けて比べる',desc:'1小節目が二分音符、2小節目が四分音符＋四分休符。音が鳴り始める場所は同じで、音が止まる場所だけが違います。',lanes:[{label:'ピアノ',type:'pno',notes:[[0,2,'C5'],[2,2,'E5'],[4,1,'C5'],[6,1,'E5']]}]}
 ]},
 d4:{bpm:80,len:4,bar:4,variants:[
   ['全音符',0,'1つの音を4拍ずっと伸ばします。拍は4回進みますが、音が始まるのは1回だけ。'],
   ['二分音符',1,'2拍ずつ2回。2拍目と4拍目では新しい音が始まりません。'],
   ['四分音符',2,'1拍に1つ。拍と音の始まりがぴったり重なる、いちばん基本の形。'],
   ['八分音符',3,'1拍に2つ。拍の頭（表）と、拍と拍の真ん中（裏）で音が始まります。'],
   ['十六分音符',4,'1拍に4つ。「タカタカ」と細かく刻みます。'],
   ['全部同時',null,'5段を全部同時に鳴らすと、どの段も同じ4拍の中に収まっていることが分かります。']
 ].map(([n,i,d])=>({name:n,desc:d,only:i===null?null:[i],lanes:[
   {label:'全音符',type:'tone',notes:[[0,4,'C4']]},
   {label:'二分',type:'tone',notes:[[0,2,'E4'],[2,2,'E4']]},
   {label:'四分',type:'tone',notes:quarters('G4')},
   {label:'八分',type:'tone',notes:eighths(8,'C5')},
   {label:'十六分',type:'tone',notes:Array.from({length:16},(_,i)=>[i*.25,.25,'E5',.16,''])}
 ]}))},
 d5:{bpm:96,len:4,variants:[
   {name:'2/4',len:2,bar:2,desc:'1小節は四分音符2つ分。強・弱。',lanes:[{label:'音',type:'tone',notes:quarters(C,2)}]},
   {name:'3/4',len:3,bar:3,desc:'1小節は四分音符3つ分。強・弱・弱。',lanes:[{label:'音',type:'tone',notes:quarters(C,3)}]},
   {name:'4/4',len:4,bar:4,desc:'1小節は四分音符4つ分。強・弱・中・弱。',lanes:[{label:'音',type:'tone',notes:quarters(C,4)}],pulse:[[0,1],[1,.35],[2,.65],[3,.35]]},
   {name:'6/8',len:3,bar:3,sub:2,desc:'1小節は八分音符6つ分。付点四分音符（八分3つ分）の大きな拍が2つ。赤い丸は八分音符ごとに打っています。',lanes:[{label:'音',type:'tone',notes:[[0,1.5,C],[1.5,1.5,C]]}],pulse:[[0,1],[.5,.3],[1,.3],[1.5,.7],[2,.3],[2.5,.3]],nums:[[0,1],[.5,2],[1,3],[1.5,4],[2,5],[2.5,6]]}
 ]},
 d6:{bpm:84,len:4,bar:4,variants:[
   {name:'表だけ',desc:'4つの音がすべて拍の頭（表拍）から始まります。',lanes:[{label:'音',type:'tone',notes:eighths(4,C).map((n,i)=>[i,.5,C])}]},
   {name:'裏だけ',desc:'4つの音がすべて拍と拍の真ん中（裏拍）から始まります。赤い丸と交互に鳴ります。',lanes:[{label:'音',type:'tone',notes:[0,1,2,3].map(i=>[i+.5,.5,C])}]},
   {name:'タ・ター・タ',desc:'八分・四分・八分。真ん中の四分音符が、2拍目の始まりを越えてのびます。',lanes:[{label:'音',type:'tone',notes:[[0,.5,C],[.5,1,C],[1.5,.5,C],[2,1,C],[3,1,C]]}]},
   {name:'タイで書く',desc:'上と同じ音。真ん中の四分音符を、八分音符2つをタイでつないで書いた形です。薄い部分は、タイでつながって鳴らない後半。',lanes:[{label:'音',type:'tone',notes:[[0,.5,C],[.5,.5,C],[1,.5,C,null,'⌒',1],[1.5,.5,C],[2,1,C],[3,1,C]]}]},
   {name:'3＋3＋2',desc:'八分音符3個分・3個分・2個分の長さ。2つ目の音が、3拍目の始まりを越えてのびます。',lanes:[{label:'音',type:'tone',notes:[[0,1.5,C],[1.5,1.5,C],[3,1,C]]}]}
 ]},
 d7:{bpm:84,len:3,bar:3,variants:[
   {name:'3/4（2つずつ）',desc:'八分音符6つを2つずつ3組に束ねる。強い拍が3つ。',lanes:[{label:'音',type:'tone',notes:eighths(6,C)},{label:'ベース',type:'bass',notes:[[0,1,'C3'],[1,1,'G2'],[2,1,'G2']]}],pulse:[[0,1],[.5,.25],[1,.6],[1.5,.25],[2,.6],[2.5,.25]],nums:[[0,1],[1,2],[2,3]]},
   {name:'6/8（3つずつ）',desc:'同じ6つを3つずつ2組に束ねる。大きな拍が2つ、それぞれが3つに割れる。',lanes:[{label:'音',type:'tone',notes:eighths(6,C)},{label:'ベース',type:'bass',notes:[[0,1.5,'C3'],[1.5,1.5,'G2']]}],pulse:[[0,1],[.5,.25],[1,.25],[1.5,.7],[2,.25],[2.5,.25]],nums:[[0,1],[.5,2],[1,3],[1.5,4],[2,5],[2.5,6]]},
   {name:'2つ割と3つ割',len:2,bar:2,sub:6,desc:'1拍目は八分音符2つ（2つ割）、2拍目は三連符（3つ割）。同じ1拍の中の分け方が違います。',lanes:[{label:'音',type:'tone',notes:[[0,.5,C],[.5,.5,C],[1,1/3,C],[4/3,1/3,C],[5/3,1/3,C]]}]}
 ]},
 d8:{bpm:96,len:8,bar:4,variants:[
   {name:'元の曲',desc:'ドドソソ ララソー。最後のソだけ2拍。',lanes:[{label:'メロディ',type:'tone',notes:TW}]},
   {name:'長さを全部1拍に',desc:'高さはそのまま。最後のソも1拍で切りました。',lanes:[{label:'メロディ',type:'tone',notes:TW.map(n=>[n[0],1,n[2]])}]},
   {name:'高さを全部ドに',desc:'始まりと長さはそのまま。高さだけ全部ドにしました。',lanes:[{label:'メロディ',type:'tone',notes:TW.map(n=>[n[0],n[1],'C5'])}]}
 ]},
 d9:{bpm:92,len:8,bar:4,variants:[
   {name:'メロディだけ',only:[0],desc:'和音なし。',lanes:[{label:'メロディ',type:'tone',notes:TW},{label:'和音',type:'chord',notes:TWC},{label:'ベース',type:'bass',notes:TWB}]},
   {name:'＋和音とベース',desc:'和音が C → F → C と切り替わります。',lanes:[{label:'メロディ',type:'tone',notes:TW},{label:'和音',type:'chord',notes:TWC},{label:'ベース',type:'bass',notes:TWB}]},
   {name:'和音とベースだけ',only:[1,2],desc:'メロディなし。響きが変わる瞬間が、小節の頭や強い拍に揃っています。',lanes:[{label:'メロディ',type:'tone',notes:TW},{label:'和音',type:'chord',notes:TWC},{label:'ベース',type:'bass',notes:TWB}]}
 ]},
 d10:{bpm:100,len:8,bar:4,tempo:[70,140],toggles:true,click:false,variants:[{name:'全体',desc:'4つのパートが、同じ2小節（8拍）に揃って鳴っています。',lanes:[
   {label:'ハイハット',type:'hat',notes:Array.from({length:16},(_,i)=>[i*.5,.3,null,i%2?.1:.18])},
   {label:'スネア',type:'snare',notes:[1,3,5,7].map(i=>[i,.4])},
   {label:'バスドラム',type:'kick',notes:[0,2,2.5,4,6,6.5].map(i=>[i,.4])},
   {label:'ベース',type:'bass',notes:TWB},
   {label:'和音',type:'chord',notes:TWC.flatMap(([a,d,p,v,l])=>a===0?[[0,1.5,p,null,l],[1.5,1,p,null,''],[2.5,1.5,p,null,'']]:[[a,d,p,null,l]])},
   {label:'メロディ',type:'tone',notes:TW}
 ]}]}
};
$$('.demo').forEach(el=>Roll(el,D[el.dataset.demo]));

const Q={
 q1:[{q:'同じ間隔で、短く切った音と長くのばした音。「どんなリズムか」の印象をいちばん大きく決めているのは？',o:['音の高さ','音が始まる位置','音の大きさ'],a:1,e:'人の耳は音の始まりにとても敏感です。始まりが同じ位置なら、長さが違っても同じリズムに聞こえます。'}],
 q2:[{q:'BPM 120 のとき、1拍は何秒？',o:['1秒','2秒','0.5秒'],a:2,e:'60 ÷ 120 ＝ 0.5秒です。BPMは1分間（60秒）に入る拍の数です。'},
     {q:'音が長く伸びている間、拍はどうなっている？',o:['止まっている','等間隔に進み続けている','音に合わせて遅くなる'],a:1,e:'拍は時間の区切りなので、音があってもなくても進み続けます。'}],
 q3:[{q:'同じクリック音が3拍子に聞こえるのは、何が変わったから？',o:['強いクリックが3つごとに来るから','クリックの数が3つになったから','テンポが3倍になったから'],a:0,e:'強い拍が戻ってくる周期が、小節の長さ（拍子）を決めます。'}],
 q4:[{q:'四分音符に旗を1本つけると、長さはどうなる？',o:['2倍になる','半分になる（八分音符）','変わらない'],a:1,e:'旗が1本増えるごとに長さは半分です。四分音符（1拍）→ 八分音符（0.5拍）。'},
     {q:'付点四分音符の長さは？（四分音符＝1拍）',o:['1.5拍','2拍','1.25拍'],a:0,e:'付点は「自分の長さの半分を足す」。1 ＋ 0.5 ＝ 1.5拍です。'}],
 q5:[{q:'3/4拍子の1小節に、八分音符はいくつ入る？',o:['3つ','6つ','8つ'],a:1,e:'1小節は四分音符3つ分。八分音符は四分音符の半分なので、3 × 2 ＝ 6つです。'},
     {q:'4/4拍子の小節に「二分音符＋四分音符」だけが入っている。長さの合計は？',o:['ちょうど4拍','1拍たりない','1拍多い'],a:1,e:'2 ＋ 1 ＝ 3拍。4/4拍子の4拍に、1拍たりません。休符か音符を1拍分たす必要があります。'}],
 q6:[{q:'同じ高さの2つの音符がタイでつながっている。どう鳴らす？',o:['2回鳴らす','長さを足した1つの音として1回鳴らす','2つ目は小さく鳴らす'],a:1,e:'タイは2つの長さを足して、1つの音にする記号です。'},
     {q:'4拍目から次の小節の1拍目まで伸びる音は、楽譜でどう書く？',o:['1つの長い音符で書く','小節線の前後で2つに分け、タイでつなぐ','書けない'],a:1,e:'1つの音符は1つの小節の中にしか書けません。小節線をまたぐ音は、必ずタイを使います。'}],
 q7:[{q:'6/8拍子の1小節は、体ではどう感じることが多い？',o:['同じ強さの6拍','3拍（それぞれ2つに割れる）','大きな2拍（それぞれ3つに割れる）'],a:2,e:'八分音符3つずつを1つの大きな拍として、2拍に感じます。'},
     {q:'3/4と6/8で、同じなのはどれ？',o:['1小節の長さ（八分音符6つ分）','強い拍の位置','体の揺れ方'],a:0,e:'1小節の長さは同じで、違うのは強い拍の場所です。'}],
 q8:[{q:'楽譜の五線で、上にある音符ほど？',o:['長い音','高い音','大きい音'],a:1,e:'五線は縦が高さ、横が時間です。長さは音符の形で表します。'}],
 q9:[{q:'ポップスで、和音（コード）が切り替わりやすい位置は？',o:['小節の頭や強い拍','小節の最後の裏拍','切り替わる位置は毎回まったくばらばら'],a:0,e:'切り替わりが強い拍に揃うので、和音の変化から小節の頭を感じ取れます。'}],
 q10:[{q:'4/4拍子・BPM 120 の曲で、8小節は何秒？',o:['8秒','16秒','32秒'],a:1,e:'1拍0.5秒 × 4拍 ＝ 1小節2秒。2秒 × 8小節 ＝ 16秒です。'}]
};
$$('.quiz[data-quiz]').forEach(el=>Quiz(el,Q[el.dataset.quiz]));

const G=[
 ['音の始まり','音が鳴りはじめる時。リズムの聞こえ方をいちばん強く決める。','第1章'],
 ['音の長さ','音が鳴り続ける時間。音符の形で表す。','第1章'],
 ['拍（はく）','同じ間隔で繰り返す時間の区切り。音ではない。','第2章'],
 ['テンポ','曲の速さ。1拍の長さを決める。','第2章'],
 ['BPM','1分間に入る拍の数。1拍の秒数＝60÷BPM。','第2章'],
 ['メトロノーム','拍の場所で音を鳴らして、拍を聞こえるようにする道具。','第2章'],
 ['小節（しょうせつ）','強い拍から、次の強い拍の前までをまとめたもの。','第3章'],
 ['小節線','小節と小節の区切りの縦線。','第3章'],
 ['拍子（ひょうし）','1小節に入る拍の数と、強弱のまとまり方。','第3章'],
 ['1拍目','小節の先頭の拍。普通いちばん強い。','第3章'],
 ['全音符','音符の長さの基準。4/4では4拍。','第4章'],
 ['二分・四分・八分・十六分音符','全音符を2・4・8・16に割った1つ分の長さ。','第4章'],
 ['付点','音符の右の点。自分の長さの半分を足す（1.5倍）。','第4章'],
 ['休符','その長さの間、音を出さない記号。長さの合計には数える。','第4章'],
 ['連桁（れんこう）','八分音符などの旗をつないだ横線。普通1拍ごとにまとめる。','第4章'],
 ['拍子記号','下の数字＝1拍とする音符、上の数字＝1小節の拍の数。','第5章'],
 ['表拍・裏拍','拍の頭の位置と、拍と拍のちょうど真ん中の位置。','第5章'],
 ['タイ','同じ高さの2音を弧でつなぎ、1つの長い音にする記号。','第6章'],
 ['スラー','違う高さの音を弧でつなぎ、なめらかに演奏する記号。音は1つずつ鳴らす。','第6章'],
 ['シンコペーション','強い拍の直前の裏拍から音を始め、強い拍をまたいで伸ばすリズム。','第6章'],
 ['三連符','2つ分の長さに、同じ音符を3つ等間隔に入れる書き方。','第7章'],
 ['単純拍子・複合拍子','1拍が2つに割れる拍子（2/4・3/4・4/4）と、3つに割れる拍子（6/8など）。','第7章'],
 ['周波数（Hz）','1秒間に空気が震える回数。大きいほど高い音。','第8章'],
 ['4つ打ち','バスドラムを1小節の全部の拍で鳴らすドラムの形。ダンス音楽に多い。','第2章'],
 ['シャッフル','1拍を3つに分け、「長い・短い」の組で跳ねるリズム。','第7章'],
 ['アルペジオ','和音の音を同時ではなく、1つずつ順番に鳴らす弾き方。','第7章'],
 ['バスドラム・スネア・ハイハット','ドラムの楽器。低い「ドン」、乾いた「パン」、細かい「チッ」。','第2章'],
 ['音階','音楽で使う高さの段の並び（ドレミファソラシ）。','第8章'],
 ['五線','高さを表す5本の横線。上ほど高い音。','第8章'],
 ['和音（コード）','高さの違う音を同時に鳴らした響き。','第9章'],
 ['和声リズム','和音が切り替わる周期。','第9章'],
 ['パート','曲の中で、それぞれの楽器が担当する部分。','第10章']
];
G.sort((a,b)=>parseInt(a[2].replace(/\D/g,''))-parseInt(b[2].replace(/\D/g,'')));
termify('ch',G);
if($('#gloss'))$('#gloss').innerHTML=G.map(([a,b,c])=>`<div><b>${a}</b>${b}<br><small>${c}</small></div>`).join('');
}

/* 音が消えても拍は進む：3小節目だけハイハットを消し、数字と光は進め続ける */
document.querySelectorAll('.ghost').forEach(el=>{
  const N=16,st={bpm:76,mode:'see',taps:[],on:false,last:-1};
  el.innerHTML=`<div class="gh-top"><button class="btn gh-go">▶ 再生</button><div class="seg gh-m"><button data-m="see" aria-pressed="true">見て聞く</button><button data-m="tap" aria-pressed="false">無音の間も叩く</button></div>
  <label class="tempo"><span class="small">テンポ</span><input type="range" min="56" max="110" value="76"><b class="gh-bv">76</b></label></div>
  <div class="gh-big"><small class="gh-sub">▶ 再生を押してください</small><b class="gh-n">−</b></div>
  <div class="gh-grid">${Array.from({length:N},(_,i)=>`<div class="gh-c ${i>=8&&i<12?'mute':''} ${i%4===0?'b1':''}" data-i="${i}"><span>${i%4+1}</span><i></i></div>`).join('')}</div>
  <div class="gh-lab"><span>1小節目：音あり</span><span>2小節目：音あり</span><span class="m">3小節目：音なし</span><span>4小節目：音が戻る</span></div>
  <button class="gh-pad" hidden>ここを叩く（拍ごとに1回）</button><p class="gh-res small"></p>`;
  const cells=[...el.querySelectorAll('.gh-c')],big=el.querySelector('.gh-n'),sub=el.querySelector('.gh-sub');
  const P=Player({bpm:()=>st.bpm,len:()=>N,once:true,
    events:()=>Array.from({length:N},(_,i)=>({at:i,i})),
    play(e,t){const silent=e.i>=8&&e.i<12;if(!silent){hat(t,.22);if(e.i%4===0)kick(t,.7)}
      vis(t,()=>{cells.forEach(c=>c.classList.toggle('now',+c.dataset.i===e.i));big.textContent=e.i%4+1;sub.textContent=`${Math.floor(e.i/4)+1}小節目${silent?'・音なし（数え続ける）':''}`;el.classList.toggle('silent',silent);big.classList.remove('pop');void big.offsetWidth;big.classList.add('pop')})},
    state(on){st.on=on;el.querySelector('.gh-go').textContent=on?'■ 止める':'▶ 再生';if(on){st.taps=[];cells.forEach(c=>{c.querySelector('i').innerHTML='';c.classList.remove('now')});el.querySelector('.gh-res').textContent=''}
      else{cells.forEach(c=>c.classList.remove('now'));el.classList.remove('silent');big.textContent='−';sub.textContent='もう一度 ▶ で確かめられます';if(st.mode==='tap')result()}}});
  function result(){
    const m=st.taps.filter(x=>x.i>=8&&x.i<12);if(!st.taps.length){el.querySelector('.gh-res').textContent='叩いた記録がありません。「ここを叩く」を、拍ごとに押してください。';return}
    if(!m.length){el.querySelector('.gh-res').textContent='音のない3小節目に叩いた記録がありません。音が消えても、数字に合わせて叩き続けてみましょう。';return}
    const avg=Math.round(m.reduce((a,x)=>a+x.dt,0)/m.length*1000),sp=Math.round(Math.max(...m.map(x=>x.dt))*1000-Math.min(...m.map(x=>x.dt))*1000);
    el.querySelector('.gh-res').innerHTML=`音のない3小節目で${m.length}回叩きました。平均のずれ：<b>${Math.abs(avg)<25?'ほぼぴったり':Math.abs(avg)+'ミリ秒'+(avg<0?'早い':'遅い')}</b>（ばらつき${sp}ミリ秒）。${Math.abs(avg)<40&&sp<120?'音がなくても、拍を予測し続けられています。':avg>=40?'音が消えると少しずつ遅れています。「いち・に・さん・し」と声に出しながら叩くと、遅れにくくなります。':'音が消えると急いでいます。1拍ごとに「待つ」つもりで。'}`;
  }
  function tap(){if(!st.on){return}const b=P.beatNow();if(b<0)return;const i=Math.round(b);if(i<0||i>=N)return;const dt=(b-i)*60/st.bpm;st.taps.push({i,dt});
    const c=cells[i];if(c){const d=document.createElement('b');d.style.left=`calc(50% + ${Math.max(-48,Math.min(48,dt*1000/4))}%)`;d.className=Math.abs(dt)<.05?'ok':Math.abs(dt)<.1?'gd':'ng';c.querySelector('i').appendChild(d)}
  }
  el.querySelector('.gh-go').onclick=()=>P.on?P.stop():P.start();
  el.querySelector('.gh-m').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;st.mode=b.dataset.m;el.querySelectorAll('.gh-m button').forEach(x=>x.setAttribute('aria-pressed',x===b));el.querySelector('.gh-pad').hidden=st.mode!=='tap'});
  el.querySelector('.gh-pad').addEventListener('pointerdown',e=>{e.preventDefault();tap()});
  el.addEventListener('keydown',e=>{if(e.code==='Space'&&st.mode==='tap'){e.preventDefault();tap()}});
  const r=el.querySelector('input[type=range]');r.oninput=()=>{st.bpm=+r.value;el.querySelector('.gh-bv').textContent=st.bpm};
});
