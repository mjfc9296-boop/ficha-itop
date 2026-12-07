const bucket = 'inova-laudos-laboratorio';
const capasAceitas = ['image/jpeg', 'image/png', 'image/webp'];
const meses = ['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];
function competencia(titulo) {
 const partes = /^([a-z]{3})\s*(\d{4})$/i.exec(titulo);
 if (!partes) return 0;
 const mes = meses.indexOf(partes[1].toLowerCase());
 return mes < 0 ? 0 : Number(partes[2]) * 12 + mes;
}

const limiteBytes = 50 * 1024 * 1024;

export async function montarLaudos(destino, client, {noAdm = false} = {}) {
 const arquivos = client.storage.from(bucket);
 destino.innerHTML = `
  <style>
   .inova-laudos form { display:flex; flex-wrap:wrap; gap:12px; align-items:end; margin:14px 0; }
   .inova-laudos form label { display:grid; gap:5px; min-width:0; max-width:100%; }
   .inova-laudos form input { max-width:100%; }
   .inova-laudos-lista { display:flex; align-items:flex-start; gap:8px; overflow-x:auto; padding:3px; }
   .inova-laudos-lista a { display:grid; place-items:center; flex:0 0 140px; width:140px;
    aspect-ratio:1744 / 902; border-radius:4px; background:#383838; color:white;
    text-align:center; overflow:hidden; overflow-wrap:anywhere; }
   .inova-laudos-lista a:focus-visible { outline:2px solid #008f72; outline-offset:1px; }
   .inova-laudos-lista img { display:block; width:100%; height:100%; object-fit:contain; }
  </style>
  <section class="inova-laudos">
   <h2>${noAdm ? 'Testes e análises' : 'Testes de laboratório'}</h2>
   <form>
    <label>PDF do laudo <input name="pdf" type="file" accept="application/pdf,.pdf" required></label>
    <label>Imagem da capa${noAdm ? ' (opcional)' : ''} <input name="capa" type="file" accept="image/jpeg,image/png,image/webp"${noAdm ? '' : ' required'}></label>
    <button type="submit" class="inova-controle">${noAdm ? 'Enviar PDF' : 'Adicionar laudo'}</button>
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
  const itens = [];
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
     link.setAttribute('aria-label', 'Visualizar PDF — ' + titulo);
     link.title = 'Visualizar PDF — ' + titulo;
     link.target = '_blank';
     link.rel = 'noopener noreferrer';
     const capa = links.get('capas/' + name);
     if (capa) {
      const imagem = new Image();
      imagem.src = capa;
      imagem.alt = '';
      imagem.loading = 'lazy';
      link.append(imagem);
     } else {
      link.textContent = titulo;
     }
     itens.push({ordem:competencia(titulo), link});
    }
    if (data.length < tamanhoPagina) break;
   }
   itens.sort((a, b) => b.ordem - a.ordem);
   status.textContent = itens.length ? '' : 'Nenhum laudo cadastrado.';
   lista.replaceChildren(...itens.map(item => item.link));
  } catch {
   status.textContent = 'Não foi possível carregar os laudos. Abra Testes novamente para tentar de novo.';
  }
 }

 form.addEventListener('submit', async event => {
  event.preventDefault();
  if (botao.disabled) return;
  const pdf = form.elements.pdf.files[0];
  const capa = form.elements.capa.files[0];
  if (!pdf || (!capa && !noAdm)) return;
  if (!/\.pdf$/i.test(pdf.name) || pdf.size > limiteBytes
      || (capa && (!capasAceitas.includes(capa.type) || capa.size > limiteBytes))) {
   status.textContent = noAdm
    ? 'Selecione um PDF de até 50 MB. Se adicionar uma capa, use JPG, PNG ou WebP de até 50 MB.'
    : 'Selecione um PDF e uma capa JPG, PNG ou WebP de até 50 MB cada.';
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
   if (capa) {
    const imagem = await arquivos.upload('capas/' + nome, capa, {contentType:capa.type});
    if (imagem.error) throw imagem.error;
   }
   const laudo = await arquivos.upload('pdfs/' + nome, pdf, {contentType:'application/pdf'});
   if (laudo.error) throw laudo.error;
   form.reset();
   await carregar();
   if (noAdm && !status.textContent) status.textContent = 'PDF enviado.';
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
