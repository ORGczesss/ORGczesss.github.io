/* 3D qora tuynuk: nur yo'li gravitatsiyada egilishi har bir piksel uchun hisoblanadi */
(() => {
  "use strict";
  const canvas = document.getElementById("space");
  const gl = canvas.getContext("webgl", { antialias: false });
  if (!gl) return;

  const vertex = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
  const fragment = `
  precision highp float;
  uniform vec2 res;
  uniform float time, elev, azim, dist, shift, roll;

  float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
  float noise(vec2 p){
    vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y);
  }
  float fbm(vec2 p){
    float s=0., a=.5;
    for(int i=0;i<4;i++){ s+=a*noise(p); p*=2.1; a*=.5; }
    return s;
  }
  vec3 stars(vec3 d){
    vec2 uv=vec2(atan(d.z,d.x), asin(clamp(d.y,-1.,1.)));
    vec3 c=vec3(0.);
    for(int i=1;i<=2;i++){
      vec2 g=uv*(60.*float(i)); vec2 id=floor(g);
      float h=hash(id+float(i)*17.);
      vec2 off=fract(g)-.5;
      if(h>.93) c+=vec3(1.,.85+.15*hash(id),.75+.25*h)*smoothstep(.18,0.,length(off))*(h-.93)*14.;
    }
    return c + vec3(.05,.02,.07)*pow(fbm(uv*3.),3.);
  }
  vec4 disk(vec3 hit, vec3 ray){
    float r=length(hit.xz);
    if(r<2.6||r>12.) return vec4(0.);
    float a=atan(hit.z,hit.x) - time*4./pow(r,1.5);
    vec2 q=vec2(cos(a),sin(a));
    float n=fbm(q*2.+vec2(r*2.6, r*1.3));
    float fine=fbm(q*5.+r*7.);
    float fade=smoothstep(2.6,3.2,r)*(1.-smoothstep(7.,12.,r));
    float heat=clamp((r-2.6)/7.,0.,1.);
    vec3 col=mix(vec3(1.,.93,.8), vec3(1.,.48,.12), smoothstep(0.,.35,heat));
    col=mix(col, vec3(.5,.07,.02), smoothstep(.35,1.,heat));
    // Doppler: bizga qarab harakatlanayotgan tomon yorqinroq
    vec3 vel=normalize(vec3(-hit.z,0.,hit.x))*sqrt(.5/(r-1.));
    float beam=pow(sqrt(1.-dot(vel,vel))/(1.-dot(vel,-normalize(ray))),3.);
    float bright=(.25+1.5*n*n+.5*fine*fine)*fade*(3.2/(1.+heat*3.));
    return vec4(col*bright*beam, clamp(fade*(.35+n),0.,1.));
  }
  void main(){
    vec2 uv=(gl_FragCoord.xy-.5*res)/min(res.y,res.x*1.25);
    uv.x-=shift;
    float cr=cos(roll), sr=sin(roll);
    uv=mat2(cr,-sr,sr,cr)*uv;
    vec3 pos=dist*vec3(cos(elev)*sin(azim), sin(elev), cos(elev)*cos(azim));
    vec3 fw=normalize(-pos);
    vec3 rt=normalize(cross(fw,vec3(0,1,0)));
    vec3 up=cross(rt,fw);
    vec3 v=normalize(fw*1.5+rt*uv.x+up*uv.y);
    vec3 p=pos;
    vec3 h=cross(p,v); float h2=dot(h,h);
    vec3 color=vec3(0.); float alpha=0.; bool eaten=false;
    for(int i=0;i<220;i++){
      float r=length(p);
      if(r<1.){ eaten=true; break; }
      if(r>30. && dot(p,v)>0.) break;
      float dt=clamp(.07*r,.04,1.2);
      vec3 old=p;
      v+=-1.5*h2*p/pow(r,5.)*dt;
      p+=v*dt;
      if(old.y*p.y<0.){
        vec4 d=disk(mix(old,p,old.y/(old.y-p.y)), v);
        color+=(1.-alpha)*d.rgb*d.a;
        alpha+=(1.-alpha)*d.a;
        if(alpha>.98) break;
      }
    }
    if(!eaten) color+=(1.-alpha)*stars(normalize(v));
    color=1.-exp(-color*1.15);
    gl_FragColor=vec4(pow(color,vec3(.9)),1.);
  }`;

  function compile(type, source) {
    const s = gl.createShader(type);
    gl.shaderSource(s, source);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s));
    return s;
  }
  const program = gl.createProgram();
  gl.attachShader(program, compile(gl.VERTEX_SHADER, vertex));
  gl.attachShader(program, compile(gl.FRAGMENT_SHADER, fragment));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(program, "p");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const u = {};
  ["res", "time", "elev", "azim", "dist", "shift", "roll"].forEach((n) => (u[n] = gl.getUniformLocation(program, n)));

  // main.js shu qiymatlarni scroll bo'yicha o'zgartiradi
  const view = (window.blackHole = { elev: -0.32, azim: 0, dist: 19, shift: 0.3, roll: -0.18 });
  // Sifat: sekin qurilmada avtomatik pasayadi
  let quality = matchMedia("(max-width: 700px)").matches ? 0.55 : 0.75;
  let last = 0, slow = 0;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  function draw(now) {
    if (last && now - last > 40) slow++; else slow = Math.max(0, slow - 1);
    if (slow > 30 && quality > 0.35) { quality -= 0.1; slow = 0; }
    last = now;
    const w = Math.round(innerWidth * quality), h = Math.round(innerHeight * quality);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    }
    gl.uniform2f(u.res, w, h);
    gl.uniform1f(u.time, calm ? 0 : now / 1000);
    gl.uniform1f(u.elev, view.elev);
    gl.uniform1f(u.azim, view.azim);
    gl.uniform1f(u.dist, view.dist);
    gl.uniform1f(u.shift, innerWidth > 700 ? view.shift : 0);
    gl.uniform1f(u.roll, view.roll);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
})();
