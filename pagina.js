const relogio = document.querySelector('header time');
const calendario = new Intl.DateTimeFormat('pt-BR', {timeZone:'America/Sao_Paulo',day:'2-digit',month:'2-digit',year:'numeric'});
function atualizarData() {
  const hoje = calendario.format(new Date());
  if (relogio.textContent !== hoje) {
    relogio.textContent = hoje;
    relogio.dateTime = hoje.split('/').reverse().join('-');
  }
}
function agendarData() {
  atualizarData();
  setTimeout(agendarData, 60000 - Date.now() % 60000);
}
agendarData();
document.addEventListener('visibilitychange', atualizarData);
window.addEventListener('pageshow', atualizarData);

const trilho = document.querySelector('.amostras');
const paginas = Array.from(trilho.children);
const modal = document.querySelector('dialog');
const leitura = modal.querySelector('.leitura');
const zoom = modal.querySelector('.zoom');
const pontos = document.querySelector('.pontos');
const leitor = document.querySelector('.leitor');
let atual = -1;

// Só requisita as outras prévias quando o visitante chega ao carrossel.
function carregarPrevia(i) {
  const foto = paginas[i]?.firstElementChild;
  if (!foto?.dataset.src) return;
  foto.src = foto.dataset.src;
  delete foto.dataset.src;
}
function mostrar(i) {
  const destino = (i + paginas.length) % paginas.length;
  carregarPrevia(destino);
  trilho.scrollTo({left:destino * trilho.clientWidth, behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
}
function marcar() {
  const i = Math.round(trilho.scrollLeft / trilho.clientWidth);
  if (i === atual || !paginas[i]) return;
  atual = i;
  carregarPrevia(i);
  if (i > 0) carregarPrevia(i+1);
  paginas.forEach((pagina, n) => {
    pontos.children[n].setAttribute('aria-current',String(n === i));
    pagina.tabIndex = n === i ? 0 : -1;
  });
  leitor.textContent = 'Página ' + (i+1) + ' de ' + paginas.length + ' — ' + paginas[i].firstElementChild.alt;
}
function ampliar(ativo) {
  leitura.classList.toggle('grande',ativo);
  zoom.textContent = ativo ? 'Reduzir −' : 'Ampliar +';
  leitura.scrollTo(0,0);
}
paginas.forEach((pagina,i) => {
  const foto = pagina.firstElementChild;
  const ponto = document.createElement('button');
  ponto.setAttribute('aria-label','Ver página ' + (i+1) + ' — ' + foto.alt);
  ponto.onclick = () => mostrar(i);
  pontos.append(ponto);
  pagina.onclick = () => {
    const imagem = leitura.querySelector('img');
    imagem.src = foto.dataset.original;
    imagem.alt = foto.alt;
    modal.showModal();
    ampliar(false);
  };
});
zoom.onclick = () => ampliar(!leitura.classList.contains('grande'));
leitura.onclick = zoom.onclick;
modal.onclick = e => { if (e.target === modal) modal.close(); };
document.querySelector('.anterior').onclick = () => mostrar(atual-1);
document.querySelector('.proxima').onclick = () => mostrar(atual+1);
document.querySelector('.galeria').onkeydown = e => {
  if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
  e.preventDefault();
  const destino = (atual + (e.key === 'ArrowRight' ? 1 : -1) + paginas.length) % paginas.length;
  if (trilho.contains(e.target)) paginas[destino].focus({preventScroll:true});
  mostrar(destino);
};
if ('IntersectionObserver' in window) {
  const observador = new IntersectionObserver(([entrada]) => {
    if (entrada.isIntersecting) {
      carregarPrevia(1);
      observador.disconnect();
    }
  }, {rootMargin:'100px'});
  observador.observe(trilho);
} else {
  paginas.forEach((_, i) => carregarPrevia(i));
}
trilho.addEventListener('scroll',marcar, {passive:true});
window.addEventListener('resize',marcar);
marcar();
