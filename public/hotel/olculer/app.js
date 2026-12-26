{
const $=i=>document.getElementById(i), M=JSON.parse($('data').textContent);
const ALL=M.walls.flatMap(w=>w.ops.map(o=>Object.assign(o,{w})));
const xs=M.roofs.flatMap(r=>r.p.map(q=>q[0])), ys=M.roofs.flatMap(r=>r.p.map(q=>q[1]));
const X0=Math.min(...xs),X1=Math.max(...xs),Y0=Math.min(...ys),Y1=Math.max(...ys),LEN=X1-X0,DEP=Y1-Y0,HGT=14;
const nf=(v,d=0)=>v.toFixed(d).replace('.',',');
let cake=60; try{cake=+localStorage.getItem('cakeLen')||60}catch(e){}
const K=()=>cake/LEN; // cake cm per real metre
const cm=v=>nf(Math.round(v*100)), ck=v=>nf(v*K(),1);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* ---------- vərəqlər (mm) ---------- */
const INK='#17231d',RED='#a93b22',GR='#7d8a83';
class SvgP{constructor(){this.s=[]}
 line(a,b,c,d,w=.2,k=INK){this.s.push(`<line x1="${a.toFixed(2)}" y1="${b.toFixed(2)}" x2="${c.toFixed(2)}" y2="${d.toFixed(2)}" stroke="${k}" stroke-width="${w}"/>`)}
 poly(p,f,k,w=.2){this.s.push(`<polygon points="${p.map(q=>q[0].toFixed(2)+','+q[1].toFixed(2)).join(' ')}" fill="${f||'none'}" stroke="${k||'none'}" stroke-width="${w}"/>`)}
 text(x,y,t,z,o={}){this.s.push(`<text x="${x.toFixed(2)}" y="${y.toFixed(2)}" font-size="${(z*.3528).toFixed(2)}" fill="${o.c||INK}"${o.b?' font-weight="700"':''} text-anchor="${o.a||'start'}"${o.r?` transform="rotate(-90 ${x.toFixed(2)} ${y.toFixed(2)})"`:''}>${esc(t)}</text>`)}
 out(font){return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 297 210" font-family="Plex,sans-serif">${font||''}<rect width="297" height="210" fill="#fff"/>${this.s.join('')}</svg>`}}
class PdfP{constructor(d){this.d=d}
 line(a,b,c,d,w=.2,k=INK){this.d.setLineWidth(w);this.d.setDrawColor(k);this.d.line(a,b,c,d)}
 poly(p,f,k,w=.2){const d=this.d;if(f)d.setFillColor(f);if(k){d.setDrawColor(k);d.setLineWidth(w)}if(!f&&!k)return;
  d.lines(p.slice(1).map((q,i)=>[q[0]-p[i][0],q[1]-p[i][1]]),p[0][0],p[0][1],[1,1],f&&k?'FD':f?'F':'S',true)}
 text(x,y,t,z,o={}){const d=this.d;d.setFont('Plex',o.b?'bold':'normal');d.setFontSize(z);d.setTextColor(o.c||INK);
  const w=d.getTextWidth(String(t)),f=o.a==='middle'?.5:o.a==='end'?1:0;o.r?d.text(String(t),x,y+w*f,{angle:90}):d.text(String(t),x-w*f,y)}}
const R=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
function head(p,t,n,N){p.text(10,13,t,15,{b:1});p.text(287,13,`${n} / ${N}`,10,{a:'end',c:GR});p.line(10,16,287,16,.5);
 p.text(10,205,`Real ölçülər sm ilə. Tort: uzunluq ${nf(cake)} sm, miqyas 1:${nf(100/K())}. ≈ yoxlanmalı ölçü.`,8,{c:GR})}
function opPoly(o){return o.apex?[[o.s0,o.z0],[o.s1,o.z0],[o.s1,o.z1],[(o.s0+o.s1)/2,o.apex],[o.s0,o.z1]]:[[o.s0,o.z0],[o.s1,o.z0],[o.s1,o.z1],[o.s0,o.z1]]}
const isRoof=o=>!!o.poly3;
function elev(p,w,x,y,W,H,sel){
 const S=w.out.concat(w.ops.flatMap(opPoly)),a=Math.min(...S.map(q=>q[0])),b=Math.max(...S.map(q=>q[0])),c=Math.min(...S.map(q=>q[1])),d=Math.max(...S.map(q=>q[1]));
 const k=Math.min((W-22)/(b-a),(H-18)/(d-c),26),ox=x+6+(W-22-(b-a)*k)/2,oy=y+4+(H-18-(d-c)*k)/2;
 const t=([s,z])=>[ox+(s-a)*k,oy+(d-z)*k],zc=w.out.reduce((m,q)=>Math.max(m,q[1]),0);
 p.poly(w.out.map(t),'#f3e3dc',INK,.35);
 if(w.stone){const lo=clipLow(w.out,w.stone);if(lo.length>2)p.poly(lo.map(t),'#e4e4dc',INK,.2)}
 const late=[];for(const o of w.ops){const q=opPoly(o).map(t),l=q[0][0],r=q[1][0],bt=q[0][1],tp=Math.min(...q.map(v=>v[1])),ml=o.apex?t([0,o.z1])[1]:tp;
  p.poly(q,isRoof(o)?'#d3e2ea':o.solid?'#aeb9bf':'#c3d2da',INK,.45);
  const n=o.nx||1;for(let i=1;i<n;i++){const v=l+(r-l)*i/n;p.line(v,bt,v,o.apex?tp+(ml-tp)*Math.abs(i/n-.5)*2:tp,.25)}
  if(o.tr){const v=tp+(bt-tp)*.17;p.line(l,v,r,v,.25)}
  if(o.rail||o.rail2){const v=bt-1*k*.95,e=o.rail?.12*k:0;p.line(l-e,v,r+e,v,.5);for(let i=0;i<=8;i++){const h=l-e+(r-l+2*e)*i/8;p.line(h,v,h,bt,.12)}}
  const fs=Math.max(6.2,Math.min(8.5,k*.7)),cx=(l+r)/2,cy=(tp+bt)/2,bw=fs*(.094*o.id.length+.09);
  const cyy=(o.rail||o.rail2)?tp+(bt-tp)*.36:cy;p.poly(R(cx-bw,cyy-fs*.23,bw*2,fs*.46),'#ffffff');p.text(cx,cyy+fs*.13,o.id,fs,{a:'middle',b:1,c:RED});
  const wt=(o.ap?'≈':'')+cm(o.W),ht=cm(o.H);
  if(isRoof(o)){late.push([cx,tp-1,`${wt}×${ht}`])}
  else{const tight=w.ops.some(e=>e!==o&&!isRoof(e)&&e.s0<o.s1&&e.s1>o.s0&&e.z1<o.z0&&(o.z0-e.z1)*k<fs*.42+.6);late.push(tight?[cx,tp-.9,wt]:[cx,bt+fs*.27+.6,wt]);late.push([r+fs*.3+.5+(o.rail?.12*k:0),cy,ht,1])}
  late.fs=fs}
 const fs=late.fs;for(const[x0,y0,s0,rot]of late){const hw=fs*.09*s0.length+.25,hh=fs*.28;p.poly(rot?R(x0-hh+.1,y0-hw,hh+.15,hw*2):R(x0-hw,y0-hh+.1,hw*2,hh+.15),'#ffffff');p.text(x0,y0,s0,fs,{a:'middle',r:rot})}
 // ümumi ölçülər
 const e=w.out.filter(q=>q[1]<zc-.01||1),L=t([Math.min(...e.map(q=>q[0])),c]),Rr=t([Math.max(...e.map(q=>q[0])),c]),yy=oy+(d-c)*k+6.5;
 p.line(L[0],yy,Rr[0],yy,.2,GR);for(const v of[L[0],Rr[0]])p.line(v,yy-1.2,v,yy+1.2,.3,GR);p.text((L[0]+Rr[0])/2,yy+3.6,`divarın eni ≈ ${cm(Math.max(...e.map(q=>q[0]))-Math.min(...e.map(q=>q[0])))}`,7.5,{a:'middle',c:GR});
 return k}
function clipLow(P,z){const o=[];P.forEach((a,i)=>{const b=P[(i+1)%P.length];if(a[1]<=z)o.push(a);if((a[1]<z)!==(b[1]<z)&&a[1]!==b[1]){const f=(z-a[1])/(b[1]-a[1]);o.push([a[0]+(b[0]-a[0])*f,z])}});return o}
function tab(p,ops,x,y,W,rh=5){const C=[0,.09,.46,.66,.86],T=['No','Növ','Real en×hünd.','Tortda en×hünd.','Aşağıdan*'];
 p.poly(R(x,y,W,rh),'#1d3a2e');T.forEach((t,i)=>p.text(x+W*C[i]+1,y+rh*.7,t,7,{b:1,c:'#ffffff'}));
 ops.forEach((o,i)=>{const v=y+rh*(i+1.7);p.text(x+1,v,o.id,8,{b:1,c:RED});p.text(x+W*C[1]+1,v,o.t,8);p.text(x+W*C[2]+1,v,`${o.ap?'≈ ':''}${cm(o.W)} × ${cm(o.H)}`,8,{b:1});p.text(x+W*C[3]+1,v,`${ck(o.W)} × ${ck(o.H)}`,8);
  p.text(x+W*C[4]+1,v,isRoof(o)?'damda':cm(o.z0-base(o.w)),8);p.line(x,v+rh*.3,x+W,v+rh*.3,.1,GR)})}
const base=w=>Math.min(...w.out.map(q=>q[1]));
const foot='* Aşağıdan: vərəqdəki divarın ən alt nöqtəsindən açılışın altına qədər, sm.';
function sheets(){const S=[];
 S.push({t:'Baş plan və ümumi ölçülər',d:planSheet});
 const big=w=>w.ops.length>8||Math.max(...w.out.map(q=>q[0]))-Math.min(...w.out.map(q=>q[0]))>9.3;
 let half=null;for(const w of M.walls){const wd=Math.max(...w.out.map(q=>q[0]))-Math.min(...w.out.map(q=>q[0])),ht=Math.max(...w.out.map(q=>q[1]))-base(w);if(w.ops.length>8&&wd/ht<1.6){S.push({t:`${w.i}. ${w.name}`,w:[w],d:p=>{p.text(10,22,w.side,9,{c:GR});elev(p,w,8,22,172,176);tab(p,w.ops,176,30,111,6);p.text(10,200,foot,7.5,{c:GR})}})}else if(big(w)){S.push({t:`${w.i}. ${w.name}`,w:[w],d:p=>{p.text(10,22,w.side,9,{c:GR});elev(p,w,10,23,277,w.ops.length>8?112:125);const n=Math.ceil(w.ops.length/2),y=w.ops.length>8?139:152;if(w.ops.length>4){tab(p,w.ops.slice(0,n),10,y,136);tab(p,w.ops.slice(n),151,y,136)}else tab(p,w.ops,10,y,136);p.text(10,200,foot,7.5,{c:GR})}})}
  else if(half){half.w.push(w);half.t+=`; ${w.i}. ${w.name}`;half=null}else{half={t:`${w.i}. ${w.name}`,w:[w]};const h=half;h.d=p=>{h.w.forEach((w,i)=>{const x=10+i*141;p.text(x,22,`${w.i}. ${w.name}`,9.5,{b:1});p.text(x,26.5,w.side,8,{c:GR});elev(p,w,x,28,136,120);tab(p,w.ops,x,152,136)});if(h.w.length>1)p.line(148.5,20,148.5,196,.15,GR);p.text(10,200,foot,7.5,{c:GR})};h.tt='Divarların düz görünüşü';S.push(h)}}
 // 1:1
 const g={};for(const o of ALL){const k=[o.W.toFixed(2),o.H.toFixed(2),o.apex?1:0,o.nx||1,o.tr||0].join();(g[k]=g[k]||[]).push(o)}
 const it=Object.values(g).map(a=>({o:a[0],ids:a.map(q=>q.id),w:a[0].W*K()*10,h:a[0].H*K()*10})).sort((a,b)=>b.h-a.h);
 let cur=null,x,y,rh;const nw=()=>{cur={t:'Kəsim şablonu, tortun əsl ölçüsündə (1:1)',L:[]};const c=cur;c.d=p=>{p.text(10,21,'100% miqyasla çap edin. Yoxlama xətti düz 50 mm olmalıdır:',8.5);p.line(105,20,155,20,.5);p.line(105,18.6,105,21.4,.4);p.line(155,18.6,155,21.4,.4);
   for(const q of c.L){const{o}=q,bt=q.y+q.h,m=o.apex?q.y+q.h*(o.apex-o.z1)/(o.apex-o.z0):q.y;p.poly(o.apex?[[q.x,bt],[q.x+q.w,bt],[q.x+q.w,m],[q.x+q.w/2,q.y],[q.x,m]]:R(q.x,q.y,q.w,q.h),'#eef3f5',INK,.25);
    for(let i=1;i<(o.nx||1);i++)p.line(q.x+q.w*i/o.nx,bt,q.x+q.w*i/o.nx,o.apex?q.y+(m-q.y)*Math.abs(i/o.nx-.5)*2:q.y,.12,GR);if(o.tr)p.line(q.x,q.y+q.h*.17,q.x+q.w,q.y+q.h*.17,.12,GR);
    q.lb.forEach((l,i)=>p.text(q.x,bt+3.2+i*2.8,l,6.5,{b:i>0,c:i?RED:INK}))}};S.push(c);x=10;y=26;rh=0};nw();
 let skip=0;for(const q of it){const lb=[`${nf(q.w/10,1)}×${nf(q.h/10,1)} sm`];for(let i=0,l='';i<=q.ids.length;i++){if(i===q.ids.length||(l&&(l+' '+q.ids[i]).length>14)){lb.push(l);l=q.ids[i]||''}else l=l?l+' '+q.ids[i]:q.ids[i]}
  const cw=Math.max(q.w,17)+4,chh=q.h+4+lb.length*2.8+2;if(cw>277||chh>172){skip++;continue}if(x+cw>287){x=10;y+=rh;rh=0}if(y+chh>199)nw();Object.assign(q,{x,y,lb});cur.L.push(q);x+=cw;rh=Math.max(rh,chh)}
 if(skip){const c=cur,d=c.d;c.d=p=>{d(p);p.text(287,21,`${skip} iri element A4-ə sığmadığı üçün şablonda yoxdur, ölçüsü cədvəldədir.`,8,{a:'end'})}}
 return S}
function planSheet(p){const k=Math.min(168/LEN,160/DEP),t=q=>[14+(q[0]-X0)*k,30+(Y1-q[1])*k];
 for(const r of M.prisms.filter(r=>r.t==='floor'))p.poly(r.p.map(t),'#ecebe4',INK,.2);
 [...M.roofs].filter(r=>!r.g).sort((a,b)=>Math.max(...a.p.map(q=>q[2]))-Math.max(...b.p.map(q=>q[2]))).forEach(r=>p.poly(r.p.map(t),'#eccfc3',INK,.25));
 const used=[];for(const w of M.walls){const q=w.ops.reduce((s,o)=>s+(o.s0+o.s1)/2,0)/w.ops.length;let o=1.1,c;do{c=t([w.a[0]+w.u[0]*q+w.n[0]*o,w.a[1]+w.u[1]*q+w.n[1]*o]);o+=.7}while(used.some(v=>Math.hypot(v[0]-c[0],v[1]-c[1])<5.4)&&o<9);used.push(c);
  const b=t([w.a[0]+w.u[0]*q,w.a[1]+w.u[1]*q]);p.line(b[0],b[1],c[0],c[1],.35,RED);const h=[];for(let i=0;i<14;i++)h.push([c[0]+2.5*Math.cos(i*Math.PI/7),c[1]+2.5*Math.sin(i*Math.PI/7)]);p.poly(h,'#ffffff',RED,.35);p.text(c[0],c[1]+1.05,w.i,8,{a:'middle',b:1,c:RED})}
 const a=t([X0,Y1]),b=t([X1,Y0]);p.line(a[0],a[1]-5,b[0],a[1]-5,.2,GR);p.line(b[0]+5,a[1],b[0]+5,b[1],.2,GR);for(const v of[a[0],b[0]])p.line(v,a[1]-6.2,v,a[1]-3.8,.3,GR);for(const v of[a[1],b[1]])p.line(b[0]+3.8,v,b[0]+6.2,v,.3,GR);
 p.text((a[0]+b[0])/2,a[1]-6.2,`${nf(LEN,1)} m / tortda ${nf(cake,1)} sm`,9,{a:'middle',b:1});p.text(b[0]+9,(a[1]+b[1])/2,`${nf(DEP,1)} m / tortda ${ck(DEP)} sm`,9,{r:1,a:'middle',b:1});
 p.text(205,24,'Divar nömrələri',11,{b:1});let y=29.5,side='';for(const w of M.walls){if(w.side!==side){side=w.side;y+=1.2;p.text(205,y,side,8.5,{b:1,c:RED});y+=4}p.text(205,y,w.i,8,{b:1});p.text(211,y,w.name,8);y+=3.75}
 y+=2;p.text(205,y,`Ən yüksək nöqtə: ${HGT} m / tortda ${ck(HGT)} sm`,9,{b:1});p.text(205,y+4.5,'Pəncərə 1.6 = 1-ci divarın 6-cı elementi.',8);}
let SH=sheets(),cp=0;
const paint=(i,p)=>{SH[i].d(p);head(p,SH[i].tt||SH[i].t,i+1,SH.length)};
const svg=(i,f)=>{const p=new SvgP;paint(i,p);return p.out(f)};
function show(i){cp=(i+SH.length)%SH.length;$('sheet').innerHTML=svg(cp);$('pg').value=cp}
function lists(){SH=sheets();$('pg').innerHTML=SH.map((s,i)=>`<option value="${i}">${i+1}. ${esc(s.t.length>90?s.t.slice(0,88)+'…':s.t)}</option>`).join('');show(Math.min(cp,SH.length-1));
 $('scale').textContent=`Miqyas 1:${nf(100/K())}. Tort: ${nf(cake)} × ${ck(DEP)} sm, hündürlük ${ck(HGT)} sm`;rows()}
function rows(){const f=$('find').value.trim().toLocaleLowerCase('az');let h='';for(const w of M.walls){const wm=(w.name+' '+w.side).toLocaleLowerCase('az').includes(f);const L=w.ops.filter(o=>!f||wm||o.id.startsWith(f)||o.t.toLocaleLowerCase('az').includes(f));if(!L.length)continue;
  h+=`<tr class="w"><td colspan="4">${w.i}. ${esc(w.name)}</td></tr>`+L.map(o=>`<tr><td class="n"><button data-o="${o.id}">${o.id}</button></td><td>${o.t}${o.ap?`<br><small class="note">≈ ${o.ap}</small>`:''}</td><td class="n"><b>${o.ap?'≈ ':''}${cm(o.W)} × ${cm(o.H)} sm</b></td><td class="n">${ck(o.W)} × ${ck(o.H)} sm</td></tr>`).join('')}
 $('rows').innerHTML=h||'<tr><td colspan="4">Heç nə tapılmadı. Nömrə və ya “qapı”, “pəncərə” yazın.</td></tr>'}

/* ---------- yükləmə ---------- */
let dl=null;const inC=!!(window.claude&&window.claude.use);if(inC)window.claude.use('downloads').then(d=>dl=d).catch(()=>{});
const say=t=>$('msg').textContent=t;
async function save(name,blob){if(dl){try{await dl.save({filename:name,data:blob});say('Yükləndi: '+name);return true}catch(e){say('Yükləmə ləğv edildi. Yenidən basın.');return true}}
 if(!inC){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9e3);say('Yükləndi: '+name);return true}return false}
const FB=[];const fontB=n=>FB[n];const fontsReady=Promise.all(['regular','bold'].map((f,n)=>fetch(`/hotel/olculer/plex-${f}.ttf`).then(r=>{if(!r.ok)throw Error('şrift yüklənmədi');return r.arrayBuffer()}).then(b=>{FB[n]=btoa(Array.from(new Uint8Array(b),c=>String.fromCharCode(c)).join(''))})));fontsReady.catch(()=>{});
function makePdf(){const d=new jspdf.jsPDF({orientation:'landscape',unit:'mm',format:'a4',compress:true});[['normal',0],['bold',1]].forEach(([s,n])=>{d.addFileToVFS(s+'.ttf',fontB(n));d.addFont(s+'.ttf','Plex',s)});
 SH.forEach((_,i)=>{if(i)d.addPage();paint(i,new PdfP(d))});d.setProperties({title:'Otel tortu: qapı və pəncərə ölçüləri'});return d}
window.makePdf=makePdf;
function pngOf(i){return new Promise((ok,no)=>{const f=`<style>@font-face{font-family:Plex;font-weight:400;src:url(data:font/ttf;base64,${fontB(0)})}@font-face{font-family:Plex;font-weight:700;src:url(data:font/ttf;base64,${fontB(1)})}</style>`;
 const im=new Image;im.onload=()=>setTimeout(()=>{const c=document.createElement('canvas');c.width=3508;c.height=2480;c.getContext('2d').drawImage(im,0,0,3508,2480);c.toBlob(ok,'image/png')},120);im.onerror=no;im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg(i,f).replace('<svg ','<svg width="3508" height="2480" '))})}
async function asImg(b){const r=new FileReader;r.onload=()=>{const i=new Image;i.src=r.result;i.alt='Çap üçün şəkil';$('shots').replaceChildren(i)};r.readAsDataURL(b);say('Bu görünüşdə fayl yükləmək bağlıdır. Aşağıdakı şəklə uzun basın və ya sağ klik edib yadda saxlayın.')}
$('pdf').onclick=async e=>{const b=e.target;b.disabled=true;say('PDF hazırlanır…');await new Promise(r=>setTimeout(r,40));try{await fontsReady;const o=makePdf().output('blob');if(!await save('otel-tortu-olculer.pdf',o))asImg(await pngOf(cp))}catch(x){say('PDF hazırlanmadı: '+x.message)}b.disabled=false};
$('png').onclick=async()=>{say('Şəkil hazırlanır…');await fontsReady;const b=await pngOf(cp);await save(`otel-tortu-vereq-${cp+1}.png`,b)||asImg(b)};
$('pg').onchange=e=>show(+e.target.value);$('prev').onclick=()=>show(cp-1);$('next').onclick=()=>show(cp+1);$('find').oninput=rows;
$('cake').value=cake;$('cake').oninput=e=>{const v=+e.target.value;if(v>=20&&v<=400){cake=v;try{localStorage.setItem('cakeLen',v)}catch(x){}lists();if(cur)card(cur);relabel()}};

/* ---------- 3D ---------- */
let cur=null,relabel=()=>{},pick=()=>{};
function card(o){cur=o;const c=$('card');c.hidden=false;c.innerHTML=`<b>${o.id} ${o.t}</b><p>${esc(o.w.name)}</p><p class="sz">${o.ap?'≈ ':''}${cm(o.W)} × ${cm(o.H)} sm</p><p>Tortda ${ck(o.W)} × ${ck(o.H)} sm</p>${o.ap?`<p class="note">${o.ap}</p>`:''}<button id="tos">Çap vərəqində göstər</button> <button id="cls">Bağla</button>`;
 $('tos').onclick=()=>{show(SH.findIndex(s=>s.w&&s.w.includes(o.w)));$('sheet').scrollIntoView({block:'center'})};$('cls').onclick=()=>{c.hidden=true;cur=null;pick(null)}}
lists();
$('rows').onclick=e=>{const b=e.target.closest('[data-o]');if(!b)return;const o=ALL.find(q=>q.id===b.dataset.o);pick(o,true);$('stage').scrollIntoView({block:'start'})};
try{
const T=THREE,st=$('stage'),V=q=>new T.Vector3(q[0],q[1],q[2]);
const ren=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});ren.setPixelRatio(Math.min(devicePixelRatio,2));ren.outputEncoding=T.sRGBEncoding;st.prepend(ren.domElement);
ren.domElement.setAttribute('aria-label','Otelin 3D modeli');
const sc=new T.Scene;sc.background=new T.Color('#e6ede2').convertSRGBToLinear();
const cam=new T.PerspectiveCamera(38,1,.3,600);cam.up.set(0,0,1);
sc.add(new T.HemisphereLight(0xffffff,0xd8d2c6,.92));const sun=new T.DirectionalLight(0xfff4e6,.42);sun.position.set(-40,-50,70);sc.add(sun);const s2=new T.DirectionalLight(0xffffff,.22);s2.position.set(40,50,40);sc.add(s2);
let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
function tex(w,h,mw,mh,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(1/mw,1/mh);t.anisotropy=8;t.encoding=T.sRGBEncoding;return t}
const jit=(r,g,b,k)=>{const d=(rnd()-.5)*k;return`rgb(${r+d|0},${g+d*.8|0},${b+d*.7|0})`};
const brick=(r,g,b)=>tex(512,512,2.4,2.4,(x,w,h)=>{x.fillStyle=`rgb(${r-28},${g-14},${b-8})`;x.fillRect(0,0,w,h);const n=32,m=10;for(let j=0;j<n;j++)for(let i=-1;i<m;i++){x.fillStyle=jit(r,g,b,46);x.fillRect((i+(j%2)*.5)*w/m+1,j*h/n+1,w/m-1.6,h/n-1.6)}});
const stone=(r,g,b)=>tex(512,512,2.6,2.6,(x,w,h)=>{x.fillStyle=`rgb(${r-52},${g-50},${b-48})`;x.fillRect(0,0,w,h);for(let j=0;j<11;j++){let u=-rnd()*40;while(u<w){const q=38+rnd()*62;x.fillStyle=jit(r,g,b,34);x.fillRect(u+1.5,j*h/11+1.5,q-2.5,h/11-2.5);u+=q}}});
const tile=tex(512,512,2.6,2.6,(x,w,h)=>{for(let j=0;j<9;j++)for(let i=0;i<13;i++){const X=i*w/13,Y=j*h/9,q=(rnd()-.5)*22,gr=x.createLinearGradient(X,0,X+w/13,0);gr.addColorStop(0,`rgb(${160+q},${106+q},${82+q})`);gr.addColorStop(.45,`rgb(${220+q},${162+q},${134+q})`);gr.addColorStop(1,`rgb(${178+q},${120+q},${94+q})`);x.fillStyle=gr;x.fillRect(X,Y,w/13+1,h/9+1);x.fillStyle='rgba(80,34,22,.55)';x.fillRect(X,Y+h/9-4,w/13+1,4)}});
const L=(o)=>new T.MeshLambertMaterial(Object.assign({side:T.DoubleSide},o));const lin=m=>(m.color&&m.color.convertSRGBToLinear(),m);
const MT={brick:L({map:brick(202,144,116)}),brick2:L({map:brick(176,122,98)}),brick3:L({map:brick(208,138,102)}),stone:L({map:stone(206,204,190)}),stone2:L({color:'#d5d3c7'}),tile:L({map:tile}),wood:L({color:'#7a3220'}),carve:L({color:'#a5543c'}),white:L({color:'#e6e6e1'}),floor:L({color:'#dcdad2'}),metal:L({color:'#23292c'}),glass:new T.MeshPhongMaterial({color:'#33454f',specular:'#9fb8c4',shininess:70,side:T.DoubleSide}),sky:new T.MeshPhongMaterial({color:'#7f9fb0',specular:'#ffffff',shininess:60,side:T.DoubleSide}),door:L({color:'#6d7e88'}),frame:L({color:'#20272a'}),ac:L({color:'#eceeea'}),ground:L({color:'#c9ccc4'}),pave:L({color:'#8b8f90'}),grass:L({color:'#9dbb7d'}),bush:L({color:'#5f8450'}),cloth:L({color:'#f3efe2'}),green:L({color:'#1f5a37'}),ridge:L({color:'#c98a6d'})};
Object.values(MT).forEach(lin);const G={house:new T.Group,roof:new T.Group,env:new T.Group,lab:new T.Group};Object.values(G).forEach(g=>sc.add(g));G.lab.visible=false;
const LM=new T.LineBasicMaterial({color:'#0c0604',transparent:true,opacity:.75});
function mesh(pos,uv,idx,m,g,edge=1){const b=new T.BufferGeometry;b.setAttribute('position',new T.Float32BufferAttribute(pos,3));b.setAttribute('uv',new T.Float32BufferAttribute(uv,2));b.setIndex(idx);const n=b.toNonIndexed();n.computeVertexNormals();const o=new T.Mesh(n,MT[m]);g.add(o);if(edge)g.add(new T.LineSegments(new T.EdgesGeometry(n,20),LM));return o}
function prism(r,g=G.house){const p=r.p,b=r.b||p,n=p.length,P=[],U=[],I=[];let l=0;
 for(let i=0;i<n;i++){const j=(i+1)%n,d=Math.hypot(p[j][0]-p[i][0],p[j][1]-p[i][1]),k=P.length/3;P.push(b[i][0],b[i][1],r.z0,b[j][0],b[j][1],r.z0,p[j][0],p[j][1],r.z1,p[i][0],p[i][1],r.z1);U.push(l,r.z0,l+d,r.z0,l+d,r.z1,l,r.z1);I.push(k,k+1,k+2,k,k+2,k+3);l+=d}
 mesh(P,U,I,r.m,g);const v=p.map(q=>new T.Vector2(q[0],q[1])),f=T.ShapeUtils.triangulateShape(T.ShapeUtils.area(v)<0?v.slice().reverse():v,[]),vv=T.ShapeUtils.area(v)<0?v.slice().reverse():v;
 mesh(vv.flatMap(q=>[q.x,q.y,r.z1]),vv.flatMap(q=>[q.x,q.y]),f.flat(),r.t||(r.m.startsWith('brick')?'floor':r.m),g,0)}
function box(c,s,a,m,g){const o=new T.Mesh(new T.BoxGeometry(...s),MT[m]);o.position.set(...c);o.rotation.z=a;g.add(o);const e=new T.LineSegments(new T.EdgesGeometry(o.geometry),LM);e.position.copy(o.position);e.rotation.copy(o.rotation);g.add(e);return o}
function bar(a,b,w,m,g,h){a=V(a);b=V(b);const d=b.clone().sub(a),l=d.length();if(l<.02)return;const o=new T.Mesh(new T.BoxGeometry(w,h||w,l),MT[m]);o.position.copy(a).addScaledVector(d,.5);const z=d.normalize(),x=Math.abs(z.z)>.99?new T.Vector3(1,0,0):new T.Vector3().crossVectors(new T.Vector3(0,0,1),z).normalize(),y=new T.Vector3().crossVectors(z,x);o.setRotationFromMatrix(new T.Matrix4().makeBasis(x,y,z));g.add(o);return o}
M.prisms.forEach(r=>prism(r));M.boxes.forEach(b=>{box(b.c,b.s,b.a,b.m,G.house);if(b.m==='ac'){for(const e of[-.22,.22]){const f=new T.Mesh(new T.CylinderGeometry(.18,.18,.05,20),MT.metal);f.rotation.x=Math.PI/2;f.position.set(b.c[0]+Math.cos(b.a)*e,b.c[1]+Math.sin(b.a)*e,b.c[2]+b.s[2]/2+.02);G.house.add(f)}}});M.beams.forEach(b=>bar(b.a,b.b,b.w,b.m,G.house));
const glassR=ALL.filter(isRoof);
for(const r of M.roofs){const p=r.p.map(V);
 if(r.g){const P=[],U=[],o=p[0],u=p[p.length-1].clone().sub(o).normalize();p.forEach(q=>{P.push(q.x,q.y,q.z);U.push(q.clone().sub(o).dot(u),q.z)});mesh(P,U,[0,1,2,0,2,3,0,3,4],r.m||'brick',G.house);
  if(!r.w){const A=p[1],B=p[3],C=p[2],W=B.clone().sub(A),nn=new T.Vector3(W.y,-W.x,0).normalize(),b3=M.roofs.filter(q=>q.k&&q.n===r.n).flatMap(q=>q.p);const ce=b3.reduce((s,q)=>s.add(V(q)),new T.Vector3).multiplyScalar(1/b3.length);if(nn.dot(A.clone().sub(ce))<0)nn.negate();const f=(t,z)=>{const q=A.clone().addScaledVector(W,t).addScaledVector(nn,.05);if(z!=null)q.z=z;return q.toArray()},zt=t=>A.z+(C.z-A.z)*(1-Math.abs(t-.5)*2);
   const tower=r.n==='Qüllə',zb=A.z+(tower?.0:.05);if(tower){bar(f(0,zb),f(.26,zb),.14,'wood',G.house);bar(f(.74,zb),f(1,zb),.14,'wood',G.house);bar(f(.26,zb),f(.5,zb+.72),.14,'wood',G.house);bar(f(.5,zb+.72),f(.74,zb),.14,'wood',G.house);bar(f(.5,zb+.72),f(.5,zt(.5)),.13,'wood',G.house);for(const t of[.3,.7])bar(f(t,zb+.1),f(t,zt(t)),.12,'wood',G.house)}
   else{bar(f(0.02,zb),f(.98,zb),.15,'wood',G.house);for(const t of[.28,.42,.58,.72])bar(f(t,zb),f(t,zt(t)-.05),.12,'wood',G.house);bar(f(.42,zb+(C.z-zb)*.5),f(.58,zb+(C.z-zb)*.5),.1,'wood',G.house)}}
  continue}
 const u=p[1].clone().sub(p[0]).normalize();let N=new T.Vector3;for(let i=2;i<p.length;i++)N.add(new T.Vector3().crossVectors(p[1].clone().sub(p[0]),p[i].clone().sub(p[0])));N.normalize();if(N.z<0)N.negate();const v=new T.Vector3().crossVectors(N,u);if(v.z<0)v.negate();
 let q=p.map(a=>{const d=a.clone().sub(p[0]);return[d.dot(u),d.dot(v)]});const e=p[0].distanceTo(p[1]),cut=[];
 for(const o of glassR){const g=o.poly3.map(V),d=g.map(a=>a.clone().sub(p[0]));if(Math.abs(d[0].dot(N))<.06&&Math.abs(d[2].dot(N))<.06){const a=d.map(h=>h.dot(u)),b=d.map(h=>h.dot(v)),a0=Math.min(...a),a1=Math.max(...a);if(a0>-.05&&a1<e+.05&&Math.min(...b)>0&&Math.min(...b)<1)cut.push([Math.max(a0-.05,.02),Math.min(a1+.05,e-.02),Math.max(...b)+.06])}}
 cut.sort((a,b)=>a[0]-b[0]);q.splice(1,0,...cut.flatMap(c=>[[c[0],0],[c[0],c[2]],[c[1],c[2]],[c[1],0]]));
 const vv=q.map(a=>new T.Vector2(...a)),rv=T.ShapeUtils.area(vv)<0?vv.reverse():vv,fc=T.ShapeUtils.triangulateShape(rv,[]).flat(),P=[],U=[],P2=[];rv.forEach(a=>{const w=p[0].clone().addScaledVector(u,a.x).addScaledVector(v,a.y);P.push(...w.toArray());U.push(a.x,a.y);P2.push(...w.addScaledVector(N,-.12).toArray())});
 const rm=mesh(P,U,fc,'tile',G.roof);mesh(P2,U,fc,'wood',G.roof,0);
 // kənarlar
 let last=0;const ev=[p[0].clone(),...cut.flatMap(c=>[p[0].clone().addScaledVector(u,c[0]),p[0].clone().addScaledVector(u,c[1])]),p[1].clone()];for(let i=0;i<ev.length;i+=2)bar(ev[i].addScaledVector(N,-.07).toArray(),ev[i+1].addScaledVector(N,-.07).toArray(),.13,'metal',G.roof);
 for(const c of cut){const F=(a,b)=>p[0].clone().addScaledVector(u,a).addScaledVector(v,b).addScaledVector(N,-.03).toArray();bar(F(c[0],0),F(c[0],c[2]),.12,'frame',G.roof);bar(F(c[1],0),F(c[1],c[2]),.12,'frame',G.roof);bar(F(c[0],c[2]),F(c[1],c[2]),.12,'frame',G.roof)}
 for(let i=1;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],rk=r.k&&i!==2&&r.sk!==i&&p.length===4;const lo=rk?-.08:0;bar(a.clone().addScaledVector(N,lo).toArray(),b.clone().addScaledVector(N,lo).toArray(),rk?.14:.13,rk?'wood':'ridge',G.roof,rk?.26:.1)}}
const hit=[];
function wallPt(w,s,z,o){return[w.a[0]+w.u[0]*s+w.n[0]*o,w.a[1]+w.u[1]*s+w.n[1]*o,z]}
for(const o of ALL){const w=o.w,g=new T.Group,off=(o.o||0)+.03;G[isRoof(o)?'roof':'house'].add(g);let c,nn;
 if(isRoof(o)){const q=o.poly3.map(V);nn=new T.Vector3().crossVectors(q[1].clone().sub(q[0]),q[3].clone().sub(q[0])).normalize();if(nn.z<0)nn.negate();q.forEach(a=>a.addScaledVector(nn,.0));const P=q.flatMap(a=>a.toArray()),m=mesh(P,[0,0,1,0,1,1,0,1],[0,1,2,0,2,3],'sky',g,0);m.userData.o=o;hit.push(m);
  const at=(s,t)=>q[0].clone().addScaledVector(q[1].clone().sub(q[0]),s).addScaledVector(q[3].clone().sub(q[0]),t).toArray();for(let i=0;i<=o.nx;i++)bar(at(i/o.nx,0),at(i/o.nx,1),.07,'frame',g);bar(at(0,0),at(1,0),.09,'frame',g);bar(at(0,1),at(1,1),.09,'frame',g);c=q.reduce((s,a)=>s.add(a),new T.Vector3).multiplyScalar(.25)}
 else{const p=opPoly(o),f=(s,z,e=0)=>wallPt(w,s,z,off+e);nn=new T.Vector3(w.n[0],w.n[1],0);const P=p.flatMap(q=>f(q[0],q[1])),I=[];for(let i=1;i<p.length-1;i++)I.push(0,i,i+1);const m=mesh(P,p.flat(),I,o.solid?'door':'glass',g,0);m.userData.o=o;hit.push(m);
  p.forEach((q,i)=>{const r=p[(i+1)%p.length];bar(f(...q,.02),f(...r,.02),.1,'frame',g)});const zt=s=>o.apex?o.z1+(o.apex-o.z1)*(1-Math.abs((s-o.s0)/(o.s1-o.s0)-.5)*2):o.z1;
  for(let i=1;i<(o.nx||1);i++){const s=o.s0+(o.s1-o.s0)*i/o.nx;bar(f(s,o.z0,.02),f(s,zt(s),.02),.08,'frame',g)}
  const zT=o.z1-(o.z1-o.z0)*.17;if(o.tr)bar(f(o.s0,zT,.02),f(o.s1,zT,.02),.07,'frame',g);
  if(o.gr){const n=o.gr,h=(o.tr?zT:o.z1);for(let i=1;i<n;i++){const z=o.z0+(h-o.z0)*i/n;bar(f(o.s0,z,.01),f(o.s1,z,.01),.025,'frame',g)}const k=(o.nx||1);for(let i=0;i<k;i++){const s=o.s0+(o.s1-o.s0)*(i+.5)/k;bar(f(s,o.z0,.01),f(s,o.z1,.01),.025,'frame',g)}}
  if(!o.poly3&&!o.apex&&o.t!=='Vitraj'&&!o.rail2)bar(f(o.s0-.06,o.z1+.09,.0),f(o.s1+.06,o.z1+.09,.0),.09,'wood',g);
  if(o.t==='Pəncərə'&&!o.apex)bar(f(o.s0-.05,o.z0-.06,.03),f(o.s1+.05,o.z0-.06,.03),.08,'white',g);
  if(o.rail||o.rail2){const e=o.rail?.13:0,d=o.rail?.2:.05,z1=o.z0+.95;const a=f(o.s0-e,z1,d),b=f(o.s1+e,z1,d);bar(a,b,.05,'metal',g);bar(f(o.s0-e,o.z0+.05,d),f(o.s1+e,o.z0+.05,d),.05,'metal',g);const n=Math.round((o.s1-o.s0+2*e)/.12);for(let i=0;i<=n;i++){const s=o.s0-e+(o.s1-o.s0+2*e)*i/n;bar(f(s,o.z0,d),f(s,z1,d),.022,'metal',g)}if(e)for(const s of[o.s0-e,o.s1+e])bar(f(s,z1,0),f(s,z1,d),.04,'metal',g)}
  c=V(f((o.s0+o.s1)/2,(o.z0+(o.apex||o.z1))/2))}
 o.c=c;o.nn=nn}
for(const r of M.rails)for(let i=0;i<r.p.length-1;i++){const a=r.p[i],b=r.p[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(l/.16)),q=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];bar([...a,r.z+r.h],[...b,r.z+r.h],.07,'metal',G.house);bar([...a,r.z+.08],[...b,r.z+.08],.05,'metal',G.house);for(let k=0;k<=n;k++)bar([...q(k/n),r.z],[...q(k/n),r.z+r.h],k%9===0||k===n?.07:.025,'metal',G.house)}
M.stair.p.forEach((q,i,a)=>i&&bar(a[i-1],q,.2,'white',G.house,.12));
// həyət
{const E=G.env,c=[(X0+X1)/2,(Y0+Y1)/2],disc=(x,y,r,z,m,h=.04,n=64,r2)=>{const o=new T.Mesh(new T.CylinderGeometry(r2||r,r,h,n),MT[m]);o.rotation.x=Math.PI/2;o.position.set(x,y,z);E.add(o);return o};
 disc(c[0],c[1],33,-.1,'ground',.18,96);for(const u of M.ground.up)prism({p:u,z0:-.05,z1:3.08,m:'stone2',t:'ground'},E);
 const r=M.ground.ramp;mesh([...r.a,2.6,...r.b,0.02,...r.c,.02,...r.d,3.05,...r.a,0,...r.d,0],[0,0,1,0,1,1,0,1,0,0,0,0],[0,1,2,0,2,3,3,2,5,0,4,1],'ground',E);
 const p=M.plaza;disc(p[0],p[1],6.3,.02,'pave');disc(p[0],p[1],4.1,.05,'grass');disc(p[0],p[1],3.1,.08,'pave');disc(p[0],p[1],1.15,.35,'white',.6);disc(p[0],p[1],.62,.67,'carve',.04);
 const ang=Math.atan2(M.walls[11].n[1],M.walls[11].n[0]);const ring=(R1,R2,h,a,b,m)=>{const s=new T.Shape;s.absarc(0,0,R2,a,b,false);s.absarc(0,0,R1,b,a,true);const o=new T.Mesh(new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:false,curveSegments:40}),MT[m]);o.position.set(p[0],p[1],0);E.add(o)};
 ring(2.75,3.3,.75,ang-1.75,ang+1.75,'white');ring(7.0,7.35,.7,ang-1.5,ang+1.6,'white');
 const bush=(x,y,z,s)=>{const o=new T.Mesh(new T.IcosahedronGeometry(s,1),MT.bush);o.position.set(x,y,z+s*.7);E.add(o)};for(let i=0;i<7;i++){const a=ang-1.7+i*.57;bush(p[0]+3.75*Math.cos(a),p[1]+3.75*Math.sin(a),0,.38)}
 for(const u of M.umb){bar([...u,3.08],[...u,5.35],.07,'metal',E);const o=new T.Mesh(new T.ConeGeometry(1.55,.6,8),MT.cloth);o.rotation.x=Math.PI/2;o.position.set(...u,5.2);E.add(o);const l=new T.LineSegments(new T.EdgesGeometry(o.geometry),LM);l.position.copy(o.position);l.rotation.copy(o.rotation);E.add(l);const t=new T.Mesh(new T.CylinderGeometry(.45,.45,.06,20),MT.carve);t.rotation.x=Math.PI/2;t.position.set(...u,3.85);E.add(t);for(let i=0;i<4;i++)box([u[0]+.8*Math.cos(i*1.57+.6),u[1]+.8*Math.sin(i*1.57+.6),3.33],[.38,.38,.5],i*1.57+.6,'metal',E)}}
// etiketlər
relabel=()=>{G.lab.clear();if(!$('lab').checked)return;for(const o of ALL){const c=document.createElement('canvas');c.width=300;c.height=108;const x=c.getContext('2d');x.fillStyle='#fffffff0';x.fillRect(0,0,300,108);x.strokeStyle='#a93b22';x.lineWidth=5;x.strokeRect(2,2,296,104);x.textAlign='center';x.fillStyle='#a93b22';x.font='700 44px Plex';x.fillText(o.id,150,45);x.fillStyle='#17231d';x.font='700 44px Plex';x.fillText(`${cm(o.W)}×${cm(o.H)}`,150,93);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;const s=new T.Sprite(new T.SpriteMaterial({map:t}));s.scale.set(1.12,.4,1);s.position.copy(o.c).addScaledVector(o.nn,.42);s.userData.o=o;G.lab.add(s)}};
const oc=new T.OrbitControls(cam,ren.domElement);oc.enableDamping=true;oc.dampingFactor=.12;oc.minDistance=2;oc.maxDistance=130;oc.maxPolarAngle=1.54;oc.screenSpacePanning=true;
const mid=new T.Vector3((X0+X1)/2,(Y0+Y1)/2,5);let fly=null;
const VW=[['Bütöv bina',[-.95,-.55,.72],70],['Terras tərəfi',[-1,-.18,.45],62],['Giriş tərəfi',[.32,-1,.5],62],['Arxa tərəf',[.42,1,.5],64],['Üçbucaq damlar',[-.2,-.6,1.1],52],['Yuxarıdan',[-.001,-.02,1],78]];
function go(d,r,t=mid){const D=new T.Vector3(...d).normalize(),k=Math.max(1,1.35/cam.aspect);fly={p:t.clone().addScaledVector(D,r*k),t:t.clone(),n:0,p0:cam.position.clone(),t0:oc.target.clone()};if(matchMedia('(prefers-reduced-motion:reduce)').matches)fly.n=1}
$('views').innerHTML=VW.map((v,i)=>`<button data-v="${i}">${v[0]}</button>`).join('');$('views').onclick=e=>{const b=e.target.closest('button');if(b){const v=VW[+b.dataset.v];go(v[1],v[2])}};
const sel=new T.Group;sc.add(sel);
pick=(o,f)=>{sel.clear();if(!o)return;card(o);const q=isRoof(o)?o.poly3:opPoly(o).map(a=>wallPt(o.w,a[0],a[1],(o.o||0)+.08));q.forEach((a,i)=>bar(a,q[(i+1)%q.length],.12,'selm',sel));if(f){const d=o.nn.clone();d.z=Math.max(d.z,.32);go(d.toArray(),9,o.c)}};
MT.selm=lin(new T.MeshBasicMaterial({color:'#ffb000'}));
const rc=new T.Raycaster;let dn=null;ren.domElement.addEventListener('pointerdown',e=>{dn=[e.clientX,e.clientY];fly=null});ren.domElement.addEventListener('wheel',()=>fly=null,{passive:true});ren.domElement.addEventListener('pointerup',e=>{if(!dn||Math.hypot(e.clientX-dn[0],e.clientY-dn[1])>6)return;const b=ren.domElement.getBoundingClientRect();rc.setFromCamera(new T.Vector2((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2),cam);const L=[];[G.house,G.lab].forEach(g=>g.visible&&g.traverse(m=>(m.isMesh||m.isSprite)&&L.push(m)));if(G.roof.visible)G.roof.traverse(m=>m.isMesh&&L.push(m));const h=rc.intersectObjects(L);if(!h.length)return;let o=h[0].object.userData.o;if(!o)o=(h.find(k=>k.object.userData.o&&k.distance-h[0].distance<.3)||{object:{userData:{}}}).object.userData.o;if(o)pick(o)});
$('lab').onchange=()=>{relabel();G.lab.visible=$('lab').checked};$('roof').onchange=e=>G.roof.visible=e.target.checked;$('env').onchange=e=>G.env.visible=e.target.checked;
const cl=lin(new T.MeshLambertMaterial({color:'#e9e3d6',side:T.DoubleSide}));$('plain').onchange=e=>sc.traverse(m=>{if(!m.isMesh||m.parent===sel)return;if(e.target.checked){m.userData.m=m.material;m.material=cl}else if(m.userData.m)m.material=m.userData.m});
$('shot').onclick=()=>{ren.render(sc,cam);ren.domElement.toBlob(async b=>{await save('otel-3d-gorunus.png',b)||asImg(b)},'image/png')};
let test=0;function size(){const w=st.clientWidth,h=st.clientHeight;ren.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix()}const ro=new ResizeObserver(()=>test||size());ro.observe(st);size();
cam.position.set(-70,-45,55);oc.target.copy(mid);go(VW[0][1],VW[0][2]);fly.n=1;
function tick(){requestAnimationFrame(tick);if(test)return;if(fly){fly.n=Math.min(1,fly.n+.035);const e=1-(1-fly.n)**3;cam.position.lerpVectors(fly.p0,fly.p,e);oc.target.lerpVectors(fly.t0,fly.t,e);if(fly.n>=1)fly=null}oc.update();ren.render(sc,cam)}tick();
window.photo=(i,W,H,k=2)=>{test=1;const c=M.cams[i];ren.setPixelRatio(1);ren.setSize(W*k,H*k);const[y,p,r]=c.slice(3,6),f=c[6],n=.5,cp=Math.cos,S=Math.sin,fw=new T.Vector3(cp(p)*cp(y),cp(p)*S(y),S(p)),rt=new T.Vector3(S(y),-cp(y),0),up=new T.Vector3().crossVectors(rt,fw),R2=rt.clone().multiplyScalar(cp(r)).addScaledVector(up,S(r)),U2=rt.clone().multiplyScalar(-S(r)).addScaledVector(up,cp(r));
 const q=new T.PerspectiveCamera;q.matrixAutoUpdate=false;q.matrix.makeBasis(R2,U2,fw.negate());q.matrix.setPosition(c[0]*M.SC,c[1]*M.SC,(c[2]-M.ZO)*M.SC);q.updateMatrixWorld(true);q.projectionMatrix.makePerspective(-c[7]/f*n,(W-c[7])/f*n,c[8]/f*n,-(H-c[8])/f*n,n,500);q.projectionMatrixInverse.copy(q.projectionMatrix).invert();ren.render(sc,q);return ren.domElement.toDataURL('image/png')};
$('load').remove();
}catch(e){console.error(e);const l=$('load');if(l)l.textContent='3D model bu cihazda açılmadı. Ölçülü vərəqlər və cədvəl aşağıda işləyir.'}
}
