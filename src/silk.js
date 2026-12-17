// A twisted, translucent strip with a narrow specular edge. The moving
// silhouette comes from the projected cross section of the strip.
const frag = `
precision highp float;
uniform vec2 size,tilt;
uniform float t,night,opening;
float sq(float x){return x*x;}
float gaussian(float x){return exp(-x*x);}
vec3 stroke(vec3 base, vec2 p,float side,float time,float phase) {
 float x=p.x;
 float angle=x*5.2+time*.23+phase+side*.22;
 float y0=.589-.19*cos(x*3.9+.35*time+phase*.17)
     +.127*sin(6.4*x+phase*.91-.26*time);
 float amp=.083+.044*sin(x*2.2-.4*time+phase);
 float fold=sin(angle);
 float W=(.042+amp)*sqrt(.038+sq(fold));
 float y=p.y-y0;
 float h=y/W;
 float d=abs(y)-W;
 float s=.5+.5*sin(3.2*x+phase-.28*time);
 vec3 ink=mix(vec3(.165,.041,.76),vec3(.015,.29,.997),smoothstep(.1,.65,s));
 ink=mix(ink,vec3(.027,.86,.94),smoothstep(.57,1.,s));
 float e=.04/(.04+abs(d));
 float spec=gaussian((x-.2*cos(.33*time+phase))*5.);
 float k=clamp(h,-1.,1.);
 float thick=sqrt(max(.0,1.-k*k));
 float n=fold*k+.18*thick*cos(angle);
 float bend=sin(2.9*x+.37*time+phase);
 vec3 trans=mix(ink,vec3(.88,.95,1.),.56+.23*sin(n*3.+.41*time));
 vec3 body=ink*(.81+.18*thick+.14*bend+.10*k);
 body=mix(body,trans,.16+.67*gaussian((n-.27)*2.6));
 body+=vec3(.21,.38,.54)*gaussian((n+.4*bend-.14)*6.);
 body+=vec3(.49,.75,.92)*(.54*gaussian((n+.5*bend-.32)*22.)+.24*gaussian((k-.95)*61.));
 body+=vec3(.65,.84,1.)*(.55*gaussian(d*1050.)+.23*spec);
 float shine=.5+.5*cos((k+(.033*sin(4.*k)))*172.);
 body+=vec3(.041,.073,.11)*shine*(1.-thick*.86);
 float haze=gaussian((y+.045)/.145)*.12;
 base=mix(base,ink,haze+.13*e);
 float a=(1.-smoothstep(-.0012,.0012,d))*(.78+.18*bend);
 base=mix(base,body,a);
 float filament=y+.085*cos(x*3.5+phase+time*.23)+.045;
 float width=.032+.025*sin(x*4.1+phase+time*.22);
 float q=filament/width;
 float line=pow(.5+.5*cos(q*42.),7.);
 float glow=gaussian(filament*11.)*.16;
 vec3 thread=mix(ink,vec3(.88,.99,1.),.26+.6*spec);
 return mix(base,thread,(line*.43+.12)*gaussian(q*.86)+glow);
}
void main(){
 vec2 uv=gl_FragCoord.xy/size-.5;
 float a=size.x/size.y;
 vec2 p=vec2(uv.x*(1.12+.45*min(a,2.4)),uv.y);
 p+=tilt*vec2(.02,.018);
 float u=t*.46;
 p.y+=uv.x*.34+.047*sin(u*.59+3.*uv.x);
 vec3 ground=mix(vec3(.925,.953,1.),vec3(.995,.998,1.),gaussian(length(uv)*3.));
 ground=mix(ground,vec3(.043,.054,.119),night);
 vec3 c=ground;
 p.y*=(.84+.22*opening);
 if(p.y>.04)c=stroke(c,p,1.,u,3.45);
 if(p.y<-.04)c=stroke(c,-p,-1.,u,1.17);
 float show=smoothstep(.12,.4,length(uv*vec2(1.,.77)));
 c=mix(ground,c,show*(.74+.26*opening)*(.99-.49*night));
 float noise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;
 gl_FragColor=vec4(c+noise*.012,1.);
}`;

function compile(gl) {
  const program = gl.createProgram();
  function add(type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  add(gl.VERTEX_SHADER, 'attribute vec2 p; void main(){gl_Position=vec4(p,0.,1.);}');
  add(gl.FRAGMENT_SHADER, frag);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const p = gl.getAttribLocation(program, 'p');
  gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
  gl.enableVertexAttribArray(p);
  const [size, t, tilt, night, opening] = ['size', 't', 'tilt', 'night', 'opening'].map((key) =>
    gl.getUniformLocation(program, key),
  );
  return (w, h, at, dark, o, x, y) => {
    gl.viewport(0, 0, w, h);
    gl.uniform2f(size, w, h);
    gl.uniform1f(t, at);
    gl.uniform1f(night, dark);
    gl.uniform2f(tilt, x, y);
    gl.uniform1f(opening, o);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}
function painter(canvas) {
  const ctx = canvas.getContext('2d');
  return (w, h, time, dark, opening) => {
    if (!ctx) return;
    ctx.save();
    ctx.fillStyle = '#f6f9ff';
    ctx.fillRect(0, 0, w, h);
    ctx.globalAlpha = dark;
    ctx.fillStyle = '#10152a';
    ctx.fillRect(0, 0, w, h);
    ctx.translate(w / 2, h / 2);
    const gradient = ctx.createLinearGradient(-w * 0.5, 0, w * 0.5, 0);
    gradient.addColorStop(0, '#3600d0');
    gradient.addColorStop(0.45, '#2354ff');
    gradient.addColorStop(0.93, '#0adbff');
    for (const d of [-1, 1]) {
      ctx.rotate(Math.PI);
      ctx.strokeStyle = gradient;
      for (let n = -42; n <= 42; n++) {
        const f = n / 42;
        ctx.globalAlpha = (0.77 - 0.28 * dark) * (0.78 - 0.48 * Math.abs(f));
        ctx.lineWidth = (n % 3 === 0 ? 0.002 : 0.0009) * h;
        ctx.beginPath();
        for (let i = 0; i <= 74; i++) {
          const p = i / 74 - 0.5;
          const y =
            0.53 +
            0.34 * p +
            0.145 * Math.sin(p * 9 + d * 0.57 + time * 0.18) +
            f * 0.138 * Math.cos(p * 6 - time * 0.14 + d) +
            0.07 * (1 - opening);
          ctx.lineTo(w * p, h * y);
        }
        ctx.stroke();
      }
    }
    ctx.restore();
  };
}
export function silk(canvas, refresh) {
  let paint,
    gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
  if (gl)
    try {
      paint = compile(gl);
    } catch {
      gl = null;
    }
  if (!gl) {
    const node = canvas.cloneNode(false);
    canvas.replaceWith(node);
    canvas = node;
    paint = painter(canvas);
  } else {
    canvas.addEventListener('webglcontextlost', (e) => e.preventDefault());
    canvas.addEventListener('webglcontextrestored', () => {
      paint = compile(gl);
      refresh();
    });
  }
  return {
    fit(w, h) {
      const scale = Math.min(1.7, devicePixelRatio, Math.sqrt(2500000 / (w * h)));
      canvas.width = Math.round(w * scale);
      canvas.height = Math.round(h * scale);
    },
    paint(...args) {
      paint(canvas.width, canvas.height, ...args);
    },
  };
}
