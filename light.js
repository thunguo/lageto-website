// Two continuous, twisted strips of translucent material. Light follows the
// normal across the section; the score lines follow the twist and the fold.
function createLight(canvas, invalidate) {
  const fragment = `
 precision highp float;
 uniform vec2 res, tilt;
 uniform float time, dusk, open, phase, wave;
 float sq(float x){return x*x;}
 vec3 fold(vec3 bg,vec2 p,float t,float id,float strength){
   float x=p.x;
   float s=x*3.64+t*.32+id*1.21;
   float a=sin(s),b=cos(6.3*x-.214*t+id);
   float lift=.46+.13*cos(phase*.69+id*1.23);
   float line=mix(lift,.412,open)+.127*a+.076*b+.06*x;
   float protect=1.-smoothstep(.12,.45,abs(x));
   line+=open*protect*.156+(1.-open)*.047;
   float theta=3.53*x-.25*t+id*.73;
   float width=.073+.108*sqrt(.016+sq(cos(theta)))+.055*sin(5.4*x+.3*t+id);
   float y=p.y-line;float k=y/width;
   vec3 cold=mix(vec3(.32,.43,.98),vec3(.01,.70,.98),.5+.5*sin(s*1.3+.8*id));
   bg=mix(bg,cold,.16*strength*exp(-4.6*abs(y)));
   if(abs(k)>1.7)return bg;
   float bend=k+.39*sin(2.34*x+t*.52)*k*k;
   float angle=sin(theta)*cos(1.84*bend+.34*cos(s))+.24*bend+.36*a;
   float h=.5+.5*sin(angle*4.15+1.42*x+t*.24);
   float f=.5+.5*cos(s*1.27+id+.44*k);
   vec3 silk=mix(vec3(.13,.026,.64),vec3(.028,.292,1.),smoothstep(.05,.69,f));
   silk=mix(silk,vec3(.0,.835,.957),smoothstep(.62,1.,f));
   silk*=.72+.33*h;
   float glint=.42*exp(-sq((angle-.46)*7.))+.26*exp(-sq((angle+.48)*3.3));
   float face=pow(abs(k),3.);
   float edge=exp(-sq((abs(k)-.985)*62.));
   float trace=sin(100.*(k+.18*bend)+.52*t);
   silk=mix(silk,vec3(.71,.95,1.),clamp(glint+.22*face+.026*trace,0.,.89));
   silk+=vec3(.58,.85,.99)*(.67*edge+.19*exp(-sq(16.*(bend+.4))));
   float mask=1.-smoothstep(.975,1.015,abs(k));
   float alpha=.88-.29*smoothstep(.08,.63,k)+.07*sin(theta);
   bg=mix(bg,silk,mask*alpha*strength);
   float strand=k-.60*cos(3.*x+t*.17+id)-.19*a;
   float fade=1.-smoothstep(.33,.72,abs(strand));
   float q=strand*59.+.41*sin(x*7.+t*.45);
   float hairs=pow(max(0.,sin(q)),5.)*fade;
   float light=exp(-sq((x+.42*sin(t*.53+id))*6.));
   bg=mix(bg,mix(cold,vec3(.97,1.,1.),mask),hairs*.68*strength);
   bg+=strength*(.17+light*.32)*fade*exp(-sq(strand*43.));
   return bg;
 }
 void main(){
   vec2 p=gl_FragCoord.xy/res.xy-.5;
   float t=time+phase*.64;
   p+=tilt*.018;
   float aspect=res.x/res.y;
   float shade=dot(p,p);
   vec3 day=vec3(1.,1.,1.)-shade*vec3(.388,.29,.075);
   day+=vec3(.03,.01,0.)*sin(6.*p.y+1.8)*cos(3.*p.x);
   vec3 night=vec3(.026,.038,.087)+vec3(.032,.042,.139)*exp(-sq(2.*length(p-vec2(-.3,.06))));
   vec3 col=mix(day,night,dusk);
   float pulse=wave*exp(-sq((p.y+.04*sin(6.*p.x+time*1.3))*7.));
   col=mix(col,vec3(.38,.68,1.),pulse*.37);
   p.x*=clamp(aspect*.83,.82,1.35);
   float intensity=mix(.26,1.,open);
   p.y+=.13*wave;
   col=fold(col,p,t,2.83,intensity);
   col=fold(col,-p,t*.89+.45,.3,intensity);
   // On entering or leaving the session the strands converge into a single waveform.
   float intro=smoothstep(.16,.50,phase)*(1.-smoothstep(.50,.83,phase));
   float outro=smoothstep(9.25,9.58,phase)*(1.-smoothstep(9.58,9.90,phase));
   float beat=intro+outro;
   if(beat>.001){
     float x=p.x;
     float n=p.y-.082*sin(8.9*x+time*.73)-.05*sin(x*14.-time*.96);
     float w=.088+.057*sin(8.*x+time*.9)+.021*cos(12.*x);
     float y=n/w;
     float mask=1.-smoothstep(.45,1.,abs(y));
     float curve=cos(68.*y+sin(12.*x+time));
     float line=pow(.5+.5*curve,3.);
     float blue=.5+.5*cos(6.*x-time*.56+.4*y);
     vec3 color=mix(vec3(.016,.12,.88),vec3(0.,.79,.99),blue);
     col=mix(col,color,beat*(.48*exp(-3.*y*y)+.51*mask*line));
   }
   float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
   gl_FragColor=vec4(col+(grain-.5)*.009,1.);
 }`;
  const gl = canvas.getContext('webgl', {
    alpha: false,
    antialias: false,
    powerPreference: 'low-power',
    depth: false,
  });
  let program,
    loc = {},
    screenScale = 1;
  function setup() {
    program = gl.createProgram();
    for (const [type, source] of [
      [gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'],
      [gl.FRAGMENT_SHADER, fragment],
    ]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
        throw new Error(gl.getShaderInfoLog(shader));
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const pos = gl.getAttribLocation(program, 'p');
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(pos);
    gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);
    for (const name of ['time', 'open', 'phase', 'dusk', 'res', 'tilt', 'wave'])
      loc[name] = gl.getUniformLocation(program, name);
  }
  if (gl) {
    try {
      setup();
    } catch (e) {
      console.warn(e.message);
      program = null;
    }
    canvas.addEventListener('webglcontextlost', (e) => e.preventDefault());
    canvas.addEventListener('webglcontextrestored', () => {
      setup();
      resize();
    });
  }
  if (!program) {
    const backup = canvas.cloneNode(false);
    canvas.replaceWith(backup);
    canvas = backup;
  }
  const ctx = program ? null : canvas.getContext('2d');
  function resize() {
    screenScale = Math.min(
      devicePixelRatio,
      1.55,
      Math.sqrt(2500000 / (canvas.clientWidth * canvas.clientHeight)),
    );
    canvas.width = Math.ceil(canvas.clientWidth * screenScale);
    canvas.height = Math.ceil(canvas.clientHeight * screenScale);
    if (program) gl.viewport(0, 0, canvas.width, canvas.height);
    invalidate();
  }
  resize();
  new ResizeObserver(resize).observe(canvas);
  return function light(time, p, dark, bookend, tilt, flash) {
    const { width: w, height: h } = canvas;
    if (program) {
      gl.uniform1f(loc.time, time);
      gl.uniform1f(loc.open, bookend);
      gl.uniform1f(loc.phase, p);
      gl.uniform1f(loc.dusk, dark);
      gl.uniform1f(loc.wave, flash);
      gl.uniform2f(loc.tilt, ...tilt);
      gl.uniform2f(loc.res, w, h);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      return;
    }
    // A path-rendered score is also available without GPU acceleration.
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#f6f9ff';
    ctx.fillRect(0, 0, w, h);
    ctx.globalAlpha = dark;
    ctx.fillStyle = '#10152c';
    ctx.fillRect(0, 0, w, h);
    for (const sign of [-1, 1]) {
      const gradient = ctx.createLinearGradient(0, 0, w, 0);
      gradient.addColorStop(0, '#2114be');
      gradient.addColorStop(0.45, '#0d6aff');
      gradient.addColorStop(1, '#06e2ef');
      ctx.strokeStyle = gradient;
      for (let i = -36; i <= 36; i++) {
        ctx.globalAlpha = (0.25 + 0.38 * bookend) * (1 - Math.abs(i) / 50);
        ctx.beginPath();
        for (let j = 0; j <= 100; j++) {
          const x = j * 0.01,
            y =
              sign *
              (0.46 +
                0.135 * Math.sin(5 * x + 0.45 * time + p + sign) +
                0.0039 * i * Math.cos(7 * x - 0.29 * time));
          ctx.lineTo(x * w, (0.5 + y) * h);
        }
        ctx.lineWidth = h * 0.0026;
        ctx.stroke();
      }
    }
  };
}
