// Small solid-mesh builder for the 80-unit kitchen grid. The exact same
// geometry feeds the hardware renderer and the software depth buffer.
(()=>{
'use strict';
const {abs,sin,cos,min,max,sqrt,round,PI}=Math;
const identity=[1,0,0,0, 0,1,0,0, 0,0,1,0];
function combine(a,b){
 if(a===identity)return b;
 const d=new Array(12);
 for(let i=0;i<12;i+=4){
  const x=a[i],y=a[i+1],z=a[i+2];
  d[i]=x*b[0]+y*b[4]+z*b[8];d[i+1]=x*b[1]+y*b[5]+z*b[9];
  d[i+2]=x*b[2]+y*b[6]+z*b[10];d[i+3]=x*b[3]+y*b[7]+z*b[11]+a[i+3]
 }
 return d
}
function p3(m,x,y,z){
 return [m[0]*x+m[1]*y+m[2]*z+m[3],m[4]*x+m[5]*y+m[6]*z+m[7],m[8]*x+m[9]*y+m[10]*z+m[11]]
}
const point=(m,p)=>p3(m,p[0],p[1],p[2]);
const colors=new Map(),circle=[];
function color(s){
 let c=colors.get(s);if(c!==undefined)return c;
 let h=String(s).replace(/^#/,'');
 if(h.length===3)h=h[0]+h[0]+h[1]+h[1]+h[2]+h[2];
 const v=parseInt(h.slice(0,6),16);
 c=((v>>16)|((v>>8&255)<<8)|((v&255)<<16)|0xff000000)>>>0;
 colors.set(s,c);return c
}
function ring(n){
 n=max(3,round(n));
 if(!circle[n])circle[n]=Array.from({length:n},(_,i)=>[sin(i*2*PI/n),cos(i*2*PI/n)]);
 return circle[n]
}
class Stream{
 constructor(length=4096){this.newData(new Float32Array(length));this.n=0}
 newData(f){this.f=f;this.u=new Uint32Array(f.buffer)}
 room(n){
  if(this.n+n<=this.f.length)return;
  const a=new Float32Array(max(this.f.length*2,this.n+n+4096));a.set(this.f);this.newData(a)
 }
 vertex(a,i,nx,ny,nz,c){
  const f=this.f;
  f[i]=a[0];f[i+1]=a[1];f[i+2]=a[2];f[i+3]=nx;f[i+4]=ny;f[i+5]=nz;this.u[i+6]=c
 }
 polygon(a,b,c,d,k){
  const ax=b[0]-a[0],ay=b[1]-a[1],az=b[2]-a[2],bx=c[0]-a[0],by=c[1]-a[1],bz=c[2]-a[2];
  const x=ay*bz-az*by,y=az*bx-ax*bz,z=ax*by-ay*bx,l=sqrt(x*x+y*y+z*z);
  if(!(l>1e-12))return;
  const u=x/l,v=y/l,w=z/l,i=this.n;this.room(42);
  this.vertex(a,i,u,v,w,k);this.vertex(b,i+7,u,v,w,k);this.vertex(c,i+14,u,v,w,k);
  if(d){
   this.vertex(a,i+21,u,v,w,k);this.vertex(c,i+28,u,v,w,k);this.vertex(d,i+35,u,v,w,k);
  }
  this.n+=d?42:21
 }
 add(b,m){
  if(!b.n)return;
  this.room(b.n);
  let f=this.f,a=b.f,u=this.u,v=b.u,k=this.n;
  const norm=1/sqrt(m[0]*m[0]+m[1]*m[1]+m[2]*m[2]||1);
  for(let i=0;i<b.n;i+=7,k+=7){
   const x=a[i],y=a[i+1],z=a[i+2],nx=a[i+3],ny=a[i+4],nz=a[i+5];
   f[k]=m[0]*x+m[1]*y+m[2]*z+m[3];f[k+1]=m[4]*x+m[5]*y+m[6]*z+m[7];f[k+2]=m[8]*x+m[9]*y+m[10]*z+m[11];
   f[k+3]=(m[0]*nx+m[1]*ny+m[2]*nz)*norm;f[k+4]=(m[4]*nx+m[5]*ny+m[6]*nz)*norm;f[k+5]=(m[8]*nx+m[9]*ny+m[10]*nz)*norm;u[k+6]=v[i+6]
  }
  this.n=k
 }
 trim(){if(this.f.length>this.n*1.1)this.newData(this.f.slice(0,this.n))}
}
function mesh(){return {main:new Stream(),shadow:new Stream(256)}}
const baked=new Map();
let used=0,serial=0;
const budget=36*1024*1024;
class ModelBuilder{
 constructor(){this.m=identity;this.buf=mesh();this.calls=[];this.level=0;this.frame=0}
 reset(){
  this.buf.main.n=this.buf.shadow.n=0;this.m=identity;this.calls.length=0;this.frame=++serial;this.level=0;
  if(used>budget){
   for(const [id,b] of baked){
    if(b.frame>=serial-3)continue;
    used-=b.bytes;baked.delete(id);
    if(used<budget*.80)break
   }
  }
 }
 finish(){
  if(this.buf.main.n||this.buf.shadow.n)this.calls.push({mesh:this.buf,m:identity,moving:true});
  return this.calls
 }
 cache(key,fn){
  let b=baked.get(key);
  if(!b){
   const m=this.m,buf=this.buf;
   this.m=identity;this.buf=b=mesh();this.level++;
   try{fn()}finally{this.level--;this.buf=buf;this.m=m}
   b.main.trim();b.shadow.trim();b.bytes=(b.main.n+b.shadow.n)*4;used+=b.bytes;baked.set(key,b)
  }
  b.frame=this.frame;
  if(this.level){
   this.buf.main.add(b.main,this.m);this.buf.shadow.add(b.shadow,this.m)
  }else this.calls.push({mesh:b,m:this.m})
 }
 group(m,fn){
  const old=this.m;this.m=combine(old,m);try{fn()}finally{this.m=old}
 }
 at(x,y,z,yaw,fn,scale=1){
  const c=cos(yaw)*scale,s=sin(yaw)*scale;this.group([c,0,s,x,0,scale,0,y,-s,0,c,z],fn)
 }
 pose(x,y,z,yaw,pitch,roll,fn,scale=1){
  const c=cos(yaw),s=sin(yaw),a=cos(pitch),b=sin(pitch),u=cos(roll),v=sin(roll);
  this.group([(c*u+s*b*v)*scale,(s*b*u-c*v)*scale,s*a*scale,x,a*v*scale,a*u*scale,-b*scale,y,
   (c*b*v-s*u)*scale,(s*v+c*b*u)*scale,c*a*scale,z],fn)
 }
 tri(a,b,c,k){const m=this.m;this.buf.main.polygon(point(m,a),point(m,b),point(m,c),null,color(k))}
 quad(a,b,c,d,k){const m=this.m;this.buf.main.polygon(point(m,a),point(m,b),point(m,c),point(m,d),color(k))}
 box(x,y,z,w,h,d,k,r=0){
  const a=abs(w)/2,b=abs(h)/2,c=abs(d)/2;
  if(!a||!b||!c)return;
  const m=this.m,o=this.buf.main,T=color(k);
  if(r>0){
   const e=min(r,a*.92,b*.92,c*.92),sizes=[a,b,c];
   // Six faces, twelve chamfers and eight small corner facets.
   const make=(i,j,l,axis)=>p3(m,x+i*(a-(axis===0?0:e)),y+j*(b-(axis===1?0:e)),z+l*(c-(axis===2?0:e)));
   const corners=[];
   for(let i=0;i<8;i++){
    const u=i&1?1:-1,v=i&2?1:-1,w=i&4?1:-1;
    const pt=corners[i]=[make(u,v,w,0),make(u,v,w,1),make(u,v,w,2)];
    o.polygon(pt[0],pt[u*v*w>0?1:2],pt[u*v*w>0?2:1],null,T)
   }
   for(let n=0;n<3;n++){
    const u=(n+1)%3,v=(n+2)%3,f=1<<n,g=1<<u,j=1<<v;
    for(const q of [0,f]){
     const get=i=>corners[q|i][n];
     o.polygon(get(0),get(q?g:j),get(g|j),get(q?j:g),T)
    }
    for(const q of [0,g,j,g|j]){
     const same=q===0||q===(g|j),l=same?u:v,r=same?v:u;
     o.polygon(corners[q][l],corners[q][r],corners[q|f][r],corners[q|f][l],T)
    }
   }
   return
  }
  const p=p3(m,x-a,y-b,z-c),q=p3(m,x+a,y-b,z-c),t=p3(m,x+a,y+b,z-c),u=p3(m,x-a,y+b,z-c),
    P=p3(m,x-a,y-b,z+c),Q=p3(m,x+a,y-b,z+c),R=p3(m,x+a,y+b,z+c),S=p3(m,x-a,y+b,z+c);
  o.polygon(p,u,t,q,T);o.polygon(P,Q,R,S,T);o.polygon(u,S,R,t,T);o.polygon(p,q,Q,P,T);
  o.polygon(p,P,S,u,T);o.polygon(q,t,R,Q,T)
 }
 cyl(x,y,z,rx,h,rz,k,n=12){
  const m=this.m,o=this.buf.main,T=color(k),r=ring(n),a=y-h*.5,b=y+h*.5;
  let A,B,U,V;
  for(let i=0;i<=r.length;i++){
   const p=r[i%r.length],X=x+p[0]*rx,Z=z+p[1]*rz;
   const l=p3(m,X,a,Z),u=p3(m,X,b,Z);
   if(!i){U=l;V=u}else{
    o.polygon(A,l,u,B,T);
    if(i>1&&i<r.length){o.polygon(U,l,A,null,T);o.polygon(V,B,u,null,T)}
   }
   A=l;B=u
  }
 }
 ball(x,y,z,rx,ry,rz,k,n=10,l=6){
  const m=this.m,o=this.buf.main,T=color(k),r=ring(n);
  let prev; l=max(2,round(l));
  for(let i=0;i<=l;i++){
   const a=PI*(i/l-.5),b=cos(a),cy=y+sin(a)*ry;
   const row=r.map(p=>p3(m,x+b*rx*p[0],cy,z+b*rz*p[1]));
   if(i)for(let j=0;j<r.length;j++){
    const q=(j+1)%r.length;
    if(i===1)o.polygon(prev[j],row[q],row[j],null,T);
    else o.polygon(prev[j],prev[q],row[q],i===l?null:row[j],T)
   }
   prev=row
  }
 }
 axis(x,y,z,X,Y,Z,w,d,k,n){
  const u=X-x,v=Y-y,t=Z-z,h=sqrt(u*u+v*v+t*t);if(h<1e-6)return;
  const a=u/h,b=v/h,c=t/h,r=sqrt(a*a+b*b),l=r>1e-6?b/r:1,m=r>1e-6?-a/r:0;
  const old=this.m;
  this.m=combine(old,[l,a,m*c,(x+X)/2,m,b,-l*c,(y+Y)/2,0,c,l*b-m*a,(z+Z)/2]);
  if(n)this.cyl(0,0,0,w,h,w,k,n);else this.box(0,0,0,w,h,d,k);
  this.m=old
 }
 rod(x,y,z,X,Y,Z,r,k,n=7){this.axis(x,y,z,X,Y,Z,r,r,k,n)}
 beam(x,y,z,X,Y,Z,w,d,k){this.axis(x,y,z,X,Y,Z,w,d,k,0)}
 shade(x,y,z,rx,rz,opacity=.25){
  const r=ring(14),o=this.buf.shadow,m=this.m;
  for(let j=0;j<2;j++){
   const a=j?.69:1,k=(0x322040|round(255*min(.98,max(.01,opacity*(j?.57:.52))))<<24)>>>0;
   const pts=r.map(p=>p3(m,x+rx*p[0]*a,y+.002+j*.00015,z+rz*p[1]*a));
   for(let i=1;i<pts.length-1;i++)o.polygon(pts[0],pts[i],pts[i+1],null,k)
  }
 }
}
globalThis.ModelBuilder=ModelBuilder;
})();
