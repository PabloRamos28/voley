const D={"Z":{"4":[55,60],"3":[150,60],"2":[245,60],"5":[55,210],"6":[150,210],"1":[245,210]},"SRV":[245,322],
"ROT":{"1":{"4":"O","3":"C2","2":"R1","5":"R2","6":"C1","1":"Co"},"6":{"4":"R2","3":"O","2":"C2","5":"C1","6":"Co","1":"R1"},"5":{"4":"C1","3":"R2","2":"O","5":"Co","6":"R1","1":"C2"},"4":{"4":"Co","3":"C1","2":"R2","5":"R1","6":"C2","1":"O"},"3":{"4":"R1","3":"Co","2":"C1","5":"C2","6":"O","1":"R2"},"2":{"4":"C2","3":"R1","2":"Co","5":"O","6":"R2","1":"C1"}},
"SAQ":{"1":{"O":2,"C2":3,"R1":4,"R2":6,"C1":5,"Co":1},"6":{"R2":4,"O":2,"C2":3,"C1":5,"Co":1,"R1":6},"5":{"C1":3,"R2":4,"O":2,"Co":1,"R1":6,"C2":5},"4":{"Co":2,"C1":3,"R2":4,"R1":6,"C2":5,"O":1},"3":{"R1":4,"Co":2,"C1":3,"C2":5,"O":1,"R2":6},"2":{"C2":3,"R1":4,"Co":2,"O":1,"R2":6,"C1":5}},
"REC":{"1":{"O":[40,40],"C2":[150,40],"R2":[60,195],"C1":[150,215],"R1":[232,185],"Co":[272,232]},
"6":{"O":[160,40],"C2":[272,60],"Co":[200,112],"R2":[60,190],"C1":[150,215],"R1":[242,195]},
"5":{"C1":[38,40],"Co":[115,72],"O":[265,42],"R2":[60,190],"R1":[150,215],"C2":[242,190]},
"4":{"Co":[22,40],"C1":[46,62],"R2":[64,192],"R1":[150,215],"C2":[242,190],"O":[266,262]},
"3":{"Co":[140,42],"C1":[262,48],"R1":[55,190],"C2":[130,218],"R2":[232,198],"O":[186,262]},
"2":{"C2":[38,42],"Co":[262,42],"R1":[80,175],"R2":[162,212],"C1":[248,190],"O":[105,265]}}};
const VH=490,OY=150;
const NAMES={Co:'Colocadora',R1:'Receptora 1',R2:'Receptora 2',O:'Opuesta',C1:'Central 1',C2:'Central 2',L:'Líbero'};
const COL={Co:'#D9541E',R1:'#2B62C2',R2:'#E0457B',O:'#7E3FA8',C1:'#25864E',C2:'#25864E',L:'#F2B705'};
const LABS=['Co','R1','R2','O','C1','C2'],OPL=['Co','R1','R2','O','C2','L'];
const ORDER=[1,6,5,4,3,2];
const SRVX={'1':55,'6':150,'5':245};
const ST=[205,34];
const APP={'4':[22,112],'3':[160,85],'2':[282,112],pipe:[150,190],z1:[255,190]};
const HIT={'4':[40,46],'3':[178,40],'2':[262,46],pipe:[150,100],z1:[248,100]};
const BASEDEF={4:[45,30],3:[150,30],2:[255,30],5:[55,205],6:[150,245],1:[245,205]};
const DEF={
 '4':{A:[250,139],blk:[2,3],pos:{2:[252,22],3:[222,22],4:[58,95],1:[262,150],6:[178,262],5:[45,178]},land:{diag:[70,215],para:[268,232],finta:[205,72]},desc:{1:'la paralela',6:'el fondo',5:'la diagonal',4:'las fintas y la diagonal corta'}},
 '2':{A:[50,139],blk:[4,3],pos:{4:[48,22],3:[78,22],2:[242,95],5:[38,150],6:[122,262],1:[255,178]},land:{diag:[230,215],para:[32,232],finta:[95,72]},desc:{5:'la paralela',6:'el fondo',1:'la diagonal',2:'las fintas y la diagonal corta'}},
 '3':{A:[150,139],blk:[3],pos:{3:[150,22],4:[58,92],2:[242,92],5:[55,195],6:[150,258],1:[245,195]},land:{diag:[62,205],para:[238,205],finta:[150,78]},desc:{5:'tu lado',1:'tu lado',6:'el fondo',4:'las fintas',2:'las fintas'}}};
const STEPN=['Recep.','Saque','Pase','Coloc.','Remate','A defensa','Bloqueo','Defensa','Abrirse','¡Punto!'];

let st={name:'',me:null,r:1,mode:'k1',srv:'flo',from:'1',atk:'4',ra:'4',rt:'diag',ot:'diag',ca:'4',view:'3d',pov:null,after:false};
try{const s=JSON.parse(localStorage.getItem('rotst2')||localStorage.getItem('rotst')||'{}');if(s&&typeof s==='object'){if(s.mode==='rec')s.mode='k1';
 // solo se aceptan valores conocidos: lo guardado en el navegador nunca se usa tal cual
 const P=[null,'Co','R1','R2','O','C1','C2','L'],OK={me:P,pov:P,r:[1,2,3,4,5,6],mode:['base','saque','k1'],srv:['flo','pot'],from:['1','6','5'],atk:['4','3','2','z1','pipe'],ra:['4','3','2'],rt:['diag','para','finta'],ot:['diag','para','finta'],ca:['4','2','z1','pipe'],view:['board','3d','pov']};
 for(const k in OK)if(OK[k].includes(s[k]))st[k]=s[k];
 if(typeof s.name==='string')st.name=s.name.slice(0,30)}}catch(e){}
let BS={x:150,y:8,h:1.2};const W3={ready:false,on:false};
let T=null,K=0,playing=false,timers=[],raf=null,els={},ops={};
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function save(){try{const {name,me,r,mode,srv,from,atk,ra,rt,ot,ca,view,pov}=st;localStorage.setItem('rotst2',JSON.stringify({name,me,r,mode,srv,from,atk,ra,rt,ot,ca,view,pov}))}catch(e){}}
const V=p=>[p[0],p[1]+OY];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

function info(r){
 const R=D.ROT[r],fr=[R[4],R[3],R[2]],isF=l=>fr.includes(l);
 const Rf=isF('R1')?'R1':'R2',Rb=Rf==='R1'?'R2':'R1',Mf=isF('C1')?'C1':'C2',Mb=Mf==='C1'?'C2':'C1',sF=isF('Co');
 // Rot 1 en recepción: la receptora delantera juega todo el punto por la derecha y la opuesta por la izquierda
 const swap=+r===1,W4=swap?'O':Rf,W2=swap?Rf:'O';
 const def={};def[W4]=4;def[Mf]=3;def[sF?'Co':W2]=2;def[sF?'O':'Co']=1;def[Rb]=6;def[Mb]=5;
 return {swap,W4,W2,R,fr,isF,Rf,Rb,Mf,Mb,sF,def,recv:['R1','R2',Mb]};
}
function recPos(r,I){
 const base=D.REC[r],out={},pot=st.srv==='pot',dy=pot?28:-22,k=pot?1.08:0.92;
 for(const l in base){let [x,y]=base[l];if(I.recv.includes(l)){x=150+(x-150)*k;y+=dy}out[l]=[x,y]}
 return out}
// Quién coge una bola: la más cercana (la líbero tiene preferencia). En el cruce entre dos:
// la más cercana a la sacadora coge la corta y la más lejana la larga.
function owner(P,list,S){
 let a=null,b=null;
 for(const it of list){it._d=Math.hypot(P[0]-it.x,P[1]-it.y)*it.w;if(!a||it._d<a._d){b=a;a=it}else if(!b||it._d<b._d)b=it}
 if(S&&b&&b._d-a._d<20){const da=Math.hypot(a.x-S[0],a.y-S[1]),db=Math.hypot(b.x-S[0],b.y-S[1]);
  const near=da<db?a:b,far=da<db?b:a,dp=Math.hypot(P[0]-S[0],P[1]-S[1]);return dp<(da+db)/2?near:far}
 return a}
function zonesSVG(list,S,hi){
 let s='';
 for(let x=10;x<290;x+=10)for(let y=12;y<292;y+=10){const o=owner([x+5,y+5],list,S);const op=hi&&o.k!==hi?0.25:0.5;
  s+=`<rect x="${x}" y="${y+OY}" width="10.6" height="10.6" shape-rendering="crispEdges" fill="${o.c}" fill-opacity="${op}"/>`}
 return s}
function coverSpots(H){
 let ux=150-H[0],uy=170-H[1];const n=Math.hypot(ux,uy);ux/=n;uy/=n;
 const pt=(a,r)=>[clamp(H[0]+r*(ux*Math.cos(a)-uy*Math.sin(a)),20,280),clamp(H[1]+r*(ux*Math.sin(a)+uy*Math.cos(a)),30,285)];
 return [pt(-0.9,55),pt(0,58),pt(0.9,55),pt(-0.35,135),pt(0.35,135)]}
function perms(a){if(a.length<=1)return [a];const o=[];a.forEach((x,i)=>{for(const p of perms(a.slice(0,i).concat(a.slice(i+1))))o.push([x,...p])});return o}
function assign(labs,from,spots){let best=null,bc=1e9;
 for(const p of perms(spots.map((_,i)=>i))){let c=0;labs.forEach((l,j)=>{const s=spots[p[j]];c+=Math.hypot(from[l][0]-s[0],from[l][1]-s[1])});if(c<bc){bc=c;best=p}}
 const m={};labs.forEach((l,j)=>m[l]=best[j]);return m}
function caOpts(I){return [['4','Z4 · '+I.W4],I.sF?['z1','Z1 zaguera · O']:['2','Z2 · '+I.W2],['pipe','Pipe · '+I.Rb]]}
function atkOpts(I){return [['4','Z4 · '+I.W4],['3','Z3 rápida · '+I.Mf],I.sF?['z1','Z1 zaguera · O']:['2','Z2 · '+I.W2],['pipe','Pipe · '+I.Rb]]}

function scen(){
 const r=st.r,I=info(r),rec=recPos(r,I),pot=st.srv==='pot';
 const sh=l=>l===I.Mb?'L':l;
 const recvList=I.recv.map(l=>({k:l,x:rec[l][0],y:rec[l][1],w:l===I.Mb?0.86:1,c:COL[sh(l)]}));
 const sx=SRVX[st.from],Sv=[sx,8],Sr=[sx,-290];
 if(!T){const rs=I.recv.map(l=>rec[l]).sort((a,b)=>a[0]-b[0]);T=[(rs[0][0]+rs[1][0])/2,(rs[0][1]+rs[1][1])/2+6]}
 const passer=owner(T,recvList,Sr).k;
 const Tp=[T[0],Math.min(T[1]+9,288)];
 let atk=st.atk;if(I.sF&&atk==='2')atk='z1';if(!I.sF&&atk==='z1')atk='2';
 const atkLab={'4':I.W4,'3':I.Mf,'2':I.W2,z1:'O',pipe:I.Rb}[atk],H=HIT[atk];
 const decoy=atkLab!==I.Mf?I.Mf:null;
 const p0={...rec};
 const p1={...p0};p1[passer]=Tp;p1.Co=ST;
 for(const l of I.recv)if(l!==passer){const dx=p0[l][0]<Tp[0]?-12:12;p1[l]=[clamp(p0[l][0]+dx,20,280),p0[l][1]]}
 const p2={...p1};p2[I.W4]=APP['4'];p2[I.Mf]=APP['3'];if(I.sF)p2.O=APP.z1;else p2[I.W2]=APP['2'];p2[I.Rb]=APP.pipe;p2.Co=ST;
 const others=LABS.filter(l=>l!==atkLab);
 const spots=coverSpots(H);
 const from={...p2};if(decoy)from[decoy]=HIT['3'];
 const am=assign(others,from,spots),cov={},close=[],deep=[];
 for(const l of others){cov[l]=spots[am[l]];(am[l]<3?close:deep).push(l)}
 const p3={...p2};p3[atkLab]=H;for(const l of others){if(l==='Co')continue;p3[l]=l===decoy?HIT['3']:cov[l]}
 const p4={};for(const l of LABS)p4[l]=l===atkLab?[H[0],H[1]+8]:cov[l];
 const p5={};for(const l of LABS)p5[l]=BASEDEF[I.def[l]];
 const DP=DEF[st.ra],p6={};for(const l of LABS)p6[l]=DP.pos[I.def[l]];
 const blockers=LABS.filter(l=>DP.blk.includes(I.def[l])),defenders=LABS.filter(l=>!blockers.includes(l));
 const defList=defenders.map(l=>({k:l,x:p6[l][0],y:p6[l][1],w:l===I.Mb?0.9:1,c:COL[sh(l)]}));
 // el remate rival pasa por el hueco libre: paralela entre antena y bloqueo, diagonal por dentro, finta por encima
 const bxs=blockers.map(l=>p6[l][0]),bx1=Math.min(...bxs)-14,bx2=Math.max(...bxs)+14,Ar=DP.A[0]>180,Al=DP.A[0]<120,Ld0=DP.land[st.rt];
 const NX=st.rt==='finta'?(bx1+bx2)/2:st.rt==='para'?(Ar?(bx2+290)/2:Al?(10+bx1)/2:bx2+12):(Al?bx2+12:bx1-12);
 const AH=DP.A,Ld=Ld0;
 if(st.rt!=='finta'){const q={};for(const l of blockers)q[l]=V(p6[l]);placeBlock(q,blockers,AH,V(Ld));for(const l of blockers)p6[l]=[q[l][0],p6[l][1]]}
 const digger=owner(Ld,defList,null).k,atkSegs=shotSegs(AH,V(Ld),st.rt==='finta');
 const p7={...p6};p7[digger]=[Ld[0],Ld[1]+4];
 // contraataque: si defiende la colocadora, coloca la líbero desde detrás de la línea de 3 m
 const s2=digger==='Co'?I.Mb:'Co',SETP=s2==='Co'?[165,40]:[165,118];
 let ca=st.ca;if(I.sF&&ca==='2')ca='z1';if(!I.sF&&ca==='z1')ca='2';
 const caLab={'4':I.W4,'2':I.W2,z1:'O',pipe:I.Rb}[ca],H2=HIT[ca];
 const p8={...p7};p8[I.W4]=APP['4'];if(I.sF)p8.O=APP.z1;else p8[I.W2]=APP['2'];p8[I.Rb]=APP.pipe;p8[I.Mf]=APP['3'];p8[s2]=SETP;
 const oth2=LABS.filter(l=>l!==caLab),sp2=coverSpots(H2),am2=assign(oth2,p8,sp2),p9={},close2=[];
 for(const l of oth2){p9[l]=l===s2?SETP:sp2[am2[l]];if(am2[l]<3)close2.push(l)}p9[caLab]=H2;
 let oppFloor=[150,50];const h2v=V(H2);
 let oppLand=[150,60];const oppSet=[110,146],A=AH;
 const hv=V(H),sd=pot?1050:1700;
 const steps=[
  {pos:p0,d:700,ball:[{a:Sv,b:Sv,d:10,h:0,ya:1.2,yb:1.2}],op:{srv:Sv}},
  {pos:p1,d:sd*0.95,ball:[{a:Sv,b:V(T),d:sd,h:pot?34:20,wob:!pot,ya:pot?3:2.6,yb:.9}],op:{srv:Sv},mv:{[passer]:sd*0.9,Co:sd},p:120},
  {pos:p2,d:1100,mv:{[passer]:[900,250]},ball:[{a:V(T),b:V(ST),d:1100,h:42,ya:.9,yb:2.5}],op:{},p:60},
  {pos:p3,d:atk==='3'?550:1000,p:150,ball:[{a:V(ST),b:hv,d:atk==='3'?550:1000,h:atk==='3'?12:38,ya:2.5,yb:atk==='3'?2.7:2.95}],op:{b1:[hv[0]-13,150],b2:[hv[0]+13,150]}},
  {pos:p4,d:600,ball:[{a:hv,b:oppLand,d:450,h:6,ya:2.95,yb:.95}],op:{b1:[hv[0]-13,150],b2:[hv[0]+13,150],dig:oppLand}},
  {pos:p5,d:1300,ball:[{a:oppLand,b:oppSet,d:1000,h:38,ya:.95,yb:2.5}],op:{dig:oppLand,set:oppSet,atk:[A[0],112]}},
  {pos:p6,d:1000,ball:[{a:oppSet,b:A,d:1000,h:36,ya:2.5,yb:2.95}],op:{set:oppSet,atk:A}},
  {pos:p7,d:340,mv:{[s2]:1400},p:400,ball:[{a:A,b:V(Ld),d:420,h:4,ya:2.95,yb:.95},{a:V(Ld),b:V(SETP),d:1000,h:42,ya:.95,yb:2.4}],op:{atk:A}},
  {pos:p8,d:900,ball:[{a:V(SETP),b:V(SETP),d:10,h:0,ya:2.4,yb:2.4}],op:{atk:[A[0],100]},p:150},
  {pos:p9,d:1000,ball:[{a:V(SETP),b:h2v,d:1000,h:38,ya:2.4,yb:2.95},{a:h2v,b:oppFloor,d:450,h:6,ya:2.95,yb:.1}],op:{b1:[h2v[0]-13,150],dig:[oppFloor[0]+(oppFloor[0]<150?60:-60),oppFloor[1]+8]}}];
 // ---- sistema del rival: sacan ellos con la colocadora en zona 1 (5-1 con líbero) ----
 const MI=p=>[300-p[0],162-(p[1]-12)/31.11*15.55];
 const ODEF={R1:4,C2:3,O:2,Co:1,R2:6,L:5},OZ={4:'O',3:'C2',2:'R1',5:'R2',6:'L',1:'Co'},zm={'4':'4','3':'3','2':'2',z1:'2',pipe:'3'};
 const o0={};for(const z in OZ)o0[OZ[z]]=z==='1'?Sv:MI(D.Z[z]);
 const oB={};for(const r of OPL)oB[r]=MI(BASEDEF[ODEF[r]]);
 function oDef(az,land,short){const DD=DEF[zm[az]],o={};for(const r of OPL)o[r]=MI(DD.pos[ODEF[r]]);
  const blk=OPL.filter(r=>DD.blk.includes(ODEF[r]));let dig=null;
  if(land){const IM=v=>[300-v[0],12+(162-v[1])/15.55*31.11];dig=owner(IM(land),OPL.filter(r=>!blk.includes(r)&&r!=='Co').map(r=>{const q=IM(o[r]);return {k:r,x:q[0],y:q[1],w:r==='L'?0.9:1}}),null).k;
   const f=short?0.72:1;o[dig]=[o[dig][0]+(land[0]-o[dig][0])*f,o[dig][1]+(land[1]-o[dig][1])*f]}
  return {o,blk,dig}}
 function ourShot(Hv,dd,kind){const xs=dd.blk.map(r=>dd.o[r][0]),x1=Math.min(...xs)-14,x2=Math.max(...xs)+14,hx=Hv[0];let N,land;
  if(kind==='finta')land=[clamp(hx+(hx<150?32:-32),30,270),136];
  else if(kind==='para')land=[clamp(hx<120||hx>180?hx:hx+60,24,276),48];
  else land=hx<150?[232,70]:[68,70];
  if(kind!=='finta')placeBlock(dd.o,dd.blk,Hv,land);
  return {land,segs:shotSegs(Hv,land,kind==='finta')}}
 const oD3=oDef(atk,null),sh4=ourShot(hv,oD3,st.ot);oppLand=sh4.land;const oD4=oDef(atk,oppLand);for(const r of oD4.blk)oD4.o[r]=oD3.o[r];
 const dd9=oDef(ca,null),sh9=ourShot(h2v,dd9,st.ot);oppFloor=sh9.land;sh9.segs[sh9.segs.length-1].yb=.1;const oD9=oDef(ca,oppFloor,true);for(const r of oD9.blk)oD9.o[r]=dd9.o[r];
 steps[4].ball=sh4.segs;steps[5].ball[0].a=oppLand;steps[9].ball=[steps[9].ball[0],...sh9.segs];
 const aDur=atkSegs.reduce((a,g)=>a+g.d,0);steps[7].ball=atkSegs;steps[7].d=aDur-50;delete steps[7].mv;
 steps[8].ball=[{a:V(Ld),b:V(SETP),d:1100,h:42,ya:.95,yb:2.4}];steps[8].d=1000;
 const oAtk={'4':'R1','3':'C2','2':'O'}[st.ra],oDecoy=oAtk!=='C2'?'C2':null;
 const o5={...oD4.o,Co:oppSet,R1:MI(APP['4']),C2:MI(APP['3']),O:MI(APP['2']),R2:MI(APP.pipe)};
 const o6={...o5};o6[oAtk]=A;if(oDecoy)o6.C2=MI(HIT['3']);
 const ooth=OPL.filter(r=>r!==oAtk),ocs=coverSpots(HIT[st.ra]).map(MI),oam=assign(ooth,o5,ocs);
 for(const r of ooth)if(r!=='Co'&&r!==oDecoy)o6[r]=ocs[oam[r]];
 const o7={...o6};for(const r of ooth)if(r!=='Co')o7[r]=ocs[oam[r]];
 const OPS=[o0,oB,oB,oD3.o,oD4.o,o5,o6,o7,oB,oD9.o],OD=[700,1300,900,800,450,1100,900,500,1200,700];
 // ---- hacia dónde mira cada una (null = sigue el balón), quién está agachada y quién con manos arriba ----
 const G=(p,h)=>[p[0],p[1],h],E=()=>Array.from({length:10},()=>({})),gz=E(),CR=Array.from({length:10},()=>new Set()),BR=Array.from({length:10},()=>new Set());
 for(const l of LABS){gz[0][l]=G(Sv,2.4);gz[6][l]=G(A,2.8)}
 for(const l of others)if(l!=='Co'&&l!==decoy)gz[3][l]=G(hv,2.8);
 for(const r of OPL){if(r!=='Co')gz[0]['o'+r]=[150,330,1.1];if(r!==oAtk&&r!=='Co')gz[6]['o'+r]=G(A,2.8)}
 gz[5][s2]=null;
 for(const l of I.recv){CR[0].add(l);CR[1].add(l)}
 for(const l of close)CR[4].add(l);for(const l of defenders){CR[6].add(l);CR[7].add(l)}for(const l of close2)CR[9].add(l);
 for(const l of blockers){BR[6].add(l)}for(const l of LABS)if(I.def[l]>=2&&I.def[l]<=4)BR[5].add(l);
 for(const r of ['R2','L','Co']){CR[1].add('o'+r);CR[2].add('o'+r)}
 for(const r of OPL){if(!oD3.blk.includes(r)){CR[3].add('o'+r);CR[4].add('o'+r)}else{BR[3].add('o'+r)}
  if(!oD9.blk.includes(r))CR[9].add('o'+r);else BR[9].add('o'+r);if(ooth.includes(r)&&r!=='Co'){CR[6].add('o'+r);CR[7].add('o'+r)}}
 for(const r of ['O','C2','R1'])BR[2].add('o'+r);
 const setDur=atk==='3'?550:1000,d4=sh4.segs.reduce((a,g)=>a+g.d,0),d9=sh9.segs.reduce((a,g)=>a+g.d,0);
 steps[1].ball[0].w=350;
 const AC=[[],
  [{k:'oCo',ty:pot?'jserve':'fserve',t:350},{k:passer,ty:'pass',t:350+sd}],
  [{k:passer,ty:'pass',t:0},{k:'Co',ty:'set',t:1100}],
  [{k:'Co',ty:'set',t:0},{k:atkLab,ty:'spike',t:setDur},...(decoy?[{k:decoy,ty:'jump',t:Math.min(480,setDur)}]:[]),...oD3.blk.map(r=>({k:'o'+r,ty:'block',t:setDur+70}))],
  [{k:atkLab,ty:'spike',t:0},...oD4.blk.map(r=>({k:'o'+r,ty:'block',t:10})),{k:'o'+oD4.dig,ty:'dig',t:d4}],
  [{k:'o'+oD4.dig,ty:'dig',t:0},{k:'oCo',ty:'set',t:1000}],
  [{k:'oCo',ty:'set',t:0},{k:'o'+oAtk,ty:'spike',t:1000},...(oDecoy?[{k:'oC2',ty:'jump',t:480}]:[]),...blockers.map(l=>({k:l,ty:'block',t:1070}))],
  [{k:'o'+oAtk,ty:'spike',t:0},...blockers.map(l=>({k:l,ty:'block',t:10})),{k:digger,ty:st.rt==='finta'?'pass':'dig',t:aDur}],
  [{k:digger,ty:'dig',t:0},{k:s2,ty:'set',t:1100}],
  [{k:s2,ty:'set',t:0},{k:caLab,ty:'spike',t:1000},...dd9.blk.map(r=>({k:'o'+r,ty:'block',t:1070})),{k:'o'+oD9.dig,ty:'dig',t:1000+d9-40}]];
 steps.forEach((x,i)=>{x.ac=AC[i];x.op=OPS[i];x.od=OD[i];x.gz=gz[i];x.cr=CR[i];x.br=BR[i]});steps[1].omv={Co:[1300,350]};
 return {s2,SETP,ca,caLab,H2,close2,oppFloor,I,sh,rec,recvList,Sv,Sr,passer,atk,atkLab,H,decoy,close,deep,blockers,defenders,defList,digger,DP,Ld,steps,pot}}

/* ---------- dibujo ---------- */
function courtSVG(extra){
 return `<svg viewBox="0 0 300 ${VH}" shape-rendering="geometricPrecision"><defs><pattern id="hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="7" stroke="#1D2B4F" stroke-width="1.6" stroke-opacity=".5"/></pattern><clipPath id="cc"><rect x="10" y="162" width="280" height="280"/></clipPath></defs>
 <rect x="10" y="22" width="280" height="140" fill="#ECE5D6" stroke="#8A8577" stroke-width="2"/>
 <line x1="10" y1="115" x2="290" y2="115" stroke="#fff" stroke-width="3"/>
 <text x="150" y="70" text-anchor="middle" font-size="12" font-weight="800" fill="#A39C8A" font-family="Nunito">CAMPO RIVAL</text>
 <rect x="10" y="162" width="280" height="280" fill="#DCEBF7" stroke="#1D2B4F" stroke-width="3"/>
 ${extra||''}
 <line x1="10" y1="255" x2="290" y2="255" stroke="#fff" stroke-width="4" opacity=".9"/>
 <rect x="2" y="158" width="296" height="8" rx="3" fill="#1D2B4F"/>
 </svg>`}
function setPlayers(pos,dur,mv,sc,meMode){
 const c=$('court'),I=info(st.r);
 for(const lab of LABS){
  let e=els[lab];if(!e){e=document.createElement('div');e.innerHTML='<div class="s"></div><span></span>';c.appendChild(e);els[lab]=e}
  const p=pos[lab];if(!p){e.style.display='none';continue}e.style.display='';
  const m=mv&&mv[lab],d=m?(Array.isArray(m)?m[0]:m):dur,dl=Array.isArray(m)?m[1]:0,ez='cubic-bezier(.45,.05,.3,1)';
  e.style.transition=`left ${d}ms ${ez} ${dl}ms,top ${d}ms ${ez} ${dl}ms,opacity .4s,transform .4s`;
  const shown=meMode.shown(lab);
  e.className='p '+(I.isF(lab)?'f':'b')+(st.mode==='k1'?' k1':'');
  e.querySelector('.s').style.background=COL[shown];
  const sp=e.querySelector('span');sp.textContent=shown;sp.style.color=shown==='L'?'#1D2B4F':'#fff';
  e.style.left=(p[0]/300*100)+'%';e.style.top=((p[1]+OY)/VH*100)+'%';
  if(W3.ready)W3.move(lab,V(p),d,dl,shown);
  if(meMode.isMe(lab,shown)){e.classList.add('me');e.dataset.n=st.name||NAMES[st.me];if(meMode.ghost(lab,shown))e.classList.add('ghost')}
 }}
function instant(){for(const e of Object.values(els))e.style.transition='none';for(const e of Object.values(ops))e.style.transition='none';void $('court').offsetWidth}
function setOpp(o,snap,dur,mv){
 const c=$('court');if(W3.ready)W3.opp(o,snap,dur,mv);
 for(const k of OPL){
  let e=ops[k];if(!e){e=document.createElement('div');e.className='op';c.appendChild(e);ops[k]=e}
  const m=mv&&mv[k],d=m?m[0]:(dur||900),dl=m?m[1]:0;
  e.style.transition=snap?'none':`left ${d}ms ease-in-out ${dl}ms,top ${d}ms ease-in-out ${dl}ms,opacity .3s`;
  if(o&&o[k]){e.style.opacity=1;e.style.left=(o[k][0]/300*100)+'%';e.style.top=(o[k][1]/VH*100)+'%'}else e.style.opacity=0}}
function ballEls(){let b=$('ball'),s=$('bsh');if(!b){s=document.createElement('div');s.id='bsh';s.className='bsh';b=document.createElement('div');b.id='ball';b.className='ball';$('court').append(s,b)}return [b,s]}
function placeBall(x,y,lift,sc,hm){BS.x=x;BS.y=y;BS.h=hm==null?1:hm;const [b,s]=ballEls();b.style.display=s.style.display='';
 b.style.left=(x/300*100)+'%';b.style.top=((y-lift)/VH*100)+'%';b.style.transform=`translate(-50%,-50%) scale(${sc})`;
 s.style.left=(x/300*100)+'%';s.style.top=(y/VH*100)+'%'}
function hideBall(){const b=$('ball'),s=$('bsh');if(b){b.style.display='none';s.style.display='none'}}
function animBall(segs){
 cancelAnimationFrame(raf);let i=0,t0=performance.now();
 const f=now=>{const g=segs[i];let t=clamp((now-t0-(g.w||0))/g.d,0,1);
  const wa=toW(g.a[0],g.a[1]),wb=toW(g.b[0],g.b[1]);let [x,y]=fromW(wa[0]+(wb[0]-wa[0])*t,wa[1]+(wb[1]-wa[1])*t);if(g.wob)x+=3.5*Math.sin(t*24)*Math.sin(Math.PI*t);
  const s=Math.sin(Math.PI*t);placeBall(x,y,g.h*s,1+g.h/40*0.7*s,(g.ya??1)+((g.yb??1)-(g.ya??1))*t+g.h/40*3*s);
  if(t>=1){i++;t0=now;if(i>=segs.length)return}raf=requestAnimationFrame(f)};
 raf=requestAnimationFrame(f)}

function meMode(sc){
 const I=sc?sc.I:info(st.r);
 return {
  shown:l=>{if(st.mode==='base')return l;const R=D.ROT[st.r];if(st.mode==='saque'&&R[1]===l)return l;return l===I.Mb?'L':l},
  isMe:(l,shown)=>st.me&&(st.me==='L'?(shown==='L'||(st.mode==='base'&&l===I.Mb)):st.me===l),
  ghost:(l,shown)=>st.me!=='L'&&shown==='L'}}
function myLab(I){if(!st.me)return null;if(st.me==='L')return I.Mb;return st.me}

/* ---------- K1 ---------- */
function drawK1(k,anim){
 const sc=scen(),s=sc.steps[k],I=sc.I,c=$('court');
 let ex='';
 if(k<=1){ex+=zonesSVG(sc.recvList,sc.Sr,k===1?sc.passer:null);
  const tv=V(T),mx=(sc.Sv[0]+tv[0])/2,my=(sc.Sv[1]+tv[1])/2-(sc.pot?40:15);
  ex+=`<path d="M${sc.Sv[0]},${sc.Sv[1]} Q${mx},${my} ${tv[0]},${tv[1]}" fill="none" stroke="#1D2B4F" stroke-width="2" stroke-dasharray="5 4" opacity=".7"/>`;
  ex+=`<g stroke="#D9541E" stroke-width="3"><line x1="${tv[0]-6}" y1="${tv[1]-6}" x2="${tv[0]+6}" y2="${tv[1]+6}"/><line x1="${tv[0]+6}" y1="${tv[1]-6}" x2="${tv[0]-6}" y2="${tv[1]+6}"/></g>`;
  for(const z of ['1','6','5'])ex+=`<text x="${SRVX[z]}" y="${z===st.from?4:18}" text-anchor="middle" font-size="9" font-weight="800" fill="#8A8577" font-family="Nunito" ${z===st.from?'opacity="0"':''}>Z${z}</text>`}
 if(k===1||k===2){const sv=V(ST);ex+=`<circle cx="${sv[0]}" cy="${sv[1]}" r="10" fill="none" stroke="#D9541E" stroke-width="3" stroke-dasharray="4 3"/>`}
 if(k===9){const hv=h2vOf(sc);ex+=`<g clip-path="url(#cc)" fill="none" stroke="#1D2B4F" stroke-dasharray="5 4" stroke-width="2" opacity=".55"><circle cx="${hv[0]}" cy="${hv[1]}" r="58"/><circle cx="${hv[0]}" cy="${hv[1]}" r="135"/></g>`}
 if(k===4||k===3){const hv=V(sc.H);ex+=`<g clip-path="url(#cc)" fill="none" stroke="#1D2B4F" stroke-dasharray="5 4" stroke-width="2" opacity=".55"><circle cx="${hv[0]}" cy="${hv[1]}" r="58"/><circle cx="${hv[0]}" cy="${hv[1]}" r="135"/></g>`}
 if(k===6||k===7){
  ex+=zonesSVG(sc.defList,null,k===7?sc.digger:null);
  const bx=sc.blockers.map(l=>sc.steps[6].pos[l][0]),x1=Math.min(...bx)-14,x2=Math.max(...bx)+14,A=sc.DP.A,Av=[A[0],22];
  const ext=x=>Av[0]+(x-Av[0])*(442-Av[1])/(162-Av[1]);
  ex+=`<polygon clip-path="url(#cc)" points="${x1},162 ${x2},162 ${ext(x2)},442 ${ext(x1)},442" fill="url(#hatch)" stroke="#1D2B4F" stroke-width="1.5" stroke-dasharray="4 3"/>`;
  ex+=`<text x="${(x1+x2)/2}" y="200" text-anchor="middle" font-size="10" font-weight="800" fill="#1D2B4F" font-family="Nunito" stroke="#fff" stroke-width="3" paint-order="stroke">sombra</text>`;
  if(k===6)for(const t of ['diag','para']){const L=V(sc.DP.land[t]);ex+=`<line x1="${A[0]}" y1="${A[1]}" x2="${L[0]}" y2="${L[1]}" stroke="#555" stroke-width="1.5" stroke-dasharray="3 4"/>`}}
 c.querySelector('svg')?.remove();c.insertAdjacentHTML('afterbegin',courtSVG(ex));
 if(W3.ready){let zc=null;
  if(k<=1)zc=zoneCanvas(sc.recvList,sc.Sr,k===1?sc.passer:null,null,k===0?V(T):null);
  else if(k===6||k===7){const bx=sc.blockers.map(l=>sc.steps[6].pos[l][0]),x1=Math.min(...bx)-14,x2=Math.max(...bx)+14,Av=[sc.DP.A[0],22],ext=x=>Av[0]+(x-Av[0])*(442-Av[1])/(162-Av[1]);
   zc=zoneCanvas(sc.defList,null,k===7?sc.digger:null,[[x1,162],[x2,162],[ext(x2),442],[ext(x1),442]],null)}
  W3.zones(zc)}
 if(k===9){const show=()=>{const sv=c.querySelector('svg');if(sv&&K===9)sv.insertAdjacentHTML('beforeend',`<text x="150" y="${sc.oppFloor[1]+52}" text-anchor="middle" font-size="34" font-weight="700" fill="#F07F2D" stroke="#1D2B4F" stroke-width="2" paint-order="stroke" font-family="Fredoka,sans-serif">¡PUNTO! 🎉</text>`)};anim?timers.push(setTimeout(show,1500)):setTimeout(show,0)}
 const mm=meMode(sc);
 if(anim&&k>0){setPlayers(sc.steps[k-1].pos,0,null,sc,mm);setOpp(sc.steps[k-1].op,true);instant()}
 setPlayers(s.pos,anim?s.d:0,anim?s.mv:null,sc,mm);
 if(!anim)instant();
 setOpp(s.op,!anim,s.od,s.omv);if(W3.ready){W3.pose(s);W3.act(anim?(s.ac||[]):[])}
 if(anim)animBall(s.ball);else{cancelAnimationFrame(raf);const g=s.ball[s.ball.length-1];placeBall(g.b[0],g.b[1],0,1,g.yb)}
 if(k===0)placeBall(sc.Sv[0],sc.Sv[1],0,1,1.2);
 K=k;texts(k,sc);
 for(const [i,b] of [...$('steps').children].entries())b.classList.toggle('on',i===k);
 const mx=Object.values(s.mv||{}).map(m=>Array.isArray(m)?m[0]+m[1]:m);return Math.max(s.d,...mx,s.ball.reduce((a,g)=>a+g.d+(g.w||0),0))}

function h2vOf(sc){return V(sc.H2)}
function nm(l,sc){if(st.name&&myLab(sc.I)===l)return esc(st.name);return NAMES[sc.sh(l)]}
function texts(k,sc){
 const I=sc.I,pot=sc.pot,m=myLab(I),atkN={'4':'zona 4','3':'zona 3 (rápida)','2':'zona 2','z1':'zona 1 (zaguera)','pipe':'zona 6 (pipe)'}[sc.atk];
 const T0=['1 · Colocación en recepción','2 · Saque '+(pot?'en potencia':'flotante')+' desde su zona '+st.from,'3 · Pase a la colocadora','4 · Colocación','5 · Remate y cobertura','6 · Transición a la primera defensa','7 · Bloqueo y defensa','8 · Defensa del remate','9 · Transición al contraataque','10 · Contraataque y ¡punto!'][k];
 let b='';
 if(k===0)b=(pot?'<b>Saque en potencia:</b> las receptoras se van atrás (unos 7 m de la red) y se abren, porque la bola llega rápida y cae al fondo.':'<b>Saque flotante:</b> las receptoras se adelantan (unos 5–6 m de la red), porque el flotante es más lento, se mueve y suele caer más corto.')+' Cada color es la zona de una receptora. <b>En los cruces</b> (el hueco entre dos): la que está más cerca de la sacadora coge la bola corta y la más lejana, la larga. La líbero tiene preferencia.';
 if(k===1)b=`La bola va a la zona de <b>${nm(sc.passer,sc)}</b>: recibe ella. La colocadora sale corriendo a su sitio en cuanto el rival golpea (penetración).`+(pot?'':' El flotante baila: ¡pies rápidos y quietas antes del contacto!');
 if(k===2)b='El pase va alto a la zona entre 2 y 3, a un metro de la red. Las atacantes se abren hacia fuera para coger carrera.'+(I.swap?' En esta rotación la receptora delantera se queda en la derecha todo el punto (ataca y defiende por 2) y la opuesta juega por la izquierda: así nadie se cruza.':'');
 if(k===3)b=`La colocadora coloca a <b>${nm(sc.atkLab,sc)}</b> por ${atkN}.`+(sc.decoy?' La central salta la rápida aunque no se la pongan: así el bloqueo rival duda.':'')+' Las demás ya van a cubrir.'+(st.ot==='para'?' Va a pegar por la paralela: por el hueco entre la antena y el bloqueo.':st.ot==='finta'?' Va a hacer una finta: la deja caer suave por encima del bloqueo.':' Va a pegar por la diagonal: por dentro del bloqueo, hacia el centro del campo rival.');
 if(k===4)b='Si el bloqueo rival devuelve la bola, la cobertura la salva. Las 3 más cercanas cubren cerca, muy bajitas a 1–2 m de la rematadora (círculo pequeño). Las 2 más lejanas tapan el fondo (círculo grande).';
 if(k===5)b=`El rival defiende y va a contraatacar. Cada una corre a su puesto de especialista: delante, ${I.swap?'opuesta en 4, central en 3 y receptora en 2 (en esta rotación la receptora sigue en la derecha)':'receptora en 4, central en 3 y '+(I.sF?'colocadora':'opuesta')+' en 2'}; detrás, ${I.sF?'opuesta':'colocadora'} en 1, receptora en 6 y líbero en 5.`;
 if(k===6)b=`El rival ataca por su zona ${st.ra}. Bloquean ${sc.blockers.map(l=>'<b>'+nm(l,sc)+'</b>').join(' y ')}. La zona rayada es la <b>sombra del bloqueo</b>: por ahí el remate casi no entra, así que las defensas se ponen fuera de ella. Cada color es la zona que defiende cada una.`;
 if(k===7)b=`Remate ${st.rt==='diag'?'en diagonal, por dentro del bloqueo':st.rt==='para'?'por la paralela, por el hueco entre la antena y el bloqueo':'de finta, por encima del bloqueo'}: defiende <b>${nm(sc.digger,sc)}</b> y manda la bola alta al centro del campo. ¡Empieza el contraataque!`;
 const caN={'4':'zona 4','2':'zona 2','z1':'zona 1 (zaguera)','pipe':'zona 6 (pipe)'}[sc.ca];
 if(k===8)b=(sc.s2==='Co'?'La colocadora ya está debajo de la bola.':'Como ha defendido la colocadora, coloca la líbero, desde detrás de la línea de 3 m.')+' Las que estaban bloqueando se separan de la red muy rápido para coger carrera, y las zagueras se preparan para atacar o cubrir. En el contraataque se suele colocar alto a los extremos, porque la defensa no siempre es perfecta.';
 if(k===9)b=`${nm(sc.s2,sc)} coloca a <b>${nm(sc.caLab,sc)}</b> por ${caN}. Remata y… <b>¡punto!</b> Las demás cubren igual que en el K1: 3 cerca y 2 lejos.`;
 let me='';
 if(m){const bench=st.me!=='L'&&m===I.Mb;
  if(bench)me='Ahora estás en el banquillo: juega la líbero por ti.';
  else if(k===0)me=I.recv.includes(m)?'Recibes tú: tu zona es la de tu color.':m==='Co'?'Te escondes y esperas el saque para correr a colocar.':'No recibes: te quedas cerca de la red sin tapar a las receptoras.';
  else if(k===1)me=m===sc.passer?'¡Es tu bola! Quieta antes del golpeo, brazos firmes y pase a la colocadora.':I.recv.includes(m)?'No es tuya: abre hacia fuera y grita «¡tuya!».':m==='Co'?'Sales corriendo a colocar.':'Te preparas para atacar.';
  else if(k===2)me=m==='Co'?'Esperas la bola mirando hacia la zona 4.':m===I.Mb?'Te quedas lista para cubrir.':'Te abres para coger carrera.';
  else if(k===3)me=m===sc.atkLab?'¡Te la colocan a ti! Carrera, batida y remate.':m===sc.decoy?'Saltas la rápida delante de la colocadora para engañar.':m==='Co'?'Colocas a '+nm(sc.atkLab,sc)+'.':'Vas a tu sitio de cobertura.';
  else if(k===4)me=m===sc.atkLab?'Rematas. Si te bloquean, tus compañeras te cubren.':sc.close.includes(m)?'Cobertura cerca: muy bajita, a 1–2 m de la rematadora.':'Cobertura lejos: tapas el fondo.';
  else if(k===5)me=`Corres a tu puesto de defensa: zona ${I.def[m]}.`;
  else if(k===6)me=sc.blockers.includes(m)?'Bloqueas a la atacante rival: manos fuertes hacia su campo.':I.def[m]<=4&&I.def[m]>=2?'No bloqueas: te separas de la red hasta los 3 m para coger fintas y bolas cortas.':'Defiendes '+(sc.DP.desc[I.def[m]]||'tu zona')+': tu zona es la de tu color.';
  else if(k===7)me=m===sc.digger?'¡Defiendes tú! Balón alto al centro.':m===sc.s2?'Corres debajo de la bola para colocar.':'Te preparas para el contraataque.';
  else if(k===8)me=m===sc.s2?'Estás debajo de la bola: vas a colocar.':m===sc.caLab?'Te separas de la red y coges carrera: ¡va para ti!':(m===I.Mb?'Te preparas para cubrir.':'Te abres y coges carrera por si te la ponen.');
  else if(k===9)me=m===sc.caLab?'¡Te la ponen! Remata fuerte y ¡punto!':m===sc.s2?'Colocas a '+nm(sc.caLab,sc)+' y cubres.':sc.close2.includes(m)?'Cobertura cerca, bajita.':'Cobertura lejos: tapas el fondo.';
  me=`<p class="me">${esc(st.name||NAMES[st.me])}: ${me}</p>`}
 let leg='';
 if(k<=1)leg='<div class="zl">'+sc.recvList.map(o=>`<span><i style="background:${o.c}"></i>${nm(o.k,sc)}</span>`).join('')+'</div>';
 if(k===6||k===7)leg='<div class="zl">'+sc.defList.map(o=>`<span><i style="background:${o.c}"></i>${nm(o.k,sc)} (z${sc.I.def[o.k]})</span>`).join('')+'<span><i style="background:repeating-linear-gradient(45deg,#1D2B4F 0 2px,#fff 2px 5px)"></i>sombra del bloqueo</span></div>';
 $('txt').innerHTML=`<h3>${T0}</h3><p>${b}</p>${leg}${me}`;
 $('msg').textContent='';}

function stop(){playing=false;timers.forEach(clearTimeout);timers=[]}
function play(from){stop();playing=true;const run=k=>{const d=drawK1(k,true);if(k<9&&playing){const s=scen().steps[k];timers.push(setTimeout(()=>run(k+1),d+(st.view==='pov'?Math.min(s.p!=null?s.p:400,400):(s.p!=null?s.p:(k===0?1800:2200)))))}else playing=false};run(from)}

/* ---------- Base / Saque ---------- */
function players(){
 const r=st.r,R=D.ROT[r],pos={};
 for(const z in R){const lab=R[z];let p,aft=null;
  if(st.mode==='base')p=D.Z[z];else{p=lab===R[1]?D.SRV:D.Z[z];aft=D.Z[D.SAQ[r][lab]]}
  pos[lab]=(st.after&&aft)?aft:p}
 return pos}
let tm=null;
function go(){stop();clearTimeout(tm);cancelAnimationFrame(raf);
 const k1=st.mode==='k1';$('k1opts').hidden=!k1;$('k1ui').hidden=!k1;$('oldctrl').style.display=k1?'none':'';
 applyView();
 if(k1){buildAtk();buildPov();applyView();drawK1(0,false);markAll();save();return}
 hideBall();setOpp(null,true);st.after=false;
 const c=$('court');c.querySelector('svg')?.remove();c.insertAdjacentHTML('afterbegin',courtSVG());
 setPlayers(players(),0,null,null,meMode(null));instant();msgOld();
 if(st.mode==='saque')tm=setTimeout(()=>{st.after=true;setPlayers(players(),1400,null,null,meMode(null))},900);
 markAll();save()}
function msgOld(){
 const r=st.r,R=D.ROT[r],I=info(r);let msg='';
 if(!st.me)msg='Escribe tu nombre o elige tu posición para verte resaltada.';
 else{const lab=st.me==='L'?I.Mb:st.me,z=Object.keys(R).find(k=>R[k]===lab),isF=I.isF(lab);
  if(st.me==='L'){msg=st.mode==='base'?'En base sales tú en el sitio de '+lab+' (la central de atrás).':(R[1]===lab?'Aquí saca la central, así que la líbero no está en el campo.':'Entras tú por la central de atrás.')}
  else if(lab===I.Mb&&st.mode==='saque'&&R[1]!==lab)msg='En esta rotación estás atrás: entra la líbero por ti.';
  else msg=isF?'En esta rotación eres delantera (triángulo).':'En esta rotación eres zaguera (círculo).';
  if(st.mode==='saque'&&R[1]===lab&&st.me!=='L')msg='¡Te toca sacar! Después del saque vas a tu sitio.';
  else if(st.mode==='saque'&&st.me!=='L'&&!(lab===I.Mb)&&D.SAQ[r][lab]!=+z)msg+=' Al sacar, te cambias de la zona '+z+' a la zona '+D.SAQ[r][lab]+'.'}
 $('msg').textContent=msg}

/* ---------- 3D: personas, cámara libre y POV ---------- */
function fromW(X,Z){return [(X+4.5)*280/9+10,Z>=0?162+Z*280/9:162+Z*140/9]}
// recta (en metros reales) desde el golpe, pasando por el hueco N de la red, hasta la profundidad zt
function thru(Av,Nv,zt){const a=toW(Av[0],Av[1]),n=toW(Nv[0],Nv[1]),dx=n[0]-a[0],dz=n[1]-a[1];let t=(zt-a[1])/dz;const x=a[0]+dx*t;if(Math.abs(x)>4.3&&dx)t=(Math.sign(x)*4.3-a[0])/dx;return fromW(a[0]+dx*t,a[1]+dz*t)}
function crossX(Av,Lv){const a=toW(Av[0],Av[1]),b=toW(Lv[0],Lv[1]),t=(0-a[1])/(b[1]-a[1]);return fromW(a[0]+(b[0]-a[0])*t,0)[0]}
// el bloqueo se pone al lado contrario del golpe y deja libre la línea del remate (sin tocarla)
function placeBlock(pos,keys,Av,Lv){if(!keys.length)return;const xc=crossX(Av,Lv),sd=Lv[0]>=Av[0]?-1:1,ks=[...keys].sort((a,b)=>sd*(pos[a][0]-pos[b][0]));
 ks.forEach((k,i)=>{const cx=xc+sd*(26+30*i);pos[k]=[clamp(cx,24,276),pos[k][1]]})}
function shotSegs(Av,land,finta){const a=toW(Av[0],Av[1]),b=toW(land[0],land[1]),dm=Math.hypot(b[0]-a[0],b[1]-a[1]);
 return finta?[{a:Av,b:land,d:820,h:10,ya:2.95,yb:.95}]:[{a:Av,b:land,d:Math.round(dm/17*1000),h:0,ya:2.95,yb:.95}]}
function toW(vx,vy){return [(vx-10)/280*9-4.5,vy>=162?(vy-162)/280*9:(vy-162)/140*9]}
function zoneCanvas(list,S,hi,shadow,tgt){
 const cv=document.createElement('canvas');cv.width=cv.height=560;const x=cv.getContext('2d');
 for(let a=10;a<290;a+=10)for(let b=12;b<292;b+=10){const o=owner([a+5,b+5],list,S);x.globalAlpha=hi&&o.k!==hi?0.22:0.55;x.fillStyle=o.c;x.fillRect((a-10)*2,(b-12)*2,20.5,20.5)}
 x.globalAlpha=1;
 if(shadow){x.save();x.beginPath();shadow.forEach(([px,py],i)=>{const X=(px-10)*2,Y=(py-162)*2;i?x.lineTo(X,Y):x.moveTo(X,Y)});x.closePath();x.clip();
  x.strokeStyle='rgba(29,43,79,.55)';x.lineWidth=4;for(let i=-600;i<1200;i+=18){x.beginPath();x.moveTo(i,0);x.lineTo(i+560,560);x.stroke()}x.restore()}
 if(tgt){const X=(tgt[0]-10)*2,Y=(tgt[1]-162)*2;x.strokeStyle='#D9541E';x.lineWidth=9;x.beginPath();x.moveTo(X-16,Y-16);x.lineTo(X+16,Y+16);x.moveTo(X+16,Y-16);x.lineTo(X-16,Y+16);x.stroke()}
 return cv}
function povLab(I){let p=st.pov||st.me||'L';if(p==='L')return I.Mb;if(p===I.Mb)return I.Mb;return p}
function init3D(){
 if(W3.ready)return true;
 if(!window.THREE){$('v3msg').textContent='No se ha podido cargar el 3D. Revisa la conexión y recarga la página.';return false}
 $('v3msg').remove();
 const box=$('v3'),R=new THREE.WebGLRenderer({antialias:true});R.setPixelRatio(Math.min(2,window.devicePixelRatio||1));box.prepend(R.domElement);
 const S=new THREE.Scene();S.background=new THREE.Color('#D8D0C2');S.fog=new THREE.Fog('#D8D0C2',26,58);
 const cam=new THREE.PerspectiveCamera(72,4/3,0.05,150);
 S.add(new THREE.HemisphereLight('#ffffff','#9a8a74',0.9));const dl=new THREE.DirectionalLight('#ffffff',0.55);dl.position.set(4,14,8);S.add(dl);
 const M=c=>new THREE.MeshLambertMaterial({color:c});
 const plane=(w,h,c,x,y,z)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),M(c));m.rotation.x=-Math.PI/2;m.position.set(x,y,z);S.add(m);return m};
 plane(34,44,'#3B7A8C',0,0,0);plane(9,18,'#E2B583',0,0.012,0);
 const line=(w,d,x,z)=>plane(w,d,'#ffffff',x,0.03,z);
 line(0.05,18.05,-4.5,0);line(0.05,18.05,4.5,0);line(9.05,0.05,0,-9);line(9.05,0.05,0,9);line(9.05,0.05,0,0);line(9.05,0.05,0,-3);line(9.05,0.05,0,3);
 // red
 const post=x=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(0.05,0.05,2.6,10),M('#2a2a2a'));m.position.set(x,1.3,0);S.add(m)};post(-5.1);post(5.1);
 const net=new THREE.Mesh(new THREE.PlaneGeometry(9.9,1),new THREE.MeshLambertMaterial({color:'#1f1f1f',transparent:true,opacity:.45,side:THREE.DoubleSide}));net.position.set(0,1.68,0);S.add(net);
 const band=new THREE.Mesh(new THREE.BoxGeometry(9.9,0.07,0.02),M('#ffffff'));band.position.set(0,2.18,0);S.add(band);
 const band2=band.clone();band2.position.y=1.2;S.add(band2);
 for(const x of [-4.5,4.5])for(let i=0;i<9;i++){const m=new THREE.Mesh(new THREE.CylinderGeometry(0.012,0.012,0.2,6),M(i%2?'#ffffff':'#d62828'));m.position.set(x,1.3+i*0.2,0);S.add(m)}
 // pabellón
 const hall=new THREE.Mesh(new THREE.BoxGeometry(34,12,44),new THREE.MeshLambertMaterial({color:'#DCD5C6',side:THREE.BackSide}));hall.position.y=5.9;S.add(hall);
 const banner=(w,h,c,x,y,z,ry)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),M(c));m.position.set(x,y,z);m.rotation.y=ry;S.add(m)};
 banner(10,1.6,'#1D2B4F',0,4,-21.9,0);banner(10,1.6,'#F07F2D',0,4,21.9,Math.PI);banner(14,1.2,'#25864E',-16.9,3,0,Math.PI/2);banner(14,1.2,'#7E3FA8',16.9,3,0,-Math.PI/2);
 for(const z of [-5,5]){const b=new THREE.Mesh(new THREE.BoxGeometry(0.5,0.45,4),M('#8A5A3B'));b.position.set(-7.5,0.22,z);S.add(b)}
 const chair=new THREE.Mesh(new THREE.BoxGeometry(0.7,2.2,0.7),M('#555'));chair.position.set(5.9,1.1,0);S.add(chair);
 // zonas en el suelo
 const zm=new THREE.Mesh(new THREE.PlaneGeometry(9,9),new THREE.MeshBasicMaterial({transparent:true,depthWrite:false}));zm.rotation.x=-Math.PI/2;zm.position.set(0,0.022,4.5);zm.visible=false;S.add(zm);
 // balón
 const bc=document.createElement('canvas');bc.width=128;bc.height=64;{const x=bc.getContext('2d');['#FFD54A','#2B62C2','#ffffff','#FFD54A','#2B62C2','#ffffff'].forEach((c,i)=>{x.fillStyle=c;x.fillRect(0,i*64/6,128,64/6+1)})}
 const ball=new THREE.Mesh(new THREE.SphereGeometry(0.15,20,14),new THREE.MeshLambertMaterial({map:new THREE.CanvasTexture(bc)}));S.add(ball);
 const blob=(r,o)=>{const m=new THREE.Mesh(new THREE.CircleGeometry(r,20),new THREE.MeshBasicMaterial({color:'#000',transparent:true,opacity:o,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.y=0.04;S.add(m);return m};
 const bsh=blob(0.16,0.3);
 // personas
 const SK=['#F1C7A5','#E0AC85','#C68A63','#8D5A3B','#F5D2B8','#D9A07A'],HA=['#2B1B12','#6B4423','#D9B36C','#1A1A1A','#A0522D','#4A2E1C'];
 function person(jersey,i){
  const g=new THREE.Group(),skin=M(SK[i%SK.length]),hair=M(HA[(i*5+2)%HA.length]),jm=M(jersey),sh=M('#1D2B4F'),shoe=M('#f4f4f4');
  const leg=x=>{const p=new THREE.Group();p.position.set(x,0.86,0);const m=new THREE.Mesh(new THREE.CylinderGeometry(0.075,0.06,0.82,8),skin);m.position.y=-0.41;p.add(m);
   const kp=new THREE.Mesh(new THREE.CylinderGeometry(0.08,0.08,0.1,8),M('#222'));kp.position.y=-0.42;p.add(kp);
   const s=new THREE.Mesh(new THREE.BoxGeometry(0.11,0.07,0.24),shoe);s.position.set(0,-0.83,0.04);p.add(s);g.add(p);return p};
  const legL=leg(-0.1),legR=leg(0.1);
  const shorts=new THREE.Mesh(new THREE.BoxGeometry(0.36,0.2,0.24),sh);shorts.position.y=0.88;g.add(shorts);
  const body=new THREE.Mesh(new THREE.CylinderGeometry(0.19,0.16,0.6,12),jm);body.position.y=1.17;g.add(body);
  const arm=x=>{const p=new THREE.Group();p.position.set(x,1.42,0);const sl=new THREE.Mesh(new THREE.CylinderGeometry(0.065,0.06,0.18,8),jm);sl.position.y=-0.08;p.add(sl);
   const m=new THREE.Mesh(new THREE.CylinderGeometry(0.048,0.04,0.62,8),skin);m.position.y=-0.31;p.add(m);g.add(p);return p};
  const armL=arm(-0.25),armR=arm(0.25);
  const neck=new THREE.Mesh(new THREE.CylinderGeometry(0.05,0.05,0.08,8),skin);neck.position.y=1.5;g.add(neck);
  const hg=new THREE.Group();hg.position.y=1.56;hg.rotation.order='YXZ';g.add(hg);
  const head=new THREE.Mesh(new THREE.SphereGeometry(0.115,16,12),skin);head.position.y=0.06;hg.add(head);
  const hr=new THREE.Mesh(new THREE.SphereGeometry(0.122,16,10,0,Math.PI*2,0,Math.PI/2),hair);hr.position.set(0,0.07,-0.015);hg.add(hr);
  const back=new THREE.Mesh(new THREE.SphereGeometry(0.118,12,10),hair);back.scale.set(1,1,0.6);back.position.set(0,0.04,-0.05);hg.add(back);
  const pony=new THREE.Mesh(new THREE.SphereGeometry(0.06,10,8),hair);pony.scale.set(1,1.6,1);pony.position.set(0,-0.01,-0.16);hg.add(pony);
  for(const x of [-0.04,0.04]){const e=new THREE.Mesh(new THREE.SphereGeometry(0.014,8,6),M('#1a1a1a'));e.position.set(x,0.08,0.105);hg.add(e)}
  g.rotation.order='YXZ';g.userData={legL,legR,armL,armR,jm,hg};S.add(g);
  return {g,sh:blob(0.28,0.22),j:0,ps:0,ws:0,ph:0,cr:0,crT:0,br:0,brT:0,look:null,lw:new THREE.Vector3(),px:0,pz:0,m:{x:0,z:0,fx:0,fz:0,tx:0,tz:0,t0:0,d:0,dl:0}}}
 const ours={};LABS.forEach((l,i)=>{ours[l]=person(COL[l],i);ours[l].txt=''});
 const opps={};OPL.forEach((r,i)=>{opps[r]=person(r==='L'?'#B5523B':'#6F6F6F',i+6)});
 const MI=p=>[300-p[0],162-(p[1]-12)/31.11*15.55],OPH={Co:MI(D.Z[1]),R1:MI(D.Z[2]),R2:MI(D.Z[5]),O:MI(D.Z[4]),C2:MI(D.Z[3]),L:MI(D.Z[6])};
 function label(P,txt,bg,fg){if(P.txt===txt+bg)return;P.txt=txt+bg;const c=document.createElement('canvas');c.width=256;c.height=96;const x=c.getContext('2d');
  x.font='800 50px Nunito, Arial, sans-serif';const w=Math.min(250,x.measureText(txt).width+40);x.fillStyle=bg;x.beginPath();
  const X=(256-w)/2;x.moveTo(X+30,12);x.arcTo(X+w,12,X+w,84,30);x.arcTo(X+w,84,X,84,30);x.arcTo(X,84,X,12,30);x.arcTo(X,12,X+w,12,30);x.fill();
  x.strokeStyle='#1D2B4F';x.lineWidth=5;x.stroke();x.fillStyle=fg;x.textAlign='center';x.textBaseline='middle';x.fillText(txt,128,50);
  if(!P.lb){P.lb=new THREE.Sprite(new THREE.SpriteMaterial({depthTest:false}));P.lb.scale.set(0.95,0.36,1);P.lb.position.y=2.05;P.lb.renderOrder=5;P.g.add(P.lb)}
  P.lb.material.map&&P.lb.material.map.dispose();P.lb.material.map=new THREE.CanvasTexture(c);P.lb.material.needsUpdate=true}
 function mvTo(m,vx,vy,d,dl){const [X,Z]=toW(vx,vy);if(!d){m.x=m.fx=m.tx=X;m.z=m.fz=m.tz=Z;m.d=0;return}m.fx=m.x;m.fz=m.z;m.tx=X;m.tz=Z;m.t0=performance.now();m.d=d;m.dl=dl||0}
 const ez=p=>p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2;
 W3.move=(lab,v,d,dl,shown)=>{const P=ours[lab];mvTo(P.m,v[0],v[1],d,dl);P.g.userData.jm.color.set(COL[shown]);P.shown=shown;
  const isMe=meMode(null).isMe(lab,shown)&&st.mode==='k1';label(P,shown+(isMe&&st.name?' · '+st.name:''),isMe?'#F07F2D':COL[shown],shown==='L'||isMe?'#1D2B4F':'#ffffff');P.g.visible=true};
 W3.opp=(o,snap,dur,mv)=>{for(const r of OPL){const p=(o&&o[r])||OPH[r],m=mv&&mv[r];mvTo(opps[r].m,p[0],p[1],snap?0:(m?m[0]:(dur||900)),m?m[1]:0)}};
 W3.act=list=>{const T0=performance.now();for(const l of LABS)ours[l].acts=list.filter(a=>a.k===l).map(a=>({ty:a.ty,T:T0+a.t}));for(const r of OPL)opps[r].acts=list.filter(a=>a.k==='o'+r).map(a=>({ty:a.ty,T:T0+a.t}))};
 W3.pose=s=>{for(const l of LABS){const P=ours[l];P.look=(s.gz&&s.gz[l])||null;P.crT=s.cr&&s.cr.has(l)?1:0;P.brT=s.br&&s.br.has(l)?1:0}
  for(const r of OPL){const P=opps[r];P.look=(s.gz&&s.gz['o'+r])||null;P.crT=s.cr&&s.cr.has('o'+r)?1:0;P.brT=s.br&&s.br.has('o'+r)?1:0}};
 W3.zones=cv=>{if(!cv){zm.visible=false;return}if(zm.material.map)zm.material.map.dispose();zm.material.map=new THREE.CanvasTexture(cv);zm.material.needsUpdate=true;zm.visible=true};
 // cámara libre: arrastrar para girar
 let az=0.35,el=0.55,drag=null;
 R.domElement.addEventListener('pointerdown',e=>{drag=[e.clientX,e.clientY];R.domElement.setPointerCapture(e.pointerId)});
 R.domElement.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag[0],dy=e.clientY-drag[1];drag=[e.clientX,e.clientY];
  if(st.view==='pov'){W3.yawOff=(W3.yawOff||0)-dx*0.006;W3.pitchOff=clamp((W3.pitchOff||0)-dy*0.004,-0.8,0.8)}else{az-=dx*0.008;el=clamp(el+dy*0.005,0.08,1.35)}});
 R.domElement.addEventListener('pointerup',()=>{drag=null});
 new ResizeObserver(()=>{const w=box.clientWidth,h=box.clientHeight;if(w&&h){R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}}).observe(box);
 const look=new THREE.Vector3(0,1.5,-5);let last=performance.now();
 function upP(P,now,dt,opp,bw){
  const m=P.m;if(m.d){const p=clamp((now-m.t0-m.dl)/m.d,0,1),e=ez(p);m.x=m.fx+(m.tx-m.fx)*e;m.z=m.fz+(m.tz-m.fz)*e;if(p>=1)m.d=0}
  const g=P.g,sp=Math.hypot(m.x-P.px,m.z-P.pz)/Math.max(dt,1e-3);P.px=m.x;P.pz=m.z;
  P.ws+=(Math.min(sp/2.5,1)-P.ws)*Math.min(1,dt*8);P.ph+=dt*Math.min(sp,6)*4.2;
  // acciones con su momento exacto (recibir, colocar, rematar, bloquear, sacar)
  let J=0,tL=null,tR=null,zL=0,zR=0,cb=0,pw=0;
  const jumpC=(r,H,up,dn)=>r<-up||r>dn?0:r<0?H*Math.sin((r+up)/up*Math.PI/2):H*Math.cos(r/dn*Math.PI/2);
  for(const a of P.acts||[]){const r=now-a.T;
   if((a.ty==='pass'||a.ty==='dig')&&r>-480&&r<300){tL=tR=-1.2;zL=-0.28;zR=0.28;cb=a.ty==='dig'?1.6:1;pw=1}
   else if(a.ty==='set'&&r>-520&&r<260){tL=tR=-2.75;zL=-0.5;zR=0.5}
   else if((a.ty==='spike'||a.ty==='jserve')&&r>-800&&r<500){const H=a.ty==='spike'?0.62:0.45;J=Math.max(J,jumpC(r,H,420,380));
    if(r<-430){tL=tR=0.9}else if(r<0){tL=-2.8;tR=-3.0}else if(r<160){tL=-1.1;tR=-3.0+2.5*(r/160)}else{tL=-0.6;tR=-0.4}}
   else if(a.ty==='block'&&r>-460&&r<440){J=Math.max(J,jumpC(r,0.5,350,400));tL=tR=-3.05;zL=-0.08;zR=0.08}
   else if(a.ty==='jump'&&r>-460&&r<440){J=Math.max(J,jumpC(r,0.5,350,380));tL=tR=-2.9}
   else if(a.ty==='fserve'&&r>-560&&r<380){if(r<-130){tL=-2.6;tR=-2.9}else if(r<130){tL=-0.8;tR=-2.9+2.2*((r+130)/260)}else{tL=-0.3;tR=-0.6}}}
  P.j=J;P.ps+=(pw-P.ps)*Math.min(1,dt*12);
  const k8=Math.min(1,dt*6);P.cr+=((Math.max(cb,P.crT&&sp<2.2?1:0))-P.cr)*k8;P.br+=(P.brT-P.br)*k8;
  g.position.set(m.x,P.j-0.09*Math.min(P.cr,1.6),m.z);P.sh.position.set(m.x,0.04,m.z);P.sh.scale.setScalar(1-P.j*0.6);
  // dónde mira: su objetivo (sacadora, atacante rival, rematadora…) o el balón
  if(P.look){const [lx,lz]=toW(P.look[0],P.look[1]);P.lw.set(lx,P.look[2],lz)}else P.lw.set(bw.x,bw.y,bw.z);
  const W=a=>Math.atan2(Math.sin(a),Math.cos(a)),lyaw=Math.atan2(P.lw.x-m.x,P.lw.z-m.z);
  let byaw=lyaw;if(sp>2){const myaw=Math.atan2(m.x-P.ox,m.z-P.oz),df=W(myaw-lyaw);if(Math.abs(df)<1.9)byaw=lyaw+clamp(df,-1.1,1.1)}
  P.ox=m.x;P.oz=m.z;
  g.rotation.y+=W(byaw-g.rotation.y)*Math.min(1,dt*7);
  const u=g.userData,hy=clamp(W(lyaw-g.rotation.y),-1.3,1.3),dist=Math.hypot(P.lw.x-m.x,P.lw.z-m.z),pit=Math.atan2(P.lw.y-(1.62+P.j),Math.max(dist,0.3));
  u.hg.rotation.y+=(hy-u.hg.rotation.y)*Math.min(1,dt*10);u.hg.rotation.x+=(clamp(-pit,-0.9,0.7)-u.hg.rotation.x)*Math.min(1,dt*10);
  g.rotation.x=0.2*P.cr*(1-P.ps);
  const sw=Math.sin(P.ph)*0.6*P.ws,up=Math.min(1,P.j/0.4),L=(a,b,t)=>a+(b-a)*t,rd=L(0,-0.55,P.cr),bk=-2.5*P.br;
  u.legL.rotation.x=sw*(1-up);u.legR.rotation.x=-sw*(1-up)+up*0.5;u.legL.rotation.z=-0.13*P.cr;u.legR.rotation.z=0.13*P.cr;
  const base=P.br>0.3?bk:rd;
  const dL=tL!=null?tL:L(-sw*0.8,base,Math.min(1,Math.max(P.cr,P.br))),dR=tR!=null?tR:L(sw*0.8,base,Math.min(1,Math.max(P.cr,P.br))),ka=Math.min(1,dt*16);
  u.armL.rotation.x+=(dL-u.armL.rotation.x)*ka;u.armR.rotation.x+=(dR-u.armR.rotation.x)*ka;
  u.armL.rotation.z+=(zL-u.armL.rotation.z)*ka;u.armR.rotation.z+=(zR-u.armR.rotation.z)*ka}
 function loop(now){
  requestAnimationFrame(loop);const dt=Math.min(0.05,(now-last)/1000);last=now;
  if(!W3.on)return;
  const [bx,bz]=toW(BS.x,BS.y),bw={x:bx,y:Math.max(0.15,BS.h),z:bz};
  ball.position.set(bx,bw.y,bz);ball.rotation.x+=dt*6;bsh.position.set(bx,0.04,bz);
  for(const l of LABS)upP(ours[l],now,dt,false,bw);for(const r of OPL)upP(opps[r],now,dt,true,bw);
  const hud=$('hud');
  if(st.view==='pov'){
   const I=info(st.r),pl=povLab(I),P=ours[pl];for(const l of LABS)ours[l].g.visible=l!==pl;
   const eye=new THREE.Vector3(P.m.x,1.62+P.j-0.09*P.cr,P.m.z);cam.position.copy(eye);
   const nm2=(st.name&&myLab(I)===pl)?st.name:NAMES[P.shown||pl];
   if(W3.spin){const p=clamp((now-W3.spin.t0)/W3.spin.d,0,1),yaw=Math.PI+ez(p)*Math.PI*2;
    look.set(eye.x+Math.sin(yaw)*5,1.45,eye.z+Math.cos(yaw)*5);hud.textContent='👀 Mira a tu alrededor… ('+nm2+')';
    if(p>=1){const cb=W3.spin.cb;W3.spin=null;cb&&cb()}}
   else{const tgt=P.lw.clone(),k=1-Math.exp(-dt*7);look.lerp(tgt,k);hud.textContent='Ves lo que ve: '+nm2}
   const dir=look.clone().sub(eye),yo=W3.yawOff||0,po=W3.pitchOff||0;
   if(yo||po){const r=Math.hypot(dir.x,dir.z),a=Math.atan2(dir.x,dir.z)+yo,pit=Math.atan2(dir.y,r)+po;dir.set(Math.sin(a)*Math.cos(pit),Math.sin(pit),Math.cos(a)*Math.cos(pit))}
   cam.fov=78;cam.updateProjectionMatrix();cam.lookAt(eye.clone().add(dir));
   if(!drag){W3.yawOff=(W3.yawOff||0)*(1-Math.min(1,dt*1.5));W3.pitchOff=(W3.pitchOff||0)*(1-Math.min(1,dt*1.5))}
  }else{
   for(const l of LABS)ours[l].g.visible=true;
   const r=15.5;cam.position.set(r*Math.sin(az)*Math.cos(el),r*Math.sin(el)+0.5,r*Math.cos(az)*Math.cos(el)+1);cam.fov=55;cam.updateProjectionMatrix();cam.lookAt(0,0.6,1);
   hud.textContent='Arrastra para girar la cámara';
  }
  R.render(S,cam)}
 W3.ready=true;requestAnimationFrame(loop);return true}
function spin360(cb){if(!W3.ready){cb&&cb();return}W3.yawOff=0;W3.pitchOff=0;W3.spin={t0:performance.now(),d:6000,cb}}
function applyView(){
 const k1=st.mode==='k1',v=st.view;
 $('viewrow').hidden=!k1;$('povrow').hidden=!(k1&&v==='pov');$('v3').hidden=!(k1&&v!=='board');
 W3.on=k1&&v!=='board';
 if(W3.on&&!W3.ready){if(init3D()&&k1)drawK1(K,false)}
 for(const b of $('o_view').children)b.classList.toggle('on',b.dataset.v===v);
 const I=info(st.r),pl=povLab(I);for(const b of $('o_pov').children)b.classList.toggle('on',b.dataset.l===pl)}
function buildPov(){const I=info(st.r),el=$('o_pov');el.innerHTML='';
 for(const l of LABS){const sh=l===I.Mb?'L':l,b=document.createElement('button');b.textContent=(st.me&&myLab(I)===l&&st.name?st.name+' ('+sh+')':NAMES[sh]);b.dataset.l=l;
  b.onclick=()=>{st.pov=sh==='L'?'L':l;save();applyView();stop();drawK1(K,false);spin360(null)};el.appendChild(b)}
 const b=document.createElement('button');b.textContent='↻ 360°';b.dataset.l='';b.onclick=()=>{stop();spin360(null)};el.appendChild(b)}

/* ---------- UI ---------- */
function mk(el,opts,key,cb){el.innerHTML='';for(const [v,t] of opts){const b=document.createElement('button');b.textContent=t;b.dataset.v=v;b.onclick=()=>{st[key]=v;cb()};el.appendChild(b)}}
function buildAtk(){mk($('o_atk'),atkOpts(info(st.r)),'atk',()=>{markAll();save();play(3)});mk($('o_ca'),caOpts(info(st.r)),'ca',()=>{markAll();save();play(8)});}
function markAll(){
 for(const b of $('rots').children)b.classList.toggle('on',+b.dataset.r===st.r);
 for(const b of $('modes').children)b.classList.toggle('on',b.dataset.m===st.mode);
 for(const b of $('roles').children)b.classList.toggle('on',b.dataset.p===st.me);
 const I=info(st.r);let a=st.atk;if(I.sF&&a==='2')a='z1';if(!I.sF&&a==='z1')a='2';
 let c2=st.ca;if(I.sF&&c2==='2')c2='z1';if(!I.sF&&c2==='z1')c2='2';
 const sel={o_srv:st.srv,o_from:st.from,o_atk:a,o_ra:st.ra,o_rt:st.rt,o_ot:st.ot,o_ca:c2};
 for(const id in sel)for(const b of $(id).children)b.classList.toggle('on',b.dataset.v===sel[id])}
function refresh(){if(st.mode==='k1'){stop();drawK1(K,false);markAll()}else go();save()}
function setName(v){st.name=v.trim().slice(0,30);if(st.mode==='k1')buildPov();$('hi').innerHTML=st.name?`¡Hola, <b>${esc(st.name)}</b>! Pulsa tu posición:`:'Pulsa tu posición:';refresh()}
for(const p of ['Co','R1','R2','O','C1','C2','L']){const b=document.createElement('button');b.textContent=p;b.dataset.p=p;b.title=NAMES[p];b.onclick=()=>{st.me=p;st.pov=null;if(st.mode==='k1'){buildPov();applyView()}refresh()};$('roles').appendChild(b)}
for(let i=1;i<=6;i++){const b=document.createElement('button');b.textContent='Rot '+i;b.dataset.r=i;b.onclick=()=>{st.r=i;T=null;go()};$('rots').appendChild(b)}
for(const [m,t] of [['base','Base'],['saque','Saque'],['k1','K1 + defensa ★']]){const b=document.createElement('button');b.textContent=t;b.dataset.m=m;b.onclick=()=>{st.mode=m;go()};$('modes').appendChild(b)}
mk($('o_srv'),[['flo','Flotante'],['pot','Potencia']],'srv',()=>{markAll();save();stop();drawK1(0,false)});
mk($('o_from'),[['1','Su Z1'],['6','Su Z6'],['5','Su Z5']],'from',()=>{markAll();save();stop();drawK1(0,false)});
mk($('o_ra'),[['4','Su Z4'],['3','Su Z3'],['2','Su Z2']],'ra',()=>{markAll();save();play(5)});
mk($('o_ot'),[['diag','Diagonal'],['para','Paralela'],['finta','Finta']],'ot',()=>{markAll();save();play(3)});
mk($('o_rt'),[['diag','Diagonal'],['para','Paralela'],['finta','Finta']],'rt',()=>{markAll();save();play(6)});
STEPN.forEach((t,i)=>{const b=document.createElement('button');b.textContent=(i+1)+' '+t;b.onclick=()=>{stop();drawK1(i,i>0)};$('steps').appendChild(b)});
$('k1play').onclick=()=>{if(st.view==='pov'&&W3.ready){stop();drawK1(0,false);spin360(()=>play(0))}else play(0)};
mk($('o_view'),[['board','Pizarra'],['3d','3D'],['pov','Mis ojos']],'view',()=>{save();applyView();if(st.view==='pov'){stop();drawK1(K,false);spin360(null)}});
$('k1pause').onclick=()=>stop();
$('k1prev').onclick=()=>{stop();drawK1(Math.max(0,K-1),false)};
$('k1next').onclick=()=>{stop();drawK1(Math.min(9,K+1),true)};
$('rnd').onclick=e=>{e.preventDefault();T=[30+Math.random()*240,(st.srv==='pot'?150:110)+Math.random()*(st.srv==='pot'?130:150)];drawK1(0,false);timers.push(setTimeout(()=>play(1),700))};
$('court').addEventListener('click',e=>{if(st.mode!=='k1')return;const r=$('court').getBoundingClientRect();
 const x=(e.clientX-r.left)/r.width*300,y=(e.clientY-r.top)/r.height*VH-OY;
 if(x<10||x>290||y<14||y>292)return;T=[x,y];stop();drawK1(0,false);timers.push(setTimeout(()=>play(1),700))});
$('play').onclick=()=>go();
$('next').onclick=()=>{st.r=ORDER[(ORDER.indexOf(st.r)+1)%6];T=null;go()};
$('nm').value=st.name||'';$('nm').oninput=e=>setName(e.target.value);
$('hi').innerHTML=st.name?`¡Hola, <b>${esc(st.name)}</b>! Pulsa tu posición:`:'Pulsa tu posición:';
go();
