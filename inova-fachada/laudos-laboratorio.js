const bucket = 'inova-laudos-laboratorio';
const capasAceitas = ['image/jpeg', 'image/png', 'image/webp'];
const limiteBytes = 50 * 1024 * 1024;

export async function montarLaudos(destino, client) {
 const arquivos = client.storage.from(bucket);
 destino.innerHTML = `
  <style>
   .inova-laudos form { display:flex; flex-wrap:wrap; gap:12px; align-items:end; margin:14px 0; }
   .inova-laudos form label { display:grid; gap:5px; min-width:0; max-width:100%; }
   .inova-laudos form input { max-width:100%; }
   .inova-laudos-lista { display:grid; gap:10px; }
   .inova-laudos-lista a { display:grid; grid-template-columns:minmax(0, 280px) minmax(0, 1fr);
    align-items:center; gap:16px; padding:8px; color:inherit; text-decoration:none; overflow-wrap:anywhere;
    background:white; border:1px solid #dce5e1; border-radius:10px; }
   .inova-laudos-lista img { display:block; width:100%; max-height:145px; aspect-ratio:1744 / 902;
    object-fit:contain; background:#f5f6f8; border-radius:6px; }
   .inova-laudos-info { display:grid; justify-items:start; gap:8px; grid-column:2; }
   .inova-laudos-acao { display:inline-block; padding:5px 12px; border-radius:6px; background:#161616;
    color:white; font-size:.85em; }
   @media (max-width:600px) {
    .inova-laudos-lista a { grid-template-columns:minmax(0, 44%) minmax(0, 1fr); gap:8px; }
   }
  </style>
  <section class="inova-laudos">
   <h2>Testes de laboratório</h2>
   <form>
    <label>PDF do laudo <input name="pdf" type="file" accept="application/pdf,.pdf" required></label>
    <label>Imagem da capa <input name="capa" type="file" accept="image/jpeg,image/png,image/webp" required></label>
    <button type="submit" class="inova-controle">Adicionar laudo</button>
   </form>
   <p role="status"></p>
   <div class="inova-laudos-lista"></div>
  </section>`;
 const form = destino.querySelector('form');
 const status = destino.querySelector('[role="status"]');
 const lista = destino.querySelector('.inova-laudos-lista');
 const botao = form.querySelector('button');

 async function carregar() {
  status.textContent = 'Carregando laudos…';
  const itens = document.createDocumentFragment();
  try {
   const tamanhoPagina = 50;
   for (let offset = 0; ; offset += tamanhoPagina) {
    const {data, error} = await arquivos.list('pdfs', {
     limit:tamanhoPagina, offset, sortBy:{column:'name', order:'desc'}
    });
    if (error) throw error;
    if (!data.length) break;
    const paths = data.flatMap(({name}) => ['pdfs/' + name, 'capas/' + name]);
    const urls = await arquivos.createSignedUrls(paths, 3600);
    if (urls.error) throw urls.error;
    const links = new Map(urls.data.map(item => [item.path, item.signedUrl]));
    for (const {name} of data) {
     const href = links.get('pdfs/' + name);
     if (!href) throw new Error('PDF indisponível');
     const titulo = name.replace(/^\d+-[a-f\d-]{36}-/, '').replace(/\.pdf$/, '').replace(/_/g, ' ');
     const link = document.createElement('a');
     link.href = href;
     link.target = '_blank';
     link.rel = 'noopener noreferrer';
     const capa = links.get('capas/' + name);
     if (capa) {
      const imagem = new Image();
      imagem.src = capa;
      imagem.alt = '';
      imagem.loading = 'lazy';
      link.append(imagem);
     }
     const rotulo = document.createElement('span');
     rotulo.className = 'inova-laudos-info';
     const nomeLaudo = document.createElement('strong');
     nomeLaudo.textContent = titulo;
     const acao = document.createElement('span');
     acao.className = 'inova-laudos-acao';
     acao.textContent = 'Visualizar PDF';
     rotulo.append(nomeLaudo, acao);
     link.append(rotulo);
     itens.append(link);
    }
    if (data.length < tamanhoPagina) break;
   }
   status.textContent = itens.childElementCount ? '' : 'Nenhum laudo cadastrado.';
   lista.replaceChildren(itens);
  } catch {
   status.textContent = 'Não foi possível carregar os laudos. Abra Testes novamente para tentar de novo.';
  }
 }

 form.addEventListener('submit', async event => {
  event.preventDefault();
  if (botao.disabled) return;
  const pdf = form.elements.pdf.files[0];
  const capa = form.elements.capa.files[0];
  if (!pdf || !capa) return;
  if (!/\.pdf$/i.test(pdf.name) || !capasAceitas.includes(capa.type)
      || pdf.size > limiteBytes || capa.size > limiteBytes) {
   status.textContent = 'Selecione um PDF e uma capa JPG, PNG ou WebP de até 50 MB cada.';
   return;
  }
  botao.disabled = true;
  status.textContent = 'Enviando laudo…';
  try {
   if (await pdf.slice(0, 5).text() !== '%PDF-') {
    status.textContent = 'Selecione um arquivo PDF válido.';
    return;
   }
   const titulo = pdf.name.slice(0, -4).normalize('NFD').replace(/\p{M}/gu, '')
    .replace(/[^a-zA-Z0-9-]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 120) || 'Laudo';
   const nome = Date.now() + '-' + crypto.randomUUID() + '-' + titulo + '.pdf';
   const imagem = await arquivos.upload('capas/' + nome, capa, {contentType:capa.type});
   if (imagem.error) throw imagem.error;
   const laudo = await arquivos.upload('pdfs/' + nome, pdf, {contentType:'application/pdf'});
   if (laudo.error) throw laudo.error;
   form.reset();
   await carregar();
  } catch {
   status.textContent = 'Não foi possível salvar o laudo. Tente novamente.';
  } finally {
   botao.disabled = false;
  }
 });
 botao.disabled = true;
 await carregar();
 botao.disabled = false;
}
