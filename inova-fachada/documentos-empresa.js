const documentos = [
 ['contrato-social.pdf', 'Contrato Social registrado'],
 ['comprovante-cnpj.pdf', 'Comprovante de inscrição no CNPJ'],
 ['inscricao-estadual.webp', 'Consulta de Inscrição Estadual'],
 ['cnh.pdf', 'CNH de Bruno Gomes da Silva']
];

export function abrirDocumentosEmpresa(painel, client) {
 const dialog = document.createElement('dialog');
 dialog.style.cssText = 'width:min(460px,calc(100% - 32px));max-height:80vh;overflow:auto;border:1px solid #dce5e1;border-radius:14px;padding:24px;background:#fff;color:#254e4d';
 dialog.innerHTML = '<h2 id="inova-documentos-empresa-titulo">Documentos da empresa</h2><p role="status"></p><ul></ul><form method="dialog"><button type="submit" class="inova-controle">Fechar</button></form>';
 dialog.setAttribute('aria-labelledby','inova-documentos-empresa-titulo');
 const status = dialog.querySelector('[role="status"]');
 const controles = new Map();
 for (const [arquivo, titulo] of documentos) {
  const item = document.createElement('li');
  item.style.marginBlock = '10px';
  const botao = document.createElement('button');
  botao.type = 'button';
  botao.className = 'inova-controle';
  botao.textContent = titulo + ' · Baixar';
  botao.disabled = true;
  botao.addEventListener('click', async () => {
   botao.disabled = true;
   status.textContent = 'Carregando documento…';
   try {
    const {data, error} = await client.storage.from('inova-documentos-empresa').download(arquivo);
    if (error || !data) throw error || new Error();
    if (!dialog.open) return;
    const url = URL.createObjectURL(data);
    const link = document.createElement('a');
    link.href = url;
    link.download = arquivo;
    dialog.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
    status.textContent = '';
   } catch {
    status.textContent = 'Não foi possível baixar o documento. Confira o acesso de administrador e tente novamente.';
   } finally {
    botao.disabled = false;
   }
  });
  const envio = document.createElement('button');
  envio.type = 'button';
  envio.className = 'inova-controle';
  envio.textContent = 'Enviar';
  envio.setAttribute('aria-label', 'Enviar ' + titulo);
  const seletor = document.createElement('input');
  seletor.type = 'file';
  seletor.hidden = true;
  const mime = arquivo.endsWith('.webp') ? 'image/webp' : 'application/pdf';
  seletor.accept = mime;
  envio.addEventListener('click', () => seletor.click());
  seletor.addEventListener('change', async () => {
   const file = seletor.files[0];
   if (!file) return;
   if (file.type !== mime || !file.size || file.size > 20 * 1024 * 1024) {
    status.textContent = 'Selecione um arquivo ' + (mime === 'image/webp' ? 'WEBP' : 'PDF') + ' de até 20 MB.';
    seletor.value = '';
    return;
   }
   envio.disabled = true;
   status.textContent = 'Enviando documento…';
   try {
    const {error} = await client.storage.from('inova-documentos-empresa').upload(arquivo, file, {contentType:mime, upsert:false});
    if (error) throw error;
    envio.hidden = true;
    botao.disabled = false;
    status.textContent = 'Documento salvo.';
   } catch {
    status.textContent = 'Não foi possível enviar. Confira o acesso de administrador ou se o documento já está salvo.';
   } finally {
    seletor.value = '';
    envio.disabled = false;
   }
  });
  item.append(botao, ' ', envio, seletor);
  controles.set(arquivo, {botao, envio});
  dialog.querySelector('ul').append(item);
 }
 dialog.addEventListener('close', () => dialog.remove(), {once:true});
 painel.append(dialog);
 dialog.showModal();
 void (async () => {
  try {
   const {data, error} = await client.storage.from('inova-documentos-empresa').list();
   if (error) throw error;
   const arquivos = new Set(data.map(({name}) => name));
   for (const [arquivo, controle] of controles) {
    if (!arquivos.has(arquivo)) continue;
    controle.envio.hidden = true;
    controle.botao.disabled = false;
   }
   if (!arquivos.size && ![...controles.values()].some(({envio}) => envio.hidden)) {
    status.textContent = 'Nenhum documento salvo. Use Enviar ao lado do documento.';
   }
  } catch {
   status.textContent = 'Não foi possível consultar os documentos.';
  }
 })();
}
