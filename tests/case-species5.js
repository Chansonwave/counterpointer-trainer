(() => {
  // Fünfte Gattung, langer CF -> mehrere Systeme, Unterstimme (Bassschlüssel)
  document.querySelector('#speciesTabs button[data-species="5"]').click();
  document.querySelector('#voiceSeg button[data-voice="lower"]').click();
  document.getElementById('modeSel').value='dorian';
  document.getElementById('modeSel').dispatchEvent(new Event('change'));
  document.getElementById('btnRandom').click();
  const svg=document.getElementById('score'), cp=svg._cp, T=window.Theory, rect=svg.getBoundingClientRect();
  const slots=cp.slots.length;
  for (let i=0;i<slots;i++){
    // Unterstimme: Terz/Quinte unter dem jeweiligen CF-Ton
    const cfPitch=window.Theory.LIBRARY ? null : null;
    const slot=cp.slots[i];
    const lower=slot.sys.lowerTop;      // Unterstimme = Gegenstimme
    const target=Math.max(40, 52 + (i%3)*2);
    const y=(lower+40)-(T.stepOf(target)-T.stepOf(T.parsePitch('G2')))*5;
    svg.dispatchEvent(new MouseEvent('mousedown',{clientX:rect.left+slot.x+slot.w/2, clientY:rect.top+y, bubbles:true}));
  }
  document.getElementById('btnEval').click();
  return 'ok';
})()