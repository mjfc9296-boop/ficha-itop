
const tipos = ['EPS', 'EPI', 'Insumos', 'Patrimonial'];
const unidades = ['Unidade', 'Pacote', 'Maço', 'Caixa', 'Par', 'Kit', 'Rolo', 'Saco', 'Kg', 'Metro', 'Litro'];
const pastas = ['Favoritos', 'Recentes', 'Compras', 'Comercial', 'Lixeira'];
const tabela = 'inova_testes_solicitacoes';
const moeda = new Intl.NumberFormat('pt-BR', {style:'currency', currency:'BRL'});
const numero = id => 'SC-' + String(id).padStart(5, '0');
const botao = (nome, atributo = '') => '<button type="button" class="inova-controle" ' + atributo + '>' + nome + '</button>';
const opcoes = valores => valores.map(v => '<option>' + v + '</option>').join('');
const campo = (nome, input) => '<label>' + nome + input + '</label>';
const cotacao = (pedido,i) => '<fieldset><legend>Pedido ' + pedido + ' · Cotação ' + i + '</legend>' +
 campo('Fornecedor','<input name="fornecedor' + i + '" maxlength="160" required>') +
 '<div class="inova-precos-sc">' +
 campo('Preço unitário (embalagem)','<input name="cotacao' + i + '" type="number" min="0.01" max="9999999999.99" step="0.01" required>') +
 campo('Total','<output data-total-cotacao="' + i + '">R$ 0,00</output>') + '</div>' +
 campo('Link do fornecedor','<input name="url' + i + '" type="url" maxlength="2048" placeholder="https://">') + '</fieldset>';

export function mountInovaAreas(panel, area, client, isCurrent) {
 const box = panel.querySelector('.inova-quadro');
 if (!['documentos','compras','estoque'].includes(area)) return;
 box.querySelector('.inova-vazio').hidden = true;
 const host = document.createElement('div');
 host.className = 'inova-area';
 box.append(host);
 if (area === 'documentos') {
  host.classList.add('inova-documentos');
  host.innerHTML = '<nav aria-label="Pastas">' + pastas.map((p,i)=>botao(p,'data-pasta="' + i + '"')).join('') +
   '</nav><div><h2></h2><p class="inova-sem-registros"></p></div>';
  const escolher = i => {
   host.querySelector('h2').textContent = pastas[i];
   host.querySelector('p').textContent = ['Nenhum documento favorito.','Nenhum documento recente.','Pasta de Compras vazia.','Pasta Comercial vazia.','Lixeira vazia.'][i];
   for (const b of host.querySelectorAll('[data-pasta]')) b.setAttribute('aria-pressed', String(Number(b.dataset.pasta) === i));
  };
  host.addEventListener('click', e => { const b=e.target.closest('[data-pasta]'); if(b)escolher(Number(b.dataset.pasta)); });
  escolher(0);
  return;
 }


 let view = '';
 if (area === 'compras') {
  host.innerHTML = '<nav class="inova-compras-nav" aria-label="Compras">' +
   botao('Cotação','data-view="cotacao" aria-pressed="false"') +
   botao('Lista de cotações','data-view="lista" aria-pressed="false"') +
   botao('Atendidas','data-view="atendidas" aria-pressed="false"') +
   '</nav><form class="inova-compras" hidden><div class="inova-cabecalho-sc">' +
   campo('Empresa','<input name="empresa" maxlength="160" required>') +
   campo('CNPJ','<input name="cnpj" inputmode="numeric" maxlength="18" required>') +
   campo('Contato','<input name="contato" maxlength="160" required>') +
   campo('Solicitante','<input name="solicitante" maxlength="160" required>') +
   '</div><div data-pedidos></div><div class="inova-compras-nav">' + botao('Adicionar pedido','data-add') +
   '<button class="inova-controle" type="submit">Enviar para aprovação</button></div></form>' +
   '<h2 data-list-title hidden>Lista de cotações</h2>';
 } else {
  host.innerHTML = '<h2>Entradas previstas</h2>' + campo('Tipo de compra','<select data-tipo><option value="">Todos</option>' + opcoes(tipos) + '</select>');
 }
 const alert = document.createElement('p'); alert.setAttribute('role','status'); host.append(alert);
 const lista = document.createElement('div'); lista.className='inova-lista-sc'; host.append(lista);
 let rows = [], readVersion = 0;

 const storage = client.storage.from('inova-testes-compras');
 function anexos(item, row) {
  for(const [tipo, label] of [['nota','Nota fiscal'],['comprovante','Comprovante de pagamento']]){
   const path=row.id+'/'+tipo+'.pdf';
   const input=document.createElement('input'); input.type='file'; input.accept='application/pdf,.pdf';
   const wrapper=document.createElement('label'); wrapper.textContent=label+' (PDF)'; wrapper.append(input);
   input.addEventListener('change',async()=>{
    const file=input.files[0];
    if(!file)return;
    input.disabled=true;
    try{
     if(file.size>10485760 || file.type!=='application/pdf')throw Error();
     const {error}=await storage.upload(path,file,{upsert:true,contentType:'application/pdf'});
     if(error)throw error;
     alert.textContent=label+' anexado ao '+numero(row.id)+'.';
    }catch{alert.textContent='Não foi possível anexar '+label.toLowerCase()+'. Use PDF de até 10 MB.';}
    finally{input.value='';input.disabled=false;}
   });
   const baixar=document.createElement('button'); baixar.type='button'; baixar.className='inova-controle'; baixar.textContent='Baixar '+label.toLowerCase();
   baixar.addEventListener('click',async()=>{
    try{
     const {data,error}=await storage.download(path);
     if(error)throw error;
     const a=document.createElement('a'); a.href=URL.createObjectURL(data); a.download=numero(row.id)+'-'+tipo+'.pdf'; a.click();
     setTimeout(()=>URL.revokeObjectURL(a.href),10000);
    }catch{alert.textContent=label+' indisponível para este pedido.';}
   });
   item.append(wrapper,baixar);
  }
 }
 function acao(item,row,label,patch,verificar) {
  const b=document.createElement('button'); b.type='button'; b.className='inova-controle'; b.textContent=label;
  b.addEventListener('click',async()=>{
   if(!confirm(label+' '+numero(row.id)+'?'))return;
   b.disabled=true;
   try{
    let query=client.from(tabela).update(patch()).eq('id',row.id).is('arquivada_em',null);
    if(verificar)query=query.is('atendida_em',null);
    const {data,error}=await query.select('id');
    if(error)throw error;
    alert.textContent=data.length ? numero(row.id)+' atualizada.' : 'O pedido já foi atualizado.';
    await carregar();
   }catch{alert.textContent='Não foi possível atualizar '+numero(row.id)+'.';}
   finally{b.disabled=false;}
  });
  item.append(b);
 }
 const render = () => {
  lista.replaceChildren();
  const tipo = host.querySelector('[data-tipo]')?.value;
  const visiveis = rows.filter(row => area === 'compras' || (!tipo || row.tipo === tipo));
  const filtradas = visiveis.filter(row => area !== 'compras' || Boolean(row.atendida_em) === (view === 'atendidas'));
  if (!filtradas.length) lista.textContent = area === 'compras' ? (view === 'atendidas' ? 'Nenhum pedido atendido.' : 'Nenhuma solicitação.') : 'Nenhuma compra aprovada para receber.';

  let corpo;
  if(area==='compras' && filtradas.length){
   const tabelaHtml=document.createElement('table');
   tabelaHtml.className='inova-tabela-sc';
   tabelaHtml.innerHTML='<thead><tr>'+['Número','Item','Previsão','Solicitante','Situação','Fornecedor / ações'].map(v=>'<th scope="col">'+v+'</th>').join('')+'</tr></thead><tbody></tbody>';
   corpo=tabelaHtml.tBodies[0]; lista.append(tabelaHtml);
  }
  for (const row of filtradas) {
   const item = document.createElement('article');
   const codigo = document.createElement('span');
   codigo.className = 'inova-sc-codigo ' + row.status;
   codigo.textContent = numero(row.id);
   item.append(codigo);
   const descricao = document.createElement('span');
   const aprovada = row.cotacoes[row.cotacao_aprovada];
   descricao.textContent = [row.produto, row.quantidade + ' ' + row.unidade, (row.quantidade*(row.unidades_por_embalagem || 1)).toLocaleString('pt-BR') + ' unidades', row.tipo, moeda.format(aprovada ? aprovada.preco * row.quantidade : row.total)].join(' · ');
   if(area!=='compras') item.append(descricao);
   if (area === 'compras') {
    const status = document.createElement('span');
    status.textContent = {pendente:'Aguardando aprovação',aprovada:'Aprovada e autorizada',reprovada:'Reprovada'}[row.status];
    status.textContent = row.atendida_em ? 'Atendida' : status.textContent;
    const detalhe = document.createElement('p');
    detalhe.textContent = [row.empresa, row.cnpj, row.contato, row.observacoes].filter(Boolean).join(' · ');

    item.append(detalhe);
    if(aprovada) {
     const fornecedor=document.createElement('p'); fornecedor.textContent=aprovada.empresa+' · '+moeda.format(aprovada.preco*row.quantidade); item.append(fornecedor);
    }
    for(const q of row.cotacoes) {
     if(!q.url || !/^https?:\/\//i.test(q.url))continue;
     const link=document.createElement('a'); link.href=q.url; link.target='_blank'; link.rel='noopener noreferrer'; link.textContent=q.empresa; item.append(link);
    }
    if(row.status==='aprovada' && !row.atendida_em) acao(item,row,'Marcar como atendida',()=>({atendida_em:new Date().toISOString()}),true);
    if(row.atendida_em) anexos(item,row);
    acao(item,row,'Apagar pedido',()=>({arquivada_em:new Date().toISOString()}));
    const tr=corpo.insertRow();
    tr.insertCell().append(codigo);
    tr.insertCell().append(descricao);
    tr.insertCell().textContent=row.previsao_entrega?.split('-').reverse().join('/') || '—';
    tr.insertCell().textContent=row.solicitante || '—';
    tr.insertCell().append(status);
    tr.insertCell().append(item);
    if (row.status === 'pendente') {
     const propostas = document.createElement('select');
     propostas.setAttribute('aria-label', 'Cotação de ' + numero(row.id));
     row.cotacoes.forEach((q,i) => propostas.add(new Option(q.empresa + ' · ' + moeda.format(q.preco) + ' / ' + row.unidade, i)));
     item.append(propostas);
     for (const [status, label] of [['aprovada','Aprovar e autorizar'],['reprovada','Reprovar']]) {
      const b = document.createElement('button'); b.type='button'; b.className='inova-controle'; b.textContent=label;
      b.addEventListener('click', async () => {
       if (!confirm(label + ' ' + numero(row.id) + '?')) return;
       for (const control of item.querySelectorAll('button,select')) control.disabled=true;
       try {
        const {data,error}=await client.from(tabela).update({status,cotacao_aprovada:status==='aprovada' ? Number(propostas.value) : null}).eq('id',row.id).eq('status','pendente').select('id');
        if(error)throw error;
        alert.textContent=data.length ? numero(row.id) + ' atualizada.' : 'Esta solicitação já foi decidida.';
        await carregar();
       } catch { alert.textContent='Não foi possível registrar a decisão.'; }
       finally { for (const control of item.querySelectorAll('button,select')) control.disabled=false; }
      });
      item.append(b);
     }
    } else if (aprovada) {
     const fornecedor=document.createElement('span'); fornecedor.textContent=aprovada.empresa; item.append(fornecedor);
    }
   }
   if(area!=='compras') lista.append(item);
  }
 };
 async function carregar() {
  const versao = ++readVersion;
  try {
   const resultado = [];
   for (let offset=0; ; offset+=200) {
    let consulta=client.from(tabela).select('*').is('arquivada_em',null).order('id',{ascending:false}).range(offset,offset+199);
    if (area==='estoque') consulta=consulta.eq('status','aprovada');
    const {data,error}=await consulta;
    if(error)throw error;
    if(!isCurrent() || versao!==readVersion)return;
    resultado.push(...data);
    if(data.length<200)break;
   }
   rows=resultado; render();
  } catch { if(isCurrent() && versao===readVersion)alert.textContent='Não foi possível carregar as solicitações.'; }
 }

 const form = host.querySelector('form');
 if (form) {
  const pedidos = form.querySelector('[data-pedidos]');
  let contador = 0;
  const addPedido = () => {
   const n = ++contador;
   const pedido = document.createElement('section');
   pedido.className = 'inova-pedido-sc';
   pedido.innerHTML = '<h2>Pedido ' + n + '</h2><div class="inova-cabecalho-sc">' +
    campo('Tipo de compra','<select name="tipo">' + opcoes(tipos) + '</select>') +
    campo('Previsão de entrega','<input name="previsao_entrega" type="date" required>') + '</div>' +
    '<div class="inova-item-sc">' + campo('Produto','<input name="produto" maxlength="160" required>') +
    campo('Quantidade','<input name="quantidade" type="number" min="0.001" max="999999999.999" step="0.001" required>') +
    campo('Unidade','<select name="unidade">' + opcoes(unidades) + '</select>') +
    campo('Unidades por embalagem','<input name="unidades_por_embalagem" type="number" value="1" min="0.001" max="999999999.999" step="0.001" required>') +
    campo('Preço por embalagem','<input name="preco" type="number" min="0.01" max="9999999999.99" step="0.01" required>') +
    campo('Total','<output data-total>R$ 0,00</output>') + '</div>' +
    '<p data-unidades-totais></p><div class="inova-cotacoes">' + [1,2,3].map(i=>cotacao(n,i)).join('') + '</div>' +
    botao('Fornecedor único','data-unico aria-pressed="false"') +
    campo('Observações','<textarea name="observacoes" rows="2" maxlength="2000"></textarea>') +
    (n > 1 ? botao('Remover rascunho','data-remover') : '');
   pedido.querySelector('[data-remover]')?.addEventListener('click', () => pedido.remove());
   const get = nome => pedido.querySelector('[name="'+nome+'"]').value.trim();
   const atualizar = () => {
    const quantidade = Number(get('quantidade'));
    pedido.querySelector('[data-total]').value = moeda.format(quantidade * Number(get('preco')));
    pedido.querySelector('[data-unidades-totais]').textContent = (quantidade * Number(get('unidades_por_embalagem'))).toLocaleString('pt-BR',{maximumFractionDigits:6}) + ' unidades no total';
    for (const output of pedido.querySelectorAll('[data-total-cotacao]')) output.value = moeda.format(quantidade * Number(get('cotacao'+output.dataset.totalCotacao)));
   };
   const unico = pedido.querySelector('[data-unico]');
   unico.addEventListener('click', () => {
    const ativar = unico.getAttribute('aria-pressed') !== 'true';
    unico.setAttribute('aria-pressed', String(ativar));
    for (const grupo of [...pedido.querySelectorAll('fieldset')].slice(1)) grupo.hidden = grupo.disabled = ativar;
   });
   pedido.addEventListener('input', atualizar);
   pedidos.append(pedido);
   atualizar();
  };
  host.querySelector('[data-add]').addEventListener('click',addPedido);
  addPedido();
  for (const b of host.querySelectorAll('[data-view]')) b.addEventListener('click', () => {
   view = b.dataset.view;
   for (const control of host.querySelectorAll('[data-view]')) control.setAttribute('aria-pressed',String(control===b));
   form.hidden = view!=='cotacao'; lista.hidden = !form.hidden;
   const title=host.querySelector('[data-list-title]'); title.hidden=!form.hidden; title.textContent=view==='atendidas'?'Atendidas':'Lista de cotações';
   alert.textContent=''; if(!lista.hidden)void carregar();
  });
  lista.hidden=true;
  form.addEventListener('submit', async event => {
   event.preventDefault();
   const submit=form.querySelector('[type="submit"]');
   if(submit.disabled)return;
   const base=Object.fromEntries(['empresa','cnpj','contato','solicitante'].map(k=>[k,form.elements[k].value.trim()]));
   base.cnpj=base.cnpj.replace(/\D/g,'');
   if(base.cnpj.length!==14 || !base.solicitante){alert.textContent='Confira o CNPJ e o solicitante.';return;}
   const lote=[];
   for(const [i,pedido] of [...pedidos.children].entries()){
    const get=k=>pedido.querySelector('[name="'+k+'"]').value.trim();
    const unico=pedido.querySelector('[data-unico]').getAttribute('aria-pressed')==='true';
    const cotacoes=Array.from({length:unico?1:3},(_,i)=>({empresa:get('fornecedor'+(i+1)),preco:Number(get('cotacao'+(i+1))),url:get('url'+(i+1))}));
    if(cotacoes.some(q=>!q.empresa || (q.url && !/^https?:\/\//i.test(q.url))) || new Set(cotacoes.map(q=>q.empresa.toLowerCase())).size!==cotacoes.length){
     alert.textContent='Pedido '+(i+1)+': confira os fornecedores e use links http ou https.';return;
    }
    lote.push({...base,tipo:get('tipo'),previsao_entrega:get('previsao_entrega'),produto:get('produto'),quantidade:Number(get('quantidade')),unidades_por_embalagem:Number(get('unidades_por_embalagem')),unidade:get('unidade'),preco:Number(get('preco')),fornecedor_unico:unico,cotacoes,observacoes:get('observacoes')});
   }
   submit.disabled=true;
   try {
    const {data,error}=await client.from(tabela).insert(lote).select('id');
    if(error)throw error;
    alert.textContent=data.map(r=>numero(r.id)).join(', ')+' — envio concluído.';
    form.reset(); pedidos.replaceChildren(); contador=0; addPedido();
   } catch {alert.textContent='Não foi possível enviar os pedidos.';}
   finally{submit.disabled=false;}
  });
 } else {
  host.querySelector('[data-tipo]').addEventListener('change',render);
  void carregar();
 }
}
