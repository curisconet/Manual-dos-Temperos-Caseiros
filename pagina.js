// Preencher somente com URLs verificadas dos respectivos planos.
const checkout = { basico: '', premium: '' };
for (const botao of document.querySelectorAll('[data-plano]')) {
  const destino = checkout[botao.dataset.plano];
  if (destino.startsWith('https://')) {
    botao.disabled = false;
    botao.onclick = () => location.assign(destino);
  }
}

// Ordem dos arquivos do manual aprovado: índice, mistura seca e pasta caseira.
const paginas = [];
if (paginas.length === 3) {
  const demo = document.querySelector('.demo');
  const modal = document.querySelector('dialog');
  const nomes = ['Índice', 'Mistura seca', 'Pasta caseira'];
  paginas.forEach((src, i) => {
    const botao = document.createElement('button');
    const foto = new Image();
    foto.alt = nomes[i];
    foto.src = src;
    botao.setAttribute('aria-label','Ampliar ' + nomes[i]);
    botao.append(foto);
    botao.onclick = () => {
      modal.querySelector('img').replaceWith(foto.cloneNode());
      modal.showModal();
      modal.scrollTop = 0;
    };
    demo.querySelector('.amostras').append(botao);
  });
  demo.hidden = false;
}
