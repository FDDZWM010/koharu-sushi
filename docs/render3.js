// Colour-only surfaces. Coordinates, face normals, vertex colours and depth
// are sufficient for this renderer. Both camera modes use the same meshes.
;(()=>{
 'use strict';
 const {min,max,abs,floor,ceil,sin,cos}=Math;
 const near=.044;
 function project(cam,w,h,night){
  const over=cam.tilt!=null,p=over?-cam.tilt:(cam.pitch||0)-.132,c=cos(cam.yaw),s=sin(cam.yaw);
  const cp=cos(p),sp=sin(p),X=cam.x,Z=cam.z,Y=over?shopGrid.origin:1.095+(cam.bob23||0);
  const mx=w*.5+(over?cam.sx||0:0),my=h*.5+(over?cam.sy||0:0),F=over?cam.scale:max(w*.585,h*(w<h?.582:.72));
  const M=[c,0,s,-X*c-Z*s,-s*sp,cp,c*sp,(X*s-Z*c)*sp-Y*cp,s*cp,sp,-c*cp,(-X*s+Z*c)*cp-Y*sp];
  const point=(x,y,z)=>{
   const a=x-X,b=y-Y,f=z-Z,d=a*s-f*c;
   const depth=d*cp+b*sp,k=over?F:F/depth;
   return [mx+(a*c+f*s)*k,my-(b*cp-d*sp)*k,depth,k]
  };
  function visible(x,z,r=1.2,y=.57){
   const [u,v,d,k]=point(x,y,z);
   if(!over&&d<=r)return d>=-r&&abs((x-X)*c+(z-Z)*s)<r*2;
   const size=r*k*(over?1:1.6);
   return u>=-size&&u<=w+size&&v>=-size&&v<=h+size
  }
  return {w,h,M,over,mx,my,F,point,visible,night:!!night,cam}
 }
 // Precompose the view and model frames. Kept row-major on both paths.
 function viewMatrix(v,m,a){
  for(let i=0;i<12;i+=4){
   const u=v[i],w=v[i+1],t=v[i+2];
   for(let j=0;j<4;j++)a[i+j]=u*m[j]+w*m[4+j]+t*m[8+j];
   a[i+3]+=v[i+3]
  }
 }
 const vert=`
 precision highp float;
 attribute vec3 position;
 attribute vec3 normal;
 attribute vec4 paint;
 uniform vec4 V[3],M[3],lens;
 uniform float ortho,night;
 varying mediump vec4 colour;
 void main(){
  vec4 p=vec4(position,1.);
  vec3 q=vec3(dot(V[0],p),dot(V[1],p),dot(V[2],p));
  float d=mix(q.z,1.,ortho);
  gl_Position=vec4(q.xy*lens.xy+d*lens.zw,mix(q.z-.088,q.z/150.,ortho),d);
  vec3 n=normalize(vec3(dot(M[0].xyz,normal),dot(M[1].xyz,normal),dot(M[2].xyz,normal)));
  float key=max(dot(n,vec3(-.5,.725,.47)),0.);
  float light=.808+.106*n.y-.080*n.x+.044*n.z+.102*key;
  float y=dot(M[1],p);
  float ao=clamp(y,0.,.32)*.22-.07;
  vec3 rgb=paint.rgb;
  vec3 lit=rgb*(light+ao)+vec3(.018,.010,.0)*key+vec3(.007,.005,.023)*(1.-key);
  if(night>.5){
   float glow=smoothstep(.42,1.,rgb.r)*.30;
   lit=lit*vec3(.74,.67,.79)+glow*vec3(1.,.71,.38)+vec3(.018,.011,.045);
  }
  colour=vec4(paint.a<.999?rgb:lit,paint.a);
 }`;
 const frag=`precision mediump float;varying mediump vec4 colour;void main(){gl_FragColor=colour;}`;
 function gpu(){
  const canvas=document.createElement('canvas');
  const gl=canvas.getContext('webgl',{failIfMajorPerformanceCaveat:true,antialias:true,alpha:false,depth:true,stencil:false,preserveDrawingBuffer:false,powerPreference:'high-performance'});
  if(!gl||!gl.createShader)return null;
  function shader(type,text){
   const a=gl.createShader(type);gl.shaderSource(a,text);gl.compileShader(a);
   if(!gl.getShaderParameter(a,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(a));return a
  }
  const program=gl.createProgram();
  gl.attachShader(program,shader(gl.VERTEX_SHADER,vert));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,frag));
  gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const loc=x=>gl.getUniformLocation(program,x),V=loc('V[0]'),M=loc('M[0]'),lens=loc('lens'),ortho=loc('ortho'),night=loc('night');
  const attr=k=>{const i=gl.getAttribLocation(program,k);gl.enableVertexAttribArray(i);return i};
  const xyz=attr('position'),n=attr('normal'),paint=attr('paint');
  const buffers=new WeakMap(),matrix=new Float32Array(12),m4=new Float32Array(12);
  gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
  gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
  function submit(calls,part,cam){
   let bound=null;
   for(let k=0;k<calls.length;k++){
    const call=calls[k],strip=call.mesh[part],m=call.m;if(!strip.n)continue;
    let buf=buffers.get(strip);
    if(!buf||buf!==bound){
     const fresh=!buf;
     if(!buf){buf=gl.createBuffer();buffers.set(strip,buf)}
     gl.bindBuffer(gl.ARRAY_BUFFER,buf);bound=buf;
     if(fresh||call.moving)gl.bufferData(gl.ARRAY_BUFFER,strip.f.subarray(0,strip.n),call.moving?gl.DYNAMIC_DRAW:gl.STATIC_DRAW);
     gl.vertexAttribPointer(xyz,3,gl.FLOAT,false,28,0);gl.vertexAttribPointer(n,3,gl.FLOAT,false,28,12);
     gl.vertexAttribPointer(paint,4,gl.UNSIGNED_BYTE,true,28,24)
    }
    viewMatrix(cam.M,m,matrix);m4.set(m);gl.uniform4fv(V,matrix);gl.uniform4fv(M,m4);
    gl.drawArrays(gl.TRIANGLES,0,strip.n/7)
   }
  }
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();device=null});
  canvas.addEventListener('webglcontextrestored',()=>{device=undefined});
  return function render(ctx,bases,live,cam){
   const {w,h,over,F,mx,my}=cam;
   if(gl.isContextLost())return false;
   if(canvas.width<w)canvas.width=w;
   if(canvas.height<h)canvas.height=h
   gl.viewport(0,0,w,h);gl.clearColor(...(cam.night?[.12,.15,.26,1]:[.66,.84,.91,1]));
   gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   gl.uniform1f(ortho,over?1:0);gl.uniform1f(night,cam.night?1:0);
   gl.uniform4f(lens,2*F/w,2*F/h,2*mx/w-1,1-2*my/h);
   submit(bases,'main',cam);submit(live,'main',cam);
   gl.depthMask(false);gl.enable(gl.BLEND);submit(bases,'shadow',cam);submit(live,'shadow',cam);
   gl.disable(gl.BLEND);gl.depthMask(true);
   ctx.drawImage(canvas,0,canvas.height-h,w,h,0,0,w,h);return true
  }
 }
 // A triangle depth buffer for devices without hardware acceleration.
 // Clip rather than stretch objects when the player walks up against them.
 let image,depth,rgba,saved,still,cacheKey='',ww=0,hh=0,ortho,cx,cy,focal;
 function triangle(x0,y0,d0,x1,y1,d1,x2,y2,d2,col,alpha){
  const l=max(0,ceil(min(x0,x1,x2)-.5)),r=min(ww-1,floor(max(x0,x1,x2)-.5));if(r<l)return;
  const top=max(0,ceil(min(y0,y1,y2)-.5)),bot=min(hh-1,floor(max(y0,y1,y2)-.5));if(top>bot)return;
  const ax=x1-x0,ay=y1-y0,bx=x2-x0,by=y2-y0,det=ax*by-bx*ay;
  if(abs(det)<1e-6)return;
  const dx=l+.5-x0,dy=top+.5-y0,inv=1/det;
  const ux=by*inv,uy=-bx*inv,vx=-ay*inv,vy=ax*inv;
  let u=dx*ux+dy*uy,v=dx*vx+dy*vy;
  const dd1=d1-d0,dd2=d2-d0;
  for(let j=top;j<=bot;j++,u+=uy,v+=vy){
   let a=u,b=v,ix=j*ww+l;
   for(let i=l;i<=r;i++,ix++,a+=ux,b+=vx){
    if(a<-.000001||b<-.000001||a+b>1.000001)continue;
    const d=d0+a*dd1+b*dd2;
    if(depth[ix]>d+1e-7)continue;
    if(alpha===255){depth[ix]=d;rgba[ix]=col}
    else{
     const q=rgba[ix],k=256-alpha;
     rgba[ix]=0xff000000|(((((q&0xff00ff)*k+(col&0xff00ff)*alpha)>>>8)&0xff00ff)|(((q&0xff00)*k+(col&0xff00)*alpha)>>>8&0xff00))
    }
   }
  }
 }
 function clip(list,col,alpha){
  const points=[];
  for(let i=0;i<3;i++){
   const a=list[i],b=list[(i+1)%3];
   if(a[2]>=near)points.push(a);
   if((a[2]>=near)!==(b[2]>=near)){
    const f=(near-a[2])/(b[2]-a[2]);
    points.push([a[0]+f*(b[0]-a[0]),a[1]+f*(b[1]-a[1]),near])
   }
  }
  for(const p of points){p[2]=1/p[2];p[0]=cx+p[0]*p[2]*focal;p[1]=cy-p[1]*p[2]*focal}
  for(let i=2;i<points.length;i++)triangle(...points[0],...points[i-1],...points[i],col,alpha)
 }
 const transform=new Float64Array(12);
 function renderCPU(batch,key,cam){
  const a=transform;
  for(let j=0;j<batch.length;j++){
   const {mesh,m}=batch[j],strip=mesh[key],p=strip.f,b=strip.u;
   if(!strip.n)continue;
   viewMatrix(cam.M,m,a);
   const norm=1/sqrt0(m[0]*m[0]+m[1]*m[1]+m[2]*m[2]);
   for(let i=0;i<strip.n;i+=21){
    const x=p[i],y=p[i+1],z=p[i+2],X=p[i+7],Y=p[i+8],Z=p[i+9],u=p[i+14],v=p[i+15],w=p[i+16];
    const D=a[8]*x+a[9]*y+a[10]*z+a[11],E=a[8]*X+a[9]*Y+a[10]*Z+a[11],F=a[8]*u+a[9]*v+a[10]*w+a[11];
    if(!ortho&&D<near&&E<near&&F<near)continue;
    const h=a[0]*x+a[1]*y+a[2]*z+a[3],k=a[0]*X+a[1]*Y+a[2]*Z+a[3],l=a[0]*u+a[1]*v+a[2]*w+a[3];
    const q=a[4]*x+a[5]*y+a[6]*z+a[7],r=a[4]*X+a[5]*Y+a[6]*Z+a[7],s=a[4]*u+a[5]*v+a[6]*w+a[7];
    const A=ortho?focal:focal/D,B=ortho?focal:focal/E,C=ortho?focal:focal/F;
    const x0=cx+h*A,x1=cx+k*B,x2=cx+l*C,y0=cy-q*A,y1=cy-r*B,y2=cy-s*C;
    const crossing=!ortho&&(D<near||E<near||F<near);
    if(!crossing&&(max(x0,x1,x2)<0||min(x0,x1,x2)>ww||max(y0,y1,y2)<0||min(y0,y1,y2)>hh))continue;
    let color=b[i+6],alpha=color>>>24;
    if(alpha===255){
     const i0=p[i+3],i1=p[i+4],i2=p[i+5];
     const nx=(m[0]*i0+m[1]*i1+m[2]*i2)*norm,ny=(m[4]*i0+m[5]*i1+m[6]*i2)*norm,nz=(m[8]*i0+m[9]*i1+m[10]*i2)*norm;
     const sun=max(0,-.5*nx+.725*ny+.47*nz),height=m[4]*x+m[5]*y+m[6]*z+m[7];
     const light=.738+.106*ny-.080*nx+.044*nz+.102*sun+min(.32,max(0,height))*.22;
     let cr=(color&255)*light+2+3*sun,cg=(color>>>8&255)*light+1.6+1.3*sun,cb=(color>>>16&255)*light+6*(1-sun);
     if(cam.night){let a=max(0,min(1,((color&255)-107)/148)),g=a*a*(3-2*a)*76.5;cr=cr*.74+g+5;cg=cg*.67+g*.71+3;cb=cb*.79+g*.38+11}
     color=0xff000000|min(255,cr+.5)|(min(255,cg+.5)<<8)|(min(255,cb+.5)<<16)
    }
    if(crossing)clip([[h,q,D],[k,r,E],[l,s,F]],color,alpha);
    else triangle(x0,y0,ortho?-D:1/D,x1,y1,ortho?-E:1/E,x2,y2,ortho?-F:1/F,color,alpha)
   }
  }
 }
 const sqrt0=Math.sqrt;
 const frames=new WeakMap();
 function software(ctx,base,live,cam,key){
  const last=frames.get(ctx);
  if(last&&last.ww===cam.w&&last.hh===cam.h){
   ({image,rgba,depth,saved,still,ww,hh,cacheKey}=last)
  }else{ww=hh=0}
  if(ww!==cam.w||hh!==cam.h){
   ww=cam.w;hh=cam.h;image=ctx.createImageData(ww,hh);rgba=new Uint32Array(image.data.buffer);
   depth=new Float32Array(ww*hh);saved=new Uint32Array(ww*hh);still=new Float32Array(ww*hh);cacheKey=''
  }
  ortho=cam.over;cx=cam.mx;cy=cam.my;focal=cam.F;
  const id=[key,cam.night,ortho,cx,cy,focal,...cam.M].join('/');
  if(cacheKey!==id){
   rgba.fill(cam.night?0xff42261f:0xffe8d6a8);depth.fill(-Infinity);
   renderCPU(base,'main',cam);renderCPU(base,'shadow',cam);
   saved.set(rgba);still.set(depth);cacheKey=id;
   frames.set(ctx,{image,rgba,depth,saved,still,ww,hh,cacheKey})
  }else{depth.set(still);rgba.set(saved)}
  renderCPU(live,'main',cam);renderCPU(live,'shadow',cam);ctx.putImageData(image,0,0)
 }
 // Some drivers accept a WebGL context even when the browser is
 // emulating it in software. A run of slow foreground frames can then
 // block pointer gestures. Switch backends without changing any geometry.
 let device,lastPresent=0,slow=0;
 function measure(now,active){
  if(!device||!active){slow=lastPresent=0;return}
  const gap=now-lastPresent;
  if(lastPresent&&gap>124&&gap<4000)slow++;else slow=max(0,slow-2);
  lastPresent=now;
  if(slow>=4){device=null;slow=0}
 }
 function render(ctx,base,live,cam,key){
  if(device===undefined){
   try{device=gpu()}catch(e){device=null}
  }
  if(device&&device(ctx,base,live,cam)){solidView.mode='WebGL';return}
  solidView.mode='CPU';
  software(ctx,base,live,cam,key)
 }
 globalThis.solidView={project,render,measure}
})();
