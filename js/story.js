/* ---------- historia 3D: una pelota que guía el scroll ---------- */
(()=>{
 const $$=id=>document.getElementById(id),story=$$('top'),cv=$$('sc');
 const rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const chaps=[...story.querySelectorAll('.chap')].map(el=>({el,a:+el.dataset.a,b:+el.dataset.b}));
 const toS=id=>$$(id).scrollIntoView({behavior:rm?'auto':'smooth'});
 $$('skip').onclick=()=>toS('s1');$$('goTool').onclick=()=>toS('s1');
 const clamp01=v=>v<0?0:v>1?1:v,seg=(t,a,b)=>clamp01((t-a)/(b-a)),sm=v=>v*v*(3-2*v),mix=(a,b,k)=>a+(b-a)*k;
 const mix3=(a,b,k)=>[mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k)];
 const arc=(a,b,k,h)=>{const p=mix3(a,b,k);p[1]+=4*h*k*(1-k);return p};
 const flat=()=>{story.classList.add('flat');for(const c of chaps){c.el.style.opacity=1;c.el.style.visibility='visible'}};
 let R;
 if(!window.THREE){flat();return}
 try{R=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'high-performance'})}catch(e){flat();return}
 if(!R.getContext()){flat();return}
 R.setPixelRatio(Math.min(1.75,window.devicePixelRatio||1));R.outputEncoding=THREE.sRGBEncoding;
 const S=new THREE.Scene(),cam=new THREE.PerspectiveCamera(45,1,.1,200);
 S.add(new THREE.HemisphereLight(0xb8c8ff,0x2a1a10,.7));
 const key=new THREE.DirectionalLight(0xffd6b0,1.15);key.position.set(-6,11,7);S.add(key);
 const rim=new THREE.DirectionalLight(0x9db2ff,.55);rim.position.set(7,5,-9);S.add(rim);

 /* coordenadas de la pizarra -> metros en la pista (red en z=0, nuestro campo z>0) */
 const W=p=>{const v=V(p),w=toW(v[0],v[1]);return [w[0],w[1]]};
 const LB=['Co','R1','R2','O','C1','C2'];

 /* --- pelota: 6 caras con 3 paneles cada una, costuras hundidas --- */
 function ballTex(){
  const w=1024,h=512,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),im=x.createImageData(w,h),d=im.data;
  const WH=[246,242,232],YE=[255,204,58],BL=[38,92,192];
  for(let j=0;j<h;j++){const th=(j+.5)/h*Math.PI,Y=Math.cos(th),sr=Math.sin(th);
   for(let i=0;i<w;i++){const ph=(i+.5)/w*2*Math.PI,X=sr*Math.cos(ph),Z=sr*Math.sin(ph),ax=Math.abs(X),ay=Math.abs(Y),az=Math.abs(Z);
    let m,u,f,sg;
    if(ax>=ay&&ax>=az){m=ax;u=Y/m;f=0;sg=X>0}else if(ay>=az){m=ay;u=Z/m;f=1;sg=Y>0}else{m=az;u=X/m;f=2;sg=Z>0}
    const s=u<-1/3?0:u>1/3?2:1,c3=s===1?((f+(sg?1:0))%2?YE:BL):WH;
    const s2=[ax,ay,az].sort((p,q)=>q-p),eF=(s2[0]-s2[1])*1.4,eU=Math.min(Math.abs(u+1/3),Math.abs(u-1/3))*m*.9,e=Math.min(eF,eU);
    const k=e<.006?.38:e<.02?.38+.62*sm((e-.006)/.014):1,o=(j*w+i)*4;
    d[o]=c3[0]*k;d[o+1]=c3[1]*k;d[o+2]=c3[2]*k;d[o+3]=255}}
  x.putImageData(im,0,0);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return t}
 const BR=.32;
 const ball=new THREE.Mesh(new THREE.SphereGeometry(BR,64,40),new THREE.MeshStandardMaterial({map:ballTex(),roughness:.5,metalness:0}));
 S.add(ball);
 const glow=new THREE.Sprite(new THREE.SpriteMaterial({map:(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,179,122,.55)');g.addColorStop(1,'rgba(255,179,122,0)');x.fillStyle=g;x.fillRect(0,0,128,128);return new THREE.CanvasTexture(c)})(),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));
 glow.scale.set(3,3,1);S.add(glow);
 const shadowTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(0,0,0,.6)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})();
 const disc=(r)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(r*2,r*2),new THREE.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.y=.015;return m};
 const bsh=disc(.5);S.add(bsh);

 /* --- suelo y pista --- */
 const PX=56,FW=18,FD=28,floorC=document.createElement('canvas');floorC.width=FW*PX;floorC.height=FD*PX;
 const floorT=new THREE.CanvasTexture(floorC);floorT.encoding=THREE.sRGBEncoding;floorT.anisotropy=4;
 function drawFloor(){const x=floorC.getContext('2d'),w=floorC.width,h=floorC.height,X=v=>(v+FW/2)*PX,Y=v=>(v+FD/2)*PX;
  x.clearRect(0,0,w,h);
  let g=x.createRadialGradient(w/2,h/2,0,w/2,h/2,h*.5);g.addColorStop(0,'rgba(26,36,62,1)');g.addColorStop(.62,'rgba(14,22,40,.85)');g.addColorStop(1,'rgba(8,13,26,0)');x.fillStyle=g;x.fillRect(0,0,w,h);
  g=x.createLinearGradient(0,Y(-9),0,Y(9));g.addColorStop(0,'#9C5E33');g.addColorStop(.5,'#C27A45');g.addColorStop(1,'#B06A3A');x.fillStyle=g;x.fillRect(X(-4.5),Y(-9),9*PX,18*PX);
  x.globalAlpha=.06;for(let i=0;i<9*PX;i+=PX*.5){x.fillStyle=i%(PX)?'#000':'#fff';x.fillRect(X(-4.5)+i,Y(-9),PX*.5,18*PX)}x.globalAlpha=1;
  x.strokeStyle='rgba(255,255,255,.92)';x.lineWidth=.07*PX;x.strokeRect(X(-4.5),Y(-9),9*PX,18*PX);
  for(const z of [0,-3,3]){x.beginPath();x.moveTo(X(-4.5),Y(z));x.lineTo(X(4.5),Y(z));x.stroke()}
  x.fillStyle='rgba(255,255,255,.2)';x.font=`300 ${1.5*PX}px Jost, sans-serif`;x.textAlign='center';x.textBaseline='middle';
  for(const z in D.Z){const p=W(D.Z[z]);x.fillText(z,X(p[0]),Y(p[1]))}
  floorT.needsUpdate=true}
 drawFloor();if(document.fonts)document.fonts.ready.then(drawFloor);
 const floor=new THREE.Mesh(new THREE.PlaneGeometry(FW,FD),new THREE.MeshStandardMaterial({map:floorT,transparent:true,roughness:.85}));floor.rotation.x=-Math.PI/2;S.add(floor);
 const netC=document.createElement('canvas');netC.width=1024;netC.height=100;{const x=netC.getContext('2d');x.strokeStyle='rgba(20,20,24,.85)';x.lineWidth=2;for(let i=0;i<=1024;i+=10){x.beginPath();x.moveTo(i,0);x.lineTo(i,100);x.stroke()}for(let j=0;j<=100;j+=10){x.beginPath();x.moveTo(0,j);x.lineTo(1024,j);x.stroke()}}
 const net=new THREE.Mesh(new THREE.PlaneGeometry(10,1),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(netC),transparent:true,side:THREE.DoubleSide,depthWrite:false}));net.position.set(0,1.93,0);S.add(net);
 const band=new THREE.Mesh(new THREE.BoxGeometry(10,.07,.03),new THREE.MeshStandardMaterial({color:0xf2efe8}));band.position.set(0,2.43,0);S.add(band);
 for(const s of [-1,1]){const p=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,2.55,12),new THREE.MeshStandardMaterial({color:0x2b2f3a,roughness:.4,metalness:.6}));p.position.set(s*5.1,1.27,0);S.add(p);
  const an=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,1.8,6),new THREE.MeshStandardMaterial({color:0xF07F2D}));an.position.set(s*4.5,2.3,0);S.add(an)}

 /* --- jugadoras --- */
 const pl={};
 function label(lab,me){const c=document.createElement('canvas'),txt=me?`${lab} · Tú`:lab,x=c.getContext('2d');x.font='700 64px Manrope, sans-serif';
  const tw=Math.min(560,x.measureText(txt).width+64);c.width=tw;c.height=104;x.font='700 64px Manrope, sans-serif';
  x.fillStyle=me?'#F07F2D':'rgba(8,13,26,.78)';x.beginPath();x.roundRect?x.roundRect(4,8,tw-8,88,44):x.rect(4,8,tw-8,88);x.fill();
  x.fillStyle=me?'#1A0E05':'#ECE6DB';x.textAlign='center';x.textBaseline='middle';x.fillText(txt,tw/2,54);
  const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthWrite:false}));sp.scale.set(tw/104*.5,.5,1);sp.position.y=1.72;return sp}
 const meLab=()=>LB.includes(st.me)?st.me:null;
 for(const l of LB){const g=new THREE.Group(),mat=new THREE.MeshStandardMaterial({color:new THREE.Color(COL[l]).convertSRGBToLinear(),roughness:.55});
  const body=new THREE.Mesh(new THREE.CylinderGeometry(.19,.29,.98,24),mat);body.position.y=.49;g.add(body);
  const head=new THREE.Mesh(new THREE.SphereGeometry(.18,24,16),new THREE.MeshStandardMaterial({color:0xE9C4A3,roughness:.7}));head.position.y=1.17;g.add(head);
  g.add(disc(.55));const lb=label(l,meLab()===l);g.add(lb);g.userData.lb=lb;S.add(g);pl[l]=g}
 function relabel(){for(const l of LB){const g=pl[l];g.remove(g.userData.lb);const lb=label(l,meLab()===l);g.add(lb);g.userData.lb=lb}}
 if(document.fonts)document.fonts.ready.then(relabel);
  $$('roles').addEventListener('click',()=>setTimeout(()=>{relabel();povText()},0));

 /* --- posiciones a partir de los datos de la app --- */
 const base=r=>{const o={};for(const z in D.ROT[r])o[D.ROT[r][z]]=W(D.Z[z]);return o};
 const srvOf=r=>D.ROT[r]['1'];
 const RK=2,I2=info(RK),REC2={};for(const l of LB)REC2[l]=W(D.REC[RK][l]);
 const passer=I2.recv.includes('R1')?'R1':I2.recv[0],atk=I2.W4,povL=()=>{const m=meLab();return m||passer};
 const ST3=W(ST),APP4=W(APP['4']),HIT4=W(HIT['4']);
 const RSV=[2.6,2.7,-10.4],LAND=[1.6,.16,-5.4];
 function povText(){const m=meLab(),p=$$('povp');p.textContent='';
  if(m){p.append('Ahora eres ');const b=document.createElement('b');b.textContent=NAMES[m]+' ('+m+')';p.append(b,'. Mira cómo llega la bola desde tu sitio.')}
  else p.textContent='Ponte en tu sitio y mira cómo llega la bola, igual que en la pista.'}
 povText();

 /* --- línea de tiempo --- */
 const K1N=['Saque','Recepción','Colocación','Remate'];
 let asp=1;
 function camPose(name){const f=asp<1?1+(1-asp)*.95:1,sh=asp>1.25&&name!=='intro'?-2.6:0;
  const P={intro:[[0,2.55,6.3],[0,2.35,2.2]],court:[[0,12.5,15.5],[0,0,1.6]],rot:[[-3,14,13.2],[0,0,3.2]],k1:[[10.5,6.2,9.5],[0,1.2,.4]],end:[[0,17,15],[0,.5,0]]}[name];
  let [p,t]=P;if(asp<1&&name==='k1'){p=[4.6,9.6,13.4];t=[0,0,.2]}
  if(asp>=1&&name==='k1'){p=[11,9.5,14];t=[0,.4,1.2]}
  if(asp>=1&&name==='end'){p=[0,21,22];t=[0,0,3]}
  if(asp>=1&&name==='intro'){p=[0,3.25,6.3];t=[0,3.05,2.2]}
  const k=name==='intro'?Math.sqrt(f):f;p=[t[0]+(p[0]-t[0])*k,t[1]+(p[1]-t[1])*k,t[2]+(p[2]-t[2])*k];
  const dz=asp<1&&name!=='intro'?2.6:0;
  return [[p[0]+sh,p[1],p[2]+dz],[t[0]+sh,t[1],t[2]+dz]]}
 function povPose(){const p=REC2[povL()];return [[p[0],1.62,p[1]+.35],[p[0]*.4,2.1,-7]]}
 const holdAt=(pos,r)=>{const s=pos[srvOf(r)];return [s[0]+.32,1.52,s[1]+.12]};
 const lerpPos=(A,B,k)=>{const o={};for(const l of LB)o[l]=[mix(A[l][0],B[l][0],k),mix(A[l][1],B[l][1],k)];return o};
 let tS=0,tT=0,last=performance.now(),vis=true,clock=0,prevB=null;
 function frame(t){
  const out={pos:null,jump:{},ball:null,cam:null,rot:null,k1:null,hide:null};
  // jugadoras
  const q=seg(t,.3,.53)*5,qi=Math.min(4,Math.floor(q)),qf=q>=5?1:sm(clamp01((q-qi-.2)/.6));
  const rA=ORDER[qi],rB=ORDER[qi+1];
  const rotPos=lerpPos(base(rA),base(rB),qf);
  out.rot=ORDER[Math.min(5,Math.round(qi+qf))];
  if(t<.3)out.pos=base(1);else if(t<.53)out.pos=rotPos;
  else{const k=sm(seg(t,.53,.6));out.pos=lerpPos(base(RK),REC2,k)}
  // K1: colocadora y atacante se mueven
  const kk=seg(t,.6,.73);
  if(t>=.53&&t<.76){const p=out.pos;
   const cS=sm(seg(kk,0,.45));p.Co=[mix(REC2.Co[0],ST3[0],cS),mix(REC2.Co[1],ST3[1],cS)];
   const a1=sm(seg(kk,.25,.55)),a2=sm(seg(kk,.55,.74));p[atk]=[mix(mix(REC2[atk][0],APP4[0],a1),HIT4[0],a2),mix(mix(REC2[atk][1],APP4[1],a1),HIT4[1],a2)];
   out.jump[atk]=Math.sin(clamp01((kk-.66)/.24)*Math.PI)*.75}
  if(t>=.76){out.pos={...REC2}}
  // pelota
  const intro=[0,2.95,0];
  if(t<.21)out.ball=intro;
  else if(t<.3)out.ball=arc(intro,holdAt(base(1),1),sm(seg(t,.21,.285)),1.0);
  else if(t<.53){const a=holdAt(rotPos,rA),b=holdAt(rotPos,rB),hk=qf;out.ball=q>=5?holdAt(base(ORDER[5]),ORDER[5]):arc(a,b,hk,1.1)}
  else if(t<.6)out.ball=arc(holdAt(base(RK),RK),RSV,sm(seg(t,.53,.6)),3.2);
  else if(t<.76){const rp=REC2[passer],RC=[rp[0],.95,rp[1]-.25],SC=[ST3[0],2.55,ST3[1]],HC=[HIT4[0]+.15,3.05,HIT4[1]];
   if(kk<.28){out.ball=arc(RSV,RC,seg(kk,0,.28),3.6);out.k1=0}
   else if(kk<.5){out.ball=arc(RC,SC,seg(kk,.28,.5),3.4);out.k1=1}
   else if(kk<.72){out.ball=arc(SC,HC,seg(kk,.5,.72),1.7);out.k1=2}
   else{const s=seg(kk,.72,1);out.ball=arc(HC,LAND,s*s,.25);out.k1=3}
   if(t>.73)out.ball=arc(LAND,RSV,sm(seg(t,.73,.76)),2.6)}
  else if(t<.89){const pp=REC2[povL()],tgt=[pp[0]-.05,1.25,pp[1]-.9];out.ball=arc(RSV,tgt,sm(seg(t,.78,.88)),1.9);out.hide=povL()}
  else{const pp=REC2[povL()];out.ball=arc([pp[0]-.05,1.25,pp[1]-.9],[0,4.2,3.5],sm(seg(t,.89,.97)),2.2)}
  // cámara
  const C=(a,b,k)=>{const A=typeof a==='string'?camPose(a):a,B=typeof b==='string'?camPose(b):b;return [mix3(A[0],B[0],k),mix3(A[1],B[1],k)]};
  if(t<.22)out.cam=camPose('court');
  else if(t<.3)out.cam=C('court','rot',sm(seg(t,.22,.3)));
  else if(t<.53)out.cam=C('rot',[camPose('rot')[0].map((v,i)=>i===0?v+3:v),camPose('rot')[1]],sm(seg(t,.3,.53)));
  else if(t<.6)out.cam=C([camPose('rot')[0].map((v,i)=>i===0?v+3:v),camPose('rot')[1]],'k1',sm(seg(t,.53,.6)));
  else if(t<.74)out.cam=camPose('k1');
  else if(t<.8)out.cam=C('k1',povPose(),sm(seg(t,.74,.8)));
  else if(t<.89)out.cam=povPose();
  else out.cam=C(povPose(),'end',sm(seg(t,.89,.98)));
  return out}

 function apply(o,dt){
  const ps=Math.max(.001,sm(seg(tS,.2,.27))*(1-sm(seg(tS,.765,.795))+sm(seg(tS,.885,.92))));
  for(const l of LB){const g=pl[l],p=o.pos[l];g.scale.setScalar(ps);g.position.set(p[0],o.jump[l]||0,p[1]);g.lookAt(0,g.position.y,-8);g.visible=o.hide!==l}
  const b=o.ball;ball.position.set(b[0],b[1],b[2]);glow.position.copy(ball.position);glow.material.opacity=.35;
  const v=prevB?Math.hypot(b[0]-prevB[0],b[1]-prevB[1],b[2]-prevB[2])/Math.max(dt,.001):0;prevB=b;
  ball.rotation.x+=dt*(rm?.15:.45)+Math.min(.5,v*dt*1.6);ball.rotation.y+=dt*.22;
  bsh.position.set(b[0],.016,b[2]);const hh=Math.max(0,b[1]);bsh.scale.setScalar(.7+hh*.18);bsh.material.opacity=Math.max(0,.75-hh*.12);
  cam.position.set(...o.cam[0]);cam.lookAt(...o.cam[1])}

 const rotN=$$('rotN'),rotD=[...$$('rotD').children],k1s=$$('k1s'),prog=[...$$('prog').children],swipe=$$('swipe');
 function ui(t,o){
  let best=0,bo=-1;
  chaps.forEach((c,i)=>{const w=.022,inO=c.a<=0?1:sm(seg(t,c.a-w,c.a+w)),outO=1-sm(seg(t,c.b-w,c.b+w)),op=Math.min(inO,outO);
   c.el.style.opacity=op.toFixed(3);c.el.style.visibility=op<.01?'hidden':'visible';c.el.style.setProperty('--y',((1-op)*(t<c.a+.03?18:-18)).toFixed(1)+'px');if(op>bo){bo=op;best=i}});
  prog.forEach((p,i)=>p.classList.toggle('on',i===best));
  swipe.style.opacity=(1-seg(t,0,.035)).toFixed(3);
  const ri=ORDER.indexOf(o.rot);if(rotN.textContent!=String(o.rot))rotN.textContent=o.rot;rotD.forEach((d,i)=>d.classList.toggle('on',i===ri));
  if(o.k1!=null&&k1s.textContent!==K1N[o.k1])k1s.textContent=K1N[o.k1]}

 function size(){const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;R.setSize(w,h,false);asp=w/h;cam.aspect=asp;cam.fov=asp<1?52:38;cam.updateProjectionMatrix()}
 addEventListener('resize',size);size();
 const read=()=>{const r=story.getBoundingClientRect(),tot=story.offsetHeight-innerHeight;tT=clamp01(-r.top/Math.max(1,tot))};
 addEventListener('scroll',read,{passive:true});read();tS=tT;
 /* --- secuencia renderizada en Blender: se recorre con el scroll y se funde con la pista 3D --- */
 const seq=$$('seq'),sx=seq.getContext('2d'),NSEQ=72,SEQ_END=.19;let SO=null,frames=[],seqOK=true,drawn=-1,seqW=0,seqH=0;
 function seqSet(){const o=innerWidth/innerHeight<1?'v':'h';if(o===SO)return;SO=o;frames=new Array(NSEQ);drawn=-1;seqOK=true;
  let i=0;const next=()=>{if(i>=NSEQ||SO!==o)return;const k=i++,im=new Image();im.decoding='async';
   im.onload=()=>{if(SO!==o)return;frames[k]=im;drawn=-1;next()};im.onerror=()=>{if(k===0)seqOK=false;next()};
   im.src=`intro/${o}/${String(k+1).padStart(3,'0')}.webp`};
  next();next();next()}
 function seqSize(){const d=Math.min(2,window.devicePixelRatio||1),w=Math.round(seq.clientWidth*d),h=Math.round(seq.clientHeight*d);if(w!==seqW||h!==seqH){seq.width=seqW=w;seq.height=seqH=h;drawn=-1}}
 function drawSeq(t){const want=Math.round(seg(t,0,SEQ_END)*(NSEQ-1));let k=want;while(k>0&&!frames[k])k--;const im=frames[k];if(!im||k===drawn)return;
  const s=Math.max(seqW/im.naturalWidth,seqH/im.naturalHeight),w=im.naturalWidth*s,h=im.naturalHeight*s;
  sx.drawImage(im,(seqW-w)/2,(seqH-h)/2,w,h);drawn=k}
 addEventListener('resize',()=>{seqSet();seqSize()});seqSet();seqSize();
 new IntersectionObserver(e=>{vis=e[0].isIntersecting},{rootMargin:'100px'}).observe(story);
 function loop(now){requestAnimationFrame(loop);const dt=Math.min(.05,(now-last)/1000);last=now;if(!vis||document.hidden)return;
  clock+=dt;tS=rm?tT:tS+(tT-tS)*Math.min(1,dt*7);if(Math.abs(tT-tS)<1e-4)tS=tT;
  const has=seqOK&&frames[0],mixv=has?sm(seg(tS,.172,.212)):1;
  seq.style.opacity=(1-mixv).toFixed(3);cv.style.opacity=mixv.toFixed(3);if(has&&mixv<1)drawSeq(tS);
  const o=frame(tS);apply(o,dt);ui(tS,o);if(mixv>0)R.render(S,cam)}
 requestAnimationFrame(loop);
 window.__story={get t(){return tS}};
})();
