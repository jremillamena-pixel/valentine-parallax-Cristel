export class Renderer3D{
  constructor(container){
    this.container=container;
    this.scene=new THREE.Scene();
    this.fog=new THREE.Fog(0x120515,12,60);
    this.scene.fog=this.fog;
    this.camera=new THREE.PerspectiveCamera(60,1,0.1,200);
    this.camera.position.set(0,0,18);
    this.target=new THREE.Vector3(0,0,0);
    this.renderer=new THREE.WebGLRenderer({antialias:true});
    this.renderer.setPixelRatio(Math.min(2,window.devicePixelRatio||1));
    this.container.appendChild(this.renderer.domElement);
    this.pink=new THREE.Color("#ff3b8d");
    this.layers=[];this.particles=null;this.love=null;this.mode='NEBULA';
    this.modeColors={NEBULA:'#ffaa33',HEART:'#ff3b8d',TEXT:'#4fc3f7'};
    this.params={sensitivity:50,depth:25,smoothing:.06,gridSize:24,layerCount:5,perf:false};
    this.last=performance.now();this.fps=0;
    this.rainbowOffset=0;
    window.addEventListener("resize",()=>this.resize());
    this.resize();
    this.buildParticles();
    this.initLoveParticles();
    this.initSolar();
  }
  resize(){
    const w=this.container.clientWidth||window.innerWidth;const h=this.container.clientHeight||window.innerHeight;
    this.camera.aspect=w/h;this.camera.updateProjectionMatrix();
    this.renderer.setSize(w,h,false);
  }
  setParams(p){Object.assign(this.params,p);this.rebuildParticles()}
  clearRoom(){this.layers.forEach(m=>this.scene.remove(m));this.layers=[]}
  plane(){return null}
  buildRoom(){this.clearRoom()}
  buildParticles(){
    const count=this.params.perf?600:1400;
    const g=new THREE.BufferGeometry();
    const p=new Float32Array(count*3);
    for(let i=0;i<count;i++){
      const x=(Math.random()-0.5)*28;
      const y=(Math.random()-0.5)*16;
      const z=-8-Math.random()*22;
      p[i*3]=x;p[i*3+1]=y;p[i*3+2]=z;
    }
    g.setAttribute("position",new THREE.BufferAttribute(p,3));
    const col=new Float32Array(count*3);
    for(let i=0;i<count;i++){const h=i/count;const rgb=this.hsl2rgb((h+this.rainbowOffset)%1,1,0.6);col[i*3]=rgb[0];col[i*3+1]=rgb[1];col[i*3+2]=rgb[2]}
    g.setAttribute('color',new THREE.BufferAttribute(col,3));
    const tex=this.createGlowTexture();
    const m=new THREE.PointsMaterial({map:tex,color:new THREE.Color('#ffffff'),vertexColors:true,size:.12,transparent:true,opacity:1.0,depthWrite:false,blending:THREE.AdditiveBlending,sizeAttenuation:true});
    this.particles=new THREE.Points(g,m);
    this.scene.add(this.particles);
    this.particlesColors=col;
    this.particlesTwinkleA=new Float32Array(count);
    this.particlesTwinkleP=new Float32Array(count);
    for(let i=0;i<count;i++){this.particlesTwinkleA[i]=0.6+Math.random()*0.4;this.particlesTwinkleP[i]=Math.random()*Math.PI*2}
  }
  rebuildParticles(){
    if(this.particles){this.scene.remove(this.particles);this.particles.geometry.dispose()}
    this.buildParticles();
  }
  initLoveParticles(){
    const count=this.params.perf?1400:2200;
    const g=new THREE.BufferGeometry();
    const pos=new Float32Array(count*3);
    const vel=new Float32Array(count*3);
    const tgt=new Float32Array(count*3);
    for(let i=0;i<count;i++){
      const x=(Math.random()-0.5)*24;
      const y=(Math.random()-0.5)*14;
      const z=(Math.random()-0.5)*20;
      pos[i*3]=x;pos[i*3+1]=y;pos[i*3+2]=z;
      vel[i*3]=0;vel[i*3+1]=0;vel[i*3+2]=0;
      tgt[i*3]=x;tgt[i*3+1]=y;tgt[i*3+2]=z;
    }
    g.setAttribute('position',new THREE.BufferAttribute(pos,3));
    const col=new Float32Array(count*3);
    for(let i=0;i<count;i++){const h=i/count;const rgb=this.hsl2rgb((h+this.rainbowOffset)%1,1,0.6);col[i*3]=rgb[0];col[i*3+1]=rgb[1];col[i*3+2]=rgb[2]}
    g.setAttribute('color',new THREE.BufferAttribute(col,3));
    const tex=this.createGlowTexture();
    const m=new THREE.PointsMaterial({map:tex,color:new THREE.Color('#ffffff'),vertexColors:true,size:.18,transparent:true,opacity:1.0,depthWrite:false,blending:THREE.AdditiveBlending,sizeAttenuation:true});
    const points=new THREE.Points(g,m);
    this.scene.add(points);
    this.love={points,geometry:g,pos,vel,tgt,count};
    this.loveColors=col;
    this.loveTwinkleA=new Float32Array(count);
    this.loveTwinkleP=new Float32Array(count);
    for(let i=0;i<count;i++){this.loveTwinkleA[i]=0.6+Math.random()*0.4;this.loveTwinkleP[i]=Math.random()*Math.PI*2}
    this.prepareNebulaTargets();
  }
  hsl2rgb(h,s,l){const a=s*Math.min(l,1-l);const f=(n)=>{const k=(n+h*6)%6;return l-a*Math.max(Math.min(k,4-k,1),-1)};return [f(0),f(2),f(4)]}
  createSunGlow(){const c=document.createElement('canvas');c.width=256;c.height=256;const g=c.getContext('2d');const grd=g.createRadialGradient(128,128,40,128,128,128);grd.addColorStop(0,'rgba(255,255,200,1)');grd.addColorStop(0.5,'rgba(255,200,50,0.6)');grd.addColorStop(1,'rgba(255,200,50,0)');g.fillStyle=grd;g.fillRect(0,0,256,256);const t=new THREE.CanvasTexture(c);t.minFilter=THREE.LinearFilter;t.magFilter=THREE.LinearFilter;return t}
  createEarthTexture(){const c=document.createElement('canvas');c.width=256;c.height=128;const g=c.getContext('2d');g.fillStyle='#1e67d1';g.fillRect(0,0,c.width,c.height);g.fillStyle='#2fb551';for(let i=0;i<18;i++){const rx=Math.random()*c.width,ry=Math.random()*c.height;const rw=20+Math.random()*70,rh=12+Math.random()*50;g.beginPath();g.ellipse(rx,ry,rw,rh,Math.random()*Math.PI,0,Math.PI*2);g.fill()}const t=new THREE.CanvasTexture(c);t.wrapS=THREE.RepeatWrapping;t.wrapT=THREE.ClampToEdgeWrapping;t.minFilter=THREE.LinearMipMapLinearFilter;t.magFilter=THREE.LinearFilter;return t}
  createMoonTexture(){const c=document.createElement('canvas');c.width=128;c.height=128;const g=c.getContext('2d');g.fillStyle='#bdbdbd';g.fillRect(0,0,c.width,c.height);g.fillStyle='#9a9a9a';for(let i=0;i<60;i++){const x=Math.random()*c.width,y=Math.random()*c.height,r=2+Math.random()*6;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()}const t=new THREE.CanvasTexture(c);t.minFilter=THREE.LinearMipMapLinearFilter;t.magFilter=THREE.LinearFilter;return t}
  initSolar(){const sunG=new THREE.SphereGeometry(3,48,48);const sunM=new THREE.MeshStandardMaterial({color:0xffcc33,emissive:0xffaa00,emissiveIntensity:1.5});const sun=new THREE.Mesh(sunG,sunM);sun.position.set(-18,10,-30);const glow=new THREE.Sprite(new THREE.SpriteMaterial({map:this.createSunGlow(),color:new THREE.Color('#ffffff'),transparent:true,blending:THREE.AdditiveBlending,opacity:.7}));glow.scale.set(16,16,1);sun.add(glow);this.scene.add(sun);const earthG=new THREE.SphereGeometry(1.2,48,48);const earthM=new THREE.MeshStandardMaterial({map:this.createEarthTexture(),roughness:.8,metalness:0});const earth=new THREE.Mesh(earthG,earthM);earth.position.set(-10,6,-28);this.scene.add(earth);const moonG=new THREE.SphereGeometry(0.4,32,32);const moonM=new THREE.MeshStandardMaterial({map:this.createMoonTexture(),roughness:.9,metalness:0});const moon=new THREE.Mesh(moonG,moonM);moon.position.set(-8.8,6.7,-27);this.scene.add(moon);const amb=new THREE.AmbientLight(0xffffff,0.22);const pl=new THREE.PointLight(0xffaa55,1.2,100);pl.position.copy(sun.position);this.scene.add(amb);this.scene.add(pl);this.solar={sun,earth,moon,amb,light:pl}}
  buildTextTargets(str){
    const c=document.createElement('canvas');c.width=1000;c.height=300;const g=c.getContext('2d');
    g.clearRect(0,0,c.width,c.height);
    g.fillStyle='#fff';g.strokeStyle='#fff';g.lineWidth=6;g.lineJoin='round';
    g.font='bold 180px Arial';g.textAlign='center';g.textBaseline='middle';
    g.fillText(str,c.width/2,c.height/2);
    g.strokeText(str,c.width/2,c.height/2);
    const img=g.getImageData(0,0,c.width,c.height).data;const pts=[];
    let minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity;
    for(let y=0;y<c.height;y++){
      for(let x=0;x<c.width;x++){
        const a=img[(y*c.width+x)*4+3];
        if(a>180){
          const px=x-c.width/2,py=y-c.height/2;pts.push({x:px,y:py});
          if(px<minX) minX=px; if(px>maxX) maxX=px; if(py<minY) minY=py; if(py>maxY) maxY=py;
        }
      }
    }
    const w=maxX-minX,h=maxY-minY;const targetW=26,targetH=10;const s=Math.min(targetW/(w||1),targetH/(h||1));
    // shuffle for uniform sampling
    for(let i=pts.length-1;i>0;i--){const j=(Math.random()* (i+1))|0;const tmp=pts[i];pts[i]=pts[j];pts[j]=tmp}
    const out=new Float32Array(this.love.count*3);const n=this.love.count;for(let i=0;i<n;i++){
      const p=pts[i%pts.length];const x=(p.x)*s,y=(p.y)*s;out[i*3]=x;out[i*3+1]=y;out[i*3+2]=0;
    }
    return out;
  }
  setText(str){if(!this.love) return;this.textBase=this.buildTextTargets(str)}
  createGlowTexture(){
    const c=document.createElement('canvas');c.width=64;c.height=64;const g=c.getContext('2d');
    const grd=g.createRadialGradient(32,32,10,32,32,32);
    grd.addColorStop(0,'rgba(255,255,255,1)');
    grd.addColorStop(0.35,'rgba(255,255,255,0.9)');
    grd.addColorStop(1,'rgba(255,255,255,0)');
    g.fillStyle=grd;g.fillRect(0,0,64,64);
    const t=new THREE.CanvasTexture(c);
    t.minFilter=THREE.LinearFilter;t.magFilter=THREE.LinearFilter;
    return t;
  }
  heartPoint(t){
    const x=16*Math.pow(Math.sin(t),3);
    const y=(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t));
    return {x,y};
  }
  updateLoveTargets(pulse){
    if(!this.love) return;
    if(this.mode==='HEART'){
      const count=this.love.count;const half=Math.floor(count/2);const scale=0.6*pulse;
      for(let i=0;i<half;i++){
        const t=i/half*Math.PI*2;const h=this.heartPoint(t);
        const z=(Math.random()-0.5)*20;
        this.love.tgt[i*3]=h.x*0.6*scale;
        this.love.tgt[i*3+1]=h.y*0.6*scale;
        this.love.tgt[i*3+2]=z;
        const z2=(Math.random()-0.5)*20;
        this.love.tgt[(half+i)*3]=h.x*0.36*scale;
        this.love.tgt[(half+i)*3+1]=h.y*0.36*scale;
        this.love.tgt[(half+i)*3+2]=z2;
      }
    } else if(this.mode==='TEXT' && this.textBase){
      const s=1.0;
      for(let i=0;i<this.love.count;i++){
        const ix=i*3;
        this.love.tgt[ix]=this.textBase[ix]*s;
        this.love.tgt[ix+1]=this.textBase[ix+1]*s;
        this.love.tgt[ix+2]=0;
      }
    }
  }
  prepareNebulaTargets(){
    if(!this.love) return;
    const count=this.love.count;
    for(let i=0;i<count;i++){
      const ix=i*3;
      this.love.tgt[ix]=(Math.random()-0.5)*24;
      this.love.tgt[ix+1]=(Math.random()-0.5)*14;
      this.love.tgt[ix+2]=(Math.random()-0.5)*20;
    }
  }
  setMode(m){
    if(this.mode===m) return;
    this.mode=m;
    if(this.love){
      for(let i=0;i<this.love.count;i++){const ix=i*3;this.love.vel[ix]=0;this.love.vel[ix+1]=0;this.love.vel[ix+2]=0}
      if(this.mode==='NEBULA') this.prepareNebulaTargets();
      if(this.mode==='TEXT') this.setText('I LOVE YOU');
    }
  }
  updateLovePhysics(){
    if(!this.love) return;
    const pos=this.love.pos,vel=this.love.vel,tgt=this.love.tgt;
    const n=this.love.count;
    const k=this.mode==='TEXT'?0.12:(this.mode==='HEART'?0.06:0.04);
    const dmp=this.mode==='TEXT'?0.86:0.78;
    for(let i=0;i<n;i++){
      const ix=i*3;
      vel[ix]+= (tgt[ix]-pos[ix]) * k;
      vel[ix+1]+= (tgt[ix+1]-pos[ix+1]) * k;
      vel[ix+2]+= (tgt[ix+2]-pos[ix+2]) * k;
      vel[ix]=Math.max(-0.5,Math.min(0.5,vel[ix]));vel[ix+1]=Math.max(-0.5,Math.min(0.5,vel[ix+1]));vel[ix+2]=Math.max(-0.5,Math.min(0.5,vel[ix+2]));
      vel[ix]*=dmp;vel[ix+1]*=dmp;vel[ix+2]*=dmp;
      pos[ix]+=vel[ix];pos[ix+1]+=vel[ix+1];pos[ix+2]+=vel[ix+2];
      const dx=tgt[ix]-pos[ix],dy=tgt[ix+1]-pos[ix+1],dz=tgt[ix+2]-pos[ix+2];
      if(Math.abs(dx)<0.02&&Math.abs(dy)<0.02&&Math.abs(dz)<0.02){pos[ix]=tgt[ix];pos[ix+1]=tgt[ix+1];pos[ix+2]=tgt[ix+2];vel[ix]=0;vel[ix+1]=0;vel[ix+2]=0}
    }
    this.love.geometry.attributes.position.needsUpdate=true;
  }
  applyParallax(offset){
    const s=this.params.sensitivity/100*2+this.params.sensitivity*.008;
    const d=this.params.depth/50*1.8;
    const ox=offset.x*s;const oy=offset.y*s;
    const camX=THREE.MathUtils.lerp(this.camera.position.x,ox*10*d,this.params.smoothing);
    const camY=THREE.MathUtils.lerp(this.camera.position.y,oy*6*d,this.params.smoothing);
    this.camera.position.x=camX;this.camera.position.y=camY;
    this.target.x=THREE.MathUtils.lerp(this.target.x,ox*2*d,0.08);
    this.target.y=THREE.MathUtils.lerp(this.target.y,oy*1.4*d,0.08);
    this.camera.lookAt(this.target);
    const lw=this.layers; // no walls now
    if(this.particles){
      this.particles.position.x=THREE.MathUtils.lerp(this.particles.position.x,ox*3.5,0.06);
      this.particles.position.y=THREE.MathUtils.lerp(this.particles.position.y,oy*2.4,0.06);
    }
    if(this.love){
      this.love.points.position.x=THREE.MathUtils.lerp(this.love.points.position.x,ox*4.0,0.08);
      this.love.points.position.y=THREE.MathUtils.lerp(this.love.points.position.y,oy*2.8,0.08);
    }
  }
  tick(){
    const now=performance.now();const dt=now-this.last;this.last=now;this.fps=1000/dt;
    const pulse=1+Math.sin(now*0.004)*0.14;
    this.updateLoveTargets(pulse);
    this.updateLovePhysics();
    this.updateRainbow(now);
    this.updateSolar(now);
    this.renderer.render(this.scene,this.camera);
  }
  updateSolar(now){if(!this.solar) return;const s=this.solar;const t=now*0.00012;const rX=Math.cos(t)*8;const rY=Math.sin(t)*3;s.earth.position.x=s.sun.position.x+rX;s.earth.position.y=s.sun.position.y+rY;s.earth.position.z=s.sun.position.z+2;s.earth.rotation.y+=0.01;const tm=now*0.00032;s.moon.position.x=s.earth.position.x+Math.cos(tm)*1.8;s.moon.position.y=s.earth.position.y+Math.sin(tm)*0.8;s.moon.position.z=s.earth.position.z+0.6;s.moon.rotation.y+=0.02}
  updateRainbow(now){
    this.rainbowOffset=(now*0.00015)%1;
    if(this.particles){
      const n=this.particlesColors.length/3;const col=this.particlesColors;
      for(let i=0;i<n;i++){
        const h=(i/n+this.rainbowOffset)%1;
        const twA=this.particlesTwinkleA[i];const twP=this.particlesTwinkleP[i];
        const flick=0.5+0.5*Math.sin(now*0.006+twP);
        const l=Math.min(0.92,Math.max(0.5,0.55+0.35*twA*flick));
        const rgb=this.hsl2rgb(h,1,l);
        const ix=i*3;col[ix]=rgb[0];col[ix+1]=rgb[1];col[ix+2]=rgb[2]
      }
      this.particles.geometry.attributes.color.needsUpdate=true
    }
    if(this.love){
      const n=this.loveColors.length/3;const col=this.loveColors;
      for(let i=0;i<n;i++){
        const h=(i/n+this.rainbowOffset)%1;
        const twA=this.loveTwinkleA[i];const twP=this.loveTwinkleP[i];
        const flick=0.5+0.5*Math.sin(now*0.006+twP);
        const l=Math.min(0.92,Math.max(0.5,0.58+0.32*twA*flick));
        const rgb=this.hsl2rgb(h,1,l);
        const ix=i*3;col[ix]=rgb[0];col[ix+1]=rgb[1];col[ix+2]=rgb[2]
      }
      this.love.geometry.attributes.color.needsUpdate=true
    }
  }
}