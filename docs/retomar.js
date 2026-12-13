(() => {
  const checks = [
    {
      title: 'Identifica qué sujeta cada perno',
      look: 'Con el motor frío y apagado y el chasis estable, mira de lado el motor y los soportes donde toca el chasis. Distingue esos soportes de la unión del basculante junto al amortiguador rojo. Compáralos con el despiece, sin desmontar ni meter manos bajo el chasis.',
      stop: 'No hagas el apriete final si no sabes qué sujeta el perno o no puedes confirmar la fijación y sus piezas.',
      help: 'Sácale al perno una foto de lado en que se vea qué dos piezas une. Si no se distingue, pide una revisión presencial.'
    },
    {
      title: 'Confirma el par y la secuencia de apriete',
      look: 'Busca en el manual de servicio o consulta al fabricante o a un taller por la fijación exacta que identificaste. Confirma el par, la secuencia y el tipo de seguro, si corresponde. Esta guía no asigna valores genéricos.',
      stop: 'Sin la especificación del montaje o la verificación de un mecánico, no hagas el apriete final.',
      help: 'Ten a mano la placa del chasis y el código grabado del motor; una foto de la página del manual ayuda a comprobar que corresponde a tu pieza.'
    },
    {
      title: 'Verifica el extremo delantero de la cadena',
      look: 'Desde el costado y sin mover el eje ni meter los dedos, mira dónde termina la cadena junto al motor. En las fotos se ve sobre la corona trasera, pero no queda confirmado que esté montada en el piñón delantero ni que este esté asegurado.',
      stop: 'No tenses la cadena ni arranques hasta verificar el piñón, su seguro, la alineación y la holgura con la especificación del montaje.',
      help: 'Toma una foto frontal del eje estriado del motor, a la altura del eje, con el extremo de la cadena a la vista. No retires tapas para sacar la foto.'
    }
  ];
  const el = id => document.getElementById(id);
  const key = 'xyst405t-estado-anclaje-v1';
  let i = 0;
  try { i = Math.max(0, Math.min(checks.length, Number.parseInt(localStorage.getItem(key), 10) || 0)); } catch {}
  const title = el('resume-check-title'), feedback = el('resume-feedback');
  function render(focus = false) {
    const c = checks[i];
    el('resume-count').textContent = c ? 'Tu punto de armado · revisión ' + (i + 1) + ' de ' + checks.length : 'Tu punto de armado · revisiones registradas';
    title.textContent = c?.title || 'Queda confirmar el montaje en la cuatrimoto';
    el('resume-look').textContent = c?.look || 'Ya registraste estas revisiones en el teléfono. Continúa solo con el procedimiento del fabricante o tras la revisión de un mecánico. El manual completo está abajo como referencia.';
    el('resume-stop').textContent = c?.stop || 'No arranques ni uses la cuatrimoto por haber marcado esta lista. Falta verificar el armado real, incluidos frenos, dirección, ruedas y transmisión.';
    el('resume-back').hidden = i === 0;
    el('resume-yes').hidden = el('resume-no').hidden = !c;
    feedback.textContent = '';
    try { localStorage.setItem(key, String(i)); } catch {}
    if (focus) { title.tabIndex = -1; title.focus(); }
  }
  el('resume-yes').addEventListener('click', () => { if (i < checks.length) { i++; render(true); } });
  el('resume-no').addEventListener('click', () => { if (checks[i]) feedback.textContent = 'Quédate en este paso. ' + checks[i].help; });
  el('resume-back').addEventListener('click', () => { if (i > 0) { i--; render(true); } });
  render();
})();
