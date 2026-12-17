(() => {
  const $ = s => document.querySelector(s), all = s => Array.from(document.querySelectorAll(s));
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = n => Math.max(0, Math.min(n, 1));
  const stages = [
    ['起稿','从一句话开始。','给播放器加上无缝切歌，别截掉上一首的尾音。'],
    ['接力','换 Codex 来听听。','那现场录音呢？'],
    ['讨论','掌声，留在哪一首？','两种做法都试试。'],
    ['并行','两条路，同时试。'],
    ['融合','两种场景，各取所长。'],
    ['决定','只剩一件事，请你定。']
  ];
  const stops = all('.stops i');
  const stage = $('.stage'), panels = all('.workspace>div');
  let step = -1, length, frame = 0, choice = 2, playing, token = 0;

  // A continuous calligraphic path. Each strand is a slight variation of the same gesture.
  function strand(v, phase) {
    const p = Math.sin(phase)*17, q = Math.cos(phase*1.7)*14;
    return 'M-120 '+(898+v*70)+
      ' C'+(495+v*40)+' '+(942-v*35)+' '+(581+v*42)+' '+(609+q)+' '+(691+v*58)+' '+(358+p)+
      ' C'+(819+v*62)+' '+(69+p+v*68)+' '+(1116-v*38)+' '+(-76+v*69)+' '+(1180-v*41)+' '+(110+v*53+q)+
      ' C'+(1254-v*60)+' '+(342+v*48)+' '+(759+v*46)+' '+(540+p+v*16)+' '+(527-v*48)+' '+(665+p-v*34)+
      ' C'+(248-v*8)+' '+(843-v*50)+' '+(928+q)+' '+(943+v*34)+' 1430 '+(603+v*47);
  }
  const rail = $('#rail'), light = $('#light');
  rail.setAttribute('d',strand(0,0));
  length = rail.getTotalLength();
  const paths = [];
  for(let i=0;i<145;i++) {
    const t = (i-72)/72;
    const d = strand(t, i*.46);
    const alpha = i%5 ? .37 : .64;
    paths.push('<path d="'+d+'" stroke="url(#'+(i%4 ? 'strand':'fine')+')" stroke-opacity="'+alpha+'" stroke-width="'+(i%7 ? .93:1.7)+'"/>');
  }
  $('#silk').innerHTML = paths.join('');
  const point = t => rail.getPointAtLength(t * length);
  const tags = [point(.267),point(.584)];
  all('.tag').forEach((tag,i)=>{
    tag.style.left=tags[i].x/13+'%';
    tag.style.top=tags[i].y/8.8+'%';
  });
  function glint(progress){
    if(motion.matches || progress<=0 || progress>=1) {
      light.style.opacity=0;
      return;
    }
    const p=point(.267+.317*clamp(progress/.18));
    const r=$('.figure').getBoundingClientRect();
    let x=r.left+p.x*r.width/1300, y=r.top+p.y*r.height/880;
    const t=clamp((progress-.18)/.82);
    if(t){
      const caret=$('#caret').getBoundingClientRect();
      x+=(caret.left-x)*t+Math.sin(t*Math.PI)*Math.min(innerWidth*.12,145);
      y+=(caret.top+caret.height/2-y)*t;
    }
    light.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+(1-.68*t)+')';
    light.style.opacity=clamp(Math.min(progress,1-progress)*16);
  }
  const tabs = stages.map(([text],i) => {
    const a=document.createElement('a');
    a.textContent=text;
    a.href='#'+stops[i].id;
    $('.dock nav').append(a);
    return a;
  });
  const icon = name => '<svg aria-hidden="true"><use href="#'+name+'"/></svg>';
  const setContext = show => {
    $('#material').hidden = !show;
    $('.context').setAttribute('aria-expanded',String(show));
  };
  function appear(el) {
    if (motion.matches) return;
    el.getAnimations().filter(a=>a.id==='reveal').forEach(a=>a.cancel());
    el.animate([{opacity:.25,translate:'0 12px'},{opacity:1,translate:'0 0'}],
      {id:'reveal',duration:390,easing:'cubic-bezier(.2,.75,.2,1)'});
  }
  function render(i) {
    if(step===i) return;
    stopPlayback();
    step=i;
    const panel=panels[Math.max(0,i-2)];
    panels.forEach(node=>node.inert=node!==panel);
    tabs.forEach((tab,j)=>i===j?tab.setAttribute('aria-current','step'):tab.removeAttribute('aria-current'));
    stage.dataset.at=i;
    $('#line').textContent=stages[i][1];
    setContext(false);
    appear($('#line'));
    if(i<=2){
      $('.input span').textContent=stages[i][2];
      $('#actor').src=$(i?'.tag.two img':'.tag.one img').src;
      $('#name').textContent=i?'Codex':'Claude Code';
      appear($('.input'));
      appear($('.tools>div'));
    }
  }
  function sync(){
    frame=0;
    const y=-$('#story').getBoundingClientRect().top;
    const span=stops[0].getBoundingClientRect().height;
    const i=Math.min(5,Math.max(0,Math.floor(y/span+.49)));
    render(i);
    glint(1+y/$('#story').offsetTop);
    if(playing && (playing.closest('#end') ? y<span*5.45 : y < -span || y>span*6.16)) stopPlayback();
  }
  function request(){ if(!frame) frame=requestAnimationFrame(sync); }
  addEventListener('resize',request);
  addEventListener('scroll',request,{passive:true});
  function move(next){
    const target = next<0 ? $('.hero') : stops[next] || $('#end');
    target.scrollIntoView({block:'start'});
  }
  $('#prev').onclick=()=>move(step-1);
  $('#next').onclick=$('.send').onclick=()=>move(step+1);
  $('.context').onclick=()=>setContext($('#material').hidden);
  const nodes=all('.network button'), originalHint=$('#hint').textContent;
  nodes.forEach(button=>button.onclick=()=>{
    const on=button.getAttribute('aria-pressed')!=='true';
    nodes.forEach(other=>other.setAttribute('aria-pressed',String(other===button && on)));
    $('#hint').textContent=on?button.dataset.hint:originalHint;
    appear($('#hint'));
  });

  // The two envelopes share the same timeline as the music in sound.js.
  function waveform(seconds){
    const tracks=['',''];
    for(let i=0;i<86;i++){
      const t=(i+.5)*6/86;
      const mix=seconds?clamp((t-3)/seconds+.5):Number(t>3);
      const amplitude=.32+.43*Math.abs(Math.cos(i*.37))+.25*Math.sin(i*1.32);
      [Math.cos(mix*Math.PI/2),Math.sin(mix*Math.PI/2)].forEach((gain,j)=>{
        if(gain<.01) return;
        const h=2+gain*amplitude*40;
        tracks[j]+='M'+(3+i*6+j*1.2)+' '+(42-h)+'v'+h*2;
      });
    }
    return '<svg viewBox="0 0 517 84" preserveAspectRatio="none" aria-hidden="true">'+
      tracks.map((d,i)=>'<path d="'+d+'" stroke="url(#wave-'+(i?'b':'a')+')" opacity=".88" stroke-width="3.8" stroke-linecap="round"/>').join('')+'</svg>';
  }
  function stopPlayback(){
    token++;
    window.phraseAudio.stop();
    if(!playing) return;
    playing.setAttribute('aria-pressed','false');
    playing.firstElementChild.innerHTML=icon('play');
    playing.style.removeProperty('--t');
    playing=null;
  }
  function player(button){
    button.setAttribute('aria-pressed','false');
    button.innerHTML='<span>'+icon('play')+'</span><span class="tape">'+waveform(+button.dataset.fade)+'</span>';
    button.onclick=async()=>{
      const stop=playing===button;
      stopPlayback();
      $('#error').textContent='';
      if(stop) return;
      playing=button;
      const ticket=token;
      button.firstElementChild.innerHTML=icon('stop');
      button.setAttribute('aria-pressed','true');
      try{
        await window.phraseAudio.play(+button.dataset.fade, t=>button.style.setProperty('--t',t*100+'%'),stopPlayback);
      } catch {
        if(ticket!==token) return;
        stopPlayback();
        $('#error').textContent='声音暂时不可用，请重试。';
        setTimeout(()=>$('#error').textContent='',2800);
      }
    };
  }
  all('.audio').forEach(player);
  const options=all('[data-seconds]');
  options.forEach(button=>button.onclick=()=>{
    const value=+button.dataset.seconds;
    if(choice===value) return;
    stopPlayback();
    choice=value;
    options.forEach(o=>o.setAttribute('aria-pressed',String(+o.dataset.seconds===choice)));
    all('.letter .audio,#end .audio').forEach(el=>{
      el.dataset.fade=choice;
      el.querySelector('.tape').innerHTML=waveform(choice);
      appear(el.querySelector('.tape'));
    });
    $('.summary').textContent='现场专辑首尾相接，歌单交叉淡化 '+choice+' 秒。';
    $('#badge').classList.remove('answered');
  });
  $('#commit').onclick=()=>{
    $('#badge').classList.add('answered');
    move(6);
  };
  all('.beta').forEach(button=>button.onclick=()=>{
    stopPlayback();
    $('dialog').showModal();
  });
  $('dialog').onclick=e=>{ if(e.target===$('dialog')) $('dialog').close(); };
  document.addEventListener('visibilitychange',()=>{ if(document.hidden) stopPlayback(); });
  addEventListener('keydown',e=>{
    if(e.key==='Escape'){ stopPlayback();setContext(false); }
  });
  sync();
})();
