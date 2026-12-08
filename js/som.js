/* sons gerados na hora (WebAudio), sem arquivos */
(function(){
const G=window.G; let ac=null, ligado=true;
try{ ligado = localStorage.getItem('donoDoMorro.som')!=='0'; }catch(e){}
function ctx(){ if(!ac){ try{ ac=new (window.AudioContext||window.webkitAudioContext)(); }catch(e){} } if(ac&&ac.state==='suspended') ac.resume(); return ac; }
function ruido(dur){ const a=ctx(); const b=a.createBuffer(1,Math.floor(a.sampleRate*dur),a.sampleRate); const d=b.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1; return b; }
function tiro(t,vol,grave){ const a=ac; const s=a.createBufferSource(); s.buffer=ruido(.12); const f=a.createBiquadFilter(); f.type='lowpass'; f.frequency.value=grave?700:1800+Math.random()*900;
  const g=a.createGain(); g.gain.setValueAtTime(vol,t); g.gain.exponentialRampToValueAtTime(.001,t+(grave?.35:.09)); s.connect(f).connect(g).connect(a.destination); s.start(t); }
const amb={quer:false,noite:false,no:null,t:null,
  iniciar(){ if(this.no||!ligado) return; const a=ctx(); if(!a) return;
    const b=a.createBuffer(1,a.sampleRate*4,a.sampleRate); const d=b.getChannelData(0); let last=0; for(let i=0;i<d.length;i++){ const w=Math.random()*2-1; last=(last+.02*w)/1.02; d[i]=last*3.2; }
    const s=a.createBufferSource(); s.buffer=b; s.loop=true; const f=a.createBiquadFilter(); f.type='lowpass'; f.frequency.value=380; const g=a.createGain(); g.gain.value=.05; s.connect(f).connect(g).connect(a.destination); s.start();
    this.no={s,g}; const self=this;
    (function prox(){ self.t=setTimeout(()=>{ if(!self.no) return; const r=Math.random();
      try{ if(self.noite&&r<.45){ const t=a.currentTime; for(let k=0;k<RI(2,6);k++) tiroLonge(t+k*(.08+Math.random()*.12)); }
        else if(r<.25){ G.som.radio&&G.som.radio(.4); }
        else if(self.noite&&r<.7){ grilo(); } }catch(e){}
      prox(); }, 9000+Math.random()*16000); })(); },
  parar(){ if(this.no){ try{ this.no.s.stop(); }catch(e){} this.no=null; } clearTimeout(this.t); }
};
function RI(a,b){ return a+Math.floor(Math.random()*(b-a+1)); }
function tiroLonge(t){ const a=ac; const s=a.createBufferSource(); s.buffer=ruido(.1); const f=a.createBiquadFilter(); f.type='lowpass'; f.frequency.value=600; const g=a.createGain(); g.gain.setValueAtTime(.05,t); g.gain.exponentialRampToValueAtTime(.001,t+.12); s.connect(f).connect(g).connect(a.destination); s.start(t); }
function grilo(){ const a=ac; const t=a.currentTime; for(let k=0;k<6;k++){ const o=a.createOscillator(); const g=a.createGain(); o.frequency.value=4200; const t0=t+k*.09; g.gain.setValueAtTime(.0001,t0); g.gain.exponentialRampToValueAtTime(.012,t0+.02); g.gain.exponentialRampToValueAtTime(.0001,t0+.06); o.connect(g).connect(a.destination); o.start(t0); o.stop(t0+.07); } }
G.som={
  get ligado(){return ligado;},
  alternar(){ ligado=!ligado; try{localStorage.setItem('donoDoMorro.som',ligado?'1':'0');}catch(e){} if(!ligado) amb.parar(); else if(amb.quer) amb.iniciar(); return ligado; },
  ambiente(on){ amb.quer=on; if(on&&ligado) amb.iniciar(); else amb.parar(); },
  noite(on){ amb.noite=!!on; },
  destravar(){ if(ligado) ctx(); },
  tiroteio(intensidade){ if(!ligado) return; const a=ctx(); if(!a) return; const t=a.currentTime; const n=10+Math.round((intensidade||1)*10);
    for(let i=0;i<n;i++){ const rajada=Math.floor(i/5); tiro(t+rajada*.32+(i%5)*.07+Math.random()*.03,.22+Math.random()*.15); }
    tiro(t+.9,.35,true); },
  vibra(){ if(!ligado) return; const a=ctx(); if(!a) return; const t=a.currentTime; for(let k=0;k<2;k++){ const o=a.createOscillator(); const g=a.createGain(); o.type='sawtooth'; o.frequency.value=120; const f=a.createBiquadFilter(); f.type='lowpass'; f.frequency.value=260; const t0=t+k*.32; g.gain.setValueAtTime(.0001,t0); g.gain.exponentialRampToValueAtTime(.16,t0+.02); g.gain.setValueAtTime(.16,t0+.2); g.gain.exponentialRampToValueAtTime(.0001,t0+.24); o.connect(f).connect(g).connect(a.destination); o.start(t0); o.stop(t0+.26); }
    try{ navigator.vibrate&&navigator.vibrate([90,60,90]); }catch(e){} },
  radio(vol){ if(!ligado) return; vol=vol||1; const a=ctx(); if(!a) return; const t=a.currentTime; const s=a.createBufferSource(); s.buffer=ruido(.5); const f=a.createBiquadFilter(); f.type='bandpass'; f.frequency.value=1800; f.Q.value=1.2; const g=a.createGain(); g.gain.setValueAtTime(.0001,t); g.gain.exponentialRampToValueAtTime(.09*vol,t+.03); g.gain.setValueAtTime(.09*vol,t+.38); g.gain.exponentialRampToValueAtTime(.0001,t+.48); s.connect(f).connect(g).connect(a.destination); s.start(t);
    const o=a.createOscillator(); const g2=a.createGain(); o.frequency.value=1400; g2.gain.setValueAtTime(.05,t+.48); g2.gain.exponentialRampToValueAtTime(.0001,t+.6); o.connect(g2).connect(a.destination); o.start(t+.48); o.stop(t+.62); },
  explosao(){ if(!ligado) return; const a=ctx(); if(!a) return; tiro(a.currentTime,.6,true); },
  dinheiro(){ if(!ligado) return; const a=ctx(); if(!a) return; const t=a.currentTime; [880,1320].forEach((fq,i)=>{ const o=a.createOscillator(); const g=a.createGain(); o.type='triangle'; o.frequency.value=fq; g.gain.setValueAtTime(.0001,t+i*.08); g.gain.exponentialRampToValueAtTime(.18,t+i*.08+.01); g.gain.exponentialRampToValueAtTime(.0001,t+i*.08+.25); o.connect(g).connect(a.destination); o.start(t+i*.08); o.stop(t+i*.08+.3); }); },
  clique(){ if(!ligado) return; const a=ctx(); if(!a) return; const t=a.currentTime; const o=a.createOscillator(); const g=a.createGain(); o.frequency.value=520; g.gain.setValueAtTime(.06,t); g.gain.exponentialRampToValueAtTime(.0001,t+.05); o.connect(g).connect(a.destination); o.start(t); o.stop(t+.06); },
  sirene(){ if(!ligado) return; const a=ctx(); if(!a) return; const t=a.currentTime; const o=a.createOscillator(); const g=a.createGain(); o.type='sawtooth'; o.frequency.setValueAtTime(600,t);
    for(let i=0;i<4;i++){ o.frequency.linearRampToValueAtTime(950,t+i*.5+.25); o.frequency.linearRampToValueAtTime(600,t+i*.5+.5); }
    g.gain.setValueAtTime(.0001,t); g.gain.exponentialRampToValueAtTime(.05,t+.1); g.gain.exponentialRampToValueAtTime(.0001,t+2); const f=a.createBiquadFilter(); f.type='lowpass'; f.frequency.value=1500; o.connect(f).connect(g).connect(a.destination); o.start(t); o.stop(t+2.05); },
  vitoria(){ if(!ligado) return; const a=ctx(); if(!a) return; const t=a.currentTime; [523,659,784,1046].forEach((fq,i)=>{ const o=a.createOscillator(); const g=a.createGain(); o.type='square'; o.frequency.value=fq; g.gain.setValueAtTime(.0001,t+i*.12); g.gain.exponentialRampToValueAtTime(.07,t+i*.12+.02); g.gain.exponentialRampToValueAtTime(.0001,t+i*.12+.4); o.connect(g).connect(a.destination); o.start(t+i*.12); o.stop(t+i*.12+.45); }); },
};
})();
