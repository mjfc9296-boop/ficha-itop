
const tipos = ['EPS', 'EPI', 'Insumos', 'Patrimonial'];
const unidades = ['Unidade', 'Pacote', 'Maço', 'Caixa', 'Par', 'Kit', 'Rolo', 'Saco', 'Kg', 'Metro', 'Litro'];
const pastas = ['Favoritos', 'Recentes', 'Compras', 'Comercial', 'Lixeira'];
const tabela = 'inova_testes_solicitacoes';
const moeda = new Intl.NumberFormat('pt-BR', {style:'currency', currency:'BRL'});
const numero = id => 'SC-' + String(id).padStart(5, '0');
const botao = (nome, atributo = '') => '<button type="button" class="inova-controle" ' + atributo + '>' + nome + '</button>';
const opcoes = valores => valores.map(v => '<option>' + v + '</option>').join('');
const campo = (nome, input) => '<label>' + nome + input + '</label>';
const cotacao = i => '<fieldset><legend>Cotação ' + i + '</legend>' +
 campo('Fornecedor','<input name="fornecedor' + i + '" maxlength="160" required>') +
 campo('Preço unitário','<input name="cotacao' + i + '" type="number" min="0.01" max="9999999999.99" step="0.01" required>') + '</fieldset>';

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

 if (area === 'compras') {
  host.innerHTML = '<form class="inova-compras"><h2>Cotação</h2><div class="inova-cabecalho-sc">' +
   campo('Empresa','<input name="empresa" maxlength="160" required>') +
   campo('CNPJ','<input name="cnpj" inputmode="numeric" maxlength="18" pattern="[0-9./\\-]{14,18}" required>') +
   campo('Contato','<input name="contato" maxlength="160" required>') +
   campo('Tipo de compra','<select name="tipo">' + opcoes(tipos) + '</select>') + '</div>' +
   '<div class="inova-item-sc">' + campo('Produto','<input name="produto" maxlength="160" required>') +
   campo('Quantidade','<input name="quantidade" type="number" min="0.001" max="999999999.999" step="0.001" required>') +
   campo('Unidade','<select name="unidade">' + opcoes(unidades) + '</select>') +
   campo('Preço unitário','<input name="preco" type="number" min="0.01" max="9999999999.99" step="0.01" required>') +
   campo('Total','<output name="total">R$ 0,00</output>') + '</div>' +
   '<div class="inova-cotacoes">' + [1,2,3].map(cotacao).join('') + '</div>' +
   botao('Fornecedor único','data-unico aria-pressed="false"') +
   campo('Observações','<textarea name="observacoes" rows="3" maxlength="2000"></textarea>') +
   '<button class="inova-controle" type="submit">Enviar para aprovação</button></form><h2>Solicitações de compra</h2>';
 } else {
  host.innerHTML = '<h2>Entradas previstas</h2>' + campo('Tipo de compra','<select data-tipo><option value="">Todos</option>' + opcoes(tipos) + '</select>');
 }
 const alert = document.createElement('p'); alert.setAttribute('role','status'); host.append(alert);
 const lista = document.createElement('div'); lista.className='inova-lista-sc'; host.append(lista);
 let rows = [], readVersion = 0;
 const render = () => {
  lista.replaceChildren();
  const tipo = host.querySelector('[data-tipo]')?.value;
  const visiveis = rows.filter(row => area === 'compras' || (!tipo || row.tipo === tipo));
  if (!visiveis.length) lista.textContent = area === 'compras' ? 'Nenhuma solicitação.' : 'Nenhuma compra aprovada para receber.';
  for (const row of visiveis) {
   const item = document.createElement('article');
   const codigo = document.createElement('span');
   codigo.className = 'inova-sc-codigo ' + row.status;
   codigo.textContent = numero(row.id);
   item.append(codigo);
   const descricao = document.createElement('span');
   const aprovada = row.cotacoes[row.cotacao_aprovada];
   descricao.textContent = [row.produto, row.quantidade + ' ' + row.unidade, row.tipo, moeda.format(aprovada ? aprovada.preco * row.quantidade : row.total)].join(' · ');
   item.append(descricao);
   if (area === 'compras') {
    const status = document.createElement('span');
    status.textContent = {pendente:'Aguardando aprovação',aprovada:'Aprovada e autorizada',reprovada:'Reprovada'}[row.status];
    item.append(status);
    const detalhe = document.createElement('p');
    detalhe.textContent = [row.empresa, row.cnpj, row.contato, row.observacoes].filter(Boolean).join(' · ');
    item.append(detalhe);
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
   lista.append(item);
  }
 };
 async function carregar() {
  const versao = ++readVersion;
  try {
   const resultado = [];
   for (let offset=0; ; offset+=200) {
    let consulta=client.from(tabela).select('*').order('id',{ascending:false}).range(offset,offset+199);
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
 const form=host.querySelector('form');
 if (form) {
  let unico=false;
  const atualizar=()=>{form.elements.total.value=moeda.format((Number(form.elements.quantidade.value)||0)*(Number(form.elements.preco.value)||0));};
  form.addEventListener('input',atualizar);
  const unicoBotao=form.querySelector('[data-unico]');
  const toggle=valor=>{
   unico=valor;
   unicoBotao.setAttribute('aria-pressed',String(unico));
   for(const group of [...form.querySelectorAll('fieldset')].slice(1)){group.hidden=unico;group.disabled=unico;}
  };
  unicoBotao.addEventListener('click',()=>toggle(!unico));
  form.addEventListener('submit',async e=>{
   e.preventDefault();
   const submit=form.querySelector('[type="submit"]');
   if(submit.disabled)return;
   const values=new FormData(form);
   const get=k=>String(values.get(k)??'').trim();
   const cnpj=get('cnpj').replace(/\D/g,'');
   if(cnpj.length!==14){alert.textContent='Informe os 14 dígitos do CNPJ.';return;}
   const cotacoes=Array.from({length:unico?1:3},(_,i)=>({empresa:get('fornecedor'+(i+1)),preco:Number(get('cotacao'+(i+1)))}));
   if(cotacoes.some(q=>!q.empresa) || new Set(cotacoes.map(q=>q.empresa.toLocaleLowerCase('pt-BR'))).size!==cotacoes.length){
    alert.textContent='Informe fornecedores diferentes ou selecione Fornecedor único.';return;
   }
   submit.disabled=true;
   try {
    const {data,error}=await client.from(tabela).insert({empresa:get('empresa'),cnpj,contato:get('contato'),tipo:get('tipo'),produto:get('produto'),quantidade:Number(get('quantidade')),unidade:get('unidade'),preco:Number(get('preco')),fornecedor_unico:unico,cotacoes,observacoes:get('observacoes')}).select('id').single();
    if(error)throw error;
    alert.textContent=numero(data.id)+' enviada para aprovação.';
    form.reset(); toggle(false); atualizar(); await carregar();
   } catch {alert.textContent='Não foi possível enviar a solicitação.';}
   finally{submit.disabled=false;}
  });
 } else {host.querySelector('[data-tipo]').addEventListener('change',render);}
 void carregar();
}
