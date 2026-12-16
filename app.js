(() => {
  'use strict';
  const $ = (selector, scope=document) => scope.querySelector(selector);
  const $$ = (selector, scope=document) => Array.from(scope.querySelectorAll(selector));
  const params = new URLSearchParams(location.search);
  const capture = params.has('screenshot');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const hover = matchMedia('(hover: hover) and (pointer: fine)');
  const still = () => motion.matches || params.has('reducedMotion');
  const header = $('header'), pass = $('.pass');
  const scenes = $$('.scene').map(el=>({
    el, sky:$('.sky',el), bank:$('.bank',el), words:$('.words,.opening,.finish',el),
    shot:$('.screen',el), flights:$$('.flight',el), active:false
  }));
  const cuts = [[.102,.216],[.347,.461],[.592,.706],[.837,.951]];
  const stops = [0,.267,.513,.755,1];
  const clamp = n => Math.max(0,Math.min(n,1));
  const ease = t=>t*t*(3-2*t);
  const transform=(el,x,y,s=1,r=0)=>{
    if(el)el.style.transform='translate3d('+x.toFixed(2)+'px,'+y.toFixed(2)+'px,0) scale('+s.toFixed(4)+') rotate('+r.toFixed(3)+'deg)';
  };
  let px=0,py=0,tx=0,ty=0,raf=0,position=0,liveScene=0,settleTimer,travel=0;
  const maxY=()=>Math.max(1,document.documentElement.scrollHeight-innerHeight);
  const resetScene=s=>{
    if(!s.active)return;
    s.el.style.visibility='hidden';
    s.el.style.clipPath='none';
    s.el.inert=true;
    s.active=false;
    for(const el of [s.sky,s.bank,s.words,s.shot,...s.flights])if(el){
      el.style.willChange='auto';
      el.style.transform='none';
      el.style.filter='none';
    }
  };
  function paint(i,p,cut,t,stillFrame,seam){
    const s=scenes[i];
    const w=innerWidth,h=innerHeight, narrow=w<=h, q=Math.min(w,h*1.65);
    const start=i===0?0:cuts[i-1][1],end=i===4?1:cuts[i][0];
    const u=stillFrame?0:clamp((p-start)/(end-start));
    const entering=cut>=0&&i===cut+1, out=cut>=0&&i===cut;
    const approach=entering?(1-t):0, away=out?t:0;
    const x=stillFrame?0:px*q,y=stillFrame?0:py*h;
    const k=(i%2)?-1:1;
    const drift=u*.45+away-approach;
    const planeWeight=i===0?.16:.095;
    s.el.style.clipPath=entering?'inset('+seam.toFixed(4)+'% 0 0 0)':'none';
    if(!s.active){
      for(const el of [s.sky,s.bank,s.words,s.shot,...s.flights])if(el)el.style.willChange='transform';
      s.el.style.visibility='visible';s.active=true;
    }
    s.el.inert=i!==liveScene||cut>=0;
    const skyPan=i===4?.038:0;
    transform(s.sky,-k*q*.022*drift+x*.005,h*(skyPan-.025*drift)+y*.007,1.018+.054*u+.08*away);
    transform(s.bank,(-x*.018-k*q*.038*drift),h*(.047*u+.20*away+.115*approach)-y*.017,1.035+.09*u+.22*away);
    transform(s.words,-x*.0025, -h*(.027*u+.26*away-.13*approach)-y*.003,1+.012*u);
    s.words.style.opacity=String(1-ease(clamp(away*1.9))-ease(clamp(approach*1.9)));
    if(s.shot){
      transform(s.shot,-k*q*(.018*u+.08*away)+x*.009,h*(.034-.068*u+.14*approach-.12*away)+y*.011, .969+.045*u+.085*away);
    }
    s.flights.forEach((flight,j)=>{
      const second=flight.classList.contains('twin-second');
      const a=second?.66:1;
      const small=flight.classList.contains('left-flight');
      const speed=small?(narrow?.28:.039):planeWeight;
      const scale=1+u*(small?-.24:.10)+away*.8-approach*.25;
      const xdist=(speed*u+away*.58-approach*.42)*(narrow?.8:1);
      const rise=(small?(narrow?.085:.24):i===3?.028:narrow?.062:.095)*u+away*(small?.86:.42)-approach*.32;
      transform(flight,(xdist*q-.025*x)*a,-rise*h*a-y*.027,scale,-(small?14:6)*u-away*13);
    });
  }
  function render(p){
    let cut=-1,t=0,i=0;
    const reduced=still();
    for(let j=0;j<cuts.length;j++){
      const [a,b]=cuts[j];
      if(p>=b){i=j+1;continue;}
      if(p>a){
        t=ease((p-a)/(b-a));
        if(reduced){if(t>=.5)i++;}
        else cut=j;
      }
      break;
    }
    liveScene=cut>=0&&t>=.5?i+1:i;
    const show=p>.006;
    header.classList.toggle('on',show);
    header.classList.toggle('deep',liveScene===2||liveScene===3);
    header.inert=!show;
    // Both flanks of the passing cloud start and finish completely off camera.
    const depth=innerWidth<=innerHeight?.76:Math.max(innerWidth/innerHeight*.6469,1.0125);
    const seam=100*((1-t)+(1-2*t)*depth*.74);
    scenes.forEach((s,n)=>{
      if(n===i||(cut>=0&&n===i+1))paint(n,p,cut,t,reduced,clamp(seam/100)*100);
      else resetScene(s);
    });
    if(cut>=0){
      const down=innerHeight*(seam/100-.5);
      pass.classList.toggle('evening',i===2||i===1);
      pass.style.visibility='visible';pass.style.willChange='transform';
      transform(pass,0,down);
      const focus=ease(clamp(1-Math.abs(.5-t)*4.7));
      pass.style.filter=focus<.01?'none':'blur('+(focus*9).toFixed(2)+'px)';
      // The two opaque hems overlap. Their shared seam masks the scene boundary.
      const vx=innerWidth*(i%2?1:-1)*(t-.5)*.11;
      transform($('.top',pass),vx,0,1);
      transform($('.bottom',pass),-vx,0,1.002);
    }else{
      pass.style.visibility='hidden';pass.style.willChange='auto';pass.style.transform='none';pass.style.filter='none';
    }
    position=p;
  }
  let direct=params.has('p')?clamp(Number(params.get('p'))||0):null;
  function draw(){
    raf=0;
    px+=(tx-px)*.12;py+=(ty-py)*.12;
    render(direct??clamp(scrollY/maxY()));
    if(Math.abs(tx-px)+Math.abs(ty-py)>.001)invalidate();
  }
  function invalidate(){if(!raf)raf=requestAnimationFrame(draw)}
  function jump(index){
    clearTimeout(settleTimer);
    const to=stops[Math.max(0,Math.min(stops.length-1,index))];
    direct=null;
    window.scrollTo({top:to*maxY(),behavior:still()||capture?'instant':'smooth'});
    invalidate();
  }
  let lastY=scrollY;
  addEventListener('scroll',()=>{
    if(capture&&direct!==null)return;
    direct=null; travel=scrollY-lastY; lastY=scrollY;invalidate();
    clearTimeout(settleTimer);
    if(capture||still())return;
    settleTimer=setTimeout(()=>{
      const i=cuts.findIndex(([a,b])=>position>a&&position<b);
      if(i<0||$('dialog[open]'))return;
      const [a,b]=cuts[i];
      const portion=(position-a)/(b-a);
      const forward=travel>0||(travel===0&&portion>=.5);
      window.scrollTo({top:(forward?b+.006:a-.006)*maxY(),behavior:'smooth'});
    },240);
  },{passive:true});
  addEventListener('resize',invalidate);
  motion.addEventListener('change',()=>{tx=ty=px=py=0;invalidate()});
  addEventListener('pointermove',e=>{
    if(!hover.matches||still()||capture||$('dialog[open]'))return;
    tx=e.clientX/innerWidth*2-1;ty=e.clientY/innerHeight*2-1;invalidate();
  },{passive:true});
  document.documentElement.addEventListener('pointerleave',()=>{tx=ty=0;invalidate()});
  $('#home').onclick=e=>{e.preventDefault();jump(0)};

  const images=[
    ['Review','在同一场对话里交接','Claude Code 改完代码后，Codex 顺着原来的要求继续审查。'],
    ['COMPARE','同时听听不同方案','给多个助手同一个问题，选中一份回答就能沿着它继续。'],
    ['GRAPH','把分工放到一张图上','左边继续聊，右边调整执行顺序、依赖和每一步的助手。'],
    ['DIFF','并排核对实际改动','两份候选各自在独立副本里工作。看过差异，再决定合入哪一份。'],
    ['DECIDE','在收件箱里做选择','各个会话需要你决定的事都会出现在这里。'],
    ['Approval','让改动在批准后生效','先核对文件和修改内容，再批准、拒绝或补充意见。'],
    ['FINISH','回到主会话继续','工作流结束后，沿着已经采纳的结果和审查意见继续讨论。']
  ];
  const gallery=$('#showcase'),preview=$('.preview'),shot=$('#bigshot'),zoom=$('#magnify');
  let page=0;
  function enlarge(on){
    preview.classList.toggle('zoomed',on);
    zoom.setAttribute('aria-pressed',String(on));zoom.setAttribute('aria-label',on?'适应窗口':'原尺寸查看');
    preview.scrollLeft=on?(preview.scrollWidth-preview.clientWidth)/2:0;
    preview.scrollTop=0;
  }
  function select(n){
    page=(n+images.length)%images.length;
    const [name,title,body]=images[page];
    enlarge(false);shot.alt=title;shot.src='assets/app/'+name+'.png';
    $('.description strong').textContent=title;
    $('.description p').textContent=body;
    $$('.dots button').forEach((el,i)=>el.setAttribute('aria-current',String(i===page)));
  }
  images.forEach((item,i)=>{
    const dot=document.createElement('button');
    dot.setAttribute('aria-label',item[1]);dot.onclick=()=>select(i);
    $('.dots').append(dot);
  });
  $('.prev').onclick=()=>select(page-1);$('.next').onclick=()=>select(page+1);
  zoom.onclick=shot.onclick=()=>enlarge(!preview.classList.contains('zoomed'));
  let touch;
  preview.ontouchstart=e=>{touch=e.touches[0].clientX};
  preview.ontouchend=e=>{
    if(preview.classList.contains('zoomed'))return;
    const d=e.changedTouches[0].clientX-touch;if(Math.abs(d)>48)select(page-Math.sign(d));
  };
  function openSheet(modal){
    $('dialog[open]')?.close();modal.showModal();modal.scrollTop=0;
  }
  $$('[data-gallery]').forEach(el=>el.onclick=()=>{select(+el.dataset.gallery);openSheet(gallery)});
  $$('[data-open]').forEach(el=>el.onclick=()=>openSheet(document.getElementById(el.dataset.open)));
  $$('[data-dismiss]').forEach(el=>el.onclick=()=>el.closest('dialog').close());
  $$('dialog').forEach(d=>d.addEventListener('click',e=>{
    const r=d.getBoundingClientRect();
    if(e.target===d&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))d.close();
  }));
  addEventListener('keydown',e=>{
    if(e.altKey||e.metaKey||e.ctrlKey)return;
    if(gallery.open&&['ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault();select(page+(e.key==='ArrowLeft'?-1:1));return;
    }
    if($('dialog[open]'))return;
    const index=({ArrowRight:liveScene+1,ArrowLeft:liveScene-1,PageDown:liveScene+1,PageUp:liveScene-1,Home:0,End:4})[e.key];
    if(index!==undefined){e.preventDefault();jump(index)}
  });

  const loader=$('#stage-loader');
  if(capture)loader.style.display='none';
  const loaded=img=>new Promise(resolve=>{
    if(img.complete&&img.naturalWidth>0){resolve();return;}
    const max=setTimeout(resolve,5000);
    const done=()=>{clearTimeout(max);resolve()};
    img.addEventListener('load',done,{once:true});img.addEventListener('error',done,{once:true});
  });
  if(direct!==null)window.scrollTo(0,direct*maxY());
  render(direct??clamp(scrollY/maxY()));
  const first=capture?$$('.scene img,header img,.pass img'):$$('.cover img');
  Promise.all([...first.map(loaded),document.fonts.ready]).then(()=>{
    loader.classList.add('gone');
    if(!capture){
      const warm=new Map($$('.scene:not(.cover) img').map(img=>[img.src,img]));
      (async()=>{for(const img of warm.values())try{await img.decode()}catch{}})();
    }
    requestAnimationFrame(()=>requestAnimationFrame(()=>{document.body.id='screenshot-ready'}));
  });
})();
