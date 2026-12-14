(() => {
  const svg=document.getElementById('score'), cp=svg._cp, T=window.Theory, rect=svg.getBoundingClientRect();
  const sol=['C5','A4','G4','A4','B4','D5','C5','B4','A4','C5','B4','C5'];
  for (let i=0;i<sol.length;i++){
    const p=T.parsePitch(sol[i]), slot=cp.slots[i], top=slot.sys.upperTop;
    const y=(top+40)-(T.stepOf(p)-T.stepOf(T.parsePitch('E4')))*5;
    svg.dispatchEvent(new MouseEvent('mousedown',{clientX:rect.left+slot.x+slot.w/2, clientY:rect.top+y, bubbles:true}));
  }
  // Wiedergabe anstoßen (prüft, dass die Audio-Planung nicht wirft)
  let audioError = null;
  try { document.getElementById('btnPlay').click(); } catch(e) { audioError = String(e); }
  const raw = localStorage.getItem('counterpointer-clone-v1') || '';
  return JSON.stringify({
    filled: document.getElementById('stFilled').textContent,
    linesSaved: (raw.match(/"lineKey"|cf-ion-1/) || []).length > 0,
    storeBytes: raw.length,
    audioError: audioError
  });
})()