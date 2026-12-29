
const categoriasEstoque = [["Produto acabado","PA - PRODUTO ACABADO"],["Mercadoria para revenda","REV - MERCADORIA P/ REVENDA"],["Matéria-prima","MP - MATÉRIA PRIMA"],["Embalagem","EMB - EMBALAGEM"],["Material de consumo","MC - MATERIAL DE CONSUMO"],["EPI","EPI - EQUIPAM PROT INDIV"],["Ativo imobilizado","IMO - ATIVO IMOBILIZADO"]];
const ordemEstoque = ['01','02','03','04','12','13','10','11','05','06','07','08'];
const tamanhosBlocos = {'01':10,'02':13,'03':15,'04':20};
const ordemGeral = codigo => ordemEstoque.includes(codigo) ? ordemEstoque.indexOf(codigo) : ordemEstoque.length;

function blocosPendentes(vendas) {
 return vendas.flatMap(({dados = {}}, venda) => {
  const materiais = (dados.materiais || []).filter(m => tamanhosBlocos[m.codigo]);
  return materiais.flatMap(({codigo,quantidade}) => {
   const pedido = Number(quantidade);
   const entregue = (dados.remessas || []).filter(r => r.entregue === true)
    .reduce((total,r) => total + (Number(r.quantidades?.[codigo]) || 0),0);
   const falta = pedido - entregue;
   return falta > 0 ? [{venda,cliente:dados.empresa || '—',pedido,tamanho:tamanhosBlocos[codigo],entregue,falta}] : [];
  });
 });
}

const tipos = categoriasEstoque.map(([tipo]) => tipo);
const tiposAntigos = {EPS:'Matéria-prima',Insumos:'Material de consumo',Patrimonial:'Ativo imobilizado'};
const categoria = tipo => tiposAntigos[tipo] || tipo;
const categoriaProduto = p => categoria(p.tipo) || (/^0[1-9]$/.test(p.codigo) ? 'Produto acabado' : '');

const classesEstoque = {
 EMB:'Embalagem', PA:'Produto acabado', MP:'Matéria-prima', INS:'Insumo', REV:'Mercadoria para revenda',
 MC:'Material de uso e consumo', IMOB:'Patrimônio imobilizado', EPI:'Equipamento de proteção individual'
};
const classePorTipo = {'Matéria-prima':'MP','Produto acabado':'PA','Mercadoria para revenda':'REV',Embalagem:'EMB',EPI:'EPI','Material de consumo':'MC','Ativo imobilizado':'IMOB'};
function classeEstoque(produto) {
 const tipo = classePorTipo[categoriaProduto(produto)];
 if (tipo) return tipo;
 // Os SKUs 01–09 da relação de estoque foram identificados como produtos acabados.
 return /^0[1-9]$/.test(produto.codigo) ? 'PA' : '';
}

const unidades = ['Unidade', 'Pacote', 'Maço', 'Caixa', 'Par', 'Kit', 'Rolo', 'Saco', 'Kg', 'Metro', 'Litro'];
const pastas = ['Favoritos', 'Recentes', 'Compras', 'Comercial', 'Lixeira'];
const tabela = 'inova_testes_solicitacoes';
const decimal = new Intl.NumberFormat('pt-BR', {minimumFractionDigits:2,maximumFractionDigits:2});
const moeda = new Intl.NumberFormat('pt-BR', {style:'currency', currency:'BRL'});
const numero = id => 'SC-' + String(id).padStart(5, '0');
const botao = (nome, atributo = '') => '<button type="button" class="inova-controle" ' + atributo + '>' + nome + '</button>';
const opcoes = valores => valores.map(v => '<option>' + v + '</option>').join('');
const campo = (nome, input) => '<label>' + nome + input + '</label>';
const cotacao = (pedido,i) => '<fieldset><legend>Pedido ' + pedido + ' · Cotação ' + i + '</legend>' +
 '<div class="inova-dados-fornecedor">' +
 '<input name="fornecedor' + i + '" placeholder="Fornecedor" aria-label="Fornecedor" maxlength="160" required>' +
 '<input name="cnpj' + i + '" placeholder="CNPJ (opcional)" aria-label="CNPJ do fornecedor" maxlength="120">' +
 '<input name="whatsapp' + i + '" type="tel" placeholder="WhatsApp" aria-label="WhatsApp do fornecedor" maxlength="160">' +
 '</div>' +
 '<div class="inova-precos-sc inova-dados-cotacao">' +
 campo('Unidade','<select name="unidade' + i + '">' + opcoes(unidades) + '</select>') +
 campo('Unid Emb','<input name="unidades' + i + '" type="number" value="1" min="0.001" max="999999999.999" step="0.001" required>') +
 campo('Prç UN Emb','<input name="cotacao' + i + '" type="number" min="0.01" max="9999999999.99" step="0.01" required>') +
 campo('Total','<output data-total-cotacao="' + i + '">0,00</output>') + '</div>' +
 campo('Previsão de entrega','<input name="entrega' + i + '" type="date" required>') +
 campo('Link do fornecedor','<input name="url' + i + '" type="url" maxlength="2048" placeholder="https://">') + '</fieldset>';

export function mountInovaAreas(panel, area, client, isCurrent, teste, rascunho) {
 const box = panel.querySelector('.inova-quadro');
 if (!['documentos','compras','estoque','producao','cadastros','adm'].includes(area)) return;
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



 async function pessoas(destino, papel) {
  destino.innerHTML = '<h2>' + ({cliente:'Clientes',fornecedor:'Fornecedores',colaborador:'Colaboradores'}[papel]) + '</h2>' +
   campo('Buscar por nome, código ou documento','<input type="search">') + '<p role="status"></p><div class="inova-lista-sc"></div>';
  const busca = destino.querySelector('input');
  const status = destino.querySelector('p');
  const lista = destino.querySelector('.inova-lista-sc');
  const registros = [];
  try {
   for (let offset=0; ; offset+=200) {
    const {data,error}=await client.from('inova_testes_pessoas').select('dados').eq('papel',papel).order('linha').range(offset,offset+199);
    if(error)throw error;
    if(!isCurrent() || !destino.isConnected)return;
    registros.push(...data.map(r=>r.dados));
    if(data.length<200)break;
   }
   if(teste?.cadastros)registros.push(...teste.cadastros.filter(r=>r.papel===papel).map(r=>r.dados));
   const render = () => {
    const filtro=busca.value.trim().toLocaleLowerCase('pt-BR');
    const encontrados=registros.filter(p=>['Código','Nome / razão social','Nome fantasia','CPF/CNPJ'].some(k=>String(p[k]||'').toLocaleLowerCase('pt-BR').includes(filtro)));
    status.textContent=encontrados.length+' registros';
    lista.replaceChildren();
    if(!encontrados.length)return;
    const tabelaHtml=document.createElement('table'); tabelaHtml.className='inova-tabela-sc';
    const cols=['Código','Nome / razão social','CPF/CNPJ','Telefone','Cidade','UF'];
    tabelaHtml.innerHTML='<thead><tr>'+cols.map(k=>'<th scope="col">'+k+'</th>').join('')+'</tr></thead><tbody></tbody>';
    for(const p of encontrados){const row=tabelaHtml.tBodies[0].insertRow();for(const k of cols)row.insertCell().textContent=p[k]||'—';}
    lista.append(tabelaHtml);
   };
   busca.addEventListener('input',render);render();
  }catch{status.textContent='Não foi possível carregar o cadastro.';}
 }

 function fichaPessoa(destino,papel,voltar) {
  const banco=papel==='colaborador';
  const rotulo={cliente:'Novo cliente',fornecedor:'Novo fornecedor',colaborador:'Novo colaborador'};
  const input=(legenda,nome,attrs='')=>campo(legenda,'<input name="'+nome+'" '+attrs+'>');
  const grade=(campos)=>'<div class="inova-cabecalho-sc">'+campos+'</div>';
  const bloco=(nome,campos)=>'<fieldset><legend>'+nome+'</legend>'+campos+'</fieldset>';
  const contatos=[['E-mail','email','email'],['Telefone','telefone','tel'],['Celular / WhatsApp','celular','tel']];
  destino.innerHTML='<h2>'+rotulo[papel]+'</h2><form class="inova-compras">'+
   bloco('Papéis',['cliente','fornecedor','colaborador'].map(p=>'<label class="inova-cadastro-papel"><input type="checkbox" name="papel" value="'+p+'" '+(p===papel?'checked':'')+'>'+p[0].toUpperCase()+p.slice(1)+'</label>').join(''))+
   bloco('Identificação',grade(input('Nome completo ou razão social','nome','required maxlength="160"')+
    campo('Código','<input readonly value="Gerado automaticamente">')+input(banco?'CPF':'CPF / CNPJ','documento','inputmode="numeric" maxlength="18" '+(banco?'required':''))+
    input('Nome fantasia','fantasia','maxlength="160"')))+
   '<div data-dados-bancarios '+(banco?'':'hidden')+'>'+bloco('Dados bancários',grade(input('Chave Pix','pix','maxlength="150"')+input('Banco','banco','maxlength="80"')+
    input('Agência','agencia','maxlength="25"')+input('Conta','conta','maxlength="30"')+
    campo('Tipo de conta','<select name="tipo_conta"><option value="">Selecione</option><option>Poupança</option><option>Conta corrente</option><option>Conta investimento</option></select>')))+'</div>'+
   (!banco?bloco('Dados fiscais',grade(campo('Indicador da IE','<select name="indicador"><option>Não informado</option><option>Contribuinte</option><option>Contribuinte isento</option><option>Não contribuinte</option></select>')+
    input('Inscrição estadual','ie','maxlength="40"')+input('Inscrição municipal','im','maxlength="40"'))):'')+
   bloco('Contatos',grade(contatos.map(([legenda,key])=>'<div><div data-contatos="'+key+'"></div>'+botao('Adicionar '+legenda,'data-add-contato="'+key+'"')+'</div>').join('')))+
   bloco(papel==='fornecedor'?'Endereço':'Categorias e endereço',grade((papel==='fornecedor'?'':input('Categorias','categorias','maxlength="150" placeholder="Separe por vírgulas"'))+input('CEP','cep','inputmode="numeric" maxlength="9" placeholder="00000-000"')+
    input('Número','numero','maxlength="20"')+input('Logradouro','logradouro','maxlength="160"')+input('Bairro','bairro','maxlength="100"')+
    input('Complemento','complemento','maxlength="100"')+input('Cidade','cidade','maxlength="100"')+input('UF','uf','maxlength="2"'))+'<p data-cep-status role="status"></p>')+
   campo('Observações','<textarea name="obs" rows="3" maxlength="2000"></textarea>')+
   '<div class="inova-compras-nav">'+botao('Cancelar','data-cancelar')+'<button class="inova-controle" type="submit">Salvar cadastro</button></div><p data-mensagem role="status"></p></form>';
  const f=destino.querySelector('form'), msg=f.querySelector('[data-mensagem]'), enviar=f.querySelector('[type=submit]');
  const avisoDuplicado=document.createElement('p');
  avisoDuplicado.setAttribute('role','alert');
  avisoDuplicado.style.cssText='color:#9b241a;font-weight:600;margin:0';
  f.querySelector('[data-contatos]').closest('fieldset').before(avisoDuplicado);
  const nomeCliente=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().replace(/\s+/g,' ').toLowerCase();
  const telefoneCliente=v=>String(v||'').replace(/\D/g,'').replace(/^55(?=\d{10,11}$)/,'').replace(/^0(?=\d{10,11}$)/,'');
  const comoLista=v=>Array.isArray(v)?v:[v];
  let clientes=[];
  async function carregarClientes(){
   const lista=[];
   for(let offset=0;;offset+=200){
    const {data,error}=await client.from('inova_testes_pessoas').select('dados').eq('papel','cliente').order('linha').range(offset,offset+199);
    if(error)throw error;
    lista.push(...data.map(r=>r.dados));
    if(data.length<200)break;
   }
   clientes=lista;

  }
  function conferirCliente(){
   avisoDuplicado.textContent='';
   if(!f.querySelector('[name=papel][value=cliente]').checked)return false;
   const nome=nomeCliente(f.elements.nome.value);
   const numeros=new Set([...f.querySelectorAll('[name=telefone],[name=celular]')].map(c=>telefoneCliente(c.value)).filter(Boolean));
   const base=clientes.concat((teste?.cadastros||[]).filter(r=>r.papel==='cliente').map(r=>r.dados));
   const porNome=nome && base.find(d=>nomeCliente(d['Nome / razão social'])===nome);
   const porFone=numeros.size && base.find(d=>[d.Telefone,d['Celular / WhatsApp'],...comoLista(d.Contatos?.telefone),...comoLista(d.Contatos?.celular)].some(t=>numeros.has(telefoneCliente(t))));
   const encontrado=porNome || porFone;
   if(!encontrado)return false;
   avisoDuplicado.textContent='Cliente já cadastrado com este '+(porNome?'nome':'telefone')+' — '+encontrado['Nome / razão social']+(encontrado['Código']?' · '+encontrado['Código']:'')+'. Consulte o cadastro existente.';
   return true;
  }
  f.addEventListener('input',conferirCliente);
  f.addEventListener('click',e=>{if(e.target.matches('[data-remover-contato]'))conferirCliente();});
  function iniciarConferencia(){
   if(f.querySelector('[name=papel][value=cliente]').checked)
    carregarClientes().then(conferirCliente).catch(()=>{avisoDuplicado.textContent='A conferência de clientes será repetida ao salvar.';});
  }
  f.querySelector('[name=papel][value=cliente]').addEventListener('change',iniciarConferencia);
  iniciarConferencia();
  const dadosBancarios=f.querySelector('[data-dados-bancarios]');
  const papelColaborador=f.querySelector('[name=papel][value=colaborador]');
  papelColaborador.addEventListener('change',()=>{dadosBancarios.hidden=!papelColaborador.checked;});
  const cep=f.elements.cep, cepStatus=f.querySelector('[data-cep-status]');
  let consulta=0;
  cep.addEventListener('input',()=>{consulta++;cepStatus.textContent='';});
  cep.addEventListener('blur',async()=>{
   const numero=cep.value.replace(/\D/g,'');
   if(!numero)return;
   if(numero.length!==8){cepStatus.textContent='Informe os oito dígitos do CEP.';return;}
   const atual=++consulta;
   cep.value=numero.slice(0,5)+'-'+numero.slice(5);
   cepStatus.textContent='Consultando CEP…';
   try {
    const resposta=await fetch('https://viacep.com.br/ws/'+numero+'/json/',{signal:AbortSignal.timeout(8000)});
    if(!resposta.ok)throw Error();
    const d=await resposta.json();
    if(atual!==consulta || !f.isConnected)return;
    if(d.erro){cepStatus.textContent='CEP não encontrado. Preencha o endereço manualmente.';return;}
    for(const [nome,valor] of Object.entries({logradouro:d.logradouro,bairro:d.bairro,cidade:d.localidade,uf:d.uf})){
     if(valor)f.elements[nome].value=valor;
    }
    cepStatus.textContent='Endereço preenchido. Confira os dados e informe o número.';
   }catch{if(atual===consulta)cepStatus.textContent='Consulta indisponível. Preencha o endereço manualmente.';}
  });
  for(const [legenda,key,tipo] of contatos){
   const lista=f.querySelector('[data-contatos="'+key+'"]'), bot=f.querySelector('[data-add-contato="'+key+'"]');
   function atualizarContatos(){
    [...lista.children].forEach((linha,i)=>{
     const numero=i+1;
     linha.querySelector('[data-rotulo-contato]').textContent=legenda+' '+numero;
     linha.querySelector('[data-remover-contato]').setAttribute('aria-label','Remover '+legenda+' '+numero);
    });
    bot.disabled=lista.children.length>=5;
   }
   function adicionar(){
    if(lista.children.length>=5)return;
    const linha=document.createElement('div');
    linha.className='inova-cadastro-contato';
    linha.innerHTML='<label><span data-rotulo-contato></span><input name="'+key+'" type="'+tipo+'" maxlength="120"></label>'+
     (lista.children.length?botao('Remover','data-remover-contato'):'<span data-remover-contato hidden></span>');
    linha.querySelector('button')?.addEventListener('click',()=>{
     linha.remove();
     atualizarContatos();
     bot.focus();
    });
    lista.append(linha);
    atualizarContatos();
   }
   adicionar();
   bot.addEventListener('click',()=>{adicionar();lista.lastElementChild.querySelector('input').focus();});
  }
  f.querySelector('[data-cancelar]').addEventListener('click',()=>{if(!enviar.disabled)voltar();});
  f.addEventListener('submit',async e=>{
   e.preventDefault();if(enviar.disabled)return;
   const campos=new FormData(f), get=k=>String(campos.get(k)||'').trim(), varios=k=>campos.getAll(k).map(x=>x.trim()).filter(Boolean);
   const papeis=campos.getAll('papel'), telefone=varios('telefone'), celular=varios('celular'), emails=varios('email');
   if(!papeis.length || !get('nome')){msg.textContent='Informe o nome e selecione pelo menos um papel.';return;}
   if(papeis.includes('cliente') && !telefone.length && !celular.length){msg.textContent='Informe um telefone ou celular para o cliente.';return;}
   if(papeis.includes('colaborador') && get('documento').replace(/\D/g,'').length!==11){msg.textContent='Informe o CPF do colaborador com 11 dígitos.';return;}
   const ficha={'Nome / razão social':get('nome'),'Nome fantasia':get('fantasia'),'CPF/CNPJ':get('documento'),
    'Indicador da IE':get('indicador'),'Inscrição estadual':get('ie'),'Inscrição municipal':get('im'),
    'E-mail':emails[0]||'','Telefone':telefone[0]||celular[0]||'','Celular / WhatsApp':celular[0]||'',
    'Contatos':{emails,telefone,celular},'Categorias':get('categorias'),'Cidade':get('cidade'),'UF':get('uf').toUpperCase(),
    'CEP':get('cep'),'Logradouro':get('logradouro'),'Número':get('numero'),'Bairro':get('bairro'),'Complemento':get('complemento'),'Observações':get('obs')};
   if(papeis.includes('colaborador'))ficha['Dados bancários']={pix:get('pix'),banco:get('banco'),agencia:get('agencia'),conta:get('conta'),tipo:get('tipo_conta')};
   enviar.disabled=true;f.inert=true;msg.textContent='Salvando…';
   try{
    if(papeis.includes('cliente')){
     await carregarClientes();
     if(!f.isConnected || !isCurrent())return;
     if(conferirCliente()){
      msg.textContent=avisoDuplicado.textContent;
      avisoDuplicado.scrollIntoView({block:'center'});
      return;
     }
    }
    let codigo;
    if(teste){
     teste.cadastros ??= [];
     codigo='TESTE-'+String((teste.sequenciaPessoas=(teste.sequenciaPessoas||0)+1)).padStart(5,'0');
     for(const p of papeis){
      const dados={...ficha,'Código':codigo};
      if(p!=='colaborador')delete dados['Dados bancários'];
      teste.cadastros.push({papel:p,dados});
     }
    }else{
     const {data,error}=await client.rpc('inova_testes_cadastrar_pessoa',{papeis,ficha});
     if(error || !data)throw Error();
     codigo=data;
    }
    if(isCurrent() && f.isConnected)voltar(codigo+(teste?' criado em Teste.':' cadastrado.'));
   }catch{msg.textContent='Não foi possível salvar o cadastro. Confira os campos e tente novamente.';}
   finally{f.inert=false;enviar.disabled=false;}
  });
 }
 function menusCadastros(){
  const menus=[['cliente','Clientes','Novo cliente'],['fornecedor','Fornecedores','Novo fornecedor'],
   ['colaborador','Colaboradores','Novo colaborador'],['materiais','Materiais','Novo material']];
  host.innerHTML='<nav class="inova-cadastros-nav" aria-label="Cadastros">'+menus.map(([key,nome])=>botao(nome,'data-cadastro="'+key+'" aria-pressed="false"')).join('')+'</nav><div data-tela-cadastro></div>';
  const tela=host.querySelector('[data-tela-cadastro]'), botoes=[...host.querySelectorAll('[data-cadastro]')];
  function abrir(key,mensagem){
   const [,titulo,novo]=menus.find(item=>item[0]===key);
   for(const b of botoes)b.setAttribute('aria-pressed',String(b.dataset.cadastro===key));
   tela.innerHTML='<div class="inova-compras-nav">'+botao(novo,'data-novo-cadastro')+'</div><p data-aviso-cadastro role="status"></p><div data-cadastro-lista></div>';
   tela.querySelector('[data-aviso-cadastro]').textContent=mensagem||'';
   const lista=tela.querySelector('[data-cadastro-lista]');
   if(key==='materiais')void estoqueMinimo(lista,undefined,titulo);
   else void pessoas(lista,key);
   tela.querySelector('[data-novo-cadastro]').addEventListener('click',()=>{
    if(key!=='materiais'){fichaPessoa(tela,key,m=>abrir(key,m));return;}
    tela.innerHTML='<div class="inova-compras-nav">'+botao('Voltar para Materiais','data-voltar-materiais')+'</div><div data-form-material></div>';
    tela.querySelector('[data-voltar-materiais]').addEventListener('click',()=>abrir(key));
    adicionarProduto(tela.querySelector('[data-form-material]'),undefined,true);
   });
  }
  for(const b of botoes)b.addEventListener('click',()=>abrir(b.dataset.cadastro));
  abrir('cliente');
 }

 let view = '';
 let situacaoLista = 'pendente';
 if (area === 'compras') {
  host.innerHTML = '<nav class="inova-compras-nav" aria-label="Cadastros de compras">' +
   botao('Fornecedores','data-view="fornecedores" aria-pressed="false"') +
   botao('Adicionar produto de compra','data-view="produto" aria-pressed="false"') +
   botao('Estoque mínimo','data-view="minimos" aria-pressed="false"') +
   '</nav><nav class="inova-compras-nav" aria-label="Compras">' +
   botao('Cotação','data-view="cotacao" aria-pressed="false"') +
   botao('Lista de cotações<span class="inova-alerta-decisao" data-alerta-compras="todos" hidden></span>','data-view="lista" aria-pressed="false"') +
   botao('Atendidas','data-view="atendidas" aria-pressed="false"') +
   botao('Compras finalizadas','data-view="finalizadas" aria-pressed="false"') +
   '</nav><div data-estoque-alerta role="status"></div>' +
   '<div class="inova-compras-nav" data-compras-voltar hidden>' + botao('Voltar para Compras','data-voltar-compras') +
   '</div><div data-compras-extra hidden></div><form class="inova-compras" hidden><div data-pedidos></div><div class="inova-compras-nav">' + botao('Adicionar pedido','data-add') + botao('Criar PDF','data-criar-pdf') +
   '<button class="inova-controle" type="submit">Enviar para aprovação</button></div></form>' +
   '<h2 data-list-title hidden>Lista de cotações</h2>' +
   '<nav class="inova-filtros-cotacao" aria-label="Situação das cotações" hidden>' +
    [['pendente','Aguardando'],['aprovada','Autorizadas'],['reprovada','Reprovadas']].map(([estado,nome])=>
     botao('<span class="inova-status-dot '+estado+'">'+nome+' <span data-total-situacao>0</span></span>' +
       (estado==='pendente'?'':'<span class="inova-alerta-decisao" data-alerta-compras="'+estado+'" hidden></span>'),'data-situacao-lista="'+estado+'" aria-pressed="'+(estado==='pendente')+'"')
    ).join('') + '</nav>';
 } else if (area === 'adm') {
  host.innerHTML = '<h2>Aprovação de solicitações de compra</h2><div class="inova-adm-contagens" aria-live="polite"></div>';
 } else {
  host.innerHTML = '<h2>Entradas previstas</h2>' + campo('Tipo de compra','<select data-tipo><option value="">Todos</option>' + opcoes(tipos) + '</select>');
 }
 const alert = document.createElement('p'); alert.setAttribute('role','status'); host.append(alert);
 const lista = document.createElement('div'); lista.className='inova-lista-sc'; host.append(lista);
 let rows = [], readVersion = 0;

 const storage = teste ? null : client.storage.from('inova-testes-compras');
 function anexos(item, row) {
  for(const [tipo, label] of [['nota','Nota fiscal'],['comprovante','Comprovante de pagamento']]){
   const path=row.id+'/'+tipo+'.pdf';
   const input=document.createElement('input'); input.type='file'; input.accept='application/pdf,.pdf';
   input.hidden=true;
   const anexar=document.createElement('button');
   anexar.type='button';anexar.className='inova-controle';
   anexar.textContent=tipo==='nota'?'Anexar NF':'Comp. pagam.';
   anexar.setAttribute('aria-label','Anexar '+label.toLowerCase()+' (opcional)');
   anexar.addEventListener('click',()=>input.click());
   input.addEventListener('change',async()=>{
    const file=input.files[0];
    if(!file)return;
    input.disabled=anexar.disabled=true;
    try{
     if(file.size>10485760 || file.type!=='application/pdf')throw Error();
     if(teste) teste.anexos.set(path,file);
     else {
      const {error}=await storage.upload(path,file,{upsert:true,contentType:'application/pdf'});
      if(error)throw error;
     }
     alert.textContent=label+' anexado ao '+numero(row.id)+'.';
    }catch{alert.textContent='Não foi possível anexar '+label.toLowerCase()+'. Use PDF de até 10 MB.';}
    finally{input.value='';input.disabled=anexar.disabled=false;}
   });
   const baixar=document.createElement('button'); baixar.type='button'; baixar.className='inova-controle'; baixar.textContent='↓'; baixar.title='Baixar '+label.toLowerCase(); baixar.setAttribute('aria-label',baixar.title);
   baixar.addEventListener('click',async()=>{
    try{
     const {data,error}=teste ? {data:teste.anexos.get(path)} : await storage.download(path);
     if(error || !data)throw error;
     const a=document.createElement('a'); a.href=URL.createObjectURL(data); a.download=numero(row.id)+'-'+tipo+'.pdf'; a.click();
     setTimeout(()=>URL.revokeObjectURL(a.href),10000);
    }catch{alert.textContent=label+' indisponível para este pedido.';}
   });
   const grupo=document.createElement('div');grupo.className='inova-anexo-compacto';grupo.append(anexar,input,baixar);item.append(grupo);
  }
 }

 async function atualizarPedido(row, valores, condicao) {
  if (teste) {
   const pedido=teste.pedidos.find(p=>p.id===row.id && !p.arquivada_em);
   if(!pedido || (condicao==='pendente' && pedido.status!=='pendente') || (condicao==='atendimento' && pedido.atendida_em))return [];
   Object.assign(pedido,valores);return [pedido];
  }
  let query=client.from(tabela).update(valores).eq('id',row.id).is('arquivada_em',null);
  if(condicao==='pendente')query=query.eq('status','pendente');
  if(condicao==='atendimento')query=query.is('atendida_em',null);
  const {data,error}=await query.select('id');
  if(error)throw error;
  return data;
 }
 function acao(item,row,label,patch,verificar,lixeira=false) {
  const b=document.createElement('button'); b.type='button'; b.className='inova-controle'; b.textContent=label;
  if(lixeira){
   b.classList.add('inova-lixeira');b.title=label;b.setAttribute('aria-label',label+' '+numero(row.id));
   b.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 7h16M9 7V4h6v3m3 0-1 13H7L6 7m4 4v6m4-6v6"/></svg>';
  }
  b.addEventListener('click',async()=>{
   if(!confirm(label+' '+numero(row.id)+'?'))return;
   b.disabled=true;
   try{
    const data=await atualizarPedido(row,patch(),verificar ? 'atendimento' : null);
    alert.textContent=data.length ? numero(row.id)+' atualizada.' : 'O pedido já foi atualizado.';
    notificar();
    await carregar();
   }catch{alert.textContent='Não foi possível atualizar '+numero(row.id)+'.';}
   finally{b.disabled=false;}
  });
  item.append(b);
 }

 function finalizarCompra(seletores,painel,row,cotacao) {
  const b=document.createElement('button');
  b.type='button';b.className='inova-controle';b.textContent='Compra finalizada';
  const entrada=document.createElement('div');entrada.className='inova-cotacao-detalhe';entrada.hidden=true;
  painel.after(entrada);
  b.addEventListener('click',async()=>{
   if(!entrada.hidden){entrada.hidden=true;return;}
   entrada.hidden=false;entrada.textContent='Consultando estoque…';b.disabled=true;
   try{
    const estoque=await produtos();
    if(!isCurrent() || !entrada.isConnected)return;
    entrada.replaceChildren();
    const categoriaLabel=document.createElement('label');
    categoriaLabel.textContent='Categoria de destino no Estoque';
    const categoriaSelect=document.createElement('select');
    categoriaSelect.add(new Option('Selecione a categoria',''));
    for(const [tipo,nome] of categoriasEstoque)categoriaSelect.add(new Option(nome,tipo));
    categoriaLabel.append(categoriaSelect);
    const label=document.createElement('label');label.textContent='SKU de destino';
    const select=document.createElement('select');
    label.append(select);
    const aviso=document.createElement('p');aviso.setAttribute('role','status');
    const quantidade=Number(row.quantidade)*Number(cotacao?.unidades_por_embalagem ?? row.unidades_por_embalagem ?? 1);
    const resumo=document.createElement('p');resumo.textContent='Entrada prevista: '+quantidade.toLocaleString('pt-BR')+' unidades.';
    const confirmar=document.createElement('button');confirmar.type='button';confirmar.className='inova-controle';confirmar.textContent='Confirmar recebimento';
    function carregarItens(){
     const tipo=categoriaSelect.value;
     const itens=tipo?estoque.filter(p=>categoriaProduto(p)===tipo):[];
     select.replaceChildren(new Option(tipo?'Selecione o item':'Escolha a categoria primeiro',''));
     for(const p of itens)select.add(new Option(p.codigo+' · '+p.descricao,p.codigo));
     aviso.textContent=tipo?'Se o item do pedido não estiver na lista, cadastre-o em Cadastros → Materiais nesta categoria.':'';
     select.disabled=!itens.length;
     confirmar.disabled=true;
    }
    categoriaSelect.addEventListener('change',carregarItens);
    select.addEventListener('change',()=>{confirmar.disabled=!select.value;});
    carregarItens();
    confirmar.addEventListener('click',async()=>{
     const tipo=categoriaSelect.value;
     const destino=select.value;
     const produto=estoque.find(p=>p.codigo===destino && categoriaProduto(p)===tipo);
     if(!produto || confirmar.disabled)return;
     if(!confirm('Confirmar '+numero(row.id)+' ('+row.produto+') em '+tipo+' no SKU '+destino+' · '+produto.descricao+'?'))return;
     confirmar.disabled=true;select.disabled=true;categoriaSelect.disabled=true;
     try{
      if(teste){
       const pedido=teste.pedidos.find(p=>p.id===row.id);
       if(!pedido || pedido.arquivada_em || pedido.finalizada_em || !pedido.atendida_em || pedido.status!=='aprovada')throw Error('Pedido indisponível para recebimento.');
       if(quantidade<=0 || Math.abs(quantidade-Math.round(quantidade*1000)/1000)>1e-9)throw Error('Quantidade inválida para o estoque.');
       produto.fisico=Number(produto.fisico)+quantidade;
       Object.assign(pedido,{finalizada_em:new Date().toISOString(),estoque_codigo:destino,estoque_quantidade:quantidade});
      }else{
       const {error}=await client.rpc('inova_testes_finalizar_compra',{p_id:row.id,p_codigo:destino,p_categoria:tipo});
       if(error)throw error;
      }
      alert.textContent=numero(row.id)+(teste?' finalizada na simulação.':' finalizada e lançada no estoque.');
      notificar();await carregar();
     }catch(e){alert.textContent=e.message || 'Não foi possível finalizar esta compra.';}
     finally{confirmar.disabled=false;select.disabled=false;categoriaSelect.disabled=false;}
    });
    entrada.append(categoriaLabel,label,aviso,resumo,confirmar);
   }catch{entrada.textContent='Não foi possível consultar o estoque.';}
   finally{b.disabled=false;}
  });
  seletores.append(b);
 }
 const tabelaCompras = area === 'compras' || area === 'adm';
 const notificar = () => panel.dispatchEvent(new Event('inova:solicitacoes'));
 const render = () => {
  lista.replaceChildren();
  if (area === 'adm') {
   aplicarIndicadores(host.querySelector('.inova-adm-contagens'), contarSituacoes(rows), true);
  }
  const tipo = host.querySelector('[data-tipo]')?.value;
  const visiveis = rows.filter(row => tabelaCompras || (!tipo || row.tipo === tipo));
  let filtradas = visiveis;
  if(area==='compras'){
   if(view==='atendidas')filtradas=visiveis.filter(row=>row.atendida_em && !row.finalizada_em);
   else if(view==='finalizadas')filtradas=visiveis.filter(row=>Boolean(row.finalizada_em));
   else {
    const contagens=contarSituacoes(visiveis);
    for(const controle of host.querySelectorAll('[data-situacao-lista]')){
     const estado=controle.dataset.situacaoLista;
     controle.setAttribute('aria-pressed',String(estado===situacaoLista));
     controle.querySelector('[data-total-situacao]').textContent=contagens[estado];
    }
    filtradas=visiveis.filter(row=>row.status===situacaoLista);
   }
  }
  if (!filtradas.length) lista.textContent = tabelaCompras ? (view === 'finalizadas' ? 'Nenhuma compra finalizada.' : view === 'atendidas' ? 'Nenhum pedido atendido.' : 'Nenhuma solicitação.') : 'Nenhuma compra aprovada para receber.';

  let corpo;
  if(tabelaCompras && filtradas.length){
   const tabelaHtml=document.createElement('table');
   tabelaHtml.className=area==='adm'?'inova-tabela-sc inova-tabela-adm':'inova-tabela-sc inova-tabela-compras';
   const colunas=area==='adm'?['Número','Item','Data da cotação','Situação','Fornecedor','Abrir link']:['Número','Item','Data da cotação','Previsão','Solicitante','Situação','Fornecedor / ações'];
   tabelaHtml.innerHTML='<thead><tr>'+colunas.map(v=>'<th scope="col">'+v+'</th>').join('')+'</tr></thead><tbody></tbody>';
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
   const referencia = aprovada || row.cotacoes[0];
   descricao.textContent = [row.produto, row.quantidade + ' ' + (referencia?.unidade || row.unidade), (row.quantidade*(referencia?.unidades_por_embalagem || row.unidades_por_embalagem || 1)).toLocaleString('pt-BR') + ' unidades', categoria(row.tipo), moeda.format(aprovada ? aprovada.preco * row.quantidade : row.total)].join(' · ');
   if(!tabelaCompras) item.append(descricao);
   if (tabelaCompras) {
    const status = document.createElement('span');
    status.textContent = {pendente:'Aguardando aprovação',aprovada:'Autorizada',reprovada:'Reprovada'}[row.status];
    status.textContent = row.finalizada_em ? 'Compra finalizada' : row.atendida_em ? 'Autorizada · Atendida' : status.textContent;
    status.className = 'inova-status-dot '+row.status;
    const detalhe = document.createElement('p');
    detalhe.textContent = row.observacoes ? 'Observações: '+row.observacoes : '';
    detalhe.className='inova-adm-observacoes';
    const links=document.createElement('div');links.className='inova-adm-links';
    if(area!=='adm' && row.observacoes)item.append(detalhe);
    const cotacoesCompactas = document.createElement('div');
    cotacoesCompactas.className = 'inova-cotacoes-compactas';
    const seletores = document.createElement('div');
    seletores.className = 'inova-cotacoes-seletores';
    const painelCotacao = document.createElement('div');
    painelCotacao.className = 'inova-cotacao-detalhe';
    painelCotacao.id = 'inova-detalhe-cotacao-'+row.id;
    painelCotacao.hidden = true;
    cotacoesCompactas.append(seletores,painelCotacao);
    for(const [i,q] of row.cotacoes.entries()) {
     const fornecedor=document.createElement('p');
     const cnpj=q.cnpj ?? (i===0 ? row.cnpj : '');
     const whatsapp=q.whatsapp ?? (i===0 ? row.contato : '');
     fornecedor.textContent=[q.empresa,cnpj && 'CNPJ: '+cnpj,whatsapp && 'WhatsApp: '+whatsapp].filter(Boolean).join(' · ');
     if(q.url && /^https?:\/\//i.test(q.url)){
      const link=document.createElement('a');link.href=q.url;link.target='_blank';link.rel='noopener noreferrer';link.textContent='Abrir link';
      if(area==='adm'){link.textContent='Cotação '+(i+1);links.append(link);}
      else fornecedor.append(' · ',link);
     }
     if(area==='adm'){
      fornecedor.textContent='Cotação '+(i+1)+' · '+fornecedor.textContent+' · '+moeda.format(q.preco*row.quantidade);
      if(q.previsao_entrega)fornecedor.textContent+=' · Entrega: '+q.previsao_entrega.split('-').reverse().join('/');
     }
     {
      const botao = document.createElement('button');
      botao.type='button';
      botao.className='inova-cotacao-compacta';
      botao.textContent='COT'+(i+1);
      const destacarCotacao = (controle, selecionada) => {
       controle.setAttribute('aria-expanded', String(selecionada));
       controle.style.setProperty('color', '#fff', 'important');
       controle.style.setProperty('-webkit-text-fill-color', '#fff', 'important');
      };
      botao.setAttribute('aria-label','Cotação '+(i+1)+' de '+numero(row.id));
      botao.setAttribute('aria-controls',painelCotacao.id);
      destacarCotacao(botao,false);
      botao.addEventListener('click',()=>{
       const abrir=botao.getAttribute('aria-expanded')!=='true';
       for(const controle of seletores.querySelectorAll('.inova-cotacao-compacta'))destacarCotacao(controle,false);
       painelCotacao.replaceChildren();
       painelCotacao.hidden=!abrir;
       if(!abrir)return;
       destacarCotacao(botao,true);
       const resumo=document.createElement('p');
       const entrega=q.previsao_entrega || row.previsao_entrega;
       resumo.textContent=[
        row.cotacao_aprovada===i?'Cotação autorizada':'',
        moeda.format(q.preco)+' por '+(q.unidade || row.unidade),
        'Total: '+moeda.format(q.preco*row.quantidade),
        entrega?'Entrega: '+entrega.split('-').reverse().join('/'):''
       ].filter(Boolean).join(' · ');
       painelCotacao.append(fornecedor,resumo);
      });
      seletores.append(botao);
     }
    }
    item.prepend(cotacoesCompactas);
    if(area==='compras' && row.status==='aprovada' && !row.atendida_em) acao(item,row,'Marcar como atendida',()=>({atendida_em:new Date().toISOString()}),true);
    if(area==='compras' && row.status==='aprovada') anexos(seletores,row);
    if(area==='compras' && row.atendida_em && !row.finalizada_em) finalizarCompra(seletores,painelCotacao,row,referencia);
    if(row.finalizada_em){
     const entrada=document.createElement('p');entrada.textContent='Entrada: '+row.estoque_quantidade+' un. · SKU '+row.estoque_codigo;item.append(entrada);
    }
    const tr=corpo.insertRow();
    const identificacao=document.createElement('div');identificacao.className='inova-numero-pedido';
    if(!row.finalizada_em)acao(identificacao,row,'Apagar pedido',()=>({arquivada_em:new Date().toISOString()}),false,true);
    identificacao.append(codigo);tr.insertCell().append(identificacao);
    tr.insertCell().append(descricao);
    tr.insertCell().textContent=row.data_cotacao?.split('-').reverse().join('/') || '—';
    if(area==='compras') {
     tr.insertCell().textContent=(referencia?.previsao_entrega || row.previsao_entrega)?.split('-').reverse().join('/') || '—';
     tr.insertCell().textContent=row.solicitante || '—';
    }
    tr.insertCell().append(status);
    tr.insertCell().append(item);
    if(area==='adm') {
     const celulaLink=tr.insertCell();
     if(links.childElementCount)celulaLink.append(links);else celulaLink.textContent='—';
     if(row.observacoes){
      const obs=corpo.insertRow().insertCell();
      obs.colSpan=6;
      obs.append(detalhe);
     }
    }
    if (area === 'adm' && row.status === 'pendente') {
     const propostas = document.createElement('select');
     propostas.setAttribute('aria-label', 'Cotação a autorizar de ' + numero(row.id));
     propostas.add(new Option('Selecione a cotação a autorizar',''));
     row.cotacoes.forEach((q,i) => propostas.add(new Option(q.empresa + ' · ' + moeda.format(q.preco) + ' / ' + (q.unidade || row.unidade) + ' · ' + (q.unidades_por_embalagem || row.unidades_por_embalagem || 1) + ' un. · total ' + moeda.format(q.preco * row.quantidade), i)));
     item.append(propostas);
     for (const [status, label] of [['aprovada','Autorizar'],['reprovada','Reprovar']]) {
      const b = document.createElement('button'); b.type='button'; b.className='inova-controle'; b.textContent=label;
      b.addEventListener('click', async () => {
       if(status==='aprovada' && propostas.value===''){
        alert.textContent='Selecione a cotação que deseja autorizar.';propostas.focus();return;
       }
       const fornecedor=status==='aprovada'?' de '+row.cotacoes[Number(propostas.value)].empresa:'';
       if (!confirm(label + ' ' + numero(row.id) + fornecedor + '?')) return;
       for (const control of item.querySelectorAll('button,select')) control.disabled=true;
       try {
        const data=await atualizarPedido(row,{status,cotacao_aprovada:status==='aprovada' ? Number(propostas.value) : null},'pendente');
        alert.textContent=data.length ? numero(row.id) + ' atualizada.' : 'Esta solicitação já foi decidida.';
        notificar();
    await carregar();
       } catch { alert.textContent='Não foi possível registrar a decisão.'; }
       finally { for (const control of item.querySelectorAll('button,select')) control.disabled=false; }
      });
      item.append(b);
     }
    }
   }
   if(!tabelaCompras) lista.append(item);
  }
 };
 async function carregar() {
  if(teste){
   rows=teste.pedidos.filter(p=>!p.arquivada_em && (area!=='estoque' || p.status==='aprovada')).slice().reverse();
   render();return;
  }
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


 const catalogo = 'inova_testes_produtos_compra';
 const abaixoMinimo = p => Number(p.fisico)-Number(p.reservado)<0 ||
  (p.minimo !== null && Number(p.fisico)-Number(p.reservado)<Number(p.minimo));
 let produtosTestePromise;
 async function produtos() {
  if(teste?.produtos)return teste.produtos;
  const ler = async () => {
   const encontrados=[];
   for(let i=0; ; i+=200){
    const {data,error}=await client.from(catalogo).select('*').order('codigo').range(i,i+199);
    if(error)throw error;
    encontrados.push(...data);
    if(data.length<200)return encontrados;
   }
  };
  if(!teste)return ler();
  produtosTestePromise ??= ler().then(rows=>teste.produtos ??= rows).catch(error=>{produtosTestePromise=null;throw error;});
  return produtosTestePromise;
 }
 async function carregarAlerta() {
  const aviso=host.querySelector('[data-estoque-alerta]');
  try{
   const total=(await produtos()).filter(abaixoMinimo).length;
   if(isCurrent())aviso.textContent=total ? total+' '+(total===1?'produto em alerta de compra':'produtos em alerta de compra') : '';
  }catch{if(isCurrent())aviso.textContent='Não foi possível consultar os alertas de estoque.';}
 }
 function adicionarProduto(extra, categoria, material=false) {
  extra.innerHTML='<h2>'+(material?'Novo material':'Adicionar produto de compra')+'</h2><form class="inova-compras"><div class="inova-cabecalho-sc inova-cadastro-produto'+(categoria?' inova-cadastro-categoria':'')+'">'+
   campo(material?'Código de cadastro de produto':'Código','<input readonly value="Automático ('+(material?'CCP':'CDE')+')">')+
   campo(material?'Nome do material':'Descrição do produto','<input name="descricao" maxlength="160" required>')+
   (categoria ? '<input type="hidden" name="tipo" value="'+categoria+'">' : campo(material?'Categoria de estoque':'Tipo','<select name="tipo">'+opcoes(tipos)+'</select>'))+
   '</div><button class="inova-controle" type="submit">Salvar produto</button><p role="status"></p></form>';
  const f=extra.querySelector('form'), mensagem=f.querySelector('p'), enviar=f.querySelector('button');
  f.addEventListener('submit',async event=>{
   event.preventDefault();
   if(enviar.disabled)return;
   const item=Object.fromEntries([...new FormData(f)].map(([k,v])=>[k,v.trim()]));
   if(!item.descricao){mensagem.textContent='Preencha a descrição.';return;}
   enviar.disabled=true;
   try {
    let codigo;
    if(teste){
     const lista=await produtos();
     teste.sequenciaProdutos ??= 0;
     do {
      codigo=(material?'CCP-':'CDE-')+String(++teste.sequenciaProdutos).padStart(material?5:4,'0');
     } while(lista.some(p=>p.codigo===codigo));
     lista.push({...item,codigo,fisico:0,reservado:0,minimo:null});
    }else if(material){
     const {data,error}=await client.rpc('inova_testes_cadastrar_material',{nome:item.descricao,categoria:item.tipo});
     if(error || !data)throw Error();
     codigo=data;
    }else{
     const {data,error}=await client.from(catalogo).insert(item).select('codigo').single();
     if(error)throw error;
     codigo=data.codigo;
    }
    f.reset();mensagem.textContent=codigo+(teste?' criado apenas na simulação.':' cadastrado.');
   }catch{mensagem.textContent='Não foi possível cadastrar o produto.';}
   finally{enviar.disabled=false;}
  });
 }
 async function estoqueMinimo(extra, categoria, titulo, geral = false) {
  extra.innerHTML='<h2>'+(titulo || (categoria ? 'Itens de '+categoria : 'Estoque mínimo'))+'</h2><p role="status">Carregando…</p><div class="inova-lista-sc"></div>';
  const mensagem=extra.querySelector('p'), destino=extra.querySelector('.inova-lista-sc');
  try{
   const rows=(await produtos()).filter(p=>!categoria || categoriaProduto(p)===categoria);
   if(!isCurrent() || !destino.isConnected)return;
   mensagem.textContent=rows.length?'':'Nenhum produto cadastrado.';
   if(!rows.length)return;
   const t=document.createElement('table');t.className='inova-tabela-sc inova-tabela-estoque';
   t.innerHTML='<thead><tr>'+['SKU','Descrição','Tipo','Físico',...(area==='estoque'?[]:['Reservado','Disponível']),'Mínimo','Situação','Ações'].map(v=>'<th scope="col">'+v+'</th>').join('')+'</tr></thead><tbody></tbody>';
   const fmt=new Intl.NumberFormat('pt-BR',{maximumFractionDigits:3});
   const prioridade = geral ? p => ordemGeral(p.codigo) :
    categoria === 'Produto acabado' ? () => 0 : p => -Number(abaixoMinimo(p));
   rows.sort((a,b)=>prioridade(a)-prioridade(b) || a.codigo.localeCompare(b.codigo,'pt-BR',{numeric:true})).forEach(p=>{
    const tr=t.tBodies[0].insertRow();
    for(const value of [p.codigo,p.descricao])tr.insertCell().textContent=value;
    const sigla=classeEstoque(p);
    const tipo=tr.insertCell();
    tipo.textContent=sigla || '—';
    if(sigla)tipo.title=classesEstoque[sigla];
    const number=(key,label)=>{
     const input=document.createElement('input');input.type='number';input.min='0';input.max='999999999.999';input.step='0.001';
     input.value=p[key]??'';input.required=key!=='minimo';input.setAttribute('aria-label',label+' · '+p.codigo);
     tr.insertCell().append(input);return input;
    };
    const fisico=number('fisico','Físico'), reservado=area==='estoque'?null:number('reservado','Reservado'), disponivel=reservado?tr.insertCell():null;
    const minimo=number('minimo','Mínimo'), situacao=tr.insertCell();
    const resumo=()=>{
     if(disponivel)disponivel.textContent=fmt.format(p.fisico-p.reservado);
     situacao.textContent=abaixoMinimo(p)?'Alerta de compra':p.minimo===null?'Mínimo a definir':'Estoque OK';
     situacao.classList.toggle('inova-alerta-compra',abaixoMinimo(p));
    };
    resumo();
    const salvar=document.createElement('button');salvar.className='inova-controle';salvar.type='button';salvar.textContent='Salvar saldo';
    salvar.addEventListener('click',async()=>{
     if(salvar.disabled || ![fisico,reservado,minimo].filter(Boolean).every(input=>input.reportValidity()))return;
     const valores={fisico:Number(fisico.value),...(reservado?{reservado:Number(reservado.value)}:{}),minimo:minimo.value===''?null:Number(minimo.value)};
     salvar.disabled=true;
     try{
      if(!teste){
       let update=client.from(catalogo).update(valores).eq('codigo',p.codigo).eq('fisico',p.fisico).eq('reservado',p.reservado);
       update=p.minimo===null?update.is('minimo',null):update.eq('minimo',p.minimo);
       const {data,error}=await update.select('codigo');
       if(error)throw error;
       if(!data.length){mensagem.textContent='O saldo de '+p.codigo+' mudou. Reabra a tela para atualizar.';return;}
      }
      Object.assign(p,valores);resumo();
      mensagem.textContent=teste?'Saldo alterado apenas na simulação.':'Saldo de '+p.codigo+' atualizado.';
     }catch{mensagem.textContent='Não foi possível salvar o saldo.';}
     finally{salvar.disabled=false;}
    });
    tr.insertCell().append(salvar);
   });
   destino.append(t);
  }catch{mensagem.textContent='Não foi possível carregar o estoque mínimo.';}
 }

 async function entregasPendentes(destino) {
  destino.innerHTML='<h2>Entregas pendentes</h2><p role="status">Carregando…</p><div class="inova-lista-sc"></div>';
  const status=destino.querySelector('p'), lista=destino.querySelector('.inova-lista-sc');
  try {
   const vendas=teste ? (teste.entregas || []) : [];
   if(!teste) {
    for(let inicio=0; ; inicio+=200) {
     const {data,error}=await client.from('inova_testes_entregas').select('dados')
      .order('criado_em',{ascending:false}).order('id',{ascending:false}).range(inicio,inicio+199);
     if(error)throw error;
     if(!isCurrent() || !lista.isConnected)return;
     vendas.push(...data);
     if(data.length<200)break;
    }
   }
   const linhas=blocosPendentes(vendas);
   const totais=new Map(Object.values(tamanhosBlocos).map(tamanho=>[tamanho,0]));
   for(const linha of linhas)totais.set(linha.tamanho,totais.get(linha.tamanho)+linha.falta);
   const fmt=new Intl.NumberFormat('pt-BR');
   const passivoTotal=[...totais.values()].reduce((soma,falta)=>soma+falta,0);
   const destaque=document.createElement('h3');
   destaque.textContent='Passivo total de entregas — '+fmt.format(passivoTotal)+' '+(passivoTotal===1?'bloco pendente':'blocos pendentes');
   const resumo=document.createElement('p');
   resumo.textContent='Por tamanho · '+[...totais].map(([tamanho,falta])=>'Bloco de '+tamanho+' cm: '+fmt.format(falta)+' un.').join(' · ');
   status.before(destaque,resumo);
   status.textContent=linhas.length?'O saldo baixa quando a remessa é confirmada na aba Entrega.':'Nenhum bloco pendente de entrega.';
   if(!linhas.length)return;
   const tabela=document.createElement('table');
   tabela.className='inova-tabela-sc';
   tabela.innerHTML='<thead><tr>'+['Cliente','Quantidade','Tamanho','Entregue','Falta','Total do pedido em aberto'].map(c=>'<th scope="col">'+c+'</th>').join('')+'</tr></thead><tbody></tbody>';
   const pedidos=new Map();
   for(const linha of linhas){
    if(!pedidos.has(linha.venda))pedidos.set(linha.venda,[]);
    pedidos.get(linha.venda).push(linha);
   }
   const mostrados=new Set();
   for(const {venda,cliente,pedido,tamanho,entregue,falta} of linhas){
    const row=tabela.tBodies[0].insertRow();
    for(const valor of [cliente,fmt.format(pedido),tamanho+' cm',fmt.format(entregue),fmt.format(falta)])row.insertCell().textContent=valor;
    if(!mostrados.has(venda)){
     mostrados.add(venda);
     const itens=pedidos.get(venda);
     const celula=row.insertCell();
     celula.rowSpan=itens.length;
     celula.textContent=fmt.format(itens.reduce((soma,item)=>soma+item.falta,0));
    }
   }
   const total=tabela.createTFoot().insertRow();
   const titulo=document.createElement('th');
   titulo.scope='row';
   titulo.colSpan=5;
   titulo.textContent='Total pendente';
   total.append(titulo);
   total.insertCell().textContent=fmt.format(passivoTotal)+' un.';
   lista.append(tabela);
  }catch{
   status.textContent='Não foi possível carregar as entregas pendentes.';
  }
 }

 function montarMovimentacoes(destino, nome) {
  destino.textContent='Carregando estoque…';
  import('./estoque-ajustes.js?v=3').then(({montarAjustes})=>{
   if(isCurrent() && destino.isConnected) return montarAjustes(destino,client,produtos,teste,nome==='Ajuste manual',nome==='Produção');
  }).catch(()=>{destino.textContent='Não foi possível abrir as movimentações.';});
 }

 if(area==='producao') {montarMovimentacoes(host,'Produção');return;}
 if(area==='cadastros') {menusCadastros();return;}
 if(area==='estoque') {
  host.classList.add('inova-estoque-categorias');
  const grupos=[
   ['Produtos',['Produtos e serviços','Equipamentos','Lotes de entrada','Notas de entrada']],
   ['Movimentações',['Ajuste manual','Transferências','Solicitações de técnicos','Testes','Defeitos e perdas']],
   ['Saldo',['Locais']]
  ];
  host.innerHTML='<div data-estoque-menu><div class="inova-compras-nav">'+
   botao('Log do estoque','data-estoque-pagina')+'</div><section class="inova-estoque-painel" aria-label="Categorias de estoque"><nav class="inova-estoque-nav" aria-label="Categorias de estoque">'+
   [['Estoque geral','Estoque geral'],...categoriasEstoque,['Entregas pendentes','Entregas pendentes']]
     .map(([tipo,rotulo])=>{
     const nome=rotulo.split(' - ').at(-1);
     return botao(nome,'data-categoria="'+tipo+'" aria-pressed="false"');
    }).join('')+
   '</nav></section>'+
   '<section class="inova-estoque-painel" aria-label="Operações de estoque"><nav class="inova-estoque-grupos" aria-label="Menus de estoque">'+
   '<div>'+botao('Produção','data-estoque-pagina aria-pressed="false"')+'</div>'+
   grupos.map(([nome,paginas],i)=>'<div>'+botao(nome,'data-estoque-grupo aria-expanded="false" aria-controls="inova-estoque-grupo-'+i+'"')+
    '<div id="inova-estoque-grupo-'+i+'" class="inova-estoque-submenu" hidden>'+paginas.map(pagina=>botao(pagina,'data-estoque-pagina aria-pressed="false"')).join('')+'</div></div>').join('')+
   '</nav></section></div><section data-estoque-tela hidden>'+botao('Voltar ao menu do estoque','data-estoque-voltar')+'<div data-estoque-operacao></div></section>';
  const navOperacoes=host.querySelector('.inova-estoque-grupos');
  Object.assign(navOperacoes.style,{display:'flex',flexWrap:'wrap',alignItems:'flex-start',gap:'8px'});
  const navCategorias=host.querySelector('.inova-estoque-nav');
  Object.assign(navCategorias.style,{display:'grid',gridTemplateColumns:'repeat(9,minmax(86px,1fr))',overflowX:'auto',alignItems:'stretch'});
  for(const controle of navCategorias.querySelectorAll('button')){
   Object.assign(controle.style,{minWidth:'0',width:'100%',height:'46px',padding:'4px',fontSize:'12px',lineHeight:'1.15'});
  }
  const menuEstoque=host.querySelector('[data-estoque-menu]');
  const tela=host.querySelector('[data-estoque-tela]');
  const voltar=host.querySelector('[data-estoque-voltar]');
  const operacao=host.querySelector('[data-estoque-operacao]');
  const categorias=[...host.querySelectorAll('[data-categoria]')];
  const paginas=[...host.querySelectorAll('[data-estoque-pagina]')];
  let origem;
  const abrirTela = controle => {
   origem=controle;
   menuEstoque.hidden=true;
   tela.hidden=false;
   const destino=document.createElement('div');
   operacao.replaceChildren(destino);
   voltar.focus();
   return destino;
  };
  voltar.addEventListener('click',()=>{
   operacao.replaceChildren();
   tela.hidden=true;
   menuEstoque.hidden=false;
   for(const botao of [...paginas,...categorias])botao.setAttribute('aria-pressed','false');
   origem?.focus();
  });
  for(const menu of host.querySelectorAll('[data-estoque-grupo]'))menu.addEventListener('click',()=>{
   const aberto=menu.getAttribute('aria-expanded')!=='true';
   menu.setAttribute('aria-expanded',String(aberto));
   menu.nextElementSibling.hidden=!aberto;
  });
  for(const pagina of paginas)pagina.addEventListener('click',()=>{
   for(const b of categorias)b.setAttribute('aria-pressed','false');
   for(const b of paginas)b.setAttribute('aria-pressed',String(b===pagina));
   const destino=abrirTela(pagina);
   const nome=pagina.textContent.trim();
   if(['Ajuste manual','Log do estoque','Produção'].includes(nome)){
    montarMovimentacoes(destino,nome);
    return;
   }
   if(nome==='Testes'){
    destino.textContent='Carregando laudos…';
    import('./laudos-laboratorio.js?v=3').then(({montarLaudos})=>{
     if(isCurrent() && destino.isConnected) return montarLaudos(destino,client);
    }).catch(()=>{destino.textContent='Não foi possível abrir os laudos.';});
    return;
   }
   if(nome==='Produtos e serviços'){
    void estoqueMinimo(destino,undefined,nome);
    return;
   }
   const titulo=document.createElement('h2');
   titulo.textContent=nome;
   const status=document.createElement('p');
   status.textContent='Esta tela ainda não está configurada.';
   destino.append(titulo,status);
  });
  for(const b of categorias) b.addEventListener('click',()=>{
   const tipo=b.dataset.categoria;
   for(const pagina of paginas)pagina.setAttribute('aria-pressed','false');
   for(const control of categorias)control.setAttribute('aria-pressed',String(control===b));
   const conteudo=abrirTela(b);
   if(tipo==='Estoque geral')return void estoqueMinimo(conteudo,undefined,tipo,true);
   if(tipo==='Entregas pendentes')return void entregasPendentes(conteudo);
   conteudo.innerHTML='<div class="inova-compras-nav" aria-label="Cadastros de '+tipo+'">'+
    botao('Itens cadastrados','data-estoque-itens aria-pressed="true"')+
    botao('Novo cadastro','data-estoque-novo aria-pressed="false"')+'</div><div data-estoque-sub></div>';
   const sub=conteudo.querySelector('[data-estoque-sub]');
   const itens=conteudo.querySelector('[data-estoque-itens]');
   const novo=conteudo.querySelector('[data-estoque-novo]');
   const abrir=edicao=>{
    itens.setAttribute('aria-pressed',String(!edicao));novo.setAttribute('aria-pressed',String(edicao));
    const pagina=document.createElement('div');sub.replaceChildren(pagina);
    if(edicao)adicionarProduto(pagina,tipo);
    else void estoqueMinimo(pagina,tipo);
   };
   itens.addEventListener('click',()=>abrir(false));
   novo.addEventListener('click',()=>abrir(true));
   abrir(false);
  });
  return;
 }
 const form = host.querySelector('form');
 if (form) {
  const pedidos = form.querySelector('[data-pedidos]');
  let contador = 0;
  const addPedido = () => {
   const n = ++contador;
   const pedido = document.createElement('section');
   pedido.className = 'inova-pedido-sc';
   pedido.innerHTML = '<h2>Pedido ' + n + '</h2><div class="inova-cabecalho-sc inova-cabecalho-cotacao">' +
    campo('Nome do produto','<input name="produto" maxlength="160" required>') +
    campo('Solicitante','<input name="solicitante" maxlength="160" required>') +
    campo('Data da cotação','<input name="data_cotacao" type="date" required>') +
    '</div><div class="inova-cabecalho-sc inova-cabecalho-pedido">' +
    campo('Tipo de compra','<select name="tipo">' + opcoes(tipos) + '</select>') +
    campo('Quantidade','<input name="quantidade" type="number" min="0.001" max="999999999.999" step="0.001" required>') +
    '</div><div class="inova-cotacoes">' + [1,2,3].map(i=>cotacao(n,i)).join('') + '</div>' +
    botao('Fornecedor único','data-unico aria-pressed="false"') +
    campo('Observações','<textarea name="observacoes" rows="2" maxlength="2000"></textarea>') +
    (n > 1 ? botao('Remover rascunho','data-remover') : '');
   pedido.querySelector('[data-remover]')?.addEventListener('click', () => pedido.remove());
   const get = nome => pedido.querySelector('[name="'+nome+'"]').value.trim();
   const atualizar = () => {
    const quantidade = Number(get('quantidade'));
    for (const output of pedido.querySelectorAll('[data-total-cotacao]')) {
     output.value = decimal.format(quantidade * Number(get('cotacao'+output.dataset.totalCotacao)));
    }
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

  const menuCompras=[...host.querySelectorAll('nav.inova-compras-nav')];
  const retorno=host.querySelector('[data-compras-voltar]');
  function abrirCompras(destino) {
   view=destino;
   for(const menu of menuCompras)menu.hidden=Boolean(view);
   retorno.hidden=!view;
   const aviso=host.querySelector('[data-estoque-alerta]');aviso.hidden=Boolean(view);
   form.hidden=view!=='cotacao';lista.hidden=!['lista','atendidas','finalizadas'].includes(view);
   host.querySelector('.inova-filtros-cotacao').hidden=view!=='lista';
   const title=host.querySelector('[data-list-title]');title.hidden=lista.hidden;title.textContent=view==='finalizadas'?'Compras finalizadas':view==='atendidas'?'Atendidas':'Lista de cotações';
   const extra=host.querySelector('[data-compras-extra]');extra.replaceChildren();
   extra.hidden=!['fornecedores','produto','minimos'].includes(view);
   if(view==='fornecedores')void pessoas(extra,'fornecedor');
   if(view==='produto')adicionarProduto(extra);
   if(view==='minimos')void estoqueMinimo(extra);
   alert.textContent='';
   if(!lista.hidden){void carregar();notificar();}
   if(!view)void carregarAlerta();
  }
  for(const b of host.querySelectorAll('[data-view]'))b.addEventListener('click',()=>abrirCompras(b.dataset.view));
  retorno.querySelector('button').addEventListener('click',()=>abrirCompras(''));
  for(const controle of host.querySelectorAll('[data-situacao-lista]')){
   controle.addEventListener('click',()=>{
    situacaoLista=controle.dataset.situacaoLista;
    render();
    const atual=situacaoLista;
    if(atual!=='pendente')void marcarDecisoesVistas(client,teste,rows.filter(row=>row.status===atual))
     .then(notificar).catch(()=>{});
   });
  }
  if(rascunho?.length) {
   for(let i=1;i<rascunho.length;i++)addPedido();
   for(const [i,dados] of rascunho.entries()){
    const pedido=pedidos.children[i];
    for(const control of pedido.querySelectorAll('[name]')) {
     if(Object.hasOwn(dados.campos,control.name))control.value=dados.campos[control.name];
    }
    if(dados.unico)pedido.querySelector('[data-unico]').click();
    pedido.dispatchEvent(new Event('input'));
   }
   abrirCompras('cotacao');
  }else abrirCompras('');
  lista.hidden=true;
  function montarLote() {
   const lote=[];
   for(const [i,pedido] of [...pedidos.children].entries()){
    const get=k=>pedido.querySelector('[name="'+k+'"]').value.trim();
    const unico=pedido.querySelector('[data-unico]').getAttribute('aria-pressed')==='true';
    const cotacoes=Array.from({length:unico?1:3},(_,i)=>({empresa:get('fornecedor'+(i+1)),cnpj:get('cnpj'+(i+1)),whatsapp:get('whatsapp'+(i+1)),preco:Number(get('cotacao'+(i+1))),url:get('url'+(i+1)),unidade:get('unidade'+(i+1)),unidades_por_embalagem:Number(get('unidades'+(i+1))),previsao_entrega:get('entrega'+(i+1))}));
    if(cotacoes.some(q=>!q.empresa || (q.url && !/^https?:\/\//i.test(q.url))) || new Set(cotacoes.map(q=>q.empresa.toLowerCase())).size!==cotacoes.length){
     alert.textContent='Pedido '+(i+1)+': confira os fornecedores e use links http ou https.';return null;
    }
    if(!get('produto') || !get('solicitante')) {
     alert.textContent='Informe o produto e o solicitante do pedido '+(i+1)+'.';
     return null;
    }
    lote.push({empresa:cotacoes[0].empresa,cnpj:cotacoes[0].cnpj,contato:cotacoes[0].whatsapp,solicitante:get('solicitante'),data_cotacao:get('data_cotacao'),tipo:get('tipo'),previsao_entrega:cotacoes[0].previsao_entrega,produto:get('produto'),quantidade:Number(get('quantidade')),unidades_por_embalagem:cotacoes[0].unidades_por_embalagem,unidade:cotacoes[0].unidade,preco:cotacoes[0].preco,fornecedor_unico:unico,cotacoes,observacoes:get('observacoes')});
   }
   return lote;
  }
  form.querySelector('[data-criar-pdf]').addEventListener('click',async event=>{
   if(!form.reportValidity())return;
   const lote=montarLote();
   if(!lote)return;
   const botaoPdf=event.currentTarget;
   botaoPdf.disabled=true;
   try {
    const PDF=window.jspdf?.jsPDF;
    if(!PDF)throw Error('Biblioteca PDF indisponível');
    const doc=new PDF();

    const logo=new Image();
    logo.src='inova-fachada/marca.webp';
    await logo.decode();
    const canvas=document.createElement('canvas');
    canvas.width=logo.naturalWidth;canvas.height=logo.naturalHeight;
    canvas.getContext('2d').drawImage(logo,0,0);
    const logoJpeg=canvas.toDataURL('image/jpeg',0.93);
    const cabecalho=()=>{
     doc.setFillColor('#F4F0FB');doc.rect(0,0,210,40,'F');
     doc.addImage(logoJpeg,'JPEG',15,9,47,47*logo.naturalHeight/logo.naturalWidth);
     doc.setFont('helvetica','bold');doc.setFontSize(11);doc.setTextColor('#362458');
     doc.text('INOVA BLOCOS SUL DE MINAS ARTEFATO DE CIMENTO LTDA',68,14);
     doc.setFont('helvetica','normal');doc.setFontSize(9);
     doc.text(['CNPJ 63.802.378/0001-29','Rua Alberto de Oliveira, 887 - Jardim São Carlos','Alfenas - MG - CEP 37137-214'],68,20,{lineHeightFactor:1.35});
    };
    cabecalho();
    let y=52;
    const escrever=(texto,pt=10)=>{
     doc.setFontSize(pt);
     for(const linha of doc.splitTextToSize(String(texto),180)){
      if(y>277){doc.addPage();cabecalho();y=49;}
      doc.text(linha,15,y);y+=pt*.40+1;
     }
    };
    doc.setFont('helvetica','bold');escrever('COTAÇÃO DE COMPRA',17);
    doc.setFont('helvetica','normal');
    if(teste)escrever('SIMULAÇÃO');
    for(const [i,pedido] of lote.entries()){
     y+=5;
     escrever('Pedido '+(i+1)+' — '+pedido.produto,13);
     escrever('Solicitante: '+pedido.solicitante+' · Data da cotação: '+pedido.data_cotacao.split('-').reverse().join('/'));
     escrever(pedido.tipo+' · Quantidade: '+pedido.quantidade);
     for(const [j,cotacao] of pedido.cotacoes.entries()){
      y+=3;
      doc.setFont('helvetica','bold');escrever('Cotação '+(j+1)+' — '+cotacao.empresa);
      doc.setFont('helvetica','normal');
      escrever('Previsão de entrega: '+cotacao.previsao_entrega.split('-').reverse().join('/'));
      if(cotacao.cnpj)escrever('CNPJ: '+cotacao.cnpj);
      if(cotacao.whatsapp)escrever('WhatsApp: '+cotacao.whatsapp);
      escrever(cotacao.unidade+' · '+cotacao.unidades_por_embalagem+' por embalagem · '+moeda.format(cotacao.preco)+' por embalagem · Total: '+moeda.format(cotacao.preco*pedido.quantidade));
      if(cotacao.url)escrever(cotacao.url,9);
     }
     if(pedido.observacoes)escrever('Observações: '+pedido.observacoes);
    }
    doc.save((teste?'simulacao-':'')+'cotacao-inova.pdf');
    alert.textContent='PDF criado.';
   } catch {alert.textContent='Não foi possível criar o PDF.';}
   finally{botaoPdf.disabled=false;}
  });
  form.addEventListener('submit', async event => {
   event.preventDefault();
   const submit=form.querySelector('[type="submit"]');
   if(submit.disabled)return;
   const lote=montarLote();
   if(!lote)return;
   submit.disabled=true;
   try {
    let data;
    if(teste){
     data=lote.map(r=>({...r,id:++teste.sequencia,status:'pendente',total:r.quantidade*r.preco}));
     teste.pedidos.push(...data);
    }else{
     const resposta=await client.from(tabela).insert(lote).select('id');
     if(resposta.error)throw resposta.error;
     data=resposta.data;
    }
    alert.textContent=data.map(r=>numero(r.id)).join(', ')+(teste ? ' — simulação concluída.' : ' — envio concluído.');
    form.reset(); pedidos.replaceChildren(); contador=0; addPedido();
    panel.dispatchEvent(new CustomEvent('inova:cotacao-enviada',{detail:{form,teste}}));
    notificar();
   } catch {alert.textContent='Não foi possível enviar os pedidos.';}
   finally{submit.disabled=false;}
  });
 } else {
  host.querySelector('[data-tipo]')?.addEventListener('change',render);
  void carregar();
 }
}

function contarSituacoes(rows) {
 const result={pendente:0,aprovada:0,reprovada:0};
 for(const row of rows)if(!row.arquivada_em && Object.hasOwn(result,row.status))result[row.status]++;
 return result;
}
function aplicarIndicadores(elemento, contagens, detalhado=false) {
 elemento.replaceChildren();
 for(const [status,label] of [['pendente','Aguardando aprovação']]){
  const count=contagens[status];
  if(!count)continue;
  const grupo=document.createElement('span');grupo.className='inova-adm-grupo';
  grupo.title=label+': '+count;
  for(let i=0;i<Math.min(count,3);i++){
   const dot=document.createElement('i');dot.className='inova-status-dot '+status;dot.setAttribute('aria-hidden','true');grupo.append(dot);
  }
  const text=document.createElement('span');
  text.textContent=detalhado ? label+': '+count : String(count);
  if(!detalhado)text.setAttribute('aria-label',label+': '+count);
  grupo.append(text);elemento.append(grupo);
 }
}
export async function atualizarIndicadoresAdm(panel,client,teste,isCurrent) {
 const destino=panel.querySelector('.inova-adm-badge');
 if(!destino)return;
 try{
  let counts;
  if(teste) counts=contarSituacoes(teste.pedidos);
  else{
   const {count,error}=await client.from(tabela).select('id',{count:'exact',head:true}).is('arquivada_em',null).eq('status','pendente');
   if(error)throw error;
   counts={pendente:count || 0};
  }
  if(isCurrent())aplicarIndicadores(destino,counts);
 }catch{if(isCurrent())destino.replaceChildren();}
}

const decisoesVistasSessao = new Map();
async function leituraDecisoes(client,teste) {
 if(teste)return {set:teste.decisoesVistas ??= new Set()};
 const {data,error}=await client.auth.getSession();
 const id=data?.session?.user?.id;
 if(error || !id)throw Error('Sessão indisponível');
 const chave='inova-compras-decisoes-vistas:'+id;
 const set=decisoesVistasSessao.get(chave) ?? new Set();
 try{
  const armazenadas=JSON.parse(localStorage.getItem(chave) || '[]');
  if(Array.isArray(armazenadas))for(const registro of armazenadas)set.add(registro);
 }catch{}
 decisoesVistasSessao.set(chave,set);
 return {set,chave};
}
const chaveDecisao = row => row.id+':'+row.status;
async function marcarDecisoesVistas(client,teste,rows) {
 if(!rows.length)return;
 const {set,chave}=await leituraDecisoes(client,teste);
 for(const row of rows)set.add(chaveDecisao(row));
 if(chave)try{localStorage.setItem(chave,JSON.stringify([...set]));}catch{}
}
export async function atualizarAlertasCompras(panel,client,teste,isCurrent) {
 try {
  const {set}=await leituraDecisoes(client,teste);
  const contagem={aprovada:0,reprovada:0};
  const somar=rows=>{
   for(const row of rows)if(!row.arquivada_em && Object.hasOwn(contagem,row.status) && !set.has(chaveDecisao(row)))contagem[row.status]++;
  };
  if(teste)somar(teste.pedidos);
  else for(let i=0;;i+=200){
   const {data,error}=await client.from(tabela).select('id,status').is('arquivada_em',null).in('status',['aprovada','reprovada']).order('id').range(i,i+199);
   if(error)throw error;
   if(!isCurrent())return;
   somar(data);
   if(data.length<200)break;
  }
  if(!isCurrent())return;
  contagem.todos=contagem.aprovada+contagem.reprovada;
  for(const dot of panel.querySelectorAll('[data-alerta-compras]')){
   const n=contagem[dot.dataset.alertaCompras]||0;
   dot.hidden=!n;
   dot.title=n+' '+(n===1?'decisão nova':'decisões novas');
   dot.setAttribute('aria-label',dot.title);
  }
 }catch{
  // Uma falha de rede mantém os alertas que já estavam visíveis.
 }
}
