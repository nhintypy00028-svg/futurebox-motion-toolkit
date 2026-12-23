"use strict";
const $=s=>document.querySelector(s), c=$('canvas'), ctx=c.getContext('2d'), tau=Math.PI*2;
const tools=['SVG Motion','Logo Rotation','Kinetic Type','Image Carousel','Photo Globe'];
const icons=['M3 18Q4 2 21 6M1 18h4v4H1zM18 3h4v5h-4z','M20 10A8 8 0 1 0 19 17M20 4v6h-6','M3 8V4H21V8M12 4V21M7 21H17','M6 4H18V20H6ZM2 7V17M22 7V17','M2 12a10 10 0 1 0 20 0a10 10 0 1 0 -20 0M2 12H22M12 2Q1 12 12 22Q23 12 12 2'];
const modes=[['Xoay','Nhịp thở','Lượn sóng'],['Cùng chiều','Đối chiều','Lần lượt'],['Sóng','Nhịp chữ','Bậc thang'],['Trượt','Xếp thẻ','Hòa ảnh'],['Xoay phải','Xoay trái','Quỹ đạo']];
let tool=0,phase=0,playing=!matchMedia('(prefers-reduced-motion: reduce)').matches,art=[],samples=[],yaw=0,tilt=0,drag,generation=0,record=null;
const note=t=>$('#status').textContent=t;
tools.forEach((name,i)=>{
 let b=document.createElement('button');
 b.innerHTML='<svg viewBox="0 0 24 24"><path d="'+icons[i]+'"/></svg>'+name;
 b.onclick=()=>init(i);$('nav').append(b);
});
function init(i){
 tool=i;phase=yaw=tilt=0;art=[];generation++;note('');
 $('h1').textContent=tools[i];
 document.querySelectorAll('nav button').forEach((b,k)=>b.classList.toggle('active',i===k));
 $('#inputs').innerHTML=(i===2?'<label>Nội dung<input type="text" maxlength="50" value="Futurebox" id="words"></label>':
 '<button id="upload">↑　'+(i<2?'Tải SVG lên':'Chọn ảnh')+'</button><input hidden type="file" '+(i<2?'accept=".svg"':'multiple accept="image/png,image/jpeg,image/webp"')+'><p id="info">'+['SVG tĩnh có viewBox','Tách nhóm ở cấp đầu của SVG','','Chọn 2–60 ảnh JPG, PNG, WebP','Chọn 1–60 ảnh · Kéo để xoay'][i]+'</p>')+
 '<label>Chuyển động<select id="mode">'+modes[i].map(m=>'<option>'+m+'</option>').join('')+'</select></label>';
 if(i!==2){$('#upload').onclick=()=>$('[type=file]').click();$('[type=file]').onchange=e=>loadFiles([...e.target.files]);}
 $('#ink').hidden=i>2;c.style.cursor=i===4?'grab':'default';
 $('#seconds').value=i===4?12:6;$('#scale').value=100;$('#bg').value='#090b0e';$('#fg').value='#bcff67';
}
$('#reset').onclick=()=>init(tool);
$('#help').onclick=()=>$('dialog').showModal();
$('#format').onchange=e=>{let i=e.target.selectedIndex;c.width=i?1080:1920;c.height=i===2?1920:1080;$('.stage').style.aspectRatio=i===2?'9/12':i?'1':'16/9';};
$('#play').onclick=()=>playing=!playing;
$('#back').onclick=()=>phase=0;
$('#time').oninput=e=>{playing=false;phase=e.target.value/1000};
c.onpointerdown=e=>{if(tool===4){drag=[e.clientX,e.clientY,yaw,tilt];c.setPointerCapture(e.pointerId)}};
c.onpointermove=e=>{if(drag){yaw=drag[2]+(e.clientX-drag[0])*.01;tilt=drag[3]+(e.clientY-drag[1])*.01}};
c.onlostpointercapture=()=>drag=null;

// Read static vector geometry as an image, never insert imported SVG into the page.
async function decode(blob){
 const img=new Image(),url=URL.createObjectURL(blob);
 try{img.src=url;await img.decode();return img}finally{URL.revokeObjectURL(url)}
}
async function vector(file){
 const root=new DOMParser().parseFromString(await file.text(),'image/svg+xml').documentElement;
 if(root.localName!=='svg'||!root.viewBox||!root.viewBox.baseVal.width||!root.viewBox.baseVal.height||root.querySelector('script,foreignObject,animate,animateTransform,set,animateMotion'))throw Error('Cần SVG tĩnh có viewBox hợp lệ.');
 const nodes=[...root.children].filter(n=>/^(g|path|rect|circle|polygon|polyline|line|ellipse|use|text)$/.test(n.localName));
 const parts=tool===1?nodes.length:1;
 if(!parts||parts>48)throw Error('Hãy nhóm SVG thành 1–48 phần ở cấp đầu.');
 const box=root.viewBox.baseVal,r=box.width/box.height;
 const w=Math.max(1,Math.round(Math.min(1200,1200*r))),h=Math.max(1,Math.round(Math.min(1200,1200/r)));
 root.setAttribute('width',w);root.setAttribute('height',h);
 const out=[],tmp=document.createElement('canvas');tmp.width=w;tmp.height=h;
 const g=tmp.getContext('2d',{willReadFrequently:true});
 for(let j=0;j<parts;j++){
  nodes.forEach((n,k)=>{if(parts>1)n.style.setProperty('display',j===k?'inline':'none','important')});
  let img=await decode(new Blob([new XMLSerializer().serializeToString(root)],{type:'image/svg+xml'}));
  g.clearRect(0,0,w,h);g.drawImage(img,0,0,w,h);
  let data=g.getImageData(0,0,w,h).data,l=w,t=h,b=-1,right=-1;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(data[(y*w+x)*4+3]>10){l=Math.min(l,x);right=Math.max(right,x);t=Math.min(t,y);b=Math.max(b,y)}
  if(right>=0)out.push({img,w,h,x:(l+right+1)/2,y:(t+b+1)/2});
 }
 if(!out.length)throw Error('SVG không có hình hiển thị.');
 return out;
}
async function loadFiles(files){
 if(!files.length)return;
 const id=++generation;note('Đang đọc…');
 try{
 let result=[];
 if(tool<2)result=await vector(files[0]);
 else{
 if(files.length>60||files.length<(tool===3?2:1))throw Error('Vui lòng kiểm tra số lượng ảnh.');
 for(const file of files){
 if(!['image/jpeg','image/png','image/webp'].includes(file.type))throw Error('Chỉ dùng JPG, PNG hoặc WebP.');
 const im=await decode(file),s=Math.min(1,1200/Math.max(im.width,im.height)),a=document.createElement('canvas');
 a.width=Math.max(1,im.width*s);a.height=Math.max(1,im.height*s);a.getContext('2d').drawImage(im,0,0,a.width,a.height);result.push(a);
 }}
 if(id!==generation)return;
 art=result;phase=0;$('#ink').hidden=true;
 $('#info').textContent=tool===0?files[0].name:tool===1?art.length+' phần · '+(art.length===1?'Tách nhóm để xoay riêng':'Tâm theo khung bao'):art.length+' ảnh';
 note('');
 }catch(e){if(id===generation)note(e.message)}
}
function local(fn){ctx.save();fn();ctx.restore()}
function motion(a,m){
 const spin=m===0?a:m===1?0:.28*Math.sin(a);
 ctx.rotate(spin);const s=m===1?1+.14*Math.sin(a):1;ctx.scale(s,s);
 if(art.length){
 const p=art[0],k=710/Math.max(p.w,p.h);
 ctx.translate(0,m===2?90*Math.sin(a):0);ctx.drawImage(p.img,-p.w*k/2,-p.h*k/2,p.w*k,p.h*k);return;
 }
 // Parametric ribbon constructed from closed ellipses
 for(let i=0;i<144;i++){
 const u=tau*i/144,v=u*3+a*2,R=267+52*Math.sin(v);
 ctx.beginPath();ctx.ellipse(R*Math.cos(u),R*Math.sin(u),128+26*Math.cos(v),72+42*Math.sin(v),u+v/2,0,tau);
 ctx.globalAlpha=.72+.27*Math.cos(v);ctx.lineWidth=2;ctx.stroke();
 }
}
function logo(a,m){
 const n=art.length||4;
 for(let j=0;j<n;j++)local(()=>{
 const angle=m===2?tau*Math.min(1,Math.max(0,a/tau*n-j)):m===1&&j%2?-a:a;
 if(art.length){
 const {img,w,h,x,y}=art[j],k=690/Math.max(w,h);
 ctx.translate((x-w/2)*k,(y-h/2)*k);ctx.rotate(angle);ctx.drawImage(img,-x*k,-y*k,w*k,h*k);
 }else{
 ctx.translate(j%2?180:-180,j<2?-180:180);ctx.rotate(angle+Math.PI/4);
 for(let l=-5;l<=5;l++){let h=Math.sqrt(168**2-(l*28)**2);ctx.fillRect(l*28-8,-h,16,2*h)}
 }
 });
}
function type(a,m){
 const letters=Array.from($('#words').value.normalize('NFC')||' ');
 ctx.font='bold 300px Arial';ctx.textBaseline='middle';
 const widths=letters.map(l=>ctx.measureText(l).width),sum=widths.reduce((x,y)=>x+y,0),k=Math.min(1.6,c.width/c.height<1?900/sum:Math.min(1550,c.width/c.height*960)/sum);
 ctx.scale(k,k);let x=-sum/2;
 letters.forEach((l,i)=>{const f=Math.sin(a-i*.55);local(()=>{ctx.translate(x+widths[i]/2,m===0?80*f:m===2?100*Math.tanh(4*f):0);if(m===1)ctx.scale(1,1+.5*f);ctx.fillText(l,-widths[i]/2,0)});x+=widths[i]});
}
// Built-in poster series, drawn locally
for(let i=0;i<8;i++){
 const p=document.createElement('canvas');p.width=640;p.height=800;
 const g=p.getContext('2d');g.fillStyle=['#c1ff69','#f65527','#bbb4ff','#2782fc','#fff2ce','#ff98ca','#4bdfcd','#ffbb26'][i];g.fillRect(0,0,640,800);
 g.fillStyle=g.strokeStyle=i===3?'#fff':'#101113';g.font='bold 72px Arial';g.fillText(['Orbit','Flux','Shift','Wave','Pulse','Loop','Fold','Phase'][i],36,95);
 g.font='24px monospace';g.fillText('FUTUREBOX                  0'+(i+1),36,755);
 g.translate(320,420);g.lineWidth=5;
 for(let j=0;j<36;j++){g.rotate(Math.PI/36);g.beginPath();g.ellipse(0,0,260,30+i*18,Math.sin(j*.17)*i*.08,0,tau);g.stroke()}
 samples.push(p);
}
function card(im,w){
 const h=w*1.25,k=Math.max(w/im.width,h/im.height);
 ctx.beginPath();ctx.roundRect(-w/2,-h/2,w,h,w*.025);ctx.clip();
 ctx.drawImage(im,-im.width*k/2,-im.height*k/2,im.width*k,im.height*k);
}
function carousel(m){
 const pics=art.length?art:samples,n=pics.length,pos=phase*n,idx=Math.floor(pos),f=pos-idx,u=f*f*(3-2*f);
 if(m===2){for(let i=0;i<2;i++)local(()=>{ctx.globalAlpha=i?u:1;card(pics[(idx+i)%n],660)});return}
 const order=[-2,-1,0,1,2,3].sort((x,y)=>Math.abs(y-u)-Math.abs(x-u));
 for(const j of order)local(()=>{
 const d=j-u,q=Math.abs(d),s=1-.22*Math.min(1,q);
 ctx.translate(d*(m?355:650),m?60*q:0);ctx.rotate(m?d*.22:0);ctx.scale(s,s);ctx.globalAlpha=Math.max(0,1-q*.42);card(pics[(idx+j+n*2)%n],600);
 });
}
function globe(a,m){
 const pics=art.length?art:samples,points=[],b=tilt+(m===2?.55*Math.sin(a):.15);
 for(let j=0;j<96;j++){
 const y=1-(j+.5)/48,r=Math.sqrt(1-y*y),t=j*2.39996323+yaw+(m===1?-a:a),z=r*Math.cos(t);
 points.push([r*Math.sin(t),y*Math.cos(b)-z*Math.sin(b),z*Math.cos(b)+y*Math.sin(b),j]);
 }
 points.sort((p,q)=>p[2]-q[2]).forEach(([x,y,z,j])=>local(()=>{
 const k=1/(1-z*.18);ctx.translate(x*428*k,y*428*k);ctx.globalAlpha=.56+.44*z;card(pics[j%pics.length],112*k);
 }));
}
function draw(){
 const a=phase*tau,m=$('#mode').selectedIndex;
 ctx.fillStyle=$('#bg').value;ctx.fillRect(0,0,c.width,c.height);
 local(()=>{
 ctx.translate(c.width/2,c.height/2);const s=Math.min(c.width,c.height)/1080*$('#scale').value/100;
 ctx.scale(s,s);ctx.strokeStyle=ctx.fillStyle=$('#fg').value;
 [motion,logo,type,()=>carousel(m),globe][tool](a,m);
 });
 $('#duration').textContent=$('#seconds').value+' s';$('#percent').textContent=$('#scale').value+'%';
 $('#time').value=phase*1000;$('output').textContent=(phase*$('#seconds').value).toFixed(2)+' / '+$('#seconds').value+'s';
 $('#play').textContent=playing?'Ⅱ':'▶';
}
function save(blob,ext){
 const link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download='Futurebox-'+tools[tool].replaceAll(' ','-')+'.'+ext;link.click();setTimeout(()=>URL.revokeObjectURL(link.href),60000);
}
$('#png').onclick=()=>c.toBlob(b=>save(b,'png'));
function unlock(){
 record?.stream.getTracks().forEach(t=>t.stop());record=null;$('main').inert=false;$('#help').disabled=false;
}
$('#video').onclick=()=>{
 try{
 const mime=['video/mp4;codecs=avc1.420028','video/webm;codecs=vp9','video/webm'].find(x=>MediaRecorder.isTypeSupported(x));
 if(!mime)throw Error();
 phase=0;playing=true;draw();
 const stream=c.captureStream(30),rec=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:10000000}),chunks=[];
 rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
 rec.onstop=()=>{if(!record)return;unlock();if(chunks.length){save(new Blob(chunks,{type:mime}),mime.includes('mp4')?'mp4':'webm');note('Đã xuất video.')}else note('Không ghi được video.')};
 rec.onerror=()=>{unlock();note('Lỗi ghi video. Thử Chrome hoặc Edge.')};
 record={rec,stream,start:performance.now()};$('main').inert=true;$('#help').disabled=true;rec.start();
 }catch{unlock();note('Chưa thể ghi video. Thử Chrome hoặc Edge trên máy tính.')}
};
let prev=performance.now();
function frame(now){
 const d=1000*$('#seconds').value;
 if(record){
 phase=Math.max(0,Math.min(1,(now-record.start)/d));note('Đang ghi '+Math.round(100*phase)+'% · Giữ tab mở');
 if(phase>=1&&record.rec.state==='recording')record.rec.stop();
 }else if(playing)phase=(phase+Math.min(100,now-prev)/d)%1;
 prev=now;draw();requestAnimationFrame(frame);
}
init(0);requestAnimationFrame(frame);
