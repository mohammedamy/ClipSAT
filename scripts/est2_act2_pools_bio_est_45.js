'use strict';

const H=require('./est2_act2_sci_bank_helpers');
const {EST2BIO_DOMAINS}=require('./est2_act2_curr_bio');
const {mkNum,mkCon,arrChoices,buildCatalogItem,assembleChapter160}=require('./est2_act2_pools_bio');
const {safeIntAlts}=require('./est2_act2_bio_shared');

function mkFig(f){
  if(!f)return{};
  const t=f[0];
  if(t==='T')return H.figTable(f[1],f[2],f[3],f[4],f[5],f[6]);
  if(t==='B')return H.figBars(f[1],f[2],f[3],f[4],f[5]);
  if(t==='P')return H.figPlot(f[1],f[2],f[3],f[4],f[5],f[6]);
  if(t==='W')return H.figTwoWay(f[1],f[2],f[3],f[4],f[5],f[6],f[7],f[8],f[9],f[10]);
  if(t==='I')return H.figPie(f[1],f[2],f[3].map((l,k)=>({label:l,value:f[4][k]})),f[5].map((l,k)=>({label:l,value:f[4][k]})));
  if(t==='N')return H.figNumberline(f[1],f[2],f[3],f[4],f[5],f[6].map((x,k)=>({x,label:f[7][k]})),f[6].map((x,k)=>({x,label:f[8][k]})));
  if(t==='V')return H.figVenn(f[1],f[2],f[3],f[4],f[5],f[6],f[7],f[8],f[9],0);
  return{};
}

const QVE=['Analyzing','Evaluating','Measuring','Testing','Profiling','Inspecting','Sampling','Recording','Assaying','Modeling','Quantifying','Tracking'];
const QVA=['تحليل','تقييم','قياس','اختبار','رصد','فحص','معاينة','تسجيل','تحري','نمذجة','حساب','تتبع'];

function q8({bIdx,sub,specs,cE,cA,aE,aA,calc,tbl,bar,plt}){
  const vE=QVE[bIdx%12],vA=QVA[bIdx%12];
  return specs.map((s,i)=>{
    const r=calc(s,i);
    let fg={};
    if(i===1&&tbl)fg=H.figTable(`${tbl[0]} (${s[0]})`,`${tbl[1]} (${s[1]})`,tbl[2],tbl[3],[tbl[4](s)],[tbl[5](s)]);
    else if(i===3&&bar)fg=H.figBars(`${bar[0]} (${s[0]})`,`${bar[1]} (${s[1]})`,bar[2],bar[3],bar[4](s));
    else if(i===5&&plt)fg=plt(s);
    const isP=fg.figure&&fg.figure.type==='plot';
    const ce=cE(s,i),ca=cA(s,i),qe=aE[i>>2],qa=aA[i>>2],ql=qe[0].toLowerCase()+qe.slice(1);
    const fE=[
      `${vE} ${s[0]}, ${ce}. ${qe}`,
      `Consult the data table for ${s[0]} where ${ce}; ${ql}`,
      `During a trial on ${s[0]}, ${ce}. Hence, ${ql}`,
      `Examine the bar chart for ${s[0]} showing ${ce}. ${qe}`,
      `In a specimen of ${s[0]} where ${ce}, ${ql}`,
      isP?`The curve on the graph models ${s[0]} as ${ce}. From this graph, ${ql}`:`Suppose ${s[0]} shows ${ce}. ${qe}`,
      `If ${s[0]} undergoes conditions where ${ce}, ${ql}`,
      `Under controlled tests on ${s[0]} with ${ce}, ${ql}`,
    ];
    const fA=[
      `عند ${vA} ${s[1]} يتبين أن ${ca}. ${qa}`,
      `راجع جدول القياسات لـ ${s[1]} حيث ${ca}؛ ${qa}`,
      `في تجربة على ${s[1]} وُجد أن ${ca}. لذا ${qa}`,
      `افحص مخطط الأعمدة لـ ${s[1]} حيث ${ca}. ${qa}`,
      `في عينة ${s[1]} التي فيها ${ca}، ${qa}`,
      isP?`يمثل منحنى الرسم البياني سلوك ${s[1]} عندما ${ca}. من الرسم البياني، ${qa}`:`بفرض أن ${s[1]} يظهر فيه ${ca}. ${qa}`,
      `إذا خضعت عينة ${s[1]} لحالة ${ca}، ${qa}`,
      `في اختبار مضبوط على ${s[1]} حيث ${ca}، ${qa}`,
    ];
    return{sub,qEn:fE[i],qAr:fA[i],val:r.val,alts:safeIntAlts(r.val,r.alts),solEn:r.sE,solAr:r.sA,hintsEn:r.hE,hintsAr:r.hA,sympy_cert:H.makeSympyIntCert(r.py,r.val),...fg};
  });
}

function besp(rows,dp,thE,thA){
  return rows.map(([sub,th,qEn,qAr,ansEn,ansAr,ds,cE,cA,fg])=>({
    sub,qEn,qAr,ansEn,ansAr,
    dist:Array.isArray(ds[0])?ds:ds.map(k=>dp[k]),
    solEn:`${cE}; therefore ${ansEn}.`,
    solAr:`${cA}؛ ولذلك فالإجابة: ${ansAr}.`,
    hintsEn:[`Clue: ${cE}.`,thE[th][0],thE[th][1]],
    hintsAr:[`مفتاح: ${cA}.`,thA[th][0],thA[th][1]],
    ...mkFig(fg),
  }));
}

function catExp(rows,pfx,tr,cats,comps,dp){
  return rows.map(([th,ci,eE,eA,rE,rA,cE,cA,pi,d0,d1,d2],i)=>{
    const pt=rows[pi],v1=22+((i*7+(tr==='m'?3:tr==='h'?5:0))%19),v2=12+((i*5+(tr==='m'?2:0))%9),v3=4+((i*3+(tr==='h'?2:0))%5);
    return[`${pfx}${tr}${i+1}`,eE,eA,rE,rA,cE,cA,dp[d0][0],dp[d0][1],dp[d1][0],dp[d1][1],dp[d2][0],dp[d2][1],cats[th][0],cats[th][1],v1,v2,v3,comps[ci][0],comps[ci][1],pt[2],pt[3]];
  });
}

// ─── CH4 ──────────────────────────────────────────────────────────────────────
const D4=[
  ['Extends DNA strictly 3′→5′','يبني الشريط \\(3\'\\to 5\'\\) حصراً'],
  ['Replaces T with U in DNA replication','يضع يوراسيل بدل ثايمين بالتضاعف'],
  ['Translates exons inside nuclear pores','يترجم الإكسونات بثقوب النواة'],
  ['Binds tRNA onto UAA stop codons','يربط الناقل بكودون الإيقاف'],
  ['Removes exons keeping introns','يحذف الإكسونات ويبقي الإنترونات'],
  ['Degrades mRNA after 5′ capping','يفكك الرسول بعد القلنسوة'],
  ['Maximizes lac gene under high glucose','يرفع اللاكتوز لأقصاه مع الجلوكوز'],
  ['Stops trp operon at zero tryptophan','يوقف التربتوفان عند انعدامه'],
  ['Deacetylation opens chromatin','نزع الأسيتيل يفتح الكروماتين'],
  ['Methylation activates promoters','المثيلة تفتح المحفزات للنسخ'],
  ['Human Pol tolerates 95°C PCR','بوليميريز الإنسان يتحمل ٩٥°'],
  ['Long DNA moves fastest to (-) pole','الأطول أسرع للقطب السالب'],
  ['One plasmid cut makes two bands','القطع الواحد بالبلازميد يعطي قطعتين'],
  ['Synthesizes bacterial introns','يصنع إنترونات بكتيرية'],
  ['Seals Okazaki gaps before primers','يلحم أوكازاكي قبل إزالة البادئات'],
  ['Links amino acid to tRNA 5′ end','يربط الحمض بطرف \\(5\'\\) للناقل'],
  ['Increases supercoils to stop helicase','يزيد الالتفاف لإيقاف الهيليكيز'],
  ['Cas9 cuts without guide RNA','يقطع \\(\\text{Cas9}\\) بلا دليل'],
  ['ddNTP stops when 3′-OH exists','ينهي سانجر بوجود الطرف الحر'],
  ['Telomerase active in adult skin','التيلوميراز نشط بالجلد البالغ'],
];
const TH4_E=[['Pol extends 5′→3′ off 3′-OH; A=T, G=C.','Contrast leading vs lagging strand.'],['RNA Pol reads 3′→5′; introns splice out.','Stop codon adds zero amino acids.'],['Check lac/trp switches and acetyl/methyl.','Short DNA moves fastest to (+).']];
const TH4_A=[['البناء 5′ إلى 3′ وتتكامل القواعد.','فرّق بين الرائد والمتأخر.'],['يقرأ 3′ إلى 5′ وتزال الإنترونات.','كودون الإيقاف لا يضيف حمضاً.'],['ميّز اللاكتوز والتربتوفان والأستلة.','الأقصر أسرع نحو الموجب.']];

function buildEst2BioCh4(){
  const qEasy=[
    ...q8({bIdx:0,sub:'chargaff',
      specs:[['lacZ','اللاكتوز',150,42],['globin','الغلوبين',200,65],['lambda','لامبدا',250,80],['URA3','الخميرة',300,95],['rbcL','روبيسكو',180,52],['white','الذبابة',240,70],['insulin','الأنسولين',400,115],['Hox','هوكس',320,90]],
      cE:(s,i)=>[`\\(${s[2]}\\) bp hold \\(${s[3]}\\) adenines`,`dsDNA of \\(${s[2]}\\) bp has \\(${s[3]}\\) A`,`\\(${s[2]}\\)-bp duplex carries \\(${s[3]}\\) A bases`,`base pairing across \\(${s[2]}\\) bp leaves \\(${s[3]}\\) adenine nucleotides`][i%4],
      cA:(s,i)=>[`\\(${s[2]}\\) زوجاً تضم \\(${s[3]}\\) أدينين`,`لولباً من \\(${s[2]}\\) زوجاً به \\(${s[3]}\\) أدينين`][i%2],
      aE:['How many guanine bases exist?','Find total guanine count.'],
      aA:['كم قاعدة غوانين توجد؟','احسب عدد قواعد الغوانين.'],
      calc:(s)=>{const v=s[2]-s[3];return{val:v,py:`${s[2]}-${s[3]}`,alts:[2*s[2]-s[3],s[3],v+20,Math.max(5,v-15)],sE:`In \\(${s[2]}\\) bp, \\(A+G=${s[2]}\\), giving \\(G=${v}\\).`,sA:`في \\(${s[2]}\\) زوجاً يكون \\(A+G=${s[2]}\\) أي \\(G=${v}\\).`,hE:['L bp = 2L bases.',`Compute ${s[2]}−${s[3]}.`,'A=T and G=C.'],hA:['الأزواج ضعف القواعد.',`احسب ${s[2]}−${s[3]}.`,'تتكامل القواعد.']};},
      tbl:['Chargaff','القواعد',['Gene','bp','A','G'],['الجين','أزواج','A','G'],s=>[s[0],`${s[2]}`,`${s[3]}`,'?'],s=>[s[1],`${s[2]}`,`${s[3]}`,'؟']],
      bar:['bp vs A','الأزواج وA',['bp','A'],['أزواج','أدينين'],s=>[s[2],s[3]]],
    }),
    ...q8({bIdx:1,sub:'codon-len',
      specs:[['GH ORF','إطار النمو',303],['lysozyme','الليزوزيم',453],['GFP','التألق',243],['actin','الأكتين',363],['ovalbumin','الألبومين',543],['catalase','الكاتاليز',273],['rhodopsin','الشبكية',423],['myoglobin','الميوغلوبين',603]],
      cE:(s,i)=>[`mRNA ORF spans \\(${s[2]}\\) nt with stop`,`reading frame of \\(${s[2]}\\) bases ends in UAA`,`coding mRNA runs \\(${s[2]}\\) nt from AUG to stop`,`mature open reading frame totals \\(${s[2]}\\) bases including terminal UGA`][i%4],
      cA:(s,i)=>[`إطاراً طوله \\(${s[2]}\\) قاعدة شاملة الإيقاف`,`نسخة من \\(${s[2]}\\) قاعدة تنتهي بالإيقاف`][i%2],
      aE:['How many amino acids form?','Calculate polypeptide length.'],
      aA:['كم حمضاً أمينياً يتكوّن؟','احسب عدد الأحماض الأمينية.'],
      calc:(s)=>{const v=(s[2]-3)/3;return{val:v,py:`sp.Integer(${s[2]}-3)/sp.Integer(3)`,alts:[s[2]/3,v+3,v-2,s[2]-3],sE:`Subtract 3 stop bases leaving \\(${s[2]-3}\\); divided by 3 gives \\(${v}\\).`,sA:`بطرح ٣ للإيقاف يتبقى \\(${s[2]-3}\\) أي \\(${v}\\) حمضاً.`,hE:['Subtract 3 stop bases.',`Divide ${s[2]-3} by 3.`,'Stop adds zero AA.'],hA:['اطرح ٣ للإيقاف.',`اقسم ${s[2]-3} على ٣.`,'الإيقاف لا يضاف.']};},
      tbl:['ORF Table','جدول الإطار',['ORF','nt','Stop','AA'],['الإطار','قواعد','إيقاف','أحماض'],s=>[s[0],`${s[2]}`,'3','?'],s=>[s[1],`${s[2]}`,'3','؟']],
      bar:['ORF vs Stop','الإطار والإيقاف',['ORF','Stop'],['الإطار','الإيقاف'],s=>[s[2],3]],
    }),
  ];
  const qMed=[
    ...q8({bIdx:2,sub:'pcr-amp',
      specs:[['STR','البصمة',2,5],['spike','الفيروسي',3,4],['mtDNA','الميتوكندريا',5,5],['BRCA1','الثدي',4,6],['16S rRNA','الريبوسوم',6,4],['EPSPS','المحصول',7,5],['HLA','التوافق',3,6],['sex locus','الجنس',5,6]],
      cE:(s,i)=>[`\\(${s[2]}\\) templates run \\(${s[3]}\\) PCR cycles`,`PCR doubles \\(${s[2]}\\) copies over \\(${s[3]}\\) rounds`,`\\(${s[2]}\\) duplexes amplify across \\(${s[3]}\\) cycles`,`thermal cycling runs \\(${s[3]}\\) doublings from \\(${s[2]}\\) DNA templates`][i%4],
      cA:(s,i)=>[`\\(${s[2]}\\) قوالب تمر بـ \\(${s[3]}\\) دورات تضاعف`,`التفاعل يضاعف \\(${s[2]}\\) نسخ لـ \\(${s[3]}\\) دورات`][i%2],
      aE:['How many DNA copies result?','Find amplified copy count.'],
      aA:['كم نسخة تتكوّن نهائياً؟','احسب عدد النسخ النهائية.'],
      calc:(s)=>{const v=s[2]*(2**s[3]);return{val:v,py:`${s[2]}*(2**${s[3]})`,alts:[s[2]*s[3]*2,2**s[3],v+16,Math.max(4,v/2)],sE:`Doubling \\(${s[3]}\\) times gives \\(${s[2]}\\times 2^{${s[3]}}=${v}\\).`,sA:`التضاعف الأسي يعطي \\(${s[2]}\\times 2^{${s[3]}}=${v}\\).`,hE:['Use N = N₀·2^c.',`Multiply ${s[2]} by 2^${s[3]}.`,'Each cycle doubles count.'],hA:['طبق ٢ أس الدورات.',`اضرب ${s[2]} في ٢ أس ${s[3]}.`,'كل دورة تضاعف.']};},
      tbl:['PCR Table','جدول التفاعل',['Target','N0','Cycles','Copies'],['الهدف','البداية','الدورات','الناتج'],s=>[s[0],`${s[2]}`,`${s[3]}`,'?'],s=>[s[1],`${s[2]}`,`${s[3]}`,'؟']],
      bar:['PCR Inputs','مدخلات التفاعل',['N0','Cycles'],['البداية','الدورات'],s=>[s[2],s[3]]],
      plt:(s)=>H.figPlot(`PCR ${s[2]}*2^x`,`منحنى التضاعف`,[0,s[3]],[0,s[2]*(2**s[3])+20],[`${s[2]}*(2**x)`],[[0,s[2]],[2,s[2]*4]]),
    }),
    ...q8({bIdx:3,sub:'h-bonds',
      specs:[['lac op','مشغل اللاكتوز',20,12],['TATA','صندوق المحفز',25,10],['EcoRI','واصلة القطع',30,18],['CRISPR','هدف التحرير',40,15],['telomere','التيلومير',50,22],['Shine','الارتباط',45,19],['oriC','أصل التضاعف',60,25],['CpG','المثيلة',28,14]],
      cE:(s,i)=>[`\\(${s[2]}\\) bp hold \\(${s[3]}\\) G-C and \\(${s[2]-s[3]}\\) A-T pairs`,`helix has \\(${s[3]}\\) G-C plus \\(${s[2]-s[3]}\\) A-T rungs`,`duplex pairs equal \\(${s[3]}\\) G-C and \\(${s[2]-s[3]}\\) A-T`,`double-stranded fragment pairs \\(${s[3]}\\) G-C beside \\(${s[2]-s[3]}\\) A-T`][i%4],
      cA:(s,i)=>[`لولباً يحوي \\(${s[3]}\\) \\(\\text{G-C}\\) و\\(${s[2]-s[3]}\\) \\(\\text{A-T}\\)`,`\\(${s[2]}\\) زوجاً تشمل \\(${s[3]}\\) \\(\\text{G-C}\\) و\\(${s[2]-s[3]}\\) \\(\\text{A-T}\\)`][i%2],
      aE:['How many hydrogen bonds join strands?','Compute total H-bonds.'],
      aA:['كم رابطة هيدروجينية بين الشريطين؟','احسب مجموع الروابط الهيدروجينية.'],
      calc:(s)=>{const at=s[2]-s[3],v=2*at+3*s[3];return{val:v,py:`2*(${at})+3*(${s[3]})`,alts:[2*s[2],3*s[2],3*at+2*s[3],v+8],sE:`G-C has 3 and A-T has 2 H-bonds: \\(2(${at})+3(${s[3]})=${v}\\).`,sA:`ثلاث في \\(\\text{G-C}\\) واثنتان في \\(\\text{A-T}\\): \\(${v}\\).`,hE:['A-T=2, G-C=3.',`Add 2×${at}+3×${s[3]}.`,'Check counts.'],hA:['٢ للأدينين و٣ للغوانين.',`اجمع 2×${at}+3×${s[3]}.`,'تحقق من الأزواج.']};},
      tbl:['H-Bond Table','جدول الروابط',['Locus','G-C','A-T','Bonds'],['الموقع','G-C','A-T','الروابط'],s=>[s[0],`${s[3]}`,`${s[2]-s[3]}`,'?'],s=>[s[1],`${s[3]}`,`${s[2]-s[3]}`,'؟']],
      bar:['Pair Counts','الأزواج',['G-C','A-T'],['G-C','A-T'],s=>[s[3],s[2]-s[3]]],
    }),
  ];
  const qHard=[
    ...q8({bIdx:4,sub:'semi-rep',
      specs:[['E. coli','البكتيريا',1,3],['pBR322','البلازميد',1,4],['T7 phage','العاثية',1,5],['Bacillus','العصوية',2,3],['yeast ARS','الخميرة',2,4],['mtDNA','الميتوكندريا',3,3],['cpDNA','البلاستيدة',3,4],['archaea','البدائيات',4,4]],
      cE:(s,i)=>[`\\(${s[2]}\\) heavy \\(^{15}\\text{N}\\) duplex${s[2]>1?'es':''} divide \\(${s[3]}\\) times in \\(^{14}\\text{N}\\)`,`\\(${s[2]}\\) \\(^{15}\\text{N}\\) rings replicate \\(${s[3]}\\) rounds in \\(^{14}\\text{N}\\)`,`\\(${s[3]}\\) divisions in \\(^{14}\\text{N}\\) start from \\(${s[2]}\\) \\(^{15}\\text{N}\\) rings`,`semiconservative growth of \\(${s[2]}\\) heavy molecules runs \\(${s[3]}\\) cycles in light nitrogen`][i%4],
      cA:(s,i)=>[`\\(${s[2]}\\) جزيء \\(^{15}\\text{N}\\) يتضاعف \\(${s[3]}\\) أجيال في \\(^{14}\\text{N}\\)`,`تضاعف \\(${s[2]}\\) جزيء ثقيل خلال \\(${s[3]}\\) دورات خفيفة`][i%2],
      aE:['How many purely light duplexes form?','Count duplexes lacking heavy strands.'],
      aA:['كم جزيئاً خفيفاً نقياً ينتج؟','احسب الجزيئات الخالية من الشريط الثقيل.'],
      calc:(s)=>{const tot=s[2]*(2**s[3]),v=tot-2*s[2];return{val:v,py:`${s[2]}*(2**${s[3]}-2)`,alts:[tot,2*s[2],tot-s[2],v+4],sE:`Out of \\(${tot}\\) duplexes, \\(${2*s[2]}\\) stay hybrid, leaving \\(${v}\\) light.`,sA:`من \\(${tot}\\) يبقى \\(${2*s[2]}\\) هجيناً ويتبقى \\(${v}\\) خفيفاً.`,hE:['Total = D₀·2^g.',`Subtract ${2*s[2]} hybrids.`,'Heavy strands persist.'],hA:['احسب الكل أولاً.',`اطرح ${2*s[2]} هجيناً.`,'الأصلية لا تختفي.']};},
      tbl:['N15/N14 Table','جدول التضاعف',['Sample','Start','Gen','Light'],['العينة','بداية','أجيال','خفيف'],s=>[s[0],`${s[2]}`,`${s[3]}`,'?'],s=>[s[1],`${s[2]}`,`${s[3]}`,'؟']],
      bar:['Start vs Hybrids','البداية والهجائن',['Start','Hybrids'],['البداية','الهجائن'],s=>[s[2],2*s[2]]],
      plt:(s)=>H.figPlot(`Hybrid Decay 100/2^(x-1)`,`تناقص الهجين`,[1,s[3]],[0,105],['100/(2**(x-1))'],[[1,100],[2,50]]),
    }),
    ...q8({bIdx:5,sub:'exon-splice',
      specs:[['CFTR','الكلور',543,120,90],['dystrophin','الديستروفين',648,150,120],['insulin','الأنسولين',708,160,110],['collagen','الكولاجين',768,180,120],['myosin','الميوسين',858,210,150],['p53','كابح الأورام',918,220,170],['globin','الغلوبين',1008,240,180],['opsin','الشبكية',1083,250,200]],
      cE:(s,i)=>[`\\(${s[2]}\\)-nt pre-mRNA loses \\(${s[3]}\\) and \\(${s[4]}\\) nt introns + stop`,`splicing cuts \\(${s[3]}\\) and \\(${s[4]}\\) nt from \\(${s[2]}\\) nt incl. stop`,`excising \\(${s[3]}\\) and \\(${s[4]}\\) nt trims \\(${s[2]}\\) nt before translation`,`mature coding mRNA retains exons after dropping \\(${s[3]}\\) and \\(${s[4]}\\) nt from \\(${s[2]}\\) nt`][i%4],
      cA:(s,i)=>[`نسخة \\(${s[2]}\\) قاعدة تفقد \\(${s[3]}\\) و\\(${s[4]}\\) كإنترونات قبل الإيقاف`,`التضفير يزيل \\(${s[3]}\\) و\\(${s[4]}\\) من أصل \\(${s[2]}\\) شاملة الإيقاف`][i%2],
      aE:['How many amino acids form?','Calculate polypeptide residue length.'],
      aA:['كم حمضاً أمينياً ينتج؟','احسب طول البروتين بالأحماض.'],
      calc:(s)=>{const v=(s[2]-s[3]-s[4]-3)/3;return{val:v,py:`sp.Integer(${s[2]}-${s[3]}-${s[4]}-3)/sp.Integer(3)`,alts:[v+1,(s[2]-3)/3,v+30,Math.max(10,v-20)],sE:`Coding exons = \\(${s[2]}-${s[3]}-${s[4]}-3=${s[2]-s[3]-s[4]-3}\\) nt = \\(${v}\\) AA.`,sA:`الطول المشفر \\(${s[2]-s[3]-s[4]-3}\\) قاعدة أي \\(${v}\\) حمضاً.`,hE:['Remove introns and 3 stop.',`Divide ${s[2]-s[3]-s[4]-3} by 3.`,'Introns do not translate.'],hA:['اطرح الإنترونين و٣ للإيقاف.',`اقسم ${s[2]-s[3]-s[4]-3} على ٣.`,'الإنترونات لا تترجم.']};},
      tbl:['Splicing Table','جدول التضفير',['Gene','Pre','Introns','AA'],['الجين','أولية','إنترون','أحماض'],s=>[s[0],`${s[2]}`,`${s[3]+s[4]}`,'?'],s=>[s[1],`${s[2]}`,`${s[3]+s[4]}`,'؟']],
      bar:['Pre vs Introns','الأولية والإنترونات',['Pre','Int1','Int2'],['الأولية','إنترون ١','إنترون ٢'],s=>[s[2],s[3],s[4]]],
    }),
  ];

  const bEasy=besp([
    ['b1',0,'Inspect the genome pie chart (~2% exons). How does exon information make protein?','انظر المخطط الدائري للجينوم (٢٪ إكسونات). ما مسار بناء البروتين؟','Exons transcribe into pre-mRNA, splice, and translate on ribosomes','تُنسخ الإكسونات وتُضفر لناضج ثم تُترجم على الرايبوسوم',[1,2,13],'Central dogma flows DNA->mRNA->protein','العقيدة المركزية تنقل الشفرة للرسول فالبروتين',['I','Genome (%)','الجينوم (%)',['Exons','Introns','Repeats'],[2,53,45],['إكسونات','إنترونات','تكرارات']]],
    ['b2',0,'Refer to the polymerase table: new nucleotides attach onto which end group?','راجع جدول البوليميريز؛ بأي مجموعة يرتبط النيوكليوتيد القادم؟','Free 3′-OH carbon enforcing 5′→3′ growth','هيدروكسيل \\(3\'\\)-OH الحر مما يفرض النمو \\(5\'\\to 3\'\\)',[0,15,18],'dNTPs attach solely onto free 3′-OH','يرتبط النيوكليوتيد بالطرف \\(3\'\\)-OH الحر',['T','Pol Polarity','القطبية',['End','Group','Extends?'],['طرف','مجموعة','يمتد؟'],[['5′','Phosphate','No'],['3′','Free -OH','?']],[['5′','فوسفات','لا'],['3′','هيدروكسيل','؟']]]],
    ['b3',1,'Template DNA reads \\(3\'-\\text{T A C G G A C T A}-5\'\\). Give \\(5\'\\to 3\'\\) mRNA.','القالب \\(3\'-\\text{TACGGACTA}-5\'\\). ما تسلسل \\(\\text{mRNA}\\) المنسوخ؟','\\(5\'-\\text{A U G C C U G A U}-3\'\\)','\\(5\'-\\text{AUGCCUGAU}-3\'\\)',[['\\(5\'-\\text{T A C G G A C T A}-3\'\\)','\\(5\'-\\text{TACGGACTA}-3\'\\)'],['\\(5\'-\\text{A T G C C T G A T}-3\'\\)','\\(5\'-\\text{ATGCCTGAT}-3\'\\)'],['\\(5\'-\\text{U A G U C C G U A}-3\'\\)','\\(5\'-\\text{UAGUCCGUA}-3\'\\)']],'RNA pairs A→U, T→A, G→C, C→G','يقترن الأدينين باليوراسيل والثايمين بالأدينين',null],
    ['b4',0,'On the melting number line, duplex X melts at 72°C vs Y at 88°C. Why Y?','على خط الأعداد للانصهار، ينفصل الأول عند ٧٢° والثاني عند ٨٨°. لماذا؟','Higher G-C pairs joined by 3 H-bonds','ارتفاع أزواج \\(\\text{G-C}\\) ذات الثلاث روابط هيدروجينية',[1,16,12],'Each G-C pair forms 3 hydrogen bonds','كل زوج \\(\\text{G-C}\\) يحوي ٣ روابط هيدروجينية',['N','Melting (°C)','الانصهار',65,95,5,[72,88],['X','Y'],['الأول','الثاني']]],
    ['b5',1,'Look at the mRNA bar chart: why do a 5′ cap and poly-A tail boost lifespan?','وفق مخطط الأعمدة لعمر الرسول، لمَ يطيل الغطاء والذيل بقاءه؟','Block nuclease decay and aid ribosome export','الحماية من التحلل وتسهيل العبور والترجمة',[5,13,3],'Cap recruits initiation; poly-A slows 3′ decay','القلنسوة والذيل يحميان الطرفين',['B','mRNA Life (min)','عمر الرسول',['Uncapped','Cap','Cap+PolyA'],['بلا','غطاء','غطاء وذيل'],[8,95,240]]],
    ['b6',1,'Which nuclear complex removes introns from pre-mRNA?','ما المعقد النووي القاطع للإنترونات من الرسول؟','Spliceosome (snRNPs + proteins)','جسم التضفير من البروتينات و\\(\\text{snRNA}\\)',[4,2,13],'Spliceosomes excise introns in nucleus','يزيل جسم التضفير الأجزاء غير المشفرة',null],
    ['b7',1,'Why can E. coli translate human insulin cDNA accurately?','لمَ تترجم البكتيريا جين الأنسولين \\(\\text{cDNA}\\) بدقة؟','The triplet genetic code is nearly universal','الشفرة الثلاثية عالمية موحدة تقريباً',[19,17,14],'Identical codons specify identical amino acids','نفس الكودونات تشفر نفس الأحماض',null],
    ['b8',1,'Why does translation stop when UAG enters the A-site?','لمَ تتوقف الترجمة عند دخول \\(\\text{UAG}\\) لموقع القراءة؟','A protein release factor binds instead of tRNA','يرتبط عامل إطلاق بروتيني بدل الناقل',[3,15,5],'Stop codons match zero tRNA anticodons','كودونات الإيقاف بلا ناقل مقابل',null],
    ['b9',0,'The Venn diagram compares DNA and RNA. Which fit RNA-only?','يقارن مخطط فن الحمضين النوويين. ما ميزات دائرة \\(\\text{RNA}\\)؟','Ribose sugar and nitrogenous base uracil','سكر الريبوز والقاعدة يوراسيل',[1,16,13],'DNA has deoxyribose and T; RNA has ribose and U','يمتاز بالريبوز واليوراسيل',['V','DNA vs RNA','الحمضان','DNA','DNA فقط','RNA','RNA فقط',2,2,4]],
    ['b10',2,'Examine the thermostability curve on the graph. Why does PCR use Taq polymerase?','انظر منحنى الثبات الحراري في الرسم البياني؛ لمَ يُستخدم \\(\\text{Taq}\\)؟','Taq resists 95°C denaturation cycles','يقاوم التمسخ عند ٩٥ مئوية دون تلف',[10,16,18],'Thermus aquaticus evolved heat-stable folding','إنزيم البكتيريا الحارة يتحمل الغليان',['P','Pol vs Temp','النشاط والحرارة',[30,100],[0,105],['100/(1+exp(0.25*(x-85)))','100/(1+exp(0.25*(x-48)))'],[[48,50],[85,50]]]],
  ],D4,TH4_E,TH4_A);

  const bMed=besp([
    ['b11',2,'Inspect the two-way lac operon table. Why is +Lactose/+Glucose transcription low?','افحص جدول اللاكتوز الثنائي؛ لمَ يضعف النسخ مع اللاكتوز والجلوكوز معاً؟','High glucose drops cAMP so CAP fails to activate Pol','الجلوكوز يخفض \\(\\text{cAMP}\\) فيغيب منشط \\(\\text{CAP}\\)',[6,7,17],'Max transcription needs lactose and low glucose','النسخ الأقصى يتطلب غياب الجلوكوز مع اللاكتوز',['W','lac Matrix','جدول اللاكتوز','Glucose','الجلوكوز',['+Gluc','-Gluc'],['جلوكوز','بلا جلوكوز'],['+Lac','-Lac'],['لاكتوز','بلا لاكتوز'],[['Low','Off'],['High','Off']],[['ضعيف','مغلق'],['عالٍ','مغلق']]]],
    ['b12',2,'How does abundant tryptophan turn off the trp operon?','كيف يوقف تراكم التربتوفان أوبيرون التربتوفان؟','Tryptophan acts as corepressor activating trp repressor','يعمل كمثبط مساعد يفعل الكابح',[7,6,8],'Anabolic operons shut off when product abounds','يتوقف الأوبيرون البنائي بتوفر الناتج',null],
    ['b13',0,'Look at the fork primer bar chart: why does the lagging strand need many primers?','وفق مخطط الأعمدة للبادئات، لمَ يحتاج المتأخر عشرات البادئات؟','Pol III extends only 5′→3′, making discontinuous Okazaki fragments','البوليميريز يبني \\(5\'\\to 3\'\\) فقط بقطع متقطعة',[0,14,16],'Each Okazaki segment needs a new RNA primer','كل قطعة أوكازاكي تبدأ ببادئ جديد',['B','Fork Primers','بادئات الشوكة',['Leading','Lagging'],['الرائد','المتأخر'],[1,38]]],
    ['b14',1,'Why is a 1-bp insertion worse than a 3-bp insertion?','لمَ تتلف إضافة قاعدة واحدة البروتين أشد من ٣ قواعد؟','1-bp insertion shifts all downstream codon frames','تزيح الإطار القرائي لكل الكودونات التالية',[3,4,15],'Non-multiples of 3 scramble the reading frame','غير مضاعفات ٣ تبعثر القراءة',null],
    ['b15',2,'Consult the gel table: which DNA band travels farthest to (+)?','راجع جدول الهلام؛ أي قطعة \\(\\text{DNA}\\) تهاجر أبعد للموجب؟','Band C (250 bp) because short fragments weave fastest','القطعة ج (٢٥٠ زوجاً) لأن الأقصر تعبر المسام أسرع',[11,12,13],'Negative DNA separates strictly by bp size','الأقصر تواجه مقاومة أقل بالهلام',['T','Gel Table','جدول الهلام',['Band','bp','Rank'],['القطعة','الطول','الرتبة'],[['A','4500','Slow'],['B','1200','Mid'],['C','250','?']],[['أ','4500','بطيء'],['ب','1200','وسط'],['ج','250','؟']]]],
    ['b16',2,'Examine the two-way cut table: why does one circular cut give 1 band?','من جدول القطع الثنائي، لمَ يعطي قطع البلازميد حزمة واحدة؟','One cut opens a ring into 1 linear strand','يفتح الحلقة لخيط خطي واحد مقابل قطعتين بالخطي',[12,13,18],'k cuts yield k bands on circles vs k+1 linear','قطع الحلقة بـ k موقع يعطي k قطعة',['W','Cut Table','جدول القطع','Form','الشكل',['Circ','Lin'],['حلقي','خطي'],['1 Cut','2 Cuts'],['قطع ١','قطعان'],[['1','2'],['2','3']],[['١','٢'],['٢','٣']]]],
    ['b17',1,'How do ~40 tRNA types decode 61 sense codons?','كيف يكفي ٤٠ نوعاً من \\(\\text{tRNA}\\) لقراءة ٦١ كودوناً؟','Wobble pairing flexibility at the 3rd codon base','مرونة الاقتران بالقاعدة الثالثة للكودون',[3,15,4],'Relaxed third-base pairing covers synonymous codons','تذبذب القاعدة الثالثة يقلص النواقل',null],
    ['b18',0,'Analyze the telomere curve on the graph: why do chromosomes shorten?','حلل منحنى التيلوميرات في الرسم البياني؛ لمَ تقصر الكروموسومات؟','Lost 5′ primer leaves a gap unfillable without telomerase','إزالة البادئ تترك فجوة بلا تيلوميراز',[19,14,0],'Somatic cells repress telomerase activity','الخلايا الجسدية تفتقر للتيلوميراز',['P','Telomere Decay','تآكل التيلومير',[0,60],[0,12],['10-0.1*x'],[[0,10],[40,6]]]],
    ['b19',2,'How does CRISPR-Cas9 target one exact gene locus?','كيف يحدد \\(\\text{CRISPR-Cas9}\\) موقعاً واحداً بدقة؟','Guide RNA pairs DNA next to a PAM motif','يرشد دليل \\(\\text{RNA}\\) إنزيم \\(\\text{Cas9}\\) بجانب \\(\\text{PAM}\\)',[17,12,18],'RNA hybridization plus PAM confer precision','تكامل الدليل و\\(\\text{PAM}\\) يحددان القص',null],
  ],D4,TH4_E,TH4_A);

  const bHard=besp([
    ['b20',0,'Examine the two-way Hershey–Chase table: ³²P entered cells vs ³⁵S outside. What proved?','افحص جدول هيرشي وتشيس الثنائي؛ دخل \\(^{32}\\text{P}\\) وبقي \\(^{35}\\text{S}\\) خارجاً. ما النتيجة؟','Phage DNA enters bacteria to direct progeny, not protein','المادة الوراثية المحقونة هي \\(\\text{DNA}\\) لا البروتين',[13,16,1],'DNA carries P while protein coats carry S','الفوسفور يميز الحمض والكبريت يميز البروتين',['W','Hershey-Chase','جدول هيرشي','Label','نظير',['32P','35S'],['فسفور','كبريت'],['Cell','Out'],['خلية','خارج'],[['85%','15%'],['10%','90%']],[['85%','15%'],['10%','90%']]]],
    ['b21',2,'Consult the diploid lac table (`I⁻O⁺Z⁺` + `F′ I⁺O^cZ⁻`). Predict `Z` without lactose.','راجع جدول التكامل للاكتوز (معطل الكابح مع إنزيم سليم وبلازميد بكابح سليم). ما النتيجة؟','Repressed (OFF) as diffusible `I⁺` binds `O⁺` in trans','يتوقف النسخ لانتشار الكابح السليم للمشغل',[6,7,8],'lacI diffuses in trans while lacO acts in cis','الكابح ينتشر والمشغل موضعي فقط',['T','lac Diploid','تكامل اللاكتوز',['DNA','I','O','Z'],['جزيء','كابح','مشغل','إنزيم'],[['Chr','-','+','+'],['F′','+','Oc','-']],[['كروموسوم','-','+','+'],['بلازميد','+','دائم','-']]]],
    ['b22',2,'Look at the chromatin bar chart comparing HAT vs methylation. Why opposite rates?','انظر مخطط الأعمدة للأستلة والمثيلة؛ لمَ يتعاكس معدل النسخ؟','Acetylation opens euchromatin; methylation compacts DNA','الأستلة تفكك الكروماتين والمثيلة تكثفه وتصمته',[8,9,6],'Acetyl neutralizes histones; methyl recruits repressors','الأستلة تحيد الشحنة والمثيلة تجذب الكوابح',['B','Epigenetic Rate','معدل النسخ',['Methyl','Base','Acetyl'],['مثيلة','قياسي','أستلة'],[3,28,94]]],
    ['b23',2,'Why does ddNTP stop DNA chain extension in Sanger sequencing?','لمَ يوقف \\(\\text{ddNTP}\\) استطالة السلسلة بتسلسل سانجر؟','Missing 3′-OH blocks the next phosphodiester bond','غياب هيدروكسيل \\(3\'\\)-OH يمنع ربط التالي',[18,0,15],'ddNTP lacks both 2′-OH and 3′-OH','يفتقر للطرف الحر اللازم للربط',null],
    ['b24',2,'Why convert human mRNA into cDNA before cloning into E. coli?','لمَ يُحوّل الرسول البشري إلى \\(\\text{cDNA}\\) قبل البكتيريا؟','Bacteria lack spliceosomes to excise introns','البكتيريا تفتقر لأجسام التضفير لإزالة الإنترونات',[13,4,17],'cDNA lacks introns matching bacterial ORFs','نسخة \\(\\text{cDNA}\\) تخلو من الإنترونات',null],
    ['b25',1,'Examine the proteome pie chart (~20k genes -> >100k proteins). What drives this?','انظر المخطط الدائري؛ كيف يولد ٢٠ ألف جين أكثر من ١٠٠ ألف بروتين؟','Alternative splicing combines varied exon subsets','التضفير البديل يجمع إكسونات متنوعة حسب النسيج',[4,2,5],'Exon skipping yields multiple isoforms per gene','انتقاء الإكسونات يولد صوراً متنوعة',['I','Proteome (%)','البروتينات (%)',['AltSplice','Mod','Dup'],[64,26,10],['تضفير بديل','تعديل','تضاعف']]],
    ['b26',0,'Xeroderma pigmentosum patients fail to fix UV thymine dimers. What failed?','يعجز مرضى جفاف الجلد المصطبغ عن إصلاح ثنائيات الثايمين. ما الخلل؟','Nucleotide excision repair (NER) excising bulky dimers','إصلاح استئصال النيوكليوتيدات القاطع للتلف',[16,12,1],'NER cuts out UV-distorted pyrimidine lesions','يستأصل المسار النيوكليوتيدات المتضررة بالضوء',null],
    ['b27',2,'Look at the siRNA bar chart. How does siRNA suppress gene X?','انظر مخطط الأعمدة لـ \\(\\text{siRNA}\\)؛ كيف يسكت تعبير الجين؟','RISC guides siRNA to cleave target mRNA','يرشد \\(\\text{RISC}\\) الخيط لقطع \\(\\text{mRNA}\\) المكمل',[5,4,17],'RNAi degrades target mRNA in cytosol','يفكك التداخل الرسول بالسيتوسول',['B','siRNA Knockdown','إسكات الجين',['Ctrl','Scram','siRNA'],['ضابط','عشوائي','موجه'],[100,96,7]]],
    ['b28',2,'Review the ampicillin + X-gal table. Which colonies carry foreign inserts?','راجع جدول الفحص اللوني؛ أي مستعمرات تحوي الجين المدمج؟','White ampicillin-resistant colonies with broken lacZ','المستعمرات البيضاء المقاومة لانقطاع \\(\\text{lacZ}\\)',[12,18,17],'Amp selects plasmid; insert breaks blue lacZ','المضاد يبقي البلازميد وانقطاع الإنزيم يبقيها بيضاء',['T','Blue-White Table','الفحص اللوني',['Col','Amp','lacZ','Ins?'],['مستعمرة','مضاد','إنزيم','جين؟'],[['Blue','Yes','Ok','No'],['White','Yes','Cut','?']],[['زرقاء','نعم','سليم','لا'],['بيضاء','نعم','معطل','؟']]]],
  ],D4,TH4_E,TH4_A);

  const CAT4=[['DNA Replication','التضاعف'],['Transcription','النسخ والمعالجة'],['Translation','الترجمة والطفرات'],['Control & Biotech','التنظيم والتقانة']];
  const CMP4=[['Replication Fork','شوكة التضاعف'],['Nucleus','النواة'],['Ribosome','الرايبوسوم'],['Biotech Lab','المختبر الجزيئي']];
  const cEasy=catExp([
    [0,0,'Helicase','الهيليكيز','Unwinds helix at fork','يفك اللولب عند الشوكة','ATP breaks H-bonds','يكسر الروابط بالطاقة',1,0,16,1],
    [0,0,'Topoisomerase','التوبوأيزوميراز','Relieves supercoils ahead','يزيل الالتواء الفائق','nicks and reseals DNA','يقطع ويلحم العمود',0,16,17,18],
    [0,0,'Primase','البرايميز','Builds RNA primers','يصنع بادئات \\(\\text{RNA}\\)','needs 3′-OH to start','يوفر طرفاً حراً للبدء',3,1,14,0],
    [0,0,'DNA Pol III','بوليميريز ٣','Elongates 5′→3′ and proofreads','يبني \\(5\'\\to 3\'\\) ويدقق','adds off 3′-OH end','يضيف بالطرف الحر',4,0,1,15],
    [0,0,'DNA Pol I','بوليميريز ١','Replaces primers with DNA','يستبدل البادئات بـ \\(\\text{DNA}\\)','clears lagging primers','يزيل بادئات أوكازاكي',5,14,15,0],
    [0,0,'Ligase','الليجيز','Seals Okazaki nicks','يلحم فجوات أوكازاكي','forms phosphodiester bond','يكون الرابطة الفوسفاتية',4,14,12,16],
    [0,0,'SSBP','مثبتة الأشرطة','Keeps strands unpaired','تمنع التحام الشريطين','coats single bases','تغطي القواعد المفردة',0,16,0,17],
    [0,0,'Leading Strand','الشريط الرائد','Built continuously toward fork','يُبنى متصلاً نحو الشوكة','needs one primer','يكتفي ببادئ واحد',8,0,14,15],
    [0,0,'Lagging Strand','الشريط المتأخر','Built as Okazaki pieces','يُبنى كقطع متقطعة','needs repeated primers','يحتاج بادئات متكررة',7,0,14,15],
    [1,1,'RNA Pol','بوليميريز النسخ','Builds 5′→3′ RNA sans primer','ينسخ \\(\\text{RNA}\\) بلا بادئ','opens promoter locally','يفك المحفز موضعياً',10,0,1,2],
    [1,1,'TATA Box','صندوق المحفز','Directs Pol to start','يوجه النسخ للبدء','AT-rich promoter motif','تسلسل قبلي غني بـ A-T',9,6,9,5],
    [1,1,'5′ Cap','القلنسوة','Protects mRNA and binds ribosome','تحمي الرسول وتبدأ الترجمة','modified 5′ guanine','غوانين معدل بالبداية',12,5,4,3],
    [1,1,'Poly-A Tail','ذيل الأدينين','Stabilizes cytosolic mRNA','يطيل عمر الرسول بالسيتوسول','3′ adenine string','أدينينات بالطرف الخلفي',11,5,4,2],
    [1,1,'Exon','الإكسون','Coding segment kept in mRNA','يبقى بالرسول للترجمة','joined after splicing','يلتحم بعد التضفير',14,4,2,3],
    [1,1,'Intron','الإنترون','Excised before nuclear export','يُزال بالنواة قبل الخروج','noncoding intervening DNA','تسلسل فاصل لا يترجم',13,4,13,2],
    [2,2,'AUG Codon','كودون البدء','Sets frame encoding Met','يحدد الإطار والميثيونين','first translated triplet','أول ثلاثية تُقرأ',16,3,15,2],
    [2,2,'Anticodon','مضاد الكودون','Pairs codon bringing amino acid','يقترن بالكودون ليحضر الحمض','three-base tRNA loop','ثلاثية على الناقل',15,15,3,2],
    [2,2,'A Site','موقع الاستقبال','Receives charged tRNA','يستقبل الناقل المشحون','entry decoding pocket','حجرة قراءة الكودون',18,15,3,2],
    [2,2,'P Site','موقع الببتيد','Holds growing peptide tRNA','يمسك الناقل والسلسلة','transfers chain to A','يسلم السلسلة للقادم',17,15,3,5],
    [2,2,'Silent Mutation','الطفرة الصامتة','Alters base keeping same AA','تبدل قاعدة بلا تغيير الحمض','uses codon redundancy','تستغل ترادف الكودونات',20,3,4,5],
    [2,2,'Missense','الطفرة المغلوطة','Swaps one amino acid','تبدل حمضاً أمينياً بآخر','alters single codon','تغير معنى ثلاثية',19,3,4,2],
    [2,2,'Nonsense','الطفرة الهرائية','Turns codon to early stop','تحول الكودون لإيقاف مبكر','truncates polypeptide','تبتر البروتين مبكراً',20,3,4,5],
    [3,3,'Restriction Cut','إنزيم القطع','Cleaves palindromic DNA sites','يقطع تسلسلات متناظرة','bacterial phage defense','دفاع بكتيري ضد الفيروس',23,12,13,17],
    [3,3,'Sticky End','النهاية اللزجة','Pairs fragments via H-bonds','تربط القطع هيدروجينياً','staggered overhang','طرف مفرد متكامل',22,12,14,13],
    [3,3,'Plasmid','البلازميد','Circular gene cloning vector','ناقل حلقي ذاتي التضاعف','carries ori and marker','يحوي أصل تضاعف وواسم',25,12,13,17],
    [3,3,'Denaturation','التفكيك الحراري','Separates strands at 95°C','يفصل الشريطين عند ٩٥°','breaks base H-bonds','الحرارة تفك الروابط',26,10,16,17],
    [3,3,'Annealing','التصاق البادئات','Binds primers near 55°C','يثبت البادئات عند ٥٥°','defines target edges','يحدد حدود القطعة',25,10,17,0],
    [3,3,'rDNA','المعاد التركيب','Unites genes from two species','يدمج جينات من نوعين','cut and ligated DNA','ملتحم بالقطع والربط',24,12,13,14],
  ],'e2b-ch4-','e',CAT4,CMP4,D4);

  const cMed=catExp([
    [0,0,'Phosphodiester','الفوسفوداي إستر','Links 3′-C to 5′-P backbone','تصل السكر بالفوسفات تساهمياً','resists 95°C melting','تقاوم التفكك الحراري',1,1,16,0],
    [0,0,'Origin ori','أصل التضاعف','Starts bidirectional replication','يبدأ التضاعف بالاتجاهين','recruits helicase load','يجذب الهيليكيز للبدء',0,16,17,0],
    [0,0,'Proofreading','التدقيق الإملائي','Excises mismatches 3′→5′','يزيل القواعد الخاطئة فوراً','lowers error rate','يخفض أخطاء النسخ',3,1,0,16],
    [0,0,'Mismatch Repair','إصلاح التطابق','Fixes escaped S-phase errors','يصحح الأخطاء بعد البناء','scans new strand','يفحص الشريط الجديد',2,1,10,16],
    [0,0,'Antiparallel','التوازي المتعاكس','Runs strands opposite 5′→3′','شريطان باتجاهين متعاكسين','causes lagging Okazaki','يفرض قطع أوكازاكي',0,0,14,17],
    [0,0,'Purines','البيورينات','Double-ring A and G bases','الأدينين والغوانين ثنائيا الحلقة','maintains 2 nm width','تحفظ عرض اللولب',6,1,16,0],
    [0,0,'Pyrimidines','البيريميدينات','Single-ring C, T, U bases','السايتوسين والثايمين واليوراسيل','pairs with purines','تقترن بالبيورينات',5,1,16,0],
    [1,1,'Coding Strand','الشريط المشفر','Matches mRNA with T for U','يطابق الرسول بالثايمين','non-template partner','الشريك المقابل للقالب',8,1,2,13],
    [1,1,'Template Strand','الشريط القالب','Read 3′→5′ making mRNA','يُقرأ 3′ إلى 5′ للنسخ','direct RNA blueprint','الأصل المنسوخ فعلياً',7,0,2,13],
    [1,1,'General TFs','عوامل النسخ','Bind TATA recruiting Pol II','تجتمع على المحفز للبدء','eukaryotic initiation','ضرورية لبدء النسخ',10,6,9,7],
    [1,1,'Enhancer','المعزز البعيد','Loops DNA boosting transcription','ينثني لرفع نشاط المحفز','acts thousands of bp away','يعمل عن بعد كبير',9,9,8,6],
    [1,1,'Exon Shuffling','خلط الإكسونات','Recombines domains via introns','يعيد توليف نطاقات البروتين','speeds protein novelty','يسرع تنوع البروتينات',12,4,13,2],
    [1,1,'Polyribosome','عنقود الرايبوسوم','Translates one mRNA rapidly','يترجم رسولاً لعدة نسخ معاً','multiple ribosomes','عدة رايبوسومات معاً',13,2,3,5],
    [2,2,'tRNA Synthetase','شاحن الناقل','Matches amino acid onto tRNA','يربط الحمض بناقله بالطاقة','20 fidelity enzymes','عشرون إنزيماً نوعياً',14,15,3,2],
    [2,2,'E Site','موقع الخروج','Ejects uncharged tRNA','يحرر الناقل الفارغ','third exit pocket','الحجرة الثالثة للمغادرة',13,15,5,3],
    [2,2,'Ribozyme','ريبوزيم الببتيد','Forms peptide bond via rRNA','يحفز الببتيد عبر \\(\\text{rRNA}\\)','proves RNA catalysis','يثبت تحفيز \\(\\text{RNA}\\)',13,2,15,17],
    [2,2,'Chaperonin','الشابيرونين','Shelters folding polypeptides','يحمي السلسلة من التكتل','isolated folding barrel','حجرة طي معزولة',15,2,5,6],
    [2,2,'Point Swap','الاستبدال النقطي','Swaps one base pair','يبدل زوجاً قاعدياً واحداً','silent/missense/nonsense','صامتة أو مغلوطة أو هرائية',18,3,4,1],
    [2,2,'Frameshift','حذف الإزاحة','Deletes 1–2 bases shifting frame','يحذف قاعدة مبعثراً الكودونات','creates early stop','يولد توقفاً مبكراً',17,3,4,5],
    [3,3,'lac Operon','أوبيرون اللاكتوز','Allolactose inactivates repressor','ينشط بتعطيل الكابح باللاكتوز','inducible catabolic switch','نظام هدمي محفز',20,6,7,8],
    [3,3,'trp Operon','أوبيرون التربتوفان','Tryptophan activates repressor','يتوقف بتفعيل الكابح بالتربتوفان','repressible anabolic loop','تثبيط راجع بنائي',19,7,6,8],
    [3,3,'CAP-cAMP','منشط القابلية','Boosts lac at low glucose','يرفع النسخ بغياب الجلوكوز','cAMP rises when starved','يرتفع عند نقص الجلوكوز',19,6,7,8],
    [3,3,'Acetylation','أستلة الهستون','Opens euchromatin for Pol','تفكك الكروماتين للنسخ','neutralizes lysines','تعادل شحنة الهستون',23,8,9,6],
    [3,3,'Methylation','مثيلة السايتوسين','Silences chromatin heritably','تصمت الجينات وراثياً','drives imprinting','تحفظ الصمت الجيني',22,9,8,6],
    [3,3,'Reverse Transc.','النسخ العكسي','Copies RNA into cDNA','يبني \\(\\text{cDNA}\\) من \\(\\text{RNA}\\)','retroviral enzyme','تستخدمه الارتجاعيات',25,17,18,13],
    [3,3,'RT-PCR','النسخ المتسلسل','Converts RNA to cDNA then PCR','يحول \\(\\text{RNA}\\) ويضاعفه','measures gene expression','يقيس التعبير والفيروس',24,10,11,17],
    [3,3,'STR Profile','البصمة الوراثية','Separates polymorphic repeats','يميز بأطوال التكرارات','resolved on agarose gel','تفصل بالرحلان الهلامي',27,11,12,13],
    [3,3,'Electroporation','النفاذ الكهربائي','Electric pores admit plasmid','يفتح مساماً لإدخال البلازميد','pulse transformation','نبضة تدخل النواقل',26,12,13,17],
  ],'e2b-ch4-','m',CAT4,CMP4,D4);

  const cHard=catExp([
    [0,0,'Telomerase','التيلوميراز','Extends 3′ telomeres via RNA','يطيل الأطراف بقالب داخلي','active in stem cells','نشط بالخلايا الجذعية',1,19,14,0],
    [0,0,'Gyrase Relief','تآزر الجيراز','Pairs unwinding with supercoil relief','يقرن الفك بتخفيف الالتواء','prevents fork tangling','يمنع تشابك الشوكة',0,16,0,17],
    [0,0,'Sliding Clamp','المشبك المنزلق','Tethers Pol onto template','يثبت البوليميريز على القالب','ring boosts processivity','حلقة تمنع الانفصال',0,0,1,16],
    [0,0,'Okazaki Seal','اكتمال أوكازاكي','Pairs primer removal and ligase','يجمع إزالة البادئ والربط','unites lagging DNA','يوحد القطع المتأخرة',2,14,15,0],
    [0,0,'Thymine Dimer','ثنائي الثايمين','UV cross-links adjacent T bases','يلحم ثايمينين بالأشعة','kinks helix blocking Pol','يثني اللولب معيقاً',5,1,17,16],
    [0,0,'Base Excision','استئصال القاعدة','Glycosylase removes single base','يزيل قاعدة تالفة مفردة','fixes deaminated C','يعالج التلف الموضعي',4,1,10,16],
    [0,1,'Nucleosome','لب النيوكليوسوم','Wraps 147 bp around 8 histones','يلف ١٤٧ زوجاً حول ٨ هستونات','first chromatin packing','أول تكثيف للكروماتين',7,8,9,6],
    [1,1,'Heterochromatin','الكروماتين الصامت','Compacts silent Barr body DNA','يكثف الكروماتين مانعاً النسخ','inaccessible to RNA Pol','غير متاح للنسخ',6,9,8,5],
    [1,1,'snRNP','وحدة التضفير','Pairs conserved intron borders','تتعرف حدود الإنترونات','spliceosome catalytic core','المركز الفعال للتضفير',9,4,5,6],
    [1,1,'Poly-A Signal','إشارة الذيل','Triggers cleavage and tailing','تطلق قص النسخة وتذييلها','AAUAAA cleavage site','إشارة تسبق النهاية',8,5,4,6],
    [1,1,'Exon Skipping','تخطي الإكسون','Builds tissue isoforms per gene','ينتج صوراً بروتينية للأنسجة','tissue splicing control','تنظمه عوامل النسيج',8,4,2,5],
    [1,1,'RNA Editing','تعديل الدياميناز','Alters mRNA codon post-transcr.','يبدل قاعدة بعد النسخ','makes short ApoB','يولد بروتيناً أقصر',10,5,6,4],
    [2,2,'Kozak Motif','تسلسل كوزاك','Aligns 40S ribosome on AUG','يثبت الرايبوسوم على البدء','flanks vertebrate start','يحيط بكودون البدء',13,3,5,4],
    [2,2,'EF-Tu Timing','تدقيق الإطالة','Rejects mismatched tRNA via GTP','يمهل لرفض الناقل الخاطئ','proofreads codon match','يتحقق من تطابق الكودون',12,15,2,3],
    [2,2,'Ubiquitin','وسم اليوبيكويتين','Tags proteins for proteasome','يسم البروتين للتفكيك','controls cyclin decay','ينظم تحلل السايكلين',15,5,6,2],
    [2,2,'SRP Arrest','توقف الإشارة','Docks ribosome onto Rough ER','يرسي الرايبوسوم بالخشنة','routes secreted proteins','يوجه البروتين للإفراز',14,5,3,6],
    [2,2,'NMD Decay','تفكيك التوقف','Destroys mRNA with early stops','يدمر الرسول ذا التوقف المبكر','blocks truncated proteins','يمنع البروتين الناقص',17,3,5,4],
    [2,2,'Viral Shift','انزلاق الفيروس','Translates two proteins off one RNA','يترجم بروتينين من شريط واحد','retroviral gag-pol','آلية الارتجاعيات',16,17,18,3],
    [3,3,'cis-Operator','المشغل الموضعي','Acts only on linked DNA strand','يضبط الجينات المتصلة به فقط','mutations stay local','طفراته موضعية فقط',19,6,7,8],
    [3,3,'trans-Repressor','الكابح المنتشر','Diffuses to both chromosome and F′','ينتشر ليضبط الجزيئين معاً','soluble lacI product','بروتين ذائب يغلق',18,6,7,8],
    [3,3,'miRNA Brake','الرنا الدقيق','Binds 3′-UTR blocking translation','يثبط الترجمة بالطرف الخلفي','endogenous gene brake','منظم خلوي طبيعي',21,5,4,6],
    [3,3,'CRISPR NHEJ','تعطيل الالتحام','Induces knockout indels at cut','يحدث حذوفاً تعطل الجين','fast gene disruption','أسرع تعطيل للجين',20,17,12,13],
    [3,3,'CRISPR HDR','إصلاح القالب','Inserts donor DNA at Cas9 cut','يدمج تسلسلاً بديلاً بقالب مانح','precise base edit','تصحيح دقيق للطفرات',21,17,12,18],
    [3,3,'Blunt Ligation','الربط الكليل','Needs high ligase sans overhangs','يتطلب ليجيز أعلى بلا لزوجة','lacks H-bond pairing','يفتقر لتثبيت الهيدروجين',24,13,12,14],
    [3,3,'Southern Blot','التهجين الكاشف','Finds DNA bands via probe','يكشف القطع بمسبار موسوم','transfers gel to blot','ينقل الهلام لغشاء',25,11,17,12],
    [3,3,'qPCR Ct','التضاعف الكمي','Quantifies DNA via fluorescence','يقيس الأصل عبر الوميض','lower Ct = more RNA','انخفاض العتبة = وفرة',24,10,11,17],
    [3,3,'RFLP Marker','تعدد أطوال القطع','Tracks restriction changes','يتتبع تغير القطع قرب المرض','SNP alters cut site','الطفرة تلغي موقع قطع',27,12,11,13],
    [3,3,'Ti Plasmid','ناقل النبات','Inserts T-DNA in plant genomes','يدمج الجينات بكروموسوم النبات','natural plant engineer','ناقل لهندسة النباتات',26,13,12,17],
  ],'e2b-ch4-','h',CAT4,CMP4,D4);

  return assembleChapter160(EST2BIO_DOMAINS,'est2bio-molecular-genetics-biotech',{qEasy,qMed,qHard,bEasy,bMed,bHard,cEasy,cMed,cHard},4);
}

// ─── CH5 ──────────────────────────────────────────────────────────────────────
const D5=[
  ['Selection makes mutations on demand','يستحدث الانتخاب طفرات بالطلب'],
  ['Individuals evolve in one lifetime','يتطور الفرد جينياً بحياته'],
  ['Homozygous dominant equals q²','السائد النقي يساوي \\(q^2\\)'],
  ['2pq peaks when q equals 0.90','تبلغ الهجناء ذروتها عند ٠.٩٠'],
  ['Drift boosts diversity on islands','يرفع الانجراف التنوع بالجزر'],
  ['Bat and bee wings share ancestor','جناح الخفاش والنحلة لأصل قريب'],
  ['Archaea build peptidoglycan walls','البدائيات تبني الببتيدوجلايكان'],
  ['Fungi have cellulose and plastids','الفطريات تحوي السيليلوز والبلاستيدات'],
  ['Archaea lack histones and heat tolerance','تخلو البدائيات من الهستونات والحرارة'],
  ['Temporal barriers act after birth','العزلة الزمنية تعمل بعد الولادة'],
  ['Lytic phages stay dormant prophages','العاثيات الحالة تبقى مندمجة'],
  ['Retroviruses skip reverse transcription','الارتجاعية تستغني عن النسخ العكسي'],
  ['Stabilizing selection widens variance','المستقر يوسع التباين للطرفين'],
  ['Directional splits into two peaks','الموجه يقسم لقمتين متباعدتين'],
  ['Disruptive favors intermediate mean','المشتت يزيل الطرفين مفضلاً الوسط'],
  ['Gene flow accelerates speciation','التدفق الجيني يسرّع الانتواع'],
  ['Monophyletic omits one descendant','أحادي الأصل يستثني سلالة'],
  ['Isotope mass doubles per half-life','تتضاعف الكتلة كل عمر نصف'],
  ['Miller-Urey flask used 21% O₂','تجربة ميلر احتاجت ٢١٪ أكسجيناً'],
  ['Allopolyploids stay sterile if doubled','المتضاعفات تبقى عقيمة بالتضاعف'],
];
const TH5_E=[['Solve q=sqrt(q²) before p or 2pq.','Contrast selection vs random drift.'],['Homologous=ancestor; Analogous=convergent.','Prezygotic blocks mating; postzygotic affects hybrids.'],['Bacteria=peptidoglycan, Fungi=chitin.','Monophyletic = ancestor + all descendants.']];
const TH5_A=[['أوجد q من جذر q² قبل p أو 2pq.','فرّق الانتخاب عن الانجراف.'],['التماثل لأصل مشترك والتناظر للوظيفة.','قبل الإخصاب يمنع التزاوج وبعده يضعف الهجين.'],['البكتيريا ببتيدوجلايكان والفطريات كايتين.','أحادي الأصل يشمل السلف وكل الأحفاد.']];

function buildEst2BioCh5(){
  const qEasy=[
    ...q8({bIdx:6,sub:'hw-allele',
      specs:[['lupines','الترمس',500,5],['finches','العصافير',400,16],['marmots','المرموط',1000,90],['newts','السمندل',250,40],['beetles','الخنافس',600,150],['clover','البرسيم',300,108],['gobies','القوبيون',200,98],['snails','القواقع',150,96]],
      cE:(s,i)=>[`of \\(${s[2]}\\) organisms in equilibrium, \\(${s[3]}\\) show aa`,`H-W sample of \\(${s[2]}\\) has \\(${s[3]}\\) recessives`,`\\(${s[3]}\\) of \\(${s[2]}\\) individuals express aa`,`recessive phenotypes occur in \\(${s[3]}\\) out of \\(${s[2]}\\) stable organisms`][i%4],
      cA:(s,i)=>[`من \\(${s[2]}\\) فرداً متزناً يظهر \\(${s[3]}\\) الصفة المتنحية`,`جماعة من \\(${s[2]}\\) تضم \\(${s[3]}\\) متنحياً نقياً`][i%2],
      aE:['What (%) is dominant allele p?','Compute allele p percentage.'],
      aA:['ما النسبة المئوية للسائد \\(p\\)؟','احسب تردد الأليل السائد مئوياً.'],
      calc:(s)=>{const q=Math.round(100*Math.sqrt(s[3]/s[2])),v=100-q;return{val:v,py:`100-100*sp.sqrt(sp.Rational(${s[3]},${s[2]}))`,alts:[q,Math.round(100*s[3]/s[2]),100-Math.round(100*s[3]/s[2]),v+15],sE:`\\(q=\\sqrt{${s[3]}/${s[2]}}=${q}\\%\\), so \\(p=100-${q}=${v}\\%\\).`,sA:`جذر المتنحي \\(q=${q}\\%\\) ومنه \\(p=${v}\\%\\).`,hE:['Solve q=sqrt(R/N).',`Subtract ${q}% from 100%.`,'R/N is q².'],hA:['خذ جذر نسبة المتنحي.',`اطرح ${q}% من 100%.`,'النسبة تمثل \\(q^2\\).']};},
      tbl:['H-W Table','جدول الاتزان',['Taxon','N','aa','p%'],['النوع','عدد','متنحي','السائد'],s=>[s[0],`${s[2]}`,`${s[3]}`,'?'],s=>[s[1],`${s[2]}`,`${s[3]}`,'؟']],
      bar:['N vs aa','الكل والمتنحي',['N','aa'],['الكل','المتنحي'],s=>[s[2],s[3]]],
    }),
    ...q8({bIdx:7,sub:'half-life-mass',
      specs:[['wood','خشب قديم',160,3],['amber','كهرمان',240,4],['ivory','عاج ماموث',320,2],['pollen','لقاح',480,5],['bone','عظم',640,3],['zircon','زركون',512,6],['basalt','بازلت',384,4],['ash','رماد',960,5]],
      cE:(s,i)=>[`\\(${s[2]}\\) mg decays for \\(${s[3]}\\) half-lives`,`initial \\(${s[2]}\\) mg drops over \\(${s[3]}\\) half-lives`,`\\(${s[3]}\\) half-lives decay \\(${s[2]}\\) mg isotope`,`radioactive decay across \\(${s[3]}\\) periods acts on \\(${s[2]}\\) mg initial parent`][i%4],
      cA:(s,i)=>[`\\(${s[2]}\\) ملغ تتحلل لـ \\(${s[3]}\\) فترات نصف`,`بدأت بـ \\(${s[2]}\\) ملغ ومضت \\(${s[3]}\\) أعمار نصف`][i%2],
      aE:['How many mg remain?','Find remaining isotope mass (mg).'],
      aA:['كم ملغ يتبقى؟','احسب الكتلة المتبقية بالملليغرام.'],
      calc:(s)=>{const v=s[2]/(2**s[3]);return{val:v,py:`sp.Integer(${s[2]})/sp.Integer(2**${s[3]})`,alts:[s[2]/s[3],v*2,v+12,Math.max(2,s[2]-s[3]*30)],sE:`Remaining = \\(${s[2]}/2^{${s[3]}}=${v}\\) mg.`,sA:`المتبقي \\(${s[2]}\\div 2^{${s[3]}}=${v}\\) ملغ.`,hE:['Halve mass per period.',`Divide ${s[2]} by ${2**s[3]}.`,'Exponential decay.'],hA:['قسّم على ٢ كل فترة.',`اقسم ${s[2]} على ${2**s[3]}.`,'التحلل أسي.']};},
      tbl:['Decay Table','جدول التحلل',['Sample','Start','n','Left'],['عينة','بداية','فترات','متبقي'],s=>[s[0],`${s[2]}`,`${s[3]}`,'?'],s=>[s[1],`${s[2]}`,`${s[3]}`,'؟']],
      bar:['Decay Inputs','مدخلات التحلل',['Start','n'],['بداية','أعمار'],s=>[s[2],s[3]]],
      plt:(s)=>H.figPlot(`Decay ${s[2]}/2^x`,`منحنى الاضمحلال`,[0,s[3]],[0,s[2]+40],[`${s[2]}/(2**x)`],[[0,s[2]],[1,s[2]/2]]),
    }),
  ];
  const qMed=[
    ...q8({bIdx:8,sub:'hw-carriers',
      specs:[['ibex','الوعول',1000,90],['owls','البوم',500,20],['voles','الفئران',400,64],['goats','الماعز',600,6],['foxes','الثعالب',800,200],['fish','الأسماك',500,180],['grouse','الطيور',2000,980],['lizards','السحالي',1500,960]],
      cE:(s,i)=>[`equilibrium group of \\(${s[2]}\\) holds \\(${s[3]}\\) aa`,`\\(${s[3]}\\) of \\(${s[2]}\\) H-W organisms are aa`,`in \\(${s[2]}\\) stable organisms, \\(${s[3]}\\) show aa`,`recessive aa appears in \\(${s[3]}\\) among \\(${s[2]}\\) equilibrium individuals`][i%4],
      cA:(s,i)=>[`جماعة من \\(${s[2]}\\) تضم \\(${s[3]}\\) متنحياً نقياً`,`يظهر \\(${s[3]}\\) من \\(${s[2]}\\) كائناً الطراز \\(aa\\)`][i%2],
      aE:['How many are carriers (Aa)?','Compute expected heterozygous carriers.'],
      aA:['كم فرداً هجيناً يوجد؟','احسب عدد الهجناء المتوقع.'],
      calc:(s)=>{const q=Math.sqrt(s[3]/s[2]),p=1-q,v=Math.round(2*p*q*s[2]);return{val:v,py:`2*sp.sqrt(sp.Rational(${s[3]},${s[2]}))*(1-sp.sqrt(sp.Rational(${s[3]},${s[2]})))*${s[2]}`,alts:[Math.round(p*p*s[2]),Math.round(q*s[2]),v/2,v+60],sE:`\\(q=${q.toFixed(1)}\\), \\(p=${p.toFixed(1)}\\); \\(2pqN=${v}\\).`,sA:`\\(q=${q.toFixed(1)}\\) و\\(p=${p.toFixed(1)}\\)؛ والهجناء \\(${v}\\).`,hE:['Solve q then p=1−q.',`Multiply 2pq by ${s[2]}.`,'Include factor 2.'],hA:['أوجد q ثم p=1-q.',`اضرب 2pq في ${s[2]}.`,'تذكر معامل ٢.']};},
      tbl:['Carrier Table','جدول الهجناء',['Group','N','aa','Aa'],['جماعة','كل','متنحي','هجين'],s=>[s[0],`${s[2]}`,`${s[3]}`,'?'],s=>[s[1],`${s[2]}`,`${s[3]}`,'؟']],
      bar:['N vs aa','الكل والمتنحي',['N','aa'],['كل','متنحي'],s=>[s[2],s[3]]],
      plt:()=>H.figPlot(`2pq = 2*x*(1-x)`,`منحنى الهجناء`,[0,1],[0,0.6],['2*x*(1-x)'],[[0.5,0.5]]),
    }),
    ...q8({bIdx:9,sub:'fossil-age',
      specs:[['antler','عظم قرن',80,10,5730],['cedar','لوح أرز',120,30,5730],['bison','سن ثور',160,10,5730],['amber','كهرمان',240,30,4500],['shell','صدفة',320,20,2400],['fern','سرخس',400,25,3200],['femur','عظم دب',192,6,1500],['coal','فحم قديم',256,32,6000]],
      cE:(s,i)=>[`\\(${s[2]}\\) mg drops to \\(${s[3]}\\) mg (\\(t_{1/2}=${s[4]}\\) yr)`,`isotope shrinks from \\(${s[2]}\\) to \\(${s[3]}\\) mg at \\(${s[4]}\\) yr`,`\\(${s[3]}\\) of \\(${s[2]}\\) mg remains (\\(t_{1/2}=${s[4]}\\) yr)`,`only \\(${s[3]}\\) mg of initial \\(${s[2]}\\) mg survives at half-life \\(${s[4]}\\) yr`][i%4],
      cA:(s,i)=>[`تتناقص من \\(${s[2]}\\) لـ \\(${s[3]}\\) ملغ بعمر نصف \\(${s[4]}\\) سنة`,`بقيت \\(${s[3]}\\) من \\(${s[2]}\\) ملغ بعمر نصف \\(${s[4]}\\) سنة`][i%2],
      aE:['How many years old is it?','Determine specimen age in years.'],
      aA:['كم سنة عمر الأحفورة؟','احسب عمر العينة بالسنوات.'],
      calc:(s)=>{const n=Math.round(Math.log2(s[2]/s[3])),v=n*s[4];return{val:v,py:`sp.log(sp.Rational(${s[2]},${s[3]}),2)*${s[4]}`,alts:[s[4],(n+1)*s[4],Math.max(500,(n-1)*s[4]),Math.round((s[2]/s[3])*s[4])],sE:`Ratio \\(${s[3]}/${s[2]}=(1/2)^{${n}}\\), so \\(${v}\\) yr.`,sA:`الكسر \\(1/${2**n}\\) يعني \\(${n}\\) فترات أي \\(${v}\\) سنة.`,hE:[`Find n: 2^n=${s[2]}/${s[3]}.`,`Multiply ${n}×${s[4]}.`,'Count halvings.'],hA:[`أوجد مرات التنصيف (${n}).`,`اضرب ${n}×${s[4]}.`,'احسب الفترات.']};},
      tbl:['Age Table','التأريخ',['Fossil','Start','Now','t1/2'],['أحفورة','بداية','الآن','نصف'],s=>[s[0],`${s[2]}`,`${s[3]}`,`${s[4]}`],s=>[s[1],`${s[2]}`,`${s[3]}`,`${s[4]}`]],
      bar:['Start vs Now','الأصل والمتبقي',['Start','Now'],['بداية','الآن'],s=>[s[2],s[3]]],
    }),
  ];
  const qHard=[
    ...q8({bIdx:10,sub:'direct-allele',
      specs:[['lupines','الترمس',40,20,40],['scorpions','العقارب',65,50,85],['barnacles','البرنقيل',70,60,70],['beetles','الخنافس',55,70,125],['trout','السلمون',110,60,80],['acacia','السنط',130,40,80],['reeds','القصب',150,100,250],['hares','الأرانب',220,120,160]],
      cE:(s,i)=>[`census logs \\(${s[2]}\\) AA, \\(${s[3]}\\) Aa, \\(${s[4]}\\) aa`,`direct typing finds \\(${s[2]}\\) AA, \\(${s[3]}\\) Aa, \\(${s[4]}\\) aa`,`counts equal \\(${s[2]}\\) AA, \\(${s[3]}\\) Aa, and \\(${s[4]}\\) aa`,`genotype tallies report \\(${s[2]}\\) AA, \\(${s[3]}\\) Aa, plus \\(${s[4]}\\) aa`][i%4],
      cA:(s,i)=>[`إحصاءً يضم \\(${s[2]}\\) \\(AA\\) و\\(${s[3]}\\) \\(Aa\\) و\\(${s[4]}\\) \\(aa\\)`,`مسحاً سجل \\(${s[2]}\\) \\(AA\\) و\\(${s[3]}\\) \\(Aa\\) و\\(${s[4]}\\) \\(aa\\)`][i%2],
      aE:['What (%) of alleles are A?','Compute A allele frequency (%).'],
      aA:['ما نسبة الأليل السائد \\(A\\)؟','احسب تردد \\(A\\) مئوياً.'],
      calc:(s)=>{const t=s[2]+s[3]+s[4],ac=2*s[2]+s[3],v=Math.round(100*ac/(2*t)),hw=100-Math.round(100*Math.sqrt(s[4]/t));return{val:v,py:`sp.Rational(100*(2*${s[2]}+${s[3]}),2*(${t}))`,alts:[hw===v?v+12:hw,Math.round(100*(s[2]+s[3])/t),100-v,v+8],sE:`A copies = \\(${ac}\\) of \\(${2*t}\\) alleles = \\(${v}\\%\\).`,sA:`نسخ \\(A\\) تساوي \\(${ac}\\) من \\(${2*t}\\) أي \\(${v}\\%\\).`,hE:['Count directly without H-W.',`Total=${2*t}; A=${ac}.`,'AA has two A.'],hA:['عد مباشرة بلا اتزان.',`المجموع ${2*t} ونسخ السائد ${ac}.`,'النقي يحمل نسختين.']};},
      tbl:['Census Table','جدول الطرز',['Sample','AA','Aa','aa'],['عينة','سائد','هجين','متنحي'],s=>[s[0],`${s[2]}`,`${s[3]}`,`${s[4]}`],s=>[s[1],`${s[2]}`,`${s[3]}`,`${s[4]}`]],
      bar:['Genotypes','الطرز',['AA','Aa','aa'],['سائد','هجين','متنحي'],s=>[s[2],s[3],s[4]]],
    }),
    ...q8({bIdx:11,sub:'mol-clock',
      specs:[['mockingbirds','طائري الجزيرة',2,24],['cichlids','أسماك البحيرة',3,48],['shrimp','روبيان البحر',4,96],['creepers','طيور العسل',5,150],['salamanders','السمندل',2,72],['warblers','الصنوبر',3,126],['primates','الرئيسيات',5,250],['whales','الحيتانيات',4,240]],
      cE:(s,i)=>[`each sister branch mutates at \\(${s[2]}\\)/Myr giving \\(${s[3]}\\) diffs`,`rate is \\(${s[2]}\\) changes/Myr per clade with \\(${s[3]}\\) diffs`,`\\(${s[3]}\\) diffs separate clades mutating at \\(${s[2]}\\)/Myr each`,`two sister lineages evolve \\(${s[2]}\\) mutations/Myr each totaling \\(${s[3]}\\) mismatches`][i%4],
      cA:(s,i)=>[`كل فرع يتغير بـ \\(${s[2]}\\) طفرة/مليون سنة والاختلاف \\(${s[3]}\\)`,`معدل كل سلالة \\(${s[2]}\\) بالمليون سنة والاختلاف \\(${s[3]}\\)`][i%2],
      aE:['How many Myr ago did they split?','Find divergence time in Myr.'],
      aA:['قبل كم مليون سنة انفصلا؟','احسب زمن التباعد بملايين السنين.'],
      calc:(s)=>{const v=s[3]/(2*s[2]);return{val:v,py:`sp.Rational(${s[3]},2*${s[2]})`,alts:[s[3]/s[2],v+5,Math.max(2,v-3),s[2]*s[3]],sE:`Two-branch rate = \\(${2*s[2]}\\)/Myr; time = \\(${s[3]}/${2*s[2]}=${v}\\) Myr.`,sA:`المعدل المزدوج \\(${2*s[2]}\\)؛ الزمن \\(${v}\\) مليون سنة.`,hE:['Both branches mutate (2r).',`Divide ${s[3]} by ${2*s[2]}.`,'Count both lineages.'],hA:['الفرعان يتغيران معاً.',`اقسم ${s[3]} على ${2*s[2]}.`,'المعدل ضعف الفرع.']};},
      tbl:['Clock Table','جدول الساعة',['Pair','Rate','Diffs','Myr'],['زوج','معدل','فروق','زمن'],s=>[s[0],`${s[2]}`,`${s[3]}`,'?'],s=>[s[1],`${s[2]}`,`${s[3]}`,'؟']],
      bar:['Clock Data','بيانات الساعة',['Diffs','Rate 2r'],['فروق','معدل مزدوج'],s=>[s[3],2*s[2]]],
    }),
  ];

  const bEasy=besp([
    ['b1',0,'Inspect the H-W pie chart (p=0.7, q=0.3). What keeps these shares fixed?','انظر المخطط الدائري للاتزان؛ ما شرط ثبات هذه النسب؟','No mutation, migration, selection, huge size, random mating','انعدام الطفرة والهجرة والانتخاب مع جماعة ضخمة وتزاوج عشوائي',[4,15,0],'All five H-W assumptions must hold','تتحقق الشروط الخمسة للاتزان معاً',['I','H-W (%)','الاتزان (%)',['AA','Aa','aa'],[49,42,9],['سائد','هجين','متنحي']]],
    ['b2',0,'Analyze the curve on the graph narrowing birth weight near mean. Name mode.','حلل منحنى الرسم البياني المركز للأوزان حول المتوسط. ما نوعه؟','Stabilizing selection removing extreme phenotypes','الانتخاب المستقر المزيل للأطراف المتطرفة',[12,13,14],'Extremes face higher mortality shrinking variance','تضيق المنحنيات بإزالة الطرفين',['P','Stabilizing Curve','منحنى المستقر',[1,9],[0,1.1],['exp(-((x-5)**2)/0.8)','0.7*exp(-((x-5)**2)/4)'],[[5,1]]]],
    ['b3',1,'Consult the appendage table. Why are bat wings and whale flippers homologous?','راجع جدول التشريح؛ لمَ جناح الخفاش وزعنفة الحوت متماثلان؟','Shared tetrapod bones from common ancestor','تشاركهما بعظام موروثة عن سلف مشترك',[5,1,16],'Divergent evolution adapts ancestral bones','التباعد يحور البنية السلفية',['T','Anatomy Table','جدول التشريح',['Organism','Skeleton','Type'],['كائن','هيكل','تصنيف'],[['Bat/Whale','Carpals','Homo'],['Butterfly','Chitin','?']],[['خفاش/حوت','عظام','تماثل'],['فراشة','كايتين','؟']]]],
    ['b4',0,'Wildfire kills 95% of seals randomly shifting alleles. Name this.','قتل حريق ٩٥٪ عشوائياً مغيراً نسب الأليلات. ما الآلية؟','Bottleneck effect (random genetic drift)','تأثير عنق الزجاجة (انجراف عشوائي)',[4,0,1],'Catastrophe randomly shrinks gene pool','الكارثة تغير الترددات دون انتخاب',null],
    ['b5',0,'Twelve finches colonize an island skewing rare alleles. Name this.','أسست ١٢ طائراً جماعة جزيرة مزيحةً تردد أليل نادر. ما هذا؟','Founder effect (colonist sampling drift)','تأثير المؤسس (انجراف عيني)',[4,15,0],'Small founder sample shifts initial pool','العينة الصغيرة تزيح نسب الأليلات',null],
    ['b6',1,'On the mating number line, skunks breed Month 9 vs Month 2. Classify barrier.','على خط الأعداد لمواسم التزاوج، يتزاوج نوع بالشهر ٩ وآخر بالشهر ٢. صنفه.','Temporal prezygotic isolation','عزلة زمنية قبل إخصابية',[9,10,15],'Separate mating seasons prevent fertilization','اختلاف المواسم يمنع التلقيح',['N','Mating Months','أشهر التزاوج',1,12,1,[2,9],['East','West'],['شرقي','غربي']]],
    ['b7',1,'Why are healthy 63-chromosome mules sterile?','لمَ يولد البغل ذو ٦٣ كروموسوماً عقيماً؟','Odd 63 chromosomes fail Meiosis I pairing','العدد الفردي يعجز عن الاقتران بالانقسام المنصف',[9,10,19],'Hybrid sterility blocks balanced gametes','عقم الهجين يمنع تكوين أمشاج متوازنة',null],
    ['b8',2,'The Venn diagram compares Bacteria and Archaea. Which fit Archaea-only?','يقارن مخطط فن البكتيريا والبدائيات. ما ميزات البدائيات فقط؟','No peptidoglycan, histones, ether lipids','غياب الببتيدوجلايكان ووجود الهستونات ودهون إيثيرية',[6,8,7],'Archaea lack peptidoglycan and carry histones','تخلو من الببتيدوجلايكان وتملك هستونات',['V','Bacteria vs Archaea','البكتيريا والبدائيات','Bacteria','بكتيريا','Archaea','بدائيات',3,3,4]],
    ['b9',2,'Review the kingdom wall table: how do chitin fungi feed?','راجع جدول الجدر؛ كيف تتغذى الفطريات ذات جدار الكايتين؟','External enzymatic digestion then absorption','هضم خارجي بالإنزيمات ثم امتصاص',[7,6,8],'Fungi are absorptive heterotrophs with chitin','الفطريات رمية امتصاصية بجدار الكايتين',['T','Wall Table','جدول الجدر',['Kingdom','Wall','Mode'],['مملكة','جدار','تغذية'],[['Plant','Cellulose','Auto'],['Fungi','Chitin','?']],[['نبات','سيليلوز','ذاتي'],['فطريات','كايتين','؟']]]],
    ['b10',0,'Look at the antibiotic bar chart. Why does resistance rise?','وفق مخطط الأعمدة للبقاء مع المضاد، لمَ ترتفع المقاومة؟','Pre-existing resistant mutants survive and reproduce','السلالات المقاومة السالفة تنجو وتتكاثر',[0,1,6],'Antibiotics select existing variation only','المضاد ينتخب المقاوم الموجود سلفاً',['B','Resistance (%)','المقاومة (%)',['G1','G5','G12'],['ج١','ج٥','ج١٢'],[2,34,91]]],
  ],D5,TH5_E,TH5_A);

  const bMed=besp([
    ['b11',1,'Examine the two-way speciation table: canyon squirrels vs polyploid wheat. Classify both.','افحص جدول الانتواع الثنائي بين السناجب وقمح الحقل المتضاعف. صنفهما.','Allopatric for canyon; sympatric for polyploid wheat','تبايني جغرافي للسناجب وتماثلي للقمح المتضاعف',[15,19,4],'Geographic barriers isolate allopatrically; ploidy sympatrically','الحاجز الجغرافي يعزل مكانياً والتضاعف بالموطن نفسه',['W','Speciation Table','جدول الانتواع','Case','حالة',['Canyon','Poly'],['وادٍ','تضاعف'],['Barrier','Mode'],['عازل','نمط'],[['Divide','Allo'],['Ploidy','?']],[['جغرافي','تبايني'],['صبغي','؟']]]],
    ['b12',2,'Consult the cladistic table: Reptilia excludes birds. Classify it.','راجع جدول التصنيف؛ تستثني الزواحف التقليدية الطيور. كيف تصنف؟','Paraphyletic omitting one descendant clade','شبه عرقية تستبعد أحد أحفاد السلف',[16,5,13],'Monophyletic must include 100% of descendants','أحادية الأصل تشمل السلف وكل الأحفاد',['T','Clade Table','جدول التصنيف',['Group','Anc','All','Type'],['مجموعة','سلف','الكل','نوع'],[['Mammal','Yes','Yes','Mono'],['Reptilia','Yes','No','?']],[['ثدييات','نعم','نعم','أحادي'],['زواحف','نعم','لا','؟']]]],
    ['b13',0,'Look at the malaria bar chart: why does sickle `HbS` persist?','وفق مخطط الأعمدة بمنطقة الملاريا، لمَ يستمر أليل المنجلي؟','Heterozygote advantage shields `HbA/HbS` from malaria','ميزة الهجين تحمي الحاملين من شدة الملاريا',[12,3,2],'Balancing selection favors heterozygotes','الانتخاب المتوازن يفضل الهجين على المتماثلين',['B','Malaria Fitness','كفاءة الملاريا',['AA','AS','SS'],['سليم','هجين','مصاب'],[68,100,18]]],
    ['b14',1,'Whales carry tiny unattached pelvic bones. What do they prove?','تحمل الحيتان عظام حوض ضامرة. ماذا تثبت؟','Vestigial remnants from four-limbed land ancestors','تراكيب أثرية موروثة عن أسلاف برية رباعية',[5,1,16],'Reduced structures reflect evolutionary descent','البقايا الضامرة تشهد على التحور التطوري',null],
    ['b15',2,'Inspect the two-way phage table. What triggers lambda prophage lysis?','افحص جدول الفاج الثنائي؛ ما الذي يفعل تحلل طليعة الفاج؟','Host DNA damage or UV stress triggers lysis','إجهاد العائل أو الأشعة يفصل الفاج للتفجير',[10,11,6],'Stress induces prophages into lytic cycle','الإجهاد يحول الفاج لطور التكاثر والتفجير',['W','Phage Table','جدول الفاج','Type','نوع',['Lytic','Lyso'],['حالة','مندمجة'],['Host','Lysis'],['عائل','تحلل'],[['Cut','Yes'],['Ok','?']],[['يتفكك','نعم'],['سليم','؟']]]],
    ['b16',2,'Why do reverse-transcriptase blockers stop HIV yet spare bacteria?','لمَ توقف مثبطات النسخ العكسي الفيروس دون البكتيريا؟','Retroviruses uniquely copy RNA into DNA','الارتجاعية وحدها تنسخ \\(\\text{RNA}\\) إلى \\(\\text{DNA}\\)',[11,10,7],'Bacteria and hosts use DNA templates directly','البكتيريا والعائل تعتمد \\(\\text{DNA}\\) مباشرة',null],
    ['b17',1,'How does *Tiktaalik* (gills + wrist bones) support evolution?','كيف تدعم أحفورة التيكتاليك (خياشيم + رسغ) التطور؟','Transitional mosaic linking lobe-finned fish to tetrapods','أحفورة انتقالية تصل الأسماك بالبرمائيات',[5,16,1],'Intermediate traits match Devonian strata','صفاتها الوسيطة تطابق الطبقة الجيولوجية المتوقعة',null],
    ['b18',1,'Examine the step curve on the graph showing stasis plus bursts. Name model.','افحص منحنى الرسم البياني المظهر لركود وقفزات سريعة. ما اسمه؟','Punctuated equilibrium vs phyletic gradualism','التوازن المتقطع المقابل للتدرج البطيء',[13,14,15],'Rapid peripheral speciation makes abrupt jumps','الانتواع السريع المعزول يبدو كقفزات',['P','Punctuated Curve','التوازن المتقطع',[0,10],[0,5],['2*(x>3)+2*(x>7)'],[[3,2],[7,4]]]],
    ['b19',2,'Why did Miller-Urey omit free O₂ from their spark flask?','لمَ استبعد ميلر ويوري الأكسجين الحر من الدورق؟','Early Earth lacked O₂ which oxidizes monomers','خلا الجو البدائي من الأكسجين المؤكسد للمركبات',[18,17,6],'Reducing gases allowed abiotic amino-acid synthesis','الوسط المختزل أتاح تجمع الجزيئات',null],
  ],D5,TH5_E,TH5_A);

  const bHard=besp([
    ['b20',2,'Consult the character matrix table (0=no, 1=yes). Which taxon is outgroup?','راجع جدول الصفات المشتقة؛ أي كائن يمثل المجموعة الخارجية؟','Lancelet lacking vertebrae, jaws, and amnion','السهيم لافتقاره للعمود الفقري والفكوك والرهلي',[16,5,13],'Outgroup diverges before all derived traits','المجموعة الخارجية تنفصل قبل الصفات المشتقة',['T','Clade Matrix','جدول الصفات',['Taxon','Vert','Jaw','Amn'],['كائن','عمود','فك','رهلي'],[['Lancelet','0','0','0'],['Shark','1','1','0'],['Lizard','1','1','1']],[['السهيم','0','0','0'],['القرش','1','1','0'],['السحلية','1','1','1']]]],
    ['b21',0,'Inspect the H-W curves on the graph. Why not take \\(\\sqrt{p^2+2pq}\\) for p?','انظر منحنيات الرسم البياني؛ لمَ لا يؤخذ جذر السائد لحساب \\(p\\)؟','Dominants pool AA and Aa; only q² is pure','السائد يخلط النقي والهجين بينما ينفرد \\(q^2\\)',[2,3,13],'Subtract dominant % from 100% first for q²','اطرح السائد من ١٠٠٪ أولاً لتحصل على \\(q^2\\)',['P','1-x^2 vs 2*x*(1-x)','السائد والهجين',[0,1],[0,1.05],['1-x**2','2*x*(1-x)'],[[0.5,0.75],[0.5,0.5]]]],
    ['b22',1,'Look at the wheat bar chart: AB (14) doubles to AABB (28). Why fertile?','وفق مخطط الأعمدة للقمح، تضاعف الهجين لرباعي (٢٨). لمَ يصبح خصباً؟','Every chromosome gains a homolog for Meiosis I','يكتسب كل كروموسوم نظيراً وتتعقم الهجائن الثلاثية',[19,15,9],'Allopolyploidy drives instant sympatric speciation','التضاعف الخلطي ينتج نوعاً خصباً معزولاً',['B','Wheat Sets','صبغيات القمح',['P1','P2','AB','AABB'],['أب١','أب٢','هجين','رباعي'],[14,14,14,28]]],
    ['b23',2,'Examine the genomic pie chart: universal mitochondria vs plant plastids. What order?','انظر المخطط الدائري؛ كل الحقيقيات تحوي ميتوكندريا مقابل النبات بالبلاستيدات. ما الترتيب؟','Mitochondria engulfed before photosynthetic plastids','ابتلاع الميتوكندريا أولاً ثم البلاستيدات الخضراء',[6,8,17],'Universal mitochondria prove earlier symbiosis','وجود الميتوكندريا بالجميع يثبت أسبقيتها',['I','Origins (%)','الأصول (%)',['Host','Mito','Plastid'],[46,34,20],['العائل','الميتوكندريا','البلاستيدة']]],
    ['b24',0,'Scale-eating cichlids oscillate 50:50 left/right. Name this selection.','تتذبذب أسماك القشور بين اليمين واليسار حول ٥٠٪. ما هذا الانتخاب؟','Negative frequency-dependent selection favoring rare morph','الانتخاب السلبي المعتمد على التكرار المفضل للنادر',[12,13,14],'Rare morph fitness advantage maintains polymorphism','ميزة النادر تمنع انقراض أي شكل وتبقي التوازن',null],
    ['b25',0,'How did Darwin explain bright peacock tails attracting predators?','كيف فسّر داروين ذيل الطاووس الجذاب للمفترسات؟','Sexual selection outweighs survival cost via mating success','الانتخاب الجنسي يعوض الخطر برفع النجاح التكاثري',[0,1,4],'Fitness counts fertile offspring, not lifespan alone','اللياقة تقاس بالنسل الخصب لا بالعمر وحده',null],
    ['b26',0,'Inspect the two-way island table. Why does migration stop bird speciation?','انظر جدول الجزر الثنائي؛ لمَ تمنع الهجرة انفصال الطيور لنوعين؟','Ongoing gene flow mixes alleles opposing drift','التدفق الجيني يخلط الأليلات ويقاوم الانجراف',[15,4,0],'Migration homogenizes separated island pools','تبادل المتزاوجين يحفظ وحدة المجمع الجيني',['W','Gene Flow Table','التدفق الجيني','Flow','تدفق',['None','High'],['منعدم','عالٍ'],['Diffs','Split'],['فروق','انتواع'],[['High','Yes'],['Low','?']],[['عالية','نعم'],['ضئيلة','؟']]]],
    ['b27',2,'Why does the base of the universal tree look tangled?','لمَ يبدو جذر شجرة التصنيف شبكة متشابكة بين الميكروبات؟','Horizontal gene transfer swapped early prokaryotic genes','النقل الجيني الأفقي تبادل الجينات مبكراً',[6,16,7],'Transformation, transduction, conjugation blurred forks','التحول والتنبيغ والاقتران خلطت الفروع',null],
    ['b28',1,'Salamanders circle a valley until ends meet without mating. What is this?','انتشرت سلمندرات حول وادٍ وعجزت نهايتاها عن التزاوج. ما هذا؟','A ring species showing gradual geographic isolation','نوع حلقي يبرهن العزل التكاثري المتراكم جغرافياً',[15,9,10],'Cumulative divergence isolates ends upon contact','التغير المتراكم يعزل الطرفين عند التلاقي',null],
  ],D5,TH5_E,TH5_A);

  const CAT5=[['Evolution','آليات التطور'],['Hardy-Weinberg','اتزان الجماعات'],['Speciation','الانتواع والتصنيف'],['Diversity','المجالات والممالك']];
  const CMP5=[['Population','الجماعة الحيوية'],['Fossil Record','السجل الأحفوري'],['Cladogram','شجرة التصنيف'],['Kingdoms','تنوع الممالك']];
  const cEasy=catExp([
    [0,0,'Natural Selection','الانتخاب الطبيعي','Boosts survival and reproduction traits','يرفع تردد الصفات المعززة للبقاء','differential fitness acts','التفاوت التكاثري يصفي التباين',1,0,1,4],
    [0,0,'Artificial Selection','الانتخاب الصناعي','Breeds crops for human traits','يوجه تزاوج الكائنات لصفات مرغوبة','selective breeding diverges','التربية تنوع السلالات',0,0,1,13],
    [0,0,'Directional Sel.','الانتخاب الموجه','Shifts mean toward one extreme','يزيح المتوسط نحو طرف متطرف','favors dark soot moths','يفضل الفراش الداكن بالملوثة',3,12,13,14],
    [0,0,'Disruptive Sel.','الانتخاب المشتت','Favors both extremes over mean','يفضل الطرفين على الوسط','splits small/large beaks','يعزل المناقير المتباينة',2,12,13,14],
    [0,0,'Stabilizing Sel.','الانتخاب المستقر','Narrows variance around mean','يقلص التباين حول الوسط','birth weights stay centered','الأوزان تتركز بالوسط',3,12,13,14],
    [0,0,'Genetic Drift','الانجراف الوراثي','Randomly alters small pools','يغير الأليلات بالجماعات الصغيرة','chance sampling loses alleles','الصدفة تفقد الأليلات',6,4,0,15],
    [0,0,'Gene Flow','التدفق الجيني','Moves alleles via migrants','ينقل الأليلات عبر المهاجرين','blends isolated pools','يدمج المجاميع الجينية',5,15,4,16],
    [1,0,'Gene Pool','المجمع الجيني','All alleles in a population','جميع الأليلات بالجماعة المتزاوجة','shifts during evolution','يتغير عند اختلال الاتزان',8,2,3,0],
    [1,0,'Frequency p','تردد السائد','Share of dominant allele A','نسبة الأليل السائد من الكل','sums with q to 1','مجموعه مع المتنحي واحد',7,2,3,4],
    [1,0,'Recessive q²','المتنحي النقي','Square of recessive allele q','مربع الأليل المتنحي بالاتزان','reveals exact genotype','يكشف طرازه الجيني مباشرة',8,2,3,4],
    [1,0,'Carriers 2pq','الأفراد الهجناء','Peaks at 50% when p=q=0.5','تبلغ ٥٠٪ عند تساوي الأليلين','hides recessive alleles','تحمي الأليل المتنحي',9,3,2,4],
    [2,1,'Homologous','التراكيب المتماثلة','Shared ancestral bone plan','بنية موروثة تحورت لوظائف متنوعة','bat and whale limbs','أطراف الخفاش والحوت',12,5,1,0],
    [2,1,'Analogous','التراكيب المتناظرة','Independent convergent forms','أعضاء متقاربة بنشأة مستقلة','shark and dolphin fins','زعانف القرش والدلفين',11,5,1,16],
    [2,1,'Convergence','التطور المتقارب','Similar traits in distant taxa','تكيفات متشابهة بسلالات متباعدة','marsupial vs placental','السنجاب الجرابي والمشيمي',12,5,16,1],
    [2,1,'Divergence','التطور التباعدي','Splits clades from one ancestor','يراكم الفوارق عن سلف واحد','finch beak radiation','تشعب مناقير الجزر',11,5,16,0],
    [2,2,'Biological Species','النوع البيولوجي','Interbreeds yielding fertile young','جماعات تنتج نسلاً خصباً معزولاً','reproductive isolation','يحدد بالعزلة التكاثرية',16,9,10,16],
    [2,2,'Habitat Barrier','العزلة البيئية','Uses distinct microhabitats','تعزل لاختلاف الموئل الدقيق','water vs land snakes','ثعابين مائية وبرية',17,9,10,19],
    [2,2,'Behavioral Barrier','العزلة السلوكية','Distinct courtship signals','تمنع التزاوج لاختلاف الغزل','firefly flash patterns','وميض اليراعات النوعي',16,9,10,19],
    [2,2,'Mechanical Barrier','العزلة الميكانيكية','Incompatible mating shapes','عدم توافق الأعضاء تشريحياً','opposite snail coiling','التفاف القواقع المتعاكس',17,9,10,19],
    [2,2,'Gametic Barrier','العزلة المشيجية','Egg rejects foreign sperm','ترفض البويضة أمشاج الغير','protects sea urchins','تحفظ قنافذ البحر',18,9,10,19],
    [2,2,'Binomial Name','التسمية الثنائية','Genus plus species name','اسم من الجنس والنوع','Linnaean naming','نظام لينيوس العلمي',21,16,5,1],
    [2,2,'Clade Node','عقدة التفرع','Recent common ancestor split','أحدث سلف مشترك انقسم','rotation keeps lineage','تدويرها يحفظ القرابة',20,16,5,1],
    [3,3,'Bacteria','البكتيريا الحقيقية','Peptidoglycan-walled prokaryotes','بدائيات بجدار ببتيدوجلايكان','targeted by penicillin','يستهدف البنسلين جدارها',23,6,8,7],
    [3,3,'Archaea','البدائيات الأركيا','Histones and ether lipids','بهستونات ودهون إيثيرية','no peptidoglycan wall','تخلو من الببتيدوجلايكان',22,6,8,7],
    [3,3,'Fungi','مملكة الفطريات','Chitin absorptive heterotrophs','رمية امتصاصية بالكايتين','decomposers cycle carbon','محللات تدور الكربون',25,7,6,8],
    [3,3,'Plantae','مملكة النباتات','Cellulose autotrophic plastids','ذاتية التغذية بالسيليلوز','alternates generations','تبادل الأجيال فيها',24,7,6,8],
    [3,3,'Animalia','مملكة الحيوانات','Wall-less ingestive heterotrophs','تبتلع الغذاء بلا جدر','collagen and blastula','كولاجين وبلاستولا',25,7,6,8],
    [3,3,'Viral Capsid','المحفظة الفيروسية','Protein coat enclosing genome','غلاف بروتيني بلا طاقة','hijacks host ribosomes','يسخر الخلية العائلة',26,10,11,16],
  ],'e2b-ch5-','e',CAT5,CMP5,D5);

  const cMed=catExp([
    [0,0,'Adaptive Radiation','التشعب التكيفي','One ancestor fills many niches','سلف يتفرع لموائل متعددة','Galapagos finch diets','عصافير الجزر المتخصصة',1,4,15,0],
    [0,0,'Coevolution','التطور المشترك','Reciprocal species adaptations','تكيفات متبادلة بين نوعين','orchid and moth tongues','الزهرة ولسان الفراشة',0,0,1,15],
    [0,0,'Sex Dimorphism','الازدواج الجنسي','Male-female ornament differences','فوارق بالحجم والزينة','mate choice rivalry','انتقاء الشريك والتنافس',2,0,1,4],
    [0,0,'Polymorphism','التعدد المتوازن','Maintains multiple alleles stably','يحفظ الأليلات بالانتخاب','heterozygote advantage','أفضلية الهجين تدعمه',3,12,13,14],
    [0,0,'Recessive Mask','تخفي المتنحي','Hides rare alleles in carriers','يخبئ الضار داخل الهجناء','blocks purging of q','يمنع إزالة المتنحي',4,2,3,4],
    [0,0,'Microevolution','التطور الدقيق','Shifts allele shares over time','يغير الترددات عبر الأجيال','smallest evolution scale','أصغر مقياس تطوري',5,1,0,4],
    [0,1,'Macroevolution','التطور الكبير','Broad speciation and extinction','نشأة الأنواع والانقراضات','spans deep geology','عبر الحقب الجيولوجية',4,17,16,5],
    [1,0,'Mutation Input','توليد الطفرة','Supplies raw new alleles','يمد المجمع بتنوع خام','ultimate allele source','المصدر الأولي للأليلات',8,0,1,4],
    [1,0,'Inbreeding','التزاوج الانتقائي','Raises homozygosity without shift','يرفع التماثل دون تبديل التردد','breaks random mating','يخالف العشوائية',7,2,3,0],
    [1,0,'Diploid Pool','المجمع الثنائي','Two alleles per organism','أليلان لكل فرد بالمجمع','total pool = 2N','المجموع ضعف الأفراد',10,2,3,4],
    [1,1,'K-40 Dating','التأريخ بالبوتاسيوم','Dates rocks billions of years','يؤرخ صخوراً بمليارات السنين','exceeds Carbon-14 range','يتجاوز الكربون ١٤',9,17,18,5],
    [2,1,'Biogeography','الجغرافيا الحيوية','Marsupials post-Pangea split','توزع الجرابيات بانفصال القارات','links fossils and drift','يربط الأحافير بالقارات',12,15,5,1],
    [2,1,'Embryo Homology','التماثل الجنيني','Pharyngeal pouches in embryos','أقواس بلعومية بأجنة الفقاريات','conserved Hox toolkit','توارث جينات التكوين',11,5,1,0],
    [2,2,'Low F1 Viability','ضعف الهجين','Impairs F1 hybrid survival','يضعف بقاء الجيل الأول','postzygotic barrier','حاجز بعد إخصابي',14,9,10,19],
    [2,2,'Hybrid Breakdown','انهيار الجيل الثاني','F2 hybrids become sterile','يعقم أحفاد الجيل الثاني','delayed isolation','عزلة متأخرة بالجيل',13,9,10,19],
    [2,2,'Monophyletic','أحادي الأصل','Ancestor plus all descendants','السلف مع كل سلالاته','natural cladistic clade','المجموعة المعتمدة',16,16,5,1],
    [2,2,'Polyphyletic','متعدد الأصول','Lacks direct common ancestor','يجمع بتقارب دون سلف','invalid winged group','تصنيف خاطئ للطيور والخفاش',15,16,5,1],
    [2,2,'Derived Trait','السمة المشتقة','Novel trait defining node','صفة مستحدثة تحدد العقدة','mammary glands','الغدد اللبنية بالثدييات',18,16,5,1],
    [2,2,'Ancestral Trait','السمة السلفية','Inherited from distant outgroup','صفة قديمة مع الخارجية','cannot split inner nodes','لا تفصل التفرع القريب',17,16,5,1],
    [2,2,'Molecular Clock','الساعة الجزيئية','Dates splits by mutation rate','تقدر الانفصال بمعدل الطفرات','fossil calibrated','تعاير بالأحافير',20,17,16,5],
    [2,2,'Parsimony','مبدأ الإيجاز','Tree with fewest trait shifts','الشجرة الأقل تحولات','Occam razor in clades','يفضل المسار الأبسط',19,16,5,1],
    [3,3,'Gram-Positive','موجبة غرام','Thick peptidoglycan traps dye','جدار سميك يحبس الصبغة','no outer lipid coat','بلا غشاء خارجي',22,6,8,7],
    [3,3,'Gram-Negative','سالبة غرام','Outer lipid hides thin wall','غشاء خارجي يحمي الجدار','resists antibiotics','تقاوم المضادات',21,6,8,7],
    [3,3,'Methanogens','مولدات الميثان','Anaerobic methane archaea','بدائيات منتجة للميثان','killed by oxygen','يقتلها الأكسجين الحر',24,8,6,18],
    [3,3,'Protobiont','الخلية البدائية','Abiotic lipid vesicle model','حويصلة دهنية بتفاعلات','pre-cellular step','نموذج قبل الخلية',23,18,6,17],
    [3,3,'RNA World','عالم الرنا','Ribozymes stored and catalyzed','خزنت وحفزت معاً قبل البروتين','preceded DNA genes','سبقت \\(\\text{DNA}\\)',26,18,11,6],
    [3,3,'Cyanobacteria','أكسجة الزرقاء','Added O₂ via photosynthesis','أطلقت الأكسجين ضوئياً','rusted ocean iron','رسبت الحديد وهيأت التنفس',25,18,6,8],
    [3,3,'Mycorrhizae','فطريات الجذور','Trades P for plant sugars','تتبادل الفوسفور بالسكر','aided land plants','أعانت نباتات اليابسة',27,7,6,8],
  ],'e2b-ch5-','m',CAT5,CMP5,D5);

  const cHard=catExp([
    [0,0,'Fitness w','اللياقة النسبية','Reproduction scaled to top type','التكاثر مقارنة بأنجح طراز','top genotype = 1.0','الأنجح ينال ١',1,0,1,4],
    [0,0,'Kin Selection','انتخاب القرابة','Aids relatives sharing alleles','يدعم الأقارب للياقة الشاملة','sterile worker bees','شغالات النحل العقيمة',0,0,1,4],
    [0,0,'Muller Ratchet','تراكم اللاجنسي','Builds mutations in clones','يراكم الضرر بلا عبور','favors sexual meiosis','يبرز فائدة العبور',3,4,0,1],
    [0,0,'Hitchhiking','الربط الجيني','Pulls linked neutral alleles','يسحب مجاوراً مع منتخب','cuts local diversity','يقلص التنوع الموضعي',2,15,4,0],
    [0,0,'Batesian Mimic','المحاكاة الباتسية','Harmless mimics toxic species','غير السام يقلد السام','fails if mimics dominate','تضعف بكثرة المقلد',5,12,0,1],
    [0,0,'Mullerian Mimic','المحاكاة المولرية','Shared toxic warning colors','توحد تحذير أنواع سامة','speeds predator learning','تسرّع تجنب المفترس',4,13,1,0],
    [1,0,'Wahlund Effect','نقص المدمج','Pooling drops heterozygotes','الدمج يخفض الهجناء','shows hidden split','يكشف انقساماً خفياً',7,2,3,4],
    [1,0,'Inbreeding Drift','أثر الأقارب','Exposes recessives sans shift','يكشف المتنحي بلا تبديل التردد','raises aa over 2pq','يرفع المتنحي النقي',6,2,3,4],
    [1,0,'Mut-Selection','توازن الطفرة','Offsets lethal allele loss','يثبت المميت بتعادل الطفرة','maintains rare disease','يبقي أمراضاً نادرة',7,3,2,0],
    [2,2,'Autopolyploidy','التضاعف الذاتي','Doubles sets in one species','يضاعف صبغيات النوع ذاته','4n sterile with 2n','يعزل الرباعي عن الثنائي',10,19,15,9],
    [2,2,'Allopolyploidy','التضاعف الخلطي','Doubles hybrid restoring pairing','يضاعف الهجين ليعيد الخصوبة','formed bread wheat','أنشأ القمح السداسي',9,19,15,9],
    [2,2,'Reinforcement','تعزيز العزلة','Sharpens mate discrimination','يقوي التمييز ضد الهجين','saves wasted gametes','يمنع هدر الأمشاج',12,9,10,19],
    [2,2,'Lineage Fusion','اندماج التهجين','Merges species when barriers fail','يدمج نوعين بغياب العازل','cloudy water hides color','يحدث بضياع الإشارات',11,15,9,10],
    [2,2,'Ortholog/Paralog','المتفرع والمتضاعف','Speciation vs duplicated genes','انفصال الأنواع مقابل التضاعف','paralogs gain new roles','يتيح وظائف جديدة',14,16,5,1],
    [2,2,'Hox Cluster','عناقيد هوكس','Patterns body head-to-tail','تحدد محور الجسم المحفوظ','remodels appendages','تعيد تشكيل الأطراف',13,5,16,1],
    [2,2,'Exaptation','التطويع الوظيفي','Repurposes warmth feathers to fly','تطوع الريش العازل للطيران','explains complex shifts','يفسر تدرج التراكيب',16,5,1,0],
    [2,2,'Paedomorphosis','تأخر النضج','Keeps juvenile gills in adults','يبقي سمات يرقية بالبالغين','developmental timing','تغير التوقيت النمائي',15,5,1,0],
    [2,1,'Cambrian Burst','الانفجار الكمبري','Most animal phyla ~535 Myr','أظهر معظم الشعب قبل ٥٣٥ مليون سنة','O₂ and Hox genes','دعمه الأكسجين وهوكس',18,17,18,5],
    [2,1,'Permian Crash','الانقراض البرمي','Wiped >90% marine species','قضى على ٩٠٪ بالبحار','cleared reptile niches','أفرغ المواطن للزواحف',17,17,18,4],
    [2,1,'K-Pg Event','انقراض الطباشيري','Ended non-avian dinosaurs 66 Myr','أنهى الديناصورات قبل ٦٦ مليون سنة','mammalian radiation','أطلق تشعب الثدييات',18,17,4,5],
    [3,3,'Transformation','التحول البكتيري','Uptake of free environmental DNA','امتصاص \\(\\text{DNA}\\) الحر بيئياً','Griffith mouse assay','اكتُشف بتجارب غريفيث',21,6,8,7],
    [3,3,'Transduction','التنبيغ الفيروسي','Phages carry bacterial DNA','نقل الجينات عبر العاثيات','horizontal vector','ينقل المقاومة أفقياً',20,10,6,8],
    [3,3,'Conjugation','الاقتران البكتيري','Transfers plasmid via pilus','نقل البلازميد بشعيرة الاقتران','spreads resistance fast','ينشر المقاومة بسرعة',20,6,8,7],
    [3,3,'2nd Plastid','البلاستيدة الثانوية','4-membrane plastid from alga','رباعية الأغشية من طحلب مبتلع','spread photosynthesis','نشر البناء بالطلائعيات',24,7,8,6],
    [3,3,'Protista Paraph.','تشتت الطلائعيات','Diverse clades sans one ancestor','سلالات بلا سلف حصري','split into supergroups','توزعت لمجموعات عليا',23,16,7,6],
    [3,3,'Oomycete Wall','فطريات الماء','Fungus-like cellulose hyphae','خيوط بجدار سيليلوزي','convergent morphology','تقارب شكلي دون قرابة',26,7,6,5],
    [3,3,'Lichen','تكافل الأشنات','Fungus shelter + algal partner','حماية الفطر وبناء الطحلب','pioneer rock colonizer','رائد يفتت الصخور',25,7,6,8],
    [3,3,'Prion','عدوى البريون','Misfolded infectious protein','بروتين مطوي خطأً معدٍ','lacks DNA and RNA','يخلو من الحمض النووي',27,11,10,6],
  ],'e2b-ch5-','h',CAT5,CMP5,D5);

  return assembleChapter160(EST2BIO_DOMAINS,'est2bio-evolution-diversity',{qEasy,qMed,qHard,bEasy,bMed,bHard,cEasy,cMed,cHard},5);
}

module.exports={buildEst2BioCh4,buildEst2BioCh5};
