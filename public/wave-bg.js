(() => {
  if (typeof document === 'undefined') return;
  let canvas = document.getElementById('life-fluid-bg');
  if (!canvas) {
    canvas = document.createElement('canvas');
    canvas.id = 'life-fluid-bg';
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;z-index:1;pointer-events:none;display:block;';
    document.body.insertBefore(canvas, document.body.firstChild);
  }
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const gl = canvas.getContext('webgl', { antialias: true, alpha: false, powerPreference: 'high-performance' });
  const VERT = 'attribute vec2 aPos;void main(){gl_Position=vec4(aPos,0.0,1.0);}';
  const FRAG = `precision highp float;
uniform vec2 uRes;
uniform float uTime;
vec4 silkRibbon(vec2 uv,float yTop,float yBot,vec3 cTop,vec3 cMid,vec3 cBot,vec3 rimCol,float bodyAlpha,float rimStrength){
  float lo=min(yTop,yBot),hi=max(yTop,yBot),h=max(hi-lo,0.008),f=0.0045;
  float inside=smoothstep(lo-f,lo+f,uv.y)*(1.0-smoothstep(hi-f,hi+f,uv.y));
  float v=clamp((uv.y-lo)/h,0.0,1.0),vf=mix(v,1.0-v,step(yTop,yBot));
  vec3 bodyCol=mix(cBot,cMid,smoothstep(0.0,0.52,vf));
  bodyCol=mix(bodyCol,cTop,smoothstep(0.42,1.0,vf));
  bodyCol*=(0.76+0.34*pow(sin(vf*3.14159265),1.45));
  float dTop=abs(uv.y-hi),dBot=abs(uv.y-lo);
  float rimTop=exp(-pow(dTop/0.0095,1.65))*1.15;
  float rimBot=exp(-pow(dBot/0.0115,1.65))*0.72;
  float outerHalo=exp(-pow(min(dTop,dBot)/0.048,1.35))*0.36;
  float alpha=clamp(inside*bodyAlpha*(0.58+0.42*pow(abs(vf*2.0-1.0),1.8)),0.0,1.0);
  vec3 rgb=bodyCol*alpha+rimCol*(rimTop*rimStrength+rimBot*rimStrength*0.62)*inside;
  rgb+=rimCol*(rimTop*0.36+rimBot*0.22)*(1.0-inside)+mix(cMid,rimCol,0.45)*outerHalo*0.42;
  return vec4(rgb,alpha);
}
void main(){
  vec2 uv=gl_FragCoord.xy/uRes.xy;
  float t=uTime,x=uv.x;
  vec2 center=vec2(0.50+sin(t*0.16)*0.05,0.48+cos(t*0.13)*0.04);
  vec3 col=mix(vec3(0.14,0.025,0.0),vec3(0.024,0.004,0.0),smoothstep(0.0,0.85,length((uv-center)*vec2(1.0,1.25))));
  float r1Top=0.78+0.18*sin(x*3.2+0.35+t*0.28)-0.16*smoothstep(0.15,0.78,x);
  float r1Bot=0.26+0.14*sin(x*3.6-0.85-t*0.22)+0.08*cos(x*2.1+t*0.18);
  vec4 s1=silkRibbon(uv,r1Top,r1Bot,vec3(0.95,0.28,0.02),vec3(0.76,0.10,0.005),vec3(0.28,0.02,0.0),vec3(1.0,0.56,0.14),0.90,0.62);
  float r2Top=0.52+0.19*sin(x*3.0-1.55+t*0.31)+0.22*smoothstep(0.42,0.95,x);
  float r2Bot=0.14+0.13*sin(x*3.4-1.1+t*0.26)+0.16*pow(max(0.0,x-0.36),1.35);
  vec4 s2=silkRibbon(uv,r2Top,r2Bot,vec3(1.0,0.64,0.08),vec3(0.95,0.26,0.01),vec3(0.55,0.05,0.0),vec3(1.0,0.82,0.32),0.88,0.90);
  float arch=sin(x*3.35-1.25+t*0.34),twist=0.03+0.22*smoothstep(0.18,0.72,x)+0.06*sin(x*5.2+t*0.42);
  float r3Center=0.58+0.23*arch+0.05*sin(t*0.27);
  float r3Top=r3Center+twist*sin(x*2.75-0.38+t*0.20),r3Bot=r3Center-twist*cos(x*2.45-0.52+t*0.22)*0.68;
  vec4 s3=silkRibbon(uv,r3Top,r3Bot,vec3(1.0,0.84,0.26),vec3(1.0,0.48,0.03),vec3(0.84,0.18,0.01),vec3(1.0,0.95,0.72),0.86,1.35);
  float r4Top=r3Center+0.095*sin(x*3.8+0.4+t*0.38)+0.04,r4Bot=r3Center-0.065*cos(x*3.1-0.6+t*0.30)-0.025;
  vec4 s4=silkRibbon(uv,r4Top,r4Bot,vec3(1.0,0.92,0.62),vec3(1.0,0.62,0.16),vec3(0.92,0.28,0.02),vec3(1.0,0.97,0.82),0.42,0.95);
  col=col*(1.0-s1.a*0.68)+s1.rgb*0.95;
  col=col*(1.0-s2.a*0.48)+s2.rgb*0.92;
  col=col*(1.0-s3.a*0.38)+s3.rgb*1.02;
  col+=s4.rgb*0.52;
  float bd=length((uv-vec2(0.55,0.56))*vec2(1.15,1.65));
  col+=vec3(0.95,0.34,0.03)*exp(-bd*bd*3.4)*0.16;
  col=(col*(2.51*col+0.03))/(col*(2.43*col+0.59)+0.14);
  col*=(0.48+0.52*smoothstep(1.05,0.34,length((uv-0.5)*vec2(1.22,1.38))));
  gl_FragColor=vec4(clamp(col,0.0,1.0),1.0);
}`;
  let draw = null;
  if (gl) {
    const compile = (type, src) => {
      const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
    };
    const vs = compile(gl.VERTEX_SHADER, VERT), fs = compile(gl.FRAGMENT_SHADER, FRAG);
    if (vs && fs) {
      const prog = gl.createProgram(); gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
      if (gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        gl.useProgram(prog);
        const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,1,-1,-1,1,1,1]), gl.STATIC_DRAW);
        const aPos = gl.getAttribLocation(prog, 'aPos');
        gl.enableVertexAttribArray(aPos); gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
        const uRes = gl.getUniformLocation(prog, 'uRes'), uTime = gl.getUniformLocation(prog, 'uTime');
        const resize = () => {
          const dpr = Math.min(window.devicePixelRatio || 1, 2);
          canvas.width = Math.floor(window.innerWidth * dpr);
          canvas.height = Math.floor(window.innerHeight * dpr);
          gl.viewport(0, 0, canvas.width, canvas.height);
        };
        resize(); window.addEventListener('resize', resize);
        draw = (t) => { gl.uniform2f(uRes, canvas.width, canvas.height); gl.uniform1f(uTime, t); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
      }
    }
  }
  if (!draw) return;
  let simTime = 0, lastTs = 0;
  const loop = (ts) => {
    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.05, (ts - lastTs) / 1000); lastTs = ts;
    if (!reduced) simTime += dt;
    draw(simTime);
    if (!reduced) requestAnimationFrame(loop);
  };
  draw(0);
  if (!reduced) requestAnimationFrame(loop);
})();
