// The still relief is drawn once per size. Only the selected section moves.
(() => {
  const canvas = document.querySelector('#miniature');
  const ctx = canvas.getContext('2d');
  const plate = document.createElement('canvas');
  const style = getComputedStyle(canvas);
  const color = name => style.getPropertyValue('--' + name).trim();
  const paper = color('bg');
  const amber = color('ridge-amber');
  const {X, Z, drawField} = recipeRidge({paper, navy:color('ridge-ink'), teal:color('ridge-teal')});
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let w, h, frame, visible = false, pointer;
  let x = .68, y = .45;

  function paint(now) {
    cancelAnimationFrame(frame);
    if (!w || !h) return;
    const target = pointer || [.65 + .102 * Math.sin(now * .00026 + .4), .449 + .055 * Math.sin(now * .00034)];
    if (!reduce.matches) {
      x += (target[0] - x) * .095;
      y += (target[1] - y) * .095;
    }
    ctx.drawImage(plate, 0, 0, w, h);
    ctx.beginPath();
    for (let i = 0; i <= 300; i++) ctx.lineTo(w * X(i/300, y), h * Z(i/300, y));
    ctx.strokeStyle = paper;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.strokeStyle = amber;
    ctx.lineWidth = 1.3;
    ctx.stroke();
    const u = (x - X(0, y)) / (X(1, y) - X(0, y));
    ctx.beginPath();
    ctx.arc(w*x, h*Z(u,y), 4.1, 0, 2*Math.PI);
    ctx.fillStyle = amber;
    ctx.fill();
    ctx.strokeStyle = paper;
    ctx.stroke();
    if (visible && !reduce.matches && !document.hidden) frame = requestAnimationFrame(paint);
  }

  function resize() {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    if (!w || !h) return;
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = plate.width = Math.round(w * ratio);
    canvas.height = plate.height = Math.round(h * ratio);
    const base = plate.getContext('2d');
    for (const c of [base,ctx]) c.setTransform(ratio,0,0,ratio,0,0);
    base.fillStyle = paper;
    base.fillRect(0,0,w,h);
    drawField(base,w,h);
    paint(performance.now());
  }

  canvas.addEventListener('pointermove', e => {
    if (e.pointerType === 'mouse') pointer = [.1 + .8*e.offsetX/w, .18 + .6*e.offsetY/h];
  });
  canvas.addEventListener('pointerleave', () => { pointer = null; });
  const refresh = () => paint(performance.now());
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; refresh(); }).observe(canvas);
  new ResizeObserver(resize).observe(canvas);
  document.addEventListener('visibilitychange', refresh);
  reduce.addEventListener('change', refresh);
  resize();
  // Place the returning visitor at the project before the browser takes its snapshot.
  if (location.hash === '#projects' && performance.getEntriesByType('navigation')[0]?.type === 'navigate') {
    canvas.closest('section').scrollIntoView({behavior:'instant', block:'start'});
  }
})();
