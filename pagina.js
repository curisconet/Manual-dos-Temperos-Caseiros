// Preencher somente com URLs verificadas dos respectivos pacotes.
const checkout = { basico: '', premium: '' };
for (const botao of document.querySelectorAll('[data-plano]')) {
  const destino = checkout[botao.dataset.plano];
  if (destino.startsWith('https://')) {
    botao.disabled = false;
    botao.onclick = () => location.assign(destino);
  }
}

const relogio = document.querySelector('header time');
const calendario = new Intl.DateTimeFormat('pt-BR', {timeZone:'America/Sao_Paulo',day:'2-digit',month:'2-digit',year:'numeric'});
function atualizarData() {
  const hoje = calendario.format(new Date());
  if (relogio.textContent !== hoje) {
    relogio.textContent = hoje;
    relogio.dateTime = hoje.split('/').reverse().join('-');
  }
}
atualizarData();
setInterval(atualizarData, 1000);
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

function mostrar(i) {
  const destino = (i + paginas.length) % paginas.length;
  trilho.scrollTo({left:destino * trilho.clientWidth, behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
}
function marcar() {
  const i = Math.round(trilho.scrollLeft / trilho.clientWidth);
  if (i === atual || !paginas[i]) return;
  atual = i;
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
    imagem.src = foto.src;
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
trilho.addEventListener('scroll',marcar);
window.addEventListener('resize',marcar);
marcar();
