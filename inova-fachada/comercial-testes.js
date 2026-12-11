const tabela = 'inova_testes_comercial';
const nomes = {crm:'CRM', propostas:'Propostas comerciais', pedidos:'Pedidos de venda', pdv:'PDV', expedicao:'Expedição', devolucoes:'Devoluções', vendedores:'Vendedores', plantas:'Leitura de plantas', automacoes:'Automações'};
const statusText = {orcamento:'Em aberto', aprovado:'Aprovado', faturado:'Faturado', cancelado:'Cancelado', aguardando_cliente:'Aguardando cliente'};
const moeda = new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
const hoje = () => new Date().toLocaleDateString('sv-SE',{timeZone:'America/Sao_Paulo'});
const dataBR = value => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}/.test(value) ? value.slice(0,10).split('-').reverse().join('/') : '—';
const esc = value => String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const normalizar = value => String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const statusNome = value => statusText[value] || String(value || '—').replace(/^./,c=>c.toUpperCase());
const opcao = (valor, nome, atual) => `<option value="${esc(valor)}" ${valor===atual?'selected':''}>${esc(nome)}</option>`;
const botao = (texto, attrs='') => `<button type="button" class="inova-controle" ${attrs}>${texto}</button>`;
const valor = r => Number(r.dados.valor) || 0;
const soma = rows => rows.reduce((total,row)=>total+valor(row),0);
const etapas = ['Novo contato','Proposta','Negociação','Implantação','Venda concluída','Perda'];
const camposCrm = [
 ['Cliente','cliente'], ['Cidade / UF','cidade'], ['Responsável','vendedor'], ['Nº da lead','codigo'],
 ['Lead','titulo'], ['Estágio','estagio'], ['Situação','status'], ['Motivo da perda','motivo_perda','text'],
 ['Data da proposta','data','date'], ['Valor da proposta','valor','money'],
 ['Último comentário','comentario','textarea'], ['Autor do comentário','autor_comentario','text'],
 ['Data do comentário','data_comentario','datetime-local'], ['Último contato','ultimo_contato','datetime-local'],
 ['Situação do contato','contato'], ['Próxima ação','proxima_acao','text'],
 ['Prazo da próxima ação','prazo_acao','datetime-local'], ['Pendências','pendencias']
];
const camposAdicionais = camposCrm.filter(([,,tipo])=>['text','textarea','datetime-local'].includes(tipo));
const valorCampo = (r,nome,key) => key==='codigo' ? r?.dados.origem?.[nome] ?? r?.codigo :
 r?.dados[key] ?? r?.dados.origem?.[nome] ?? '';
const botoesMenu = new WeakMap();
const estilos = `
#inova-blocos .inova-comercial {display:block;min-width:0;color:#24484d}
#inova-blocos .inova-comercial nav {position:fixed;inset:auto;margin:0;width:min(220px,calc(100vw - 16px));max-height:calc(100dvh - 16px);overflow:auto;box-sizing:border-box;background:#fff;border:1px solid #d8ebec;border-radius:12px;padding:8px;box-shadow:0 8px 24px #1938392b}
#inova-blocos .inova-comercial nav[popover]:not(:popover-open) {display:none}
#inova-blocos .inova-comercial nav button {display:block;width:100%;margin:3px 0!important}
#inova-blocos .inova-comercial :is(.com-barra,.com-titulo,.com-abas) {display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:0 0 12px}
#inova-blocos .inova-comercial .com-titulo {justify-content:space-between}
#inova-blocos .inova-comercial .com-titulo h2 {margin:0;font-size:26px}
#inova-blocos .inova-comercial .com-filtros-principais {display:grid;grid-template-columns:minmax(0,2.5fr) minmax(0,1.3fr) repeat(2,minmax(125px,1fr));gap:8px;align-items:end;margin:0 0 8px}
#inova-blocos .inova-comercial .com-filtros-principais :is(input,select) {height:36px;min-height:36px;margin:0!important;font-size:13px!important}
#inova-blocos .inova-comercial .com-filtros-principais label {font-size:12px}
#inova-blocos .inova-comercial .com-filtros-principais input[type=search] {text-align:left!important}
#inova-blocos .inova-comercial .com-abas-pedidos {display:grid;grid-template-columns:repeat(5,minmax(0,115px))}
#inova-blocos .inova-comercial .com-abas-crm {display:grid;align-items:stretch;grid-auto-rows:1fr;grid-template-columns:repeat(5,minmax(0,116px));gap:6px;margin-bottom:7px}
#inova-blocos .inova-comercial .com-abas-crm button.inova-controle {
 display:grid;place-items:center;width:100%;min-width:0;min-height:32px;font-size:11px!important;padding:3px 6px!important;
 margin:0!important;white-space:normal;line-height:1.2!important;
}
#inova-blocos .inova-comercial button.inova-controle {min-height:31px;padding:5px 9px!important;font-size:12px!important}
#inova-blocos .inova-comercial .com-abas button {text-align:center}
#inova-blocos .inova-comercial nav > details > summary {
 box-sizing:border-box;width:100%;height:30px;align-content:center;padding:3px 7px;
 border-radius:5px;background:var(--inova-fundo-botao,#064d42);color:#fff;
 cursor:pointer;font-size:10px;line-height:11px;text-transform:uppercase;
}
#inova-blocos .inova-comercial nav > details > summary:active {background:var(--inova-fundo-selecionado);}
#inova-blocos .inova-comercial nav > details > summary:focus-visible {outline:2px solid #6d3ae0;outline-offset:2px}
#inova-blocos .inova-comercial nav > details + details {margin-top:4px}
#inova-blocos.active:not([hidden]) .inova-area.inova-comercial nav button.inova-controle {
 min-height:25px;padding:3px 7px!important;font-size:11px!important;line-height:1.2!important;white-space:nowrap;text-align:left;background:transparent!important;
 border-color:transparent!important;box-shadow:none!important;color:#24484d!important;-webkit-text-fill-color:#24484d!important;
}
#inova-blocos.active:not([hidden]) .inova-area.inova-comercial nav button.inova-controle:is([aria-pressed="true"],:active) {
 background:var(--inova-fundo-selecionado)!important;color:#fff!important;-webkit-text-fill-color:#fff!important;
}
#inova-blocos .inova-comercial nav input {min-height:30px;font-size:12px!important;text-align:left!important;margin-bottom:4px}
@media(max-width:700px){#inova-blocos .inova-comercial .com-filtros-principais {grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:440px){#inova-blocos .inova-comercial :is(.com-abas-pedidos,.com-abas-crm) {grid-template-columns:repeat(3,minmax(0,1fr))}}
#inova-blocos .inova-comercial .com-cards {display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:8px;margin:0 0 14px}
#inova-blocos .inova-comercial .com-cards div {padding:12px;background:#e8f6f6;border-radius:9px;border:1px solid #d8ebec}
#inova-blocos .inova-comercial .com-cards strong {display:block;font-size:20px}
#inova-blocos .inova-comercial .com-filtros-crm {gap:6px;margin-bottom:6px}
#inova-blocos .inova-comercial .com-filtros-crm :is(input,select) {height:30px;min-height:30px;font-size:11px!important}
#inova-blocos .inova-comercial .com-filtros-crm label {font-size:11px}
#inova-blocos .inova-comercial .com-tabela-crm :is(td,th) {padding:5px 7px;font-size:12px;line-height:1.25}
#inova-blocos .inova-comercial .com-tabela-crm .com-status {padding:2px 5px}
#inova-blocos .inova-comercial .com-tabela-crm button.inova-controle {min-height:28px;padding:3px 6px!important;font-size:11px!important;white-space:nowrap}
#inova-blocos .inova-comercial .com-tabela {overflow:auto;border:1px solid #d8ebec;border-radius:10px}
#inova-blocos .inova-comercial table {margin:0;width:100%;min-width:580px;border-collapse:collapse}
#inova-blocos .inova-comercial :is(td,th) {padding:5px 7px;font-size:12px;line-height:1.25;text-align:left;border-bottom:1px solid #d8ebec;white-space:normal;vertical-align:middle}
#inova-blocos .inova-comercial :is(td,th):last-child {white-space:nowrap}
#inova-blocos .inova-comercial :is(.com-tabela-crm,.com-tabela-propostas) table {width:max-content;min-width:100%}
#inova-blocos .inova-comercial .com-tabela-propostas :is(td,th) {white-space:nowrap}
#inova-blocos .inova-comercial .com-tabela-crm td {max-width:260px;overflow-wrap:anywhere}
#inova-blocos .inova-comercial .com-tabela-crm th {white-space:nowrap}
#inova-blocos .inova-comercial .com-tabela-crm :is(td,th):last-child {position:sticky;right:0;background:#f2fafa;text-align:center}
#inova-blocos .inova-comercial .com-menu-registro {position:fixed;inset:auto;margin:0;min-width:155px;padding:6px;background:#fff;border:1px solid #d8ebec;border-radius:9px;box-shadow:0 6px 20px #1938392b}
#inova-blocos .inova-comercial .com-menu-registro button {display:block;width:100%;margin:3px 0!important;text-align:left;font-size:11px!important}
#inova-blocos .inova-comercial dialog.com-ficha-crm {width:min(790px,calc(100% - 24px));max-height:calc(100dvh - 24px);margin:auto;overflow:auto;box-sizing:border-box;background:#fff;color:#24484d}
#inova-blocos .inova-comercial dialog.com-ficha-crm::backdrop {background:#18343577}
#inova-blocos .inova-comercial .com-ficha-crm form {font-size:12px}
#inova-blocos .inova-comercial .com-ficha-crm form label {display:grid;gap:3px;min-width:0}
#inova-blocos .inova-comercial .com-ficha-crm form :is(input:not([type=checkbox]),select,textarea) {width:100%;min-width:0;box-sizing:border-box;font-size:12px!important}
#inova-blocos .inova-comercial .com-observacao,#inova-blocos .inova-comercial .com-ficha-acoes {grid-column:1/-1}
#inova-blocos .inova-comercial .com-ficha-acoes {display:flex;gap:6px;flex-wrap:wrap}
#inova-blocos .inova-comercial th {background:#def2f2}
#inova-blocos .inova-comercial small {display:block;color:#526e73}
#inova-blocos .inova-comercial .com-status {display:inline-block;padding:3px 7px;background:#e7f6f6;border-radius:6px}
#inova-blocos .inova-comercial .com-quadro {display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px}
#inova-blocos .inova-comercial .com-quadro section {padding:8px;border:1px solid #d8ebec;border-radius:8px}
#inova-blocos .inova-comercial .com-quadro button {display:block;width:100%;margin-top:6px!important}
#inova-blocos .inova-comercial .com-detalhe {border:1px solid #cee3e5;border-radius:10px;padding:14px;margin-top:12px}
#inova-blocos .inova-comercial dl {display:grid;grid-template-columns:minmax(105px,1fr) 2fr;gap:5px;margin:0 0 10px}
#inova-blocos .inova-comercial dd {margin:0;overflow-wrap:anywhere}
#inova-blocos .inova-comercial .com-form {display:grid;grid-template-columns:repeat(auto-fit,minmax(165px,1fr));gap:8px;margin-top:10px}
#inova-blocos .inova-comercial .com-colunas {margin-bottom:12px}
#inova-blocos .inova-comercial .com-colunas label {display:inline-flex;align-items:center;margin-right:10px}
#inova-blocos .inova-comercial .com-colunas input {width:auto;min-height:0}
#inova-blocos .inova-comercial .com-acoes-crm {display:grid;grid-template-columns:repeat(6,minmax(0,120px));grid-auto-rows:1fr;align-items:stretch;gap:6px;margin-bottom:7px}
#inova-blocos .inova-comercial .com-acoes-crm button.inova-controle {display:grid;place-items:center;width:100%;min-width:0;min-height:32px;font-size:11px!important;padding:3px 6px!important;white-space:normal;text-align:center;line-height:1.2!important;overflow-wrap:anywhere}
#inova-blocos .inova-comercial .com-acoes-crm [data-com-filtro] {grid-column:1/-1;max-width:240px}
@media(max-width:760px){#inova-blocos .inova-comercial .com-acoes-crm {grid-template-columns:repeat(3,minmax(0,1fr))}}
`;

function exportar(rows,tipo) {
 const campos = [...new Set(rows.flatMap(r=>Object.keys(r.dados.origem || {})))];
 const keys = ['Código','Cliente','Responsável','Situação','Data','Valor', ...campos];
 const csv = col => {
  const str=String(col ?? '');
  const seguro=typeof col==='string' && /^[\s]*[=+\-@\t\r]/.test(str) ? "'"+str : str;
  return '"'+seguro.replace(/"/g,'""')+'"';
 };
 const linhas = rows.map(({codigo,dados:d})=>[codigo,d.cliente,d.vendedor,statusNome(d.status),dataBR(d.data),d.valor,...campos.map(c=>d.origem?.[c])]);
 const uri = URL.createObjectURL(new Blob(['\ufeff'+[keys,...linhas].map(line=>line.map(csv).join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'}));
 const link=document.createElement('a');
 link.href=uri;link.download=tipo+'.csv';link.click();
 setTimeout(()=>URL.revokeObjectURL(uri),1000);
}

export async function mountComercial(panel,client,current,teste,fixarMenu=false) {
 const empty=panel.querySelector('.inova-vazio');
 const host=document.createElement('div');
 host.className='inova-area inova-comercial';
 host.innerHTML=`<style>${estilos}</style><nav id="inova-submenu-comercial" popover="manual" aria-label="Áreas do Comercial">
 <input type="search" data-com-menu-busca aria-label="Buscar" placeholder="Buscar">
 <details><summary>Vendas</summary>${['crm','propostas','pedidos','pdv'].map(k=>botao(nomes[k],`data-tela="${k}"`)).join('')}</details>
 <details><summary>Pós-venda</summary>${['expedicao','devolucoes'].map(k=>botao(nomes[k],`data-tela="${k}"`)).join('')}</details>
 <details><summary>Equipe e ferramentas</summary>${['vendedores','plantas','automacoes'].map(k=>botao(nomes[k],`data-tela="${k}"`)).join('')}</details>
 </nav><section><div data-com-controles></div><div data-com-resultado aria-live="polite"></div><div data-com-detalhe></div></section>
 <div id="inova-opcoes-registro" class="com-menu-registro" popover="auto" aria-label="Ações do lead"></div>`;
 empty.hidden=true;empty.after(host);
 const controles=host.querySelector('[data-com-controles]');
 const resultado=host.querySelector('[data-com-resultado]');
 const detalhe=host.querySelector('[data-com-detalhe]');
 const menuRegistro=host.querySelector('.com-menu-registro');
 const menu=host.querySelector('nav');
 const gatilho=panel.querySelector('.inova-menu [data-inova-area="comercial"]');
 botoesMenu.get(gatilho)?.abort();
 const eventos=new AbortController();
 botoesMenu.set(gatilho,eventos);
 gatilho.setAttribute('aria-controls',menu.id);
 gatilho.setAttribute('aria-expanded','false');
 const grupos=[...menu.querySelectorAll('details')];
 const gruposFixados=new Set();
 let menuFixo=fixarMenu, recolher;
 const menuBusca=menu.querySelector('input');
 function posicionar(el, x, y) {
  el.style.left=Math.max(8,Math.min(x,window.innerWidth-el.offsetWidth-8))+'px';
  el.style.top=Math.max(8,Math.min(y,window.innerHeight-el.offsetHeight-8))+'px';
 }
 function abrirMenu() {
  clearTimeout(recolher);
  if(!current() || !menu.isConnected)return;
  if(!menu.matches(':popover-open'))menu.showPopover();
  const rect=gatilho.getBoundingClientRect();
  posicionar(menu,rect.right,rect.top);
  gatilho.setAttribute('aria-expanded','true');
 }
 function fecharMenu() {
  if(!current())return;
  menu.hidePopover();
  gatilho.setAttribute('aria-expanded','false');
  for(const grupo of grupos)grupo.open=gruposFixados.has(grupo) || !!menuBusca.value;
 }
 const programarFechamento=()=>{clearTimeout(recolher);if(!menuFixo)recolher=setTimeout(fecharMenu,120);};
 gatilho.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')abrirMenu();},{signal:eventos.signal});
 gatilho.addEventListener('pointerleave',programarFechamento,{signal:eventos.signal});
 gatilho.addEventListener('click',e=>{
  if(!current())return;
  e.stopPropagation();
  menuFixo=!menuFixo;
  if(menuFixo){abrirMenu();if(e.detail===0)menuBusca.focus();}
  else fecharMenu();
 },{signal:eventos.signal});
 menu.addEventListener('pointerenter',()=>clearTimeout(recolher));
 menu.addEventListener('pointerleave',programarFechamento);
 menu.addEventListener('keydown',e=>{
  if(e.key==='Escape'){menuFixo=false;fecharMenu();gatilho.focus();}
 });
 for(const grupo of grupos){
  grupo.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){grupo.open=true;abrirMenu();}});
  grupo.addEventListener('pointerleave',()=>{grupo.open=gruposFixados.has(grupo) || !!menuBusca.value;});
  grupo.querySelector('summary').addEventListener('click',e=>{
   e.preventDefault();
   if(gruposFixados.has(grupo)){gruposFixados.delete(grupo);grupo.open=false;}
   else {gruposFixados.add(grupo);grupo.open=true;}
   abrirMenu();
  });
 }
 if(menuFixo || gatilho.matches(':hover'))abrirMenu();
 let tela='crm',fila='',busca='',vendedor='',inicio='',fim='',quadro=false,estagio='';
 let rows=[], carregando=true, falha=false, salvarEmCurso=false;
 let gatilhoRegistro;
 menuRegistro.addEventListener('toggle',()=>{
  if(!menuRegistro.matches(':popover-open'))gatilhoRegistro?.setAttribute('aria-expanded','false');
 });
 const colunasOcultas=new Set();
 const crmFilas=[['','Todas',()=>true],['pendentes','Com ações pendentes',d=>Number(d.pendencias)>0 && d.status!=='Cancelado'],['encerradas','Encerradas',d=>['Ganho','Perdido','Cancelado'].includes(d.status)],['estrela','Com estrela',d=>d.estrela],['arquivadas','Arquivadas',d=>d.arquivada]];
 const pedidoFilas=[['','Todos',()=>true],['orcamento','Em aberto'],['aprovado','Aprovados'],['faturado','Faturados'],['cancelado','Cancelados']];
 const registrosDaTela=()=>rows.filter(r=>r.tipo===tela);
 const daTela=()=>registrosDaTela().filter(r=>tela!=='crm' || fila==='arquivadas' || !r.dados.arquivada);
 const filtrar=()=>daTela().filter(({codigo,dados:d})=>{
  const regra=(tela==='crm'?crmFilas:pedidoFilas).find(([k])=>k===fila)?.[2];
  const matchFila=!fila || (fila==='contatos'?d.contato==='Contato pendente':regra?regra(d):d.status===fila);
  return matchFila && (!estagio || d.estagio===estagio) && (!vendedor || d.vendedor===vendedor)
   && (!inicio || d.data>=inicio) && (!fim || (d.data && d.data<=fim))
   && normalizar([codigo,d.cliente,d.titulo,d.vendedor,d.cidade,d.origem?.['Código do cliente']].join(' ')).includes(normalizar(busca));
 });
 function desenhar() {
  for(const b of host.querySelectorAll('[data-tela]'))b.setAttribute('aria-pressed',String(b.dataset.tela===tela));
  detalhe.replaceChildren();
  if(tela==='pdv'){controles.innerHTML='<h2>PDV</h2>';resultado.textContent='O cadastro de vendas pelo caixa ainda não está configurado.';return;}
  if(tela==='vendedores'){
   controles.innerHTML='<h2>Vendedores</h2>';
   const lista=new Map();
   for(const r of rows){
    const nome=r.dados.vendedor?.trim();
    if(nome)lista.set(nome,(lista.get(nome)||0)+1);
   }
   resultado.innerHTML=carregando?'Carregando vendedores…':falha?'Não foi possível carregar os vendedores.':lista.size
    ?'<div class="com-tabela"><table><thead><tr><th scope="col">Vendedor</th><th scope="col">Registros comerciais</th></tr></thead><tbody>'
     +[...lista].sort(([a],[b])=>a.localeCompare(b,'pt-BR')).map(([nome,total])=>'<tr><td>'+esc(nome)+'</td><td>'+total+'</td></tr>').join('')
     +'</tbody></table></div>':'Nenhum vendedor nos registros comerciais.';
   return;
  }
  if(tela==='plantas' || tela==='automacoes'){
   controles.innerHTML='<h2>'+nomes[tela]+'</h2>';
   resultado.textContent=tela==='plantas'?'A leitura de plantas ainda não está configurada.':'Nenhuma automação comercial configurada.';
   return;
  }
  const crm=tela==='crm', pedidos=tela==='pedidos';
  const labels=crm?'Criar lead':pedidos?'Incluir pedido':'Novo registro';
  const vendedores=[...new Set(daTela().map(r=>r.dados.vendedor).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'pt-BR'));
  controles.innerHTML=`<div class="com-titulo"><h2>${nomes[tela]}</h2><div class="com-barra">${botao('Exportar CSV','data-acao="exportar"')}${botao(labels,'data-acao="incluir"')}</div></div>
  <div class="com-cards" data-com-cards></div><div class="com-abas${pedidos?' com-abas-pedidos':crm?' com-abas-crm':''}" data-com-abas></div>
  <div class="com-filtros-principais${crm?' com-filtros-crm':''}">
   <input type="search" aria-label="Pesquisar" placeholder="Pesquisar por cliente, código ou responsável" value="${esc(busca)}">
   <select data-vendedor aria-label="Vendedor">${opcao('','Todos os vendedores',vendedor)}${vendedores.map(v=>opcao(v,v,vendedor)).join('')}</select>
   <label>Data inicial<input type="date" data-periodo="inicio" value="${inicio}"></label>
   <label>Data final<input type="date" data-periodo="fim" value="${fim}"></label>
  </div>
  <div class="com-barra${crm?' com-acoes-crm':''}">
   ${botao('Colunas','data-acao="colunas"')}${botao('Limpar período','data-acao="limpar"')}
   ${crm?botao('Lista','data-modo="lista" aria-pressed="'+!quadro+'"')+botao('Por estágio','data-modo="quadro" aria-pressed="'+quadro+'"'):''}
   ${crm?botao('Contatos pendentes · '+daTela().filter(r=>r.dados.contato==='Contato pendente').length,'data-fila="contatos" aria-pressed="'+(fila==='contatos')+'"'):''}
   ${crm?botao('Filtros','data-acao="filtros"'):''}
   ${crm?`<label data-com-filtro ${estagio?'':'hidden'}>Estágio<select data-estagio>${opcao('','Todos',estagio)}${etapas.map(e=>opcao(e,e,estagio)).join('')}</select></label>`:''}
  </div><div class="com-colunas" data-com-colunas hidden></div>`;
  atualizarLista();
 }
 function colunas() {
  const cliente=r=>esc(r.dados.cliente)+`<small>${esc([r.dados.cidade,r.dados.vendedor].filter(Boolean).join(' · '))}</small>`;
  const badge=s=>`<span class="com-status">${esc(s)}</span>`;
  const cod=r=>esc(r.codigo);
  const data=r=>esc(dataBR(r.dados.data));
  const total=r=>r.dados.valor || r.dados.data || tela!=='crm'?moeda.format(valor(r)):'Sem proposta ativa';
  if(tela==='crm')return camposCrm.map(([nome,key,tipo])=>[nome,r=>{
   const valor=valorCampo(r,nome,key);
   if(tipo==='money')return total(r);
   if(tipo==='date')return dataBR(valor);
   if(tipo==='datetime-local' && /^\d{4}-\d{2}-\d{2}[ T]/.test(valor)) {
    return dataBR(valor)+' '+String(valor).slice(11,16);
   }
   return key==='estagio' || key==='status' ? badge(valor || '—') : esc(valor === '' ? '—' : valor);
  }]);
  if(tela==='pedidos')return [['Número',cod],['Emissão',data],['Cliente',cliente],['Entrega',r=>dataBR(r.dados.entrega)+(r.dados.entrega && r.dados.entrega<hoje() && ['orcamento','aprovado'].includes(r.dados.status)?'<small>Entrega atrasada</small>':'')],['Operação',r=>badge(statusNome(r.dados.status))],['Relação',r=>esc(r.dados.nota || 'Sem nota fiscal')],['Total',total]];
  if(tela==='propostas'){
   const campoOrigem=nome=>r=>esc(r.dados.origem?.[nome] || '—');
   return [['Número',cod],['Versão',campoOrigem('Versão')],['Emissão',data],['Validade',campoOrigem('Validade')],
    ['Código do cliente',campoOrigem('Código do cliente')],['Cliente',r=>esc(r.dados.cliente)],['Vendedor',r=>esc(r.dados.vendedor || '—')],
    ['Situação',r=>badge(statusNome(r.dados.status))],['Pedido gerado',campoOrigem('Pedido gerado')],['Valor',total]];
  }
  return [['Número',cod],['Cliente',cliente],['Data',data],['Situação',r=>badge(statusNome(r.dados.status))],['Pedido',r=>esc(r.dados.pedido)]];
 }
 function atualizarLista() {
  if(menuRegistro.matches(':popover-open'))menuRegistro.hidePopover();
  const visiveis=filtrar();
  const base=registrosDaTela().filter(r=>tela!=='crm' || !r.dados.arquivada);
  const crm=tela==='crm',pedidos=tela==='pedidos';
  const filaDef=crm?crmFilas:pedidos?pedidoFilas:[];
  controles.querySelector('[data-fila=contatos]')?.setAttribute('aria-pressed',String(fila==='contatos'));
  controles.querySelector('[data-com-abas]').innerHTML=filaDef.map(([k,n,p])=>botao(esc(n)+' '+(k==='arquivadas'?registrosDaTela():base).filter(r=>!k || (p?p(r.dados):r.dados.status===k)).length,`data-fila="${k}" aria-pressed="${k===fila}"`)).join('');
  const card = (label,numero,observacao='')=>`<div>${label}<strong>${numero}</strong><small>${observacao}</small></div>`;
  controles.querySelector('[data-com-cards]').innerHTML=crm
   ?card('Em andamento',moeda.format(soma(base.filter(r=>r.dados.status==='Aberto'))))+card('Perdas',moeda.format(soma(base.filter(r=>r.dados.status==='Perdido'))))
   :pedidos?pedidoFilas.slice(1,4).map(([k,n])=>{
    const subset=base.filter(r=>r.dados.status===k);
    return card(n,subset.length,moeda.format(soma(subset)));
   }).join('')+card('No conjunto filtrado',moeda.format(soma(visiveis)),visiveis.length+' pedidos'):'';
  if(carregando || falha){resultado.textContent=carregando?'Carregando registros…':'Não foi possível carregar os registros.';return;}
  if(!visiveis.length){resultado.textContent='Nenhum registro nesta seleção.';return;}
  const abrir=r=>crm && !quadro
   ?botao('…',`data-opcoes="${esc(r.codigo)}" aria-label="Opções de ${esc(r.codigo)}" aria-controls="${menuRegistro.id}" aria-expanded="false"`)
   :botao(crm?esc(r.codigo+' · '+r.dados.cliente):'Abrir',`data-registro="${esc(r.codigo)}"`);
  if(crm && quadro){
   resultado.innerHTML='<div class="com-quadro">'+etapas.map(e=>`<section><strong>${e}</strong>${visiveis.filter(r=>r.dados.estagio===e).map(abrir).join('')}</section>`).join('')+'</div>';
   return;
  }
  const cols=colunas().filter(([nome])=>!colunasOcultas.has(tela+nome));
  resultado.innerHTML=`<div class="com-tabela${crm?' com-tabela-crm':tela==='propostas'?' com-tabela-propostas':''}" tabindex="0" aria-label="Lista de ${esc(nomes[tela])}"><table><thead><tr>${cols.map(([n])=>`<th scope="col">${n}</th>`).join('')}<th scope="col">Ações</th></tr></thead>
  <tbody>${visiveis.map(r=>'<tr>'+cols.map(([,f])=>`<td>${f(r)}</td>`).join('')+`<td>${abrir(r)}</td></tr>`).join('')}</tbody></table></div>`;
 }
 function editar(row) {
  const d=row?.dados || {};
  const crm=tela==='crm',pedidos=tela==='pedidos', pos=['expedicao','devolucoes'].includes(tela);
  const input=(key,nome,type='text',extra='')=>`<label>${nome}<input name="${key}" type="${type}" value="${esc(d[key] ?? (key==='data'&&!crm?hoje():''))}" ${extra}></label>`;
  const select=(key,nome,opts)=>`<label>${nome}<select name="${key}">${opts.map(k=>opcao(k,statusNome(k),d[key])).join('')}</select></label>`;
  const opcoes=crm?['Aberto','Ganho','Perdido']:pedidos?pedidoFilas.slice(1).map(([k])=>k):pos?['pendente','concluido']:['rascunho','enviada','aguardando_cliente','aprovada','recusada','convertida'];
  if(d.status && !opcoes.includes(d.status))opcoes.push(d.status);
  const extraCrm=()=>camposAdicionais.map(([nome,key,tipo])=>{
   let valor=String(valorCampo(row,nome,key) ?? '');
   if(tipo==='datetime-local')valor=/^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}/.test(valor)?valor.replace(' ','T').slice(0,19):'';
   if(valor==='—')valor='';
   return tipo==='textarea'
    ?`<label class="com-observacao">${nome}<textarea rows="3" name="${key}">${esc(valor)}</textarea></label>`
    :`<label>${nome}<input name="${key}" type="${tipo}" ${tipo==='datetime-local'?'step="1"':''} value="${esc(valor)}"></label>`;
  }).join('');
  detalhe.innerHTML=`<${crm?'dialog class="com-detalhe com-ficha-crm" aria-labelledby="inova-titulo-ficha"':'section class="com-detalhe"'}><div class="com-titulo"><h2 id="inova-titulo-ficha">${esc(row?.codigo || (crm?'Criar lead':'Novo registro'))}</h2>${botao('Fechar','data-acao="fechar"')}</div>
   ${!crm && d.origem?`<details><summary>Dados do arquivo importado</summary><dl>${Object.entries(d.origem).filter(([,v])=>v!==null && v!=='').map(([k,v])=>`<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl></details>`:''}
   <form class="com-form">${input('cliente','Cliente','text','required')}${input('vendedor','Responsável')}
   ${crm?`<label>Nº da lead<input readonly value="${esc(valorCampo(row,'Nº da lead','codigo') ?? 'Automático')}"></label>`+input('titulo','Lead','text','required')+input('cidade','Cidade / UF')+select('estagio','Estágio',etapas):''}
   ${select('status','Situação',opcoes)}${input('data',crm?'Data da proposta':'Data','date')}
   ${pos?input('pedido','Número do pedido','text','required'):input('valor',crm?'Valor da proposta':'Valor','number','min="0" step="0.01"')}
   ${pedidos?input('entrega','Entrega','date')+input('nota','Nota fiscal'):''}
   ${tela==='propostas'?input('proposta_comercial','Proposta comercial')+input('proposta_venda','Proposta de venda')+input('numero_nota_fiscal','Número da nota fiscal'):''}
   ${crm?select('contato','Situação do contato',[...new Set(['Contato em dia','Contato pendente','Lead encerrada',d.contato].filter(Boolean))])+input('pendencias','Pendências','number','min="0" step="1"')+extraCrm()+`<label><span>Com estrela</span><input type="checkbox" name="estrela" ${d.estrela?'checked':''}></label><label><span>Arquivada</span><input type="checkbox" name="arquivada" ${d.arquivada?'checked':''}></label>`:''}
   <div class="com-ficha-acoes"><button type="submit" class="inova-controle">Salvar</button>
   ${crm?botao('Observação','data-acao="observacao"'):''}
   ${crm && row && d.status!=='Cancelado'?'<button type="submit" class="inova-controle" value="cancelar" formnovalidate>Cancelar lead</button>':''}
   <span role="status"></span></div></form></${crm?'dialog':'section'}>`;
  if(crm)detalhe.querySelector('dialog').showModal();
  else detalhe.scrollIntoView({block:'nearest'});
  detalhe.querySelector('form').addEventListener('submit',async e=>{
   e.preventDefault();
   if(salvarEmCurso)return;
   const form=e.currentTarget, status=form.querySelector('[role=status]'), submit=form.querySelector('button');
   const cancelar=crm && row && e.submitter?.value==='cancelar';
   if(cancelar && !confirm('Cancelar este lead e manter o histórico?'))return;
   const campos=Object.fromEntries(new FormData(form));
   const dados=cancelar?{...d,status:'Cancelado',contato:'Lead encerrada'}:{...d,...campos,cliente:campos.cliente.trim(),valor:Number(campos.valor)||0};
   if(!cancelar && (!dados.cliente || (crm && !campos.titulo.trim()))){status.textContent='Preencha os campos obrigatórios.';return;}
   if(crm && !cancelar){
    dados.pendencias=Number(campos.pendencias)||0;dados.estrela=!!campos.estrela;dados.arquivada=!!campos.arquivada;
    const comentarioAnterior=String(valorCampo(row,'Último comentário','comentario') || '');
    if(dados.comentario.trim() && dados.comentario.trim()!==comentarioAnterior.trim()){
     if(!dados.autor_comentario || dados.autor_comentario===form.elements.autor_comentario.defaultValue)
      dados.autor_comentario=window.itopAuthorizedProfile?.nome || dados.autor_comentario;
     if(!dados.data_comentario || dados.data_comentario===form.elements.data_comentario.defaultValue)
      dados.data_comentario=new Date().toLocaleString('sv-SE',{timeZone:'America/Sao_Paulo'}).replace(' ','T');
    }
   }
   if(pos && !rows.some(r=>r.tipo==='pedidos' && r.codigo===campos.pedido.trim().toUpperCase())){
    status.textContent='Informe o número de um pedido existente.';return;
   }
   if(pos)dados.pedido=campos.pedido.trim().toUpperCase();
   const tipo=tela;
   const prefixo={crm:'CRM',pedidos:'PV',propostas:'PC',expedicao:'EXP',devolucoes:'DEV'}[tipo];
   let proximo=Math.max(0,...rows.filter(r=>r.tipo===tipo).map(r=>Number(r.codigo.split('-').at(-1))||0))+1;
   salvarEmCurso=true;submit.disabled=true;
   try {
    let codigo=row?.codigo;
    for(let tentativa=0;tentativa<5;tentativa++){
     if(!row)codigo=prefixo+'-'+String(proximo++).padStart(5,'0');
     if(teste)break;
     const query=row?client.from(tabela).update({dados}).eq('tipo',tipo).eq('codigo',codigo):client.from(tabela).insert({tipo,codigo,dados});
     const {data,error}=await query.select('codigo').single();
     if(data && !error)break;
     if(row || error?.code!=='23505' || tentativa===4)throw Error();
    }
    if(row)row.dados=dados;else rows=[{tipo,codigo,dados},...rows];
    if(teste)teste.comercial=rows;
    if(current() && tela===tipo){desenhar();detalhe.textContent='Registro '+codigo+(cancelar?' cancelado':' salvo')+(teste?' no modo Teste.':'.');}
   } catch {status.textContent='Não foi possível salvar. Tente novamente.';}
   finally {salvarEmCurso=false;submit.disabled=false;}
  });
 }
 async function alternarMarcacao(row,key) {
  if(salvarEmCurso || !row)return;
  salvarEmCurso=true;
  const dados={...row.dados,[key]:!row.dados[key]};
  try {
   if(!teste){
    const {error}=await client.from(tabela).update({dados}).eq('tipo','crm').eq('codigo',row.codigo).select('codigo').single();
    if(error)throw Error();
   }
   row.dados=dados;
   if(current() && tela==='crm')atualizarLista();
  } catch {
   if(current() && tela==='crm')detalhe.textContent='Não foi possível atualizar o lead.';
  } finally {salvarEmCurso=false;}
 }
 host.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b)return;
  const {tela:destino,fila:filtro,modo,registro,acao,opcoes,marcar}=b.dataset;
  if(destino){tela=destino;fila=busca=vendedor=inicio=fim=estagio='';quadro=false;desenhar();}
  if(filtro!==undefined){fila=fila===filtro?'':filtro;b.setAttribute('aria-pressed',String(fila===filtro));detalhe.replaceChildren();atualizarLista();}
  if(modo){quadro=modo==='quadro';desenhar();}
  if(opcoes){
   const row=rows.find(r=>r.tipo==='crm' && r.codigo===opcoes);
   if(!row)return;
   if(menuRegistro.matches(':popover-open'))menuRegistro.hidePopover();
   gatilhoRegistro?.setAttribute('aria-expanded','false');
   gatilhoRegistro=b;
   menuRegistro.innerHTML=botao(row.dados.estrela?'Remover estrela':'Adicionar estrela','data-marcar="estrela"')+
    botao(row.dados.arquivada?'Desarquivar':'Arquivar','data-marcar="arquivada"')+
    botao('Abrir detalhes',`data-registro="${esc(row.codigo)}"`);
   menuRegistro.showPopover();
   const rect=b.getBoundingClientRect();
   posicionar(menuRegistro,rect.right-menuRegistro.offsetWidth,rect.bottom);
   b.setAttribute('aria-expanded','true');
   menuRegistro.querySelector('button').focus();
  }
  if(marcar){
   const row=rows.find(r=>r.tipo==='crm' && r.codigo===gatilhoRegistro?.dataset.opcoes);
   menuRegistro.hidePopover();
   gatilhoRegistro?.focus();
   void alternarMarcacao(row,marcar);
  }
  if(registro){
   if(menuRegistro.matches(':popover-open')){menuRegistro.hidePopover();gatilhoRegistro?.focus();}
   const row=rows.find(r=>r.tipo===tela && r.codigo===registro);
   if(row)editar(row);
  }
  if(acao==='observacao')detalhe.querySelector('[name=comentario]')?.focus();
  if(acao==='fechar')detalhe.replaceChildren();
  if(acao==='incluir' && !carregando && !falha)editar();
  if(acao==='exportar' && !carregando && !falha)exportar(filtrar(),tela);
  if(acao==='limpar'){inicio=fim='';desenhar();}
  if(acao==='filtros'){const f=controles.querySelector('[data-com-filtro]');f.hidden=!f.hidden;}
  if(acao==='colunas'){
   const box=controles.querySelector('[data-com-colunas]');
   box.hidden=!box.hidden;
   box.innerHTML=colunas().map(([n])=>`<label><input type="checkbox" data-coluna="${n}" ${colunasOcultas.has(tela+n)?'':'checked'}>${n}</label>`).join('');
  }
 });
 host.addEventListener('input',e=>{
  if(e.target.matches('[data-com-menu-busca]')){
   const termo=normalizar(e.target.value.trim());
   for(const grupo of grupos){
    const botoes=[...grupo.querySelectorAll('button')];
    for(const b of botoes)b.hidden=!normalizar(b.textContent).includes(termo);
    grupo.hidden=botoes.every(b=>b.hidden);
    grupo.open=!grupo.hidden && (!!termo || gruposFixados.has(grupo));
   }
   return;
  }
  if(e.target.matches('.com-filtros-principais input[type=search]')){busca=e.target.value;atualizarLista();}
 });
 host.addEventListener('change',e=>{
  const t=e.target;
  if(t.matches('[data-vendedor]'))vendedor=t.value;
  else if(t.matches('[data-estagio]'))estagio=t.value;
  else if(t.dataset.periodo==='inicio')inicio=t.value;
  else if(t.dataset.periodo==='fim')fim=t.value;
  else if(t.dataset.coluna){if(t.checked)colunasOcultas.delete(tela+t.dataset.coluna);else colunasOcultas.add(tela+t.dataset.coluna);}
  else return;
  atualizarLista();
 });
 desenhar();
 try {
  if(teste?.comercial)rows=teste.comercial;
  else {
   for(let offset=0;;offset+=250){
    const {data,error}=await client.from(tabela).select('tipo,codigo,dados').order('tipo').order('codigo',{ascending:false}).range(offset,offset+249);
    if(error)throw Error();
    rows.push(...data);
    if(data.length<250)break;
   }
   if(teste)teste.comercial=rows;
  }
 }catch{falha=true;}
 carregando=false;
 if(current())desenhar();
}
