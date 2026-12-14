(() => {
  // Dritte Gattung: Viertel mit Durchgangsnoten, absichtlich einige Fehler
  document.querySelector('#speciesTabs button[data-species="3"]').click();
  const svg=document.getElementById('score'), cp=svg._cp, T=window.Theory, rect=svg.getBoundingClientRect();
  const sol=['E5','D5','C5','B4','A4','B4','C5','D5','E5','F5','E5','D5','C5','B4','A4','G4','F4','G4','A4','B4','C5','B4','A4','G4',
             'F4','E4','F4','G4','A4','B4','C5','B4','A4','G4','F4','E4','D4','E4','F4','G4','A4','G4','F4','E4','D4','C5','B4','C5'];
  for (let i=0;i<sol.length && i<cp.slots.length;i++){
    const p=T.parsePitch(sol[i]), slot=cp.slots[i], top=slot.sys.upperTop;
    const y=(top+40)-(T.stepOf(p)-T.stepOf(T.parsePitch('E4')))*5;
    svg.dispatchEvent(new MouseEvent('mousedown',{clientX:rect.left+slot.x+slot.w/2, clientY:rect.top+y, bubbles:true}));
  }
  document.getElementById('btnEval').click();
  return 'ok';
})()