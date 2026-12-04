const tipos = {
 entrada:'Entrada', saida:'Saída', inventario:'Ajuste de inventário', consumo_eps:'Consumo de EPS'
};
const epsPorBloco = {'01':'12','02':'13','03':'10','04':'11'};
const num = new Intl.NumberFormat('pt-BR', {maximumFractionDigits:3});
const dinheiro = new Intl.NumberFormat('pt-BR', {style:'currency',currency:'BRL'});
const dataHora = new Intl.DateTimeFormat('pt-BR', {dateStyle:'short',timeStyle:'short',timeZone:'America/Sao_Paulo'});
const pagina = 50;
const limite = 999999999.999;
const arredondar = valor => Math.round(valor * 1000) / 1000;

function simular(teste, catalogo, args) {
 const produto = catalogo.find(p => p.codigo === args.p_codigo);
 if (!produto) throw Error('Produto não encontrado.');
 const quantidade = args.p_quantidade;
 const codigoEps = args.p_tipo === 'entrada' && epsPorBloco[produto.codigo];
 const eps = codigoEps && catalogo.find(p => p.codigo === codigoEps);
 const atual = Number(produto.fisico);
 if (args.p_tipo === 'saida' && quantidade > arredondar(atual - Number(produto.reservado))) {
  throw Error('Saldo disponível insuficiente para a saída.');
 }
 if (codigoEps && (!eps || quantidade > arredondar(eps.fisico - eps.reservado))) {
  throw Error('Saldo disponível de EPS insuficiente para a produção.');
 }
 const saldo = arredondar(args.p_tipo === 'entrada' ? atual + quantidade :
  args.p_tipo === 'saida' ? atual - quantidade : quantidade);
 if (saldo > limite) throw Error('O saldo ultrapassa o limite do estoque.');
 teste.logEstoque ??= [];
 const registrar = (item, tipo, novoSaldo, valor, observacao) => {
  teste.logEstoque.unshift({criado_em:new Date().toISOString(),codigo:item.codigo,produto:item.descricao,
   tipo,quantidade:arredondar(novoSaldo - Number(item.fisico)),saldo_anterior:item.fisico,
   saldo:novoSaldo,valor,observacao,responsavel:'Simulação'});
  item.fisico = novoSaldo;
 };
 if (eps) registrar(eps,'consumo_eps',arredondar(eps.fisico - quantidade),null,'Produção de '+produto.descricao);
 registrar(produto,args.p_tipo,saldo,args.p_valor,args.p_observacao);
}

const blocos = [['01', 10], ['02', 13], ['03', 15], ['04', 20]];

function montarFormularioProducao(container, client, produtos, teste, atualizarLog) {
 const form = container.querySelector('[data-producao]');
 const campos = form.elements;
 const controles = form.querySelector('fieldset');
 const mensagem = form.querySelector('[role=status]');
 const tentativas = new Map();

 form.addEventListener('submit', async event => {
  event.preventDefault();
  if (controles.disabled) return;
  const itens = blocos.filter(([codigo]) => Number(campos.namedItem(codigo).value) > 0);
  if (!itens.length) {
   mensagem.textContent = 'Informe a quantidade produzida para pelo menos um bloco.';
   return;
  }
  controles.disabled = true;
  mensagem.textContent = 'Registrando produção…';
  const data = campos.data.value.split('-').reverse().join('/');
  const erros = [];
  const registrados = [];
  try {
   const catalogo = teste ? await produtos() : null;
   for (const [codigo, tamanho] of itens) {
    const campo = campos.namedItem(codigo);
    const args = {p_codigo: codigo, p_tipo: 'entrada', p_quantidade: Number(campo.value),
     p_valor: null, p_observacao: 'Data da produção: ' + data};
    const chave = JSON.stringify(args);
    if (!tentativas.has(chave)) tentativas.set(chave, crypto.randomUUID());
    try {
     if (teste) simular(teste, catalogo, args);
     else {
      const {error} = await client.rpc('inova_testes_ajustar_estoque',
       {p_solicitacao: tentativas.get(chave), ...args});
      if (error) throw Error(['P0001', '42501'].includes(error.code) ? error.message :
       'Não foi possível confirmar. Tente novamente com a mesma data e quantidade.');
     }
     tentativas.delete(chave);
     registrados.push('Bloco ' + tamanho);
     campo.value = '';
    } catch (error) {
     erros.push('Bloco ' + tamanho + ': ' + error.message);
    }
   }
  } catch (error) {
   erros.push(error.message);
  } finally {
   controles.disabled = false;
  }
  const aviso = registrados.length ? 'Produção registrada' + (teste ? ' na simulação' : '') +
   ': ' + registrados.join(', ') + '.' : '';
  mensagem.textContent = [aviso, ...erros].filter(Boolean).join(' ');
  if (registrados.length) atualizarLog();
 });
}

export async function montarAjustes(destino, client, produtos, teste, abrirFormulario, producao = false) {
 destino.innerHTML = `
 <style>
  #inova-blocos .inova-ajustes {display:grid;gap:8px;font-size:12px}
  #inova-blocos .inova-ajustes h2,#inova-blocos .inova-ajustes p {margin:0}
  #inova-blocos .inova-ajustes-barra {display:flex;gap:8px;align-items:center;flex-wrap:wrap}
  #inova-blocos .inova-ajustes button.inova-controle {min-height:32px;padding:4px 9px!important;font-size:12px!important}
  #inova-blocos .inova-ajustes-tabela {overflow:auto}
  #inova-blocos .inova-ajustes-tabela :is(td,th) {padding:5px 7px;line-height:1.25;font-size:12px}
  #inova-blocos .inova-ajustes-tabela td:nth-child(1),#inova-blocos .inova-ajustes-tabela td:nth-child(n+4):nth-child(-n+7) {white-space:nowrap}
  #inova-blocos .inova-ajustes dialog {width:min(455px,calc(100% - 24px));max-height:calc(100% - 24px);box-sizing:border-box;
   border:1px solid #d4e6e6;border-radius:14px;padding:16px;color:#294f54;background:white}
  #inova-blocos .inova-ajustes dialog::backdrop {background:#14242580}
  #inova-blocos .inova-ajustes dialog form {display:grid;gap:8px;margin:0}
  #inova-blocos .inova-ajustes dialog label {display:grid;gap:3px;min-width:0}
  #inova-blocos .inova-ajustes dialog :is(input,select) {width:100%;min-width:0;box-sizing:border-box;font-size:13px!important}
  .inova-producao fieldset {border:0;padding:0;margin:0;min-width:0}
  .inova-producao table {min-width:555px;margin-bottom:8px}
  .inova-producao input {width:100%;min-width:0;box-sizing:border-box}
  #inova-blocos .inova-ajustes-dupla {display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
 </style>
 <section class="inova-ajustes">
 <div class="inova-ajustes-barra">
  <h2>${producao ? 'Produção' : 'Log do estoque'}</h2>
  ${producao ? '' : '<button class="inova-controle" type="button" data-ajuste>+ Ajuste manual</button>'}
  <label ${producao ? 'hidden' : ''}>Tipo <select data-filtro><option value="">Todos</option></select></label>
 </div>
 ${producao ? `<form class="inova-producao" data-producao>
  <fieldset>
   <div class="inova-ajustes-tabela">
    <table class="inova-tabela-sc">
     <thead><tr><th scope="col">Data</th>${blocos.map(([, tamanho]) => `<th scope="col">Bloco ${tamanho}</th>`).join('')}</tr></thead>
     <tbody><tr><td><input aria-label="Data" name="data" type="date" required></td>
     ${blocos.map(([codigo, tamanho]) => `<td><input aria-label="Bloco ${tamanho}" name="${codigo}"
      type="number" min="0" max="999999999" step="1" inputmode="numeric"></td>`).join('')}</tr></tbody>
    </table>
   </div>
   <button type="submit" class="inova-controle">Registrar produção</button>
  </fieldset>
  <p role="status"></p>
 </form>` : ''}
 <p role="status" data-log-status></p>
 <div class="inova-ajustes-tabela" data-log-tabela></div>
 <div class="inova-ajustes-barra">
  <button class="inova-controle" type="button" data-anterior>Anterior</button>
  <button class="inova-controle" type="button" data-proxima>Próxima</button>
 </div>
 ${producao ? '' : `<dialog aria-label="Ajuste Manual de Estoque">
  <form>
   <h2>Ajuste Manual de Estoque</h2>
   <label>Buscar produto <input type="search" name="buscar" placeholder="SKU ou descrição"></label>
   <label>Produto <select name="codigo" required></select></label>
   <div class="inova-ajustes-dupla">
    <label>Tipo de movimentação <select name="tipo"><option value="entrada">Entrada</option>
    <option value="saida">Saída</option><option value="inventario">Ajuste de inventário</option></select></label>
    <label><span data-quantidade>Quantidade</span><input name="quantidade" type="number" required min="0.001" max="999999999.999" step="0.001"></label>
   </div>
   <label>Valor total (R$) <input name="valor" type="number" min="0" max="9999999999.99" step="0.01" placeholder="Opcional"></label>
   <label>Motivo / observação <input name="observacao" maxlength="500"></label>
   <p data-previa aria-live="polite"></p>
   <p role="status" data-form-status></p>
   <div class="inova-ajustes-barra">
    <button type="button" class="inova-controle" data-cancelar>Cancelar</button>
    <button type="submit" class="inova-controle">Registrar</button>
   </div>
  </form>
 </dialog>`}
 </section>`;
 const q = selector => destino.querySelector(selector);
 const filtro = q('[data-filtro]');
 for (const [id,nome] of Object.entries(tipos)) filtro.add(new Option(nome,id));
 const logStatus = q('[data-log-status]');
 const anterior = q('[data-anterior]');
 const proxima = q('[data-proxima]');
 let inicio = 0, versao = 0;
 async function carregarLog(aviso='') {
  const consulta = ++versao;
  logStatus.textContent = 'Carregando movimentações…';
  anterior.disabled = proxima.disabled = true;
  try {
   let rows;
   if (teste) {
    rows = (teste.logEstoque || []).filter(r => producao ? r.tipo === 'entrada' && Object.hasOwn(epsPorBloco, r.codigo) : !filtro.value || r.tipo === filtro.value).slice(inicio,inicio+pagina+1);
   } else {
    let busca = client.from('inova_testes_log_estoque').select('*').order('id',{ascending:false});
    if (producao) busca = busca.eq('tipo','entrada').in('codigo',Object.keys(epsPorBloco));
    else if (filtro.value) busca = busca.eq('tipo',filtro.value);
    const {data,error} = await busca.range(inicio,inicio+pagina);
    if (error) throw error;
    rows = data;
   }
   if (consulta !== versao || !destino.isConnected) return;
   const tabela = document.createElement('table');
   tabela.className = 'inova-tabela-sc';
   tabela.innerHTML = '<thead><tr>'+['Data','Produto','Tipo','Movimentação','Valor','Saldo anterior','Saldo após','Responsável','Observação'].map(t=>'<th scope="col">'+t+'</th>').join('')+'</tr></thead><tbody></tbody>';
   for (const item of rows.slice(0,pagina)) {
    const linha = tabela.tBodies[0].insertRow();
    for (const valor of [dataHora.format(new Date(item.criado_em)),item.codigo+' · '+item.produto,
     tipos[item.tipo],num.format(item.quantidade),item.valor == null?'—':dinheiro.format(item.valor),
     num.format(item.saldo_anterior),num.format(item.saldo),item.responsavel,item.observacao || '—']) {
     linha.insertCell().textContent = valor;
    }
   }
   q('[data-log-tabela]').replaceChildren(...(rows.length?[tabela]:[]));
   anterior.disabled = inicio === 0;
   proxima.disabled = rows.length <= pagina;
   logStatus.textContent = aviso || (rows.length ? 'Página '+(inicio/pagina+1) : 'Nenhuma movimentação registrada.');
  } catch {
   if (consulta !== versao) return;
   q('[data-log-tabela]').replaceChildren();
   anterior.disabled = inicio === 0;
   logStatus.textContent = 'Não foi possível carregar o log.';
  }
 }
 filtro.addEventListener('change',()=>{inicio=0;void carregarLog();});
 anterior.addEventListener('click',()=>{inicio-=pagina;void carregarLog();});
 proxima.addEventListener('click',()=>{inicio+=pagina;void carregarLog();});

 if (producao) {
  montarFormularioProducao(destino, client, produtos, teste, () => {
   inicio = 0;
   void carregarLog();
  });
  void carregarLog();
  return;
 }

 const dialog = q('dialog'), form = q('form'), campos = form.elements;
 const selecionar = q('[data-ajuste]'), salvar = q('[type=submit]'), cancelar = q('[data-cancelar]');
 const mensagem = q('[data-form-status]'), previa = q('[data-previa]');
 let catalogo = [], tentativa;
 function mostrarPrevia() {
  const item = catalogo.find(p=>p.codigo===campos.codigo.value);
  const inventario = campos.tipo.value === 'inventario';
  const eps = item && campos.tipo.value === 'entrada' && epsPorBloco[item.codigo];
  q('[data-quantidade]').textContent = inventario ? 'Saldo contado' : 'Quantidade';
  campos.quantidade.min = inventario ? '0' : eps ? '1' : '0.001';
  campos.quantidade.step = eps ? '1' : '0.001';
  previa.textContent = item ? 'Saldo atual: '+num.format(item.fisico)+'.' : '';
  if (eps) {
   const insumo = catalogo.find(p=>p.codigo===eps);
   previa.textContent += ' Consumo de '+(insumo?.descricao || 'EPS '+eps)+': 1 unidade por bloco.';
  }
 }
 function preencherProdutos() {
  const termo = campos.buscar.value.trim().toLocaleLowerCase('pt-BR');
  const atual = campos.codigo.value;
  const opcoes = [new Option('Selecionar produto','')];
  for (const p of catalogo) {
   const titulo = '['+p.codigo+'] '+p.descricao;
   if (!termo || titulo.toLocaleLowerCase('pt-BR').includes(termo) || p.codigo===atual) opcoes.push(new Option(titulo,p.codigo));
  }
  campos.codigo.replaceChildren(...opcoes);
  campos.codigo.value = atual;
  mostrarPrevia();
 }
 async function abrir() {
  if (dialog.open) return;
  form.reset(); tentativa = undefined; catalogo = [];
  preencherProdutos();
  dialog.showModal();
  salvar.disabled = true;
  mensagem.textContent = 'Carregando produtos…';
  try {
   catalogo = await produtos();
   preencherProdutos();
   const temProdutos = campos.codigo.options.length > 1;
   mensagem.textContent = temProdutos ? '' : 'Nenhum produto cadastrado.';
   salvar.disabled = !temProdutos;
  } catch {
   mensagem.textContent = 'Não foi possível carregar os produtos. Feche e abra o ajuste para tentar de novo.';
  }
 }
 selecionar.addEventListener('click',()=>void abrir());
 cancelar.addEventListener('click',()=>dialog.close());
 dialog.addEventListener('cancel',e=>{if(cancelar.disabled)e.preventDefault();});
 campos.buscar.addEventListener('input',preencherProdutos);
 campos.codigo.addEventListener('change',mostrarPrevia);
 campos.tipo.addEventListener('change',mostrarPrevia);
 form.addEventListener('submit',async event=>{
  event.preventDefault();
  if (salvar.disabled) return;
  const args = {p_codigo:campos.codigo.value,p_tipo:campos.tipo.value,p_quantidade:Number(campos.quantidade.value),
   p_valor:campos.valor.value===''?null:Number(campos.valor.value),p_observacao:campos.observacao.value.trim()};
  const chave = JSON.stringify(args);
  if (tentativa?.chave !== chave) tentativa = {chave,id:crypto.randomUUID()};
  salvar.disabled = cancelar.disabled = true;
  mensagem.textContent = 'Registrando…';
  try {
   if (teste) simular(teste,catalogo,args);
   else {
    const {error} = await client.rpc('inova_testes_ajustar_estoque',{p_solicitacao:tentativa.id,...args});
    if (error) {
     if (error.code === 'P0001' || error.code === '42501') throw Error(error.message);
     throw Error('Não foi possível confirmar o ajuste. Tente novamente com os mesmos dados.');
    }
   }
   dialog.close();
   filtro.value=''; inicio=0;
   void carregarLog('Ajuste registrado' + (teste ? ' na simulação.' : '.'));
  } catch(error) {
   mensagem.textContent = error.message;
  } finally {salvar.disabled = cancelar.disabled = false;}
 });
 void carregarLog();
 if (abrirFormulario) await abrir();
}
