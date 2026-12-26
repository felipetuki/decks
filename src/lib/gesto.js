// No celular, arrastar da borda esquerda para a direita volta, como nos aplicativos.
// Se o próprio navegador já fizer esse gesto, o nosso desiste para não voltar duas vezes.
const BORDA = 26, VOLTA = 76;
export function gestoVoltar({ ativo, podeVoltar, voltar }) {
  let g = null; const seta = document.createElement('div'); seta.className = 'volta'; seta.setAttribute('aria-hidden', 'true'); seta.innerHTML = '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 5l-7 7 7 7"/></svg>'; document.body.append(seta);
  const larga = () => { if (!g) return; if (g.al) { g.al.style.transition = 'transform .16s ease-out'; g.al.style.transform = ''; } seta.style.opacity = 0; g = null; };
  const desce = (e) => { const t = e.touches[0]; g = null; if (e.touches.length > 1 || t.clientX > BORDA || !ativo() || !podeVoltar()) return; const l = document.querySelectorAll('.app [role=dialog]'); g = { x: t.clientX, y: t.clientY, em: Date.now(), al: l[l.length - 1] || null }; };
  const anda = (e) => {
    if (!g) return; const t = e.touches[0], dx = t.clientX - g.x, dy = Math.abs(t.clientY - g.y);
    if (!g.on) { if (dy > 12 && dy > dx) { g = null; return; } if (dx < 10) return; g.on = true; if (g.al) g.al.style.transition = 'none'; }
    if (e.cancelable) e.preventDefault(); g.dx = Math.max(0, dx); if (g.al) g.al.style.transform = `translateX(${g.dx}px)`; const p = Math.min(1, g.dx / VOLTA); seta.style.top = t.clientY - 22 + 'px'; seta.style.opacity = g.al ? 0 : p; seta.style.transform = `translateX(${(p - 1) * 44}px)`; seta.classList.toggle('pronta', p === 1);
  };
  const solta = () => { if (!g) return; const ok = g.on && (g.dx > VOLTA || (g.dx > 40 && Date.now() - g.em < 220)); if (!ok) { larga(); return; } const al = g.al; g = null; seta.style.opacity = 0; if (al) { al.style.transition = 'transform .14s ease-out'; al.style.transform = 'translateX(100%)'; setTimeout(voltar, 110); } else voltar(); };
  addEventListener('touchstart', desce, { passive: true }); addEventListener('touchmove', anda, { passive: false }); addEventListener('touchend', solta); addEventListener('touchcancel', larga); addEventListener('popstate', larga);
}
