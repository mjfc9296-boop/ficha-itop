const tabela = 'inova_testes_entregas';
const bucket = 'inova-testes-entregas';
const extensoes = {'application/pdf':'pdf','image/jpeg':'jpg','image/png':'png','image/webp':'webp','image/heic':'heic','image/heif':'heif'};
const grupos = {envio:'Comprovante de envio',entrega:'Comprovante de entrega',fotos:'Fotos da carga',outros:'Nota fiscal'};
const esc = valor => String(valor ?? '').replace(/[&<>"']/g, ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const dataBR = data => data?.split('-').reverse().join('/') || '—';
function formatarDocumento(valor){
 const n=String(valor || '').replace(/\D/g,'').slice(0,14);
 const grupos=n.length<=11?[3,3,3,2]:[2,3,3,4,2];
 const sinais=n.length<=11?['','.','.','-']:['','.','.','/','-'];
 let pos=0;
 return grupos.map((tam,i)=>{
  const parte=n.slice(pos,pos+tam);pos+=tam;
  return parte?sinais[i]+parte:'';
 }).join('');
}
const botao = (texto, attrs='')=>'<button class="inova-controle" type="button" '+attrs+'>'+texto+'</button>';
const lixeira = '<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5m4-5v5"/></svg>';
const ehMaterial = descricao => /^(?:blocos?|espa[cç]ador(?:es)?)\b/i.test(descricao.trim());
const imagens = Object.keys(extensoes).filter(tipo=>tipo.startsWith('image/')).join(',');
const unidades = new Intl.NumberFormat('pt-BR');
const espacadorPorBloco = {'01':'05','02':'06','03':'07','04':'08'};
const ehBloco = item => Object.hasOwn(espacadorPorBloco,item.codigo) || /^blocos?\b/i.test(item.descricao.trim());
const fretes = {proprio:'Próprio',fretebras:'Fretebras',outros:'Outros'};
const moeda = new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
const comprovanteDescarga = 'Comprovante de pagamento da descarga';
const recibosMotorista={frete:'Comprovante de pagamento do frete',carga:'Comprovante de pagamento da carga',descarga:comprovanteDescarga};
const tipoFrete = dados => dados.tipo_frete || (dados.fretebras?'fretebras':'proprio');
const nomesRemessa = ['Primeira remessa','Segunda remessa','Terceira remessa'];
const nomeRemessa = i => nomesRemessa[i] || (i+1)+'ª remessa';
const novaRemessa = () => ({tipo:'parcial',data_entrega:'',quantidades:{}});
const estilos = `
#inova-blocos .inova-entrega {font-size:13px;display:grid;gap:12px}
#inova-blocos .inova-entrega h2 {margin:0}
#inova-blocos .inova-entrega .entrega-titulo {padding:8px 11px;border-radius:8px;background:var(--inova-fundo-selecionado,#6d3ae0);color:#fff;font-size:15px}
#inova-blocos .inova-entrega .entrega-barra {display:flex;gap:8px;align-items:center;flex-wrap:wrap}
#inova-blocos .inova-entrega button.inova-controle {font-size:12px!important;min-height:32px;padding:4px 9px!important}
#inova-blocos .inova-entrega form {display:grid;gap:10px}
#inova-blocos .inova-entrega fieldset {border:1px solid #c7dfe0;border-radius:10px;margin:0;padding:10px;min-width:0}
#inova-blocos .inova-entrega fieldset legend {font-size:14px;padding-inline:5px}
#inova-blocos .inova-entrega .entrega-grade {display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,210px),1fr));gap:8px}
#inova-blocos .inova-entrega [data-propostas] .entrega-grade {grid-template-columns:minmax(180px,1fr) repeat(3,155px) 38px;align-items:end;margin-bottom:8px}
#inova-blocos .inova-entrega button[data-remover-proposta] {font-size:20px!important;text-align:center!important;justify-content:center}
#inova-blocos .inova-entrega .entrega-lista :is(th,td){border:1px solid #7474c1!important;text-align:center!important;vertical-align:middle!important;padding:8px!important}
#inova-blocos .inova-entrega .entrega-lista th{background:#e5e5fa!important;color:#28285f!important;border-bottom-width:2px!important}
#inova-blocos .entrega-lista .entrega-barra{display:grid;grid-template-columns:42px 54px 36px 98px;align-items:center;justify-content:center;gap:8px;min-width:254px}
#inova-blocos .entrega-lista .entrega-barra button.inova-controle{display:flex;justify-content:center;align-items:center;width:100%;padding-inline:2px!important}
#inova-blocos .entrega-situacao{display:inline-flex;align-items:center;gap:6px;white-space:nowrap}
#inova-blocos .entrega-situacao i{width:14px;height:14px;border-radius:50%;border:1px solid #0003}
#inova-blocos .inova-entrega [data-propostas] label{align-content:end}
@media(max-width:1020px){
 #inova-blocos .inova-entrega [data-propostas] .entrega-grade {grid-template-columns:minmax(0,1fr) 38px}
 #inova-blocos .inova-entrega [data-propostas] label {grid-column:1}
 #inova-blocos .inova-entrega [data-remover-proposta] {grid-column:2;grid-row:1}
}
#inova-blocos .inova-entrega label {display:grid;gap:4px;min-width:0}
#inova-blocos .inova-entrega :is(input,textarea) {width:100%;box-sizing:border-box;font-size:13px!important}
#inova-blocos .inova-entrega textarea {resize:vertical}
#inova-blocos .inova-entrega dialog {width:min(590px,calc(100% - 24px));max-height:calc(100dvh - 24px);border:1px solid #c7dfe0;border-radius:12px;padding:14px;color:#294f54;background:#fff}
#inova-blocos .inova-entrega dialog::backdrop {background:#16323388}
#inova-blocos .inova-entrega .entrega-opcoes {display:grid;gap:5px;max-height:48vh;overflow:auto;padding:2px}
#inova-blocos .inova-entrega .entrega-opcoes label {display:grid;grid-template-columns:minmax(0,1fr) minmax(65px,95px);align-items:center}
#inova-blocos .inova-entrega .entrega-tabela {overflow:auto}
#inova-blocos .inova-entrega .entrega-tabela :is(td,th) {padding:5px 7px;font-size:12px;white-space:nowrap}
#inova-blocos .inova-entrega ul {margin:6px 0;padding-left:18px;overflow-wrap:anywhere}
#inova-blocos .inova-entrega .entrega-remessas {display:flex;gap:12px;overflow-x:auto;min-width:0;align-items:stretch;padding-bottom:6px}
#inova-blocos .inova-entrega [data-remessas],#inova-blocos .inova-entrega [data-vendas]{display:contents}
#inova-blocos .inova-entrega .entrega-cartao ul{height:135px;overflow:auto}
#inova-blocos .inova-entrega [data-arquivos]{max-height:200px;overflow:auto}
#inova-blocos .inova-entrega [data-arquivos] button{max-width:100%;white-space:normal;overflow-wrap:anywhere}
#inova-blocos .inova-entrega form{grid-template-columns:minmax(0,1fr)}
#inova-blocos .inova-entrega .entrega-cartao {flex:0 0 230px;width:min(230px,100%);box-sizing:border-box}
#inova-blocos .inova-entrega .entrega-cartao [data-materiais] {width:max-content;max-width:100%;text-align:left}
#inova-blocos .inova-entrega .entrega-cartao input[type=date] {max-width:160px;min-height:30px;margin-bottom:6px}
#inova-blocos .inova-entrega .entrega-cartao li {font-size:12px}
#inova-blocos .inova-entrega .entrega-cartao ul {overflow-x:auto}
#inova-blocos .inova-entrega .entrega-cartao ul li {font-size:11px;line-height:1.4;white-space:nowrap}
#inova-blocos .inova-entrega legend button.inova-controle {min-height:24px;padding:2px 10px!important;font-size:12px!important}
#inova-blocos .inova-entrega .entrega-legenda-acoes {display:flex;align-items:center;gap:6px}
#inova-blocos .inova-entrega label[hidden] {display:none!important}
#inova-blocos .inova-entrega [data-motorista] {border-color:#c5c5eb;gap:12px}
#inova-blocos .inova-entrega [data-motorista] button.inova-controle {text-align:center}
#inova-blocos .inova-entrega [data-motorista] ul:empty {display:none}
#inova-blocos .inova-entrega [data-motorista] li {overflow-wrap:anywhere}
#inova-blocos .entrega-paineis {display:flex;flex-wrap:wrap;justify-content:center;align-items:flex-start;gap:16px 32px;min-width:0}
#inova-blocos .entrega-paineis .entrega-resumo {min-width:0;max-width:100%;overflow:auto}
#inova-blocos .inova-entrega .entrega-resumo input {width:148px;min-height:26px!important;height:26px;padding:3px 7px;text-align:center!important;margin-inline:auto;font-variant-numeric:tabular-nums}
#inova-blocos .inova-entrega .entrega-resumo [data-negociacao] td {text-align:center!important;white-space:normal}
#inova-blocos .inova-entrega .entrega-resumo [data-negociacao] thead th {text-align:center!important}
#inova-blocos .inova-entrega .entrega-resumo [data-negociacao] th {white-space:normal}
@media(max-width:520px){
 #inova-blocos .inova-entrega .entrega-resumo [data-negociacao] {width:100%!important}
 #inova-blocos .inova-entrega .entrega-resumo input {width:115px}
}
#inova-blocos .inova-entrega .entrega-resumo table {width:max-content!important;min-width:0!important;max-width:none;table-layout:auto!important;margin-inline:auto!important}
#inova-blocos .inova-entrega .entrega-resumo :is(td,th) {padding:5px 9px!important;border:1px solid #c5c5eb!important;text-align:center!important}
#inova-blocos .inova-entrega .entrega-resumo th:first-child {text-align:left!important;padding-right:12px!important}
#inova-blocos .inova-entrega .entrega-resumo td {font-variant-numeric:tabular-nums}
#inova-blocos .inova-entrega .entrega-resumo  :is(thead,tfoot) :is(td,th) {background:#7474c1!important;color:#09091d!important;-webkit-text-fill-color:#09091d!important;border-top:2px solid #c5c5eb!important;font-weight:600!important}
#inova-blocos .inova-entrega .entrega-resumo tbody tr:nth-child(odd) > * {background:#fff!important}
#inova-blocos .inova-entrega .entrega-resumo tbody tr:nth-child(even) > * {background:#f7f2fc!important}
#inova-blocos .inova-entrega .entrega-resumo tr[data-separador] > * {border-top:2px solid #c5c5eb!important}
@media(min-width:760px){
 #inova-blocos .inova-entrega dialog {position:fixed;inset:0 14px 0 auto;margin:auto 0;width:min(540px,51vw);height:fit-content}
 #inova-blocos .inova-entrega dialog::backdrop {background:#142b2c22}
}
@media(max-width:759px){
 #inova-blocos .inova-entrega dialog {position:fixed;inset:auto 0 8px;margin:0 auto;max-height:56dvh;box-sizing:border-box}
 #inova-blocos .inova-entrega .entrega-opcoes {max-height:32dvh}
}
`;

function gerarPdf(dados, indice) {
 const PDF=window.jspdf?.jsPDF;
 if(!PDF)throw Error('A ferramenta de PDF ainda não carregou.');
 const doc=new PDF();
 let y=17;
 function escrever(texto, titulo=false) {
  doc.setFont('helvetica',titulo?'bold':'normal');
  doc.setFontSize(titulo?14:10);
  for(const linha of doc.splitTextToSize(texto,180)){
   if(y>281){doc.addPage();y=17;}
   doc.text(linha,15,y);y+=6;
  }
 }
 const r=indice===undefined?null:dados.remessas[indice];
 escrever('INOVA BLOCOS | '+(r?nomeRemessa(indice):dados.relatorio?'Relatório de remessas':'Formulário de entrega'),true);
 y+=4;
 for(const [rotulo,valor] of [['Empresa',dados.empresa],['CNPJ ou CPF',formatarDocumento(dados.cpf || dados.cnpj)],['Endereço',dados.endereco],['Tipo de frete',fretes[tipoFrete(dados)]],['Data de envio',dataBR(dados.data_envio)]])escrever(rotulo+': '+(valor || '—'));
 if(dados.documentos_proposta?.length){
  for(const p of dados.documentos_proposta)escrever([p.comercial && 'Proposta comercial: '+p.comercial,p.venda && 'Proposta de venda: '+p.venda,p.nota && 'Nota fiscal: '+p.nota].filter(Boolean).join(' | '));
 }else if(dados.propostas?.length)escrever('Propostas comerciais: '+dados.propostas.join(', '));
 if(dados.frete_motorista)escrever('Motorista: '+dados.frete_motorista);
 if(tipoFrete(dados)==='outros'){
  escrever('Empresa do frete: '+(dados.frete_empresa || '—'));
 }
 if(tipoFrete(dados)==='fretebras')escrever('Número do frete: '+(dados.fretebras || '—'));
 if(r){
  escrever('Data de entrega: '+dataBR(r.data_entrega)+'   |   '+(r.entregue?'Entrega confirmada':'Entrega pendente'));
  y+=5;
  escrever('Materiais da remessa',true);
  for(const [codigo,qtd] of Object.entries(r.quantidades)){
   if(qtd>0)escrever(codigo+' - '+(dados.materiais.find(m=>m.codigo===codigo)?.descricao || 'Produto fora da venda')+'   |   '+unidades.format(qtd)+' un');
  }
  y+=5;
  escrever('Observação',true);
  escrever(r.observacao?.trim() || '—');
  if(y>253){doc.addPage();y=17;}
  y+=15;
  escrever('Recebido por _____________________________________      Data ____/____/________');
  doc.save('remessa-'+(indice+1)+'-'+(dados.empresa.replace(/[^a-z0-9-]+/gi,'-') || 'inova')+'-'+(r.data_entrega || 'pendente')+'.pdf');
  return;
 }
 if(!dados.relatorio){
 const comprovantes=dados.anexos.filter(a=>a.grupo==='descarga').map(a=>a.nome);
 if(dados.descarga_empresa || dados.descarga_responsavel || dados.descarga_valor || comprovantes.length){
  y+=4;escrever('Descarga',true);
  escrever('Empresa contratada: '+(dados.descarga_empresa || '—'));
  escrever('Responsável: '+(dados.descarga_responsavel || '—'));
  escrever('Valor pago: '+(dados.descarga_valor?moeda.format(Number(dados.descarga_valor)):'—'));
  if(comprovantes.length)escrever(comprovanteDescarga+': '+comprovantes.join(', '));
 }
 y+=4;escrever('Materiais de envio',true);
 for(const item of dados.materiais)escrever(item.codigo+' | '+item.descricao+' | '+item.quantidade+' un.');
 y+=4;escrever('Comprovantes e satisfação',true);
 escrever('Satisfação do cliente: '+(dados.satisfacao || '—'));
 for(const [grupo,rotulo] of Object.entries(grupos)){
  const nomes=dados.anexos.filter(a=>a.grupo===grupo).map(a=>a.nome);
  escrever(rotulo+': '+(nomes.join(', ') || '—'));
 }
 }
 if(dados.remessas?.length){
  y+=4;escrever('Entrega fracionada',true);
  escrever('Total de blocos vendidos: '+unidades.format(dados.materiais.filter(ehBloco).reduce((n,item)=>n+item.quantidade,0))+' un.');
  dados.remessas.forEach((remessa,i)=>{
   const itens=Object.entries(remessa.quantidades).filter(([,q])=>q>0)
    .map(([codigo,q])=>(dados.materiais.find(item=>item.codigo===codigo)?.descricao || codigo)+': '+unidades.format(q));
   if(!itens.length)return;
   if(y>252){doc.addPage();y=17;}
   y+=4;
   escrever(nomeRemessa(i)+' · '+dataBR(remessa.data_entrega)+' · '+(remessa.entregue?'Confirmada':'Pendente'),true);
   for(const item of itens)escrever(item+' un.');
   if(remessa.observacao)escrever('Observação: '+remessa.observacao);
  });
 }
 doc.save(dados.relatorio?'remessas-'+(dados.empresa || 'inova')+'.pdf':'entrega-'+dados.data_envio+'.pdf');
}

export function montarEntrega(painel,client,atual,teste) {
 const vazio=painel.querySelector('.inova-vazio');
 const tela=document.createElement('div');
 tela.className='inova-area inova-entrega';
 vazio.hidden=true;vazio.after(tela);
 const arquivos=teste?null:client.storage.from(bucket);
 let pagina=0,carga=0,apagando=false;
 const q=seletor=>tela.querySelector(seletor);
 const voltar=painel.querySelector('[data-entrega-voltar]');
 async function listar() {
  const versao=++carga;
  voltar.hidden=true;
  tela.innerHTML='<style>'+estilos+'</style><h2 class="entrega-titulo">Entregas cadastradas</h2><div class="entrega-barra">'+
   botao('Nova entrega','data-nova')+'</div><p role="status">Carregando…</p><div class="entrega-tabela"></div>';
  q('[data-nova]').onclick=()=>editar();
  try{
   const inicio=pagina*30;
   const resposta=teste?{data:(teste.entregas || []).slice(inicio,inicio+31)}:
    await client.from(tabela).select('id,criado_em,revisao,dados').order('criado_em',{ascending:false}).order('id',{ascending:false}).range(inicio,inicio+30);
   if(!atual() || versao!==carga)return;
   if(resposta.error)throw resposta.error;
   const rows=resposta.data;
   q('[role=status]').textContent=rows.length?'':'Nenhuma entrega cadastrada.';
   if(rows.length)q('.entrega-tabela').innerHTML='<table class="inova-tabela-sc entrega-lista"><thead><tr><th>Empresa</th><th>CNPJ ou CPF</th><th>Envio</th><th>Materiais</th><th>Ações</th></tr></thead><tbody>'+
    rows.slice(0,30).map(({dados:d},i)=>'<tr><td>'+esc(d.empresa || 'Sem empresa')+'</td><td>'+esc(formatarDocumento(d.cpf || d.cnpj))+'</td><td>'+esc(dataBR(d.data_envio))+
     '</td><td>'+d.materiais.length+'</td><td><div class="entrega-barra">'+
     botao('Ver','data-ver="'+i+'"')+
     botao('Editar','data-abrir="'+i+'"')+
     botao(lixeira,'data-apagar="'+i+'" aria-label="Apagar entrega" title="Apagar entrega"')+
     andamento(d).sinal+'</div></td></tr>').join('')+'</tbody></table>';
   for(const b of tela.querySelectorAll('[data-ver]'))b.onclick=()=>ver(rows[Number(b.dataset.ver)].dados);
   for(const b of tela.querySelectorAll('[data-abrir]'))b.onclick=()=>editar(rows[Number(b.dataset.abrir)]);
   for(const b of tela.querySelectorAll('[data-apagar]')){
    b.onclick=async ()=>{
     const registro=rows[Number(b.dataset.apagar)];
     if(apagando || !window.confirm('Apagar a entrega de '+registro.dados.empresa+'?'))return;
     apagando=true;
     b.disabled=true;
     const status=q('[role=status]');
     status.textContent='Apagando entrega…';
     try{
      if(teste){
       teste.entregas=teste.entregas.filter(item=>item.id!==registro.id);
      }else{
       const {data,error}=await client.from(tabela).delete().eq('id',registro.id).eq('revisao',registro.revisao).select('id');
       if(error || !data?.length)throw Error('Exclusão não confirmada');
      }
      if(atual() && versao===carga){
       if(pagina && rows.length===1)pagina--;
       void listar();
      }
     }catch{
      if(atual() && versao===carga)status.textContent='Não foi possível apagar a entrega. Atualize a lista e tente novamente.';
     }finally{
      apagando=false;
      b.disabled=false;
     }
    };
   }
   if(pagina || rows.length>30){
    const nav=document.createElement('div');nav.className='entrega-barra';
    nav.innerHTML=botao('Anterior','data-anterior'+(pagina?'':' disabled'))+botao('Próxima','data-proxima'+(rows.length>30?'':' disabled'));
    tela.append(nav);
    q('[data-anterior]').onclick=()=>{pagina--;void listar();};
    q('[data-proxima]').onclick=()=>{pagina++;void listar();};
   }
  }catch{if(atual() && versao===carga)q('[role=status]').textContent='Não foi possível carregar as entregas.';}
 }
 function andamento(d){
  const remessas=d.remessas || [];
  const itens=d.materiais.map(m=>{
   const recebido=remessas.reduce((n,r)=>n+(r.entregue===true?Number(r.quantidades?.[m.codigo] || 0):0),0);
   return {...m,recebido,restante:Math.max(0,m.quantidade-recebido)};
  });
  const blocos=itens.filter(ehBloco);
  const referencia=blocos.length?blocos:itens;
  const iniciou=referencia.some(m=>m.recebido>0);
  const fim=iniciou && referencia.every(m=>!m.restante);
  const nome=fim?'Finalizada':iniciou?'Parcial':'Pendente';
  const cor=fim?'#159456':iniciou?'#f4c400':'#d52e38';
  const sinal='<span class="entrega-situacao"><i aria-hidden="true" style="background:'+cor+'"></i>'+nome+'</span>';
  return {itens,sinal,remessas};
 }
 function ver(d){
  const {itens,sinal,remessas}=andamento(d);
  voltar.hidden=false;
  voltar.onclick=()=>void listar();
  tela.innerHTML='<style>'+estilos+'</style><h2 class="entrega-titulo">Andamento da entrega</h2>'+
   '<div class="entrega-barra"><strong>'+esc(d.empresa || 'Sem empresa')+'</strong>'+sinal+'</div>'+
   '<div>CNPJ ou CPF · '+esc(formatarDocumento(d.cpf || d.cnpj) || '—')+' · Envio · '+esc(dataBR(d.data_envio) || '—')+'</div>'+
   '<div class="entrega-tabela"><table class="inova-tabela-sc entrega-lista"><thead><tr><th>Material</th><th>Vendido</th><th>Entregue</th><th>Restante</th></tr></thead><tbody>'+
   itens.map(m=>'<tr><td>'+esc(m.codigo+' · '+m.descricao)+'</td>'+[m.quantidade,m.recebido,m.restante].map(n=>'<td>'+unidades.format(n)+'</td>').join('')+'</tr>').join('')+
   '</tbody></table></div><strong>Remessas</strong>'+
   (remessas.map((r,i)=>'<fieldset><legend>'+esc(nomeRemessa(i))+' · '+(r.entregue?'Confirmada':'Sem confirmação')+' · '+esc(dataBR(r.data_entrega) || 'Sem data')+'</legend>'+
    Object.entries(r.quantidades || {}).filter(([,n])=>n>0).map(([codigo,n])=>'<div>'+esc(itens.find(m=>String(m.codigo)===codigo)?.descricao || codigo)+' · '+unidades.format(n)+'</div>').join('')+
    '<div>'+esc(r.observacao)+'</div></fieldset>').join('') || '<p>Nenhuma remessa registrada.</p>')+
   '<small>O saldo considera apenas as remessas confirmadas.</small>';
  tela.closest('.inova-painel-rolagem')?.scrollTo(0,0);
 }
 function editar(registro) {
  carga++;
  const id=registro?.id || crypto.randomUUID();
  const d=registro?.dados || {materiais:[],anexos:[]};
  const vendas=d.vendas?.length?d.vendas.slice():[d.materiais.slice()];
  let materiais=d.materiais.slice();
  function somarVendas(){
   const itens=new Map();
   for(const item of vendas.flat()){
    if(!itens.has(item.codigo))itens.set(item.codigo,{...item,quantidade:0});
    itens.get(item.codigo).quantidade+=Number(item.quantidade);
   }
   materiais=[...itens.values()];
  }
  const remessas=d.remessas?.length?d.remessas.map(r=>({...r,legadaSemData:!r.data_entrega,quantidades:{...r.quantidades}})):[novaRemessa()];
  let gravando=false;
  const uploads=new WeakMap();
  const input=(nome,rotulo,atributos='')=>'<label>'+rotulo+'<input name="'+nome+'" value="'+esc(d[nome])+'" '+atributos+'></label>';
  voltar.hidden=false;
  voltar.onclick=()=>{if(!gravando)void listar();};
  tela.innerHTML='<style>'+estilos+'</style><h2 class="entrega-titulo">'+(registro?'Ficha de entrega':'Nova entrega')+'</h2><form>'+

   '<fieldset><legend>Dados do envio (opcionais)</legend><div class="entrega-grade">'+

   input('empresa','Nome da empresa','maxlength="160"')+'<div>'+input('cnpj','CNPJ ou CPF','maxlength="18" inputmode="numeric" autocomplete="off"')+
   (registro?botao('Salvar CPF/CNPJ','data-salvar-documento hidden'):'')+
   '<small data-aviso-documento role="status" style="display:block"></small></div>'+
   input('endereco','Endereço','maxlength="500"')+
   '<label>Tipo de frete<select name="tipo_frete">'+Object.entries(fretes).map(([id,nome])=>
    '<option value="'+id+'" '+(id===tipoFrete(d)?'selected':'')+'>'+nome+'</option>').join('')+'</select></label>'+
   '<label data-numero-frete>Número do frete<input name="fretebras" maxlength="240" value="'+esc(d.fretebras)+'"></label>'+
   input('data_envio','Data de envio','type="date"')+
   input('frete_empresa','Empresa do frete','maxlength="160"')+
   '</div></fieldset>'+
   '<fieldset><legend>Propostas comerciais (opcionais)</legend><div data-propostas></div>'+
   botao('+','data-nova-proposta aria-label="Adicionar proposta comercial"')+'</fieldset>'+
   '<div class="entrega-remessas"><div data-vendas></div>'+
    '<div data-remessas></div></div>'+
    '<fieldset data-arquivos><legend>Anexos da entrega (opcionais)</legend><ul data-anexos></ul><ul data-pendentes></ul><small>Selecione os arquivos abaixo e clique em Salvar entrega. Até 20 MB por arquivo.</small></fieldset>'+
    '<div class="entrega-barra">'+botao('Relatório de remessas em PDF','data-relatorio')+'</div>'+
   '<fieldset><legend>Resumo de venda e entrega</legend>'+
    '<div class="entrega-paineis"><div class="entrega-tabela entrega-resumo"><table class="inova-tabela-sc" data-negociacao>'+
    '<thead><tr><th colspan="2">Resumo da negociação</th></tr></thead><tbody>'+
    '<tr><th scope="row">Valor total (R$)</th><td><input aria-label="Valor total" inputmode="decimal" name="neg_total" placeholder="0,00"></td></tr>'+
    '<tr><th scope="row">Entrada (%)</th><td><input aria-label="Entrada (%)" inputmode="decimal" name="neg_percentual" placeholder="0"></td></tr>'+
    '<tr><th scope="row">Valor da entrada</th><td data-entrada></td></tr>'+
    '<tr><th scope="row">Quantidade de parcelas</th><td><input aria-label="Quantidade de parcelas" type="number" min="1" step="1" inputmode="numeric" name="neg_parcelas"></td></tr>'+
    '</tbody><tfoot><tr><th scope="row">Valor das parcelas</th><td aria-live="polite" data-prestacao></td></tr></tfoot></table></div>'+
    '<div class="entrega-tabela entrega-resumo" tabindex="0" aria-label="Resumo de venda e entrega"><table class="inova-tabela-sc">'+
    '<thead><tr data-cabecalho-resumo></tr></thead>'+
    '<tbody data-resumo></tbody><tfoot><tr data-total-blocos></tr></tfoot></table></div></div><p data-aviso-remessa role="status"></p></fieldset>'+
   '<fieldset data-motorista><legend>Resumo motorista contratado</legend><div class="entrega-grade">'+
   input('frete_motorista','Nome do motorista','maxlength="160"')+
   input('tipo_caminhao','Tipo de caminhão','maxlength="100"')+
   input('placa','Placa','maxlength="10"')+
   input('valor_frete','Valor do frete (R$)','type="number" min="0" step="0.01" inputmode="decimal"')+
   '</div><div class="entrega-grade">'+
   [['pix_frete','Pix do frete'],['pix_carga','Pix da carga'],['pix_descarga','Pix da descarga']].map(([nome,rotulo])=>
    '<label>'+rotulo+'<textarea rows="1" name="'+nome+'" autocomplete="off" spellcheck="false" style="text-transform:none!important">'+esc(d[nome])+'</textarea></label>').join('')+
   '</div><div class="entrega-grade">'+
   Object.keys(recibosMotorista).map(grupo=>botao('Anexar comprovante '+(grupo==='frete'?'do ':'da ')+grupo,'data-recibo="'+grupo+'"')+
    '<input hidden type="file" name="'+grupo+'" accept="application/pdf,'+imagens+'">').join('')+
   '</div><small>PDF ou imagem de até 20 MB por arquivo. Clique em Salvar entrega para concluir.</small>'+
   '<ul data-recibos-salvos></ul><ul data-recibos-pendentes></ul></fieldset>'+
   '<fieldset><legend>Descarga</legend><div class="entrega-grade">'+
   input('descarga_empresa','Empresa contratada','maxlength="160"')+
   input('descarga_responsavel','Responsável','maxlength="160"')+
   input('descarga_valor','Valor pago (R$)','type="number" min="0" step="0.01" inputmode="decimal"')+

   '</div>'+
   '<label>Observações da descarga (WhatsApp)<textarea name="descarga_observacoes" rows="4">'+esc(d.descarga_observacoes)+'</textarea></label></fieldset>'+
   '<fieldset><legend>Comprovantes, nota fiscal, satisfação e fotos (opcionais)</legend><div class="entrega-grade">'+
   Object.entries(grupos).map(([grupo,rotulo])=>'<label>'+rotulo+'<input type="file" name="'+grupo+'" accept="'+
    (grupo==='fotos'?imagens:'application/pdf,'+imagens)+'" '+(['fotos','outros'].includes(grupo)?'multiple':'')+'></label>').join('')+
   '</div><label>Satisfação do cliente<textarea name="satisfacao" maxlength="1500" rows="3">'+esc(d.satisfacao)+'</textarea></label></fieldset>'+
   '<div class="entrega-barra"><button class="inova-controle" type="submit">Salvar entrega</button>'+botao('Gerar PDF','data-pdf')+'</div><p role="status"></p></form>'+
   '<dialog aria-label="Materiais de envio"><h2>Materiais de envio</h2><p role="status" data-catalogo-status></p>'+
   '<div class="entrega-opcoes"></div><div class="entrega-barra">'+botao('Cancelar','data-fechar')+botao('Aplicar quantidades','data-aplicar')+'</div></dialog>'+
   '<dialog data-pedido aria-labelledby="entrega-pedido-titulo"><h2 id="entrega-pedido-titulo">Pedido total</h2>'+
   '<div class="entrega-tabela" data-itens-pedido></div>'+botao('Fechar','data-fechar-pedido')+'</dialog>';
  const form=q('form'), campos=form.elements, mensagem=form.querySelector(':scope > [role=status]');
  const total=campos.neg_total,percentual=campos.neg_percentual,parcelas=campos.neg_parcelas;
  const moeda=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
  const reais=centavos=>moeda.format(centavos/100);
  const anterior=d.negociacao || {};
  if(anterior.centavos!=null)total.value=reais(anterior.centavos);
  percentual.value=anterior.percentual ?? '';
  parcelas.value=anterior.parcelas ?? '';
  function calcularNegociacao(){
   const texto=total.value.trim().replace(/^R\$\s*/i,'');
   const taxa=percentual.value.trim().replace(/\s*%$/,'');
   const valor=texto.replace(/\.(?=\d{3}(?:\.|,|$))/g,'').replace(',','.');
   const pontos=Math.round(Number(taxa.replace(',','.'))*100);
   const centavos=Math.round(Number(valor)*100);
   const n=parcelas.valueAsNumber;
   total.setCustomValidity(!total.value.trim() || (/^(?:\d{1,3}(?:\.\d{3})+|\d+)(?:[.,]\d{1,2})?$/.test(texto) && Number.isSafeInteger(centavos))?'':'Informe um valor como 1.500,00.');
   percentual.setCustomValidity(!percentual.value.trim() || (/^\d+(?:[.,]\d{1,2})?$/.test(taxa) && pontos<=10000)?'':'Informe uma entrada de 0 a 100%.');
   const ok=texto && total.validity.valid && percentual.validity.valid;
   const entrada=ok?Number((BigInt(centavos)*BigInt(pontos)+5000n)/10000n):0;
   q('[data-entrada]').textContent=ok?reais(entrada):'—';
   let resultado='—',detalhe='';
   if(ok && entrada===centavos)resultado=reais(0);
   else if(ok && parcelas.validity.valid && Number.isSafeInteger(n) && n>0){
    const saldo=centavos-entrada,parcela=Math.round(saldo/n);
    resultado=n+(n===1?' parcela de ':' parcelas de ')+reais(parcela);
    if(parcela*n!==saldo)detalhe='Valor arredondado. Saldo exato de '+reais(saldo)+'.';
   }
   q('[data-prestacao]').textContent=resultado;
   q('[data-prestacao]').title=detalhe;
   return {centavos:ok?centavos:null,percentual:taxa,parcelas:parcelas.value};
  }
  q('[data-negociacao]').addEventListener('input',calcularNegociacao);
  total.onblur=()=>{
   const {centavos}=calcularNegociacao();
   if(centavos!=null)total.value=reais(centavos);
  };
  calcularNegociacao();
  const propostas=q('[data-propostas]');
  function adicionarProposta(item={}){
   const linha=document.createElement('div');
   linha.className='entrega-grade';
   for(const [nome,titulo] of Object.entries({link:'Link da tarefa',comercial:'Proposta comercial',venda:'Proposta de venda',nota:'Número da nota fiscal'})){
    const label=document.createElement('label'),campo=document.createElement('input');
    label.textContent=titulo;
    if(nome==='link'){
     campo.type='url';campo.name='numero_tarefa';campo.spellcheck=false;
     campo.style.setProperty('text-transform','none','important');
    }else{campo.name='proposta_'+nome;campo.maxLength=10;}
    campo.value=item[nome] || '';
    label.append(campo);linha.append(label);
   }
   linha.insertAdjacentHTML('beforeend',botao('−','data-remover-proposta aria-label="Remover proposta comercial" title="Remover proposta comercial"'));
   linha.querySelector('[data-remover-proposta]').onclick=()=>{
    if([...linha.querySelectorAll('input')].some(c=>c.value.trim()) &&
       !confirm('Remover esta proposta e os dados de venda e nota fiscal desta linha?'))return;
    const vizinha=linha.nextElementSibling || linha.previousElementSibling;
    linha.remove();
    (vizinha?.querySelector('input') || q('[data-nova-proposta]')).focus();
   };
   propostas.append(linha);
   return linha.querySelector('input');
  }
  const anteriores=d.documentos_proposta?.length?d.documentos_proposta:(d.propostas || []).map(comercial=>({comercial}));
  (anteriores.length?anteriores:[{}]).forEach((item,i)=>adicionarProposta({...item,link:item.link ?? (i?'':d.numero_tarefa)}));
  q('[data-nova-proposta]').onclick=()=>adicionarProposta().focus();
  const atualizarFrete=()=>{
   const externo=campos.tipo_frete.value==='fretebras';
   q('[data-numero-frete]').hidden=!externo;
   const outros=campos.tipo_frete.value==='outros';
   for(const campo of [campos.frete_empresa]){
    campo.closest('label').hidden=!outros;
    campo.disabled=!outros;
   }
  };
  campos.tipo_frete.addEventListener('change',atualizarFrete);
  atualizarFrete();
  campos.cnpj.value=formatarDocumento(d.cpf || d.cnpj);
  const avisoDoc=q('[data-aviso-documento]'),salvarDoc=q('[data-salvar-documento]');
  const digitosDoc=()=>campos.cnpj.value.replace(/\D/g,'');
  function documento(){
   const valor=digitosDoc();
   if(valor && ![11,14].includes(valor.length))throw Error('Informe 11 dígitos para CPF ou 14 para CNPJ.');
   return valor.length===11?{cpf:valor,cnpj:''}:{cnpj:valor};
  }
  if(salvarDoc)salvarDoc.onclick=async()=>{
   if(gravando)return;
   let doc;
   try{doc=documento();}catch(e){avisoDoc.textContent=e.message;campos.cnpj.focus();return;}
   if(!digitosDoc() && !confirm('Remover o documento salvo nesta entrega?'))return;
   const dados={...registro.dados,...doc};
   if(!doc.cpf)delete dados.cpf;
   const revisao=registro.revisao+1;
   gravando=true;campos.cnpj.readOnly=true;voltar.disabled=salvarDoc.disabled=true;
   const enviar=form.querySelector('[type=submit]');
   enviar.disabled=true;
   avisoDoc.textContent='Salvando documento…';
   try{
    if(!teste){
     const {data,error}=await client.from(tabela).update({dados,revisao}).eq('id',id)
      .eq('revisao',registro.revisao).select('revisao,dados').maybeSingle();
     if(error)throw Error('Falha ao salvar o documento. Confira sua conexão e permissão.');
     if(!data)throw Error('Ficha alterada ou indisponível. Reabra a entrega e tente novamente.');
     if(data.revisao!==revisao || (data.dados.cpf || '')!==(doc.cpf || '') || data.dados.cnpj!==doc.cnpj)
      throw Error('O banco não confirmou o documento. Reabra a ficha para conferir.');
    }
    Object.assign(registro,{dados,revisao});
    salvarDoc.hidden=true;
    avisoDoc.textContent='Documento salvo. Para outras mudanças, use Salvar entrega.';
   }catch(e){avisoDoc.textContent=e.message;}
   finally{gravando=false;campos.cnpj.readOnly=false;voltar.disabled=salvarDoc.disabled=enviar.disabled=false;}
  };
  campos.cnpj.oninput=()=>{
   avisoDoc.textContent='';
   if(salvarDoc)salvarDoc.hidden=digitosDoc()===(registro.dados.cpf || registro.dados.cnpj || '');
   const campo=campos.cnpj;
   const antes=campo.value.slice(0,campo.selectionStart).replace(/\D/g,'').length;
   campo.value=formatarDocumento(campo.value);
   let pos=0,n=0;
   while(pos<campo.value.length && n<antes)if(/\d/.test(campo.value[pos++]))n++;
   campo.setSelectionRange(pos,pos);
  };
  const dialog=q('dialog'), lista=q('.entrega-opcoes');
  const pedido=q('[data-pedido]');
  q('[data-fechar-pedido]').onclick=()=>pedido.close();
  lista.addEventListener('input',e=>{
   const bloco=e.target;
   const par=espacadorPorBloco[bloco.dataset.codigo];
   if(!par)return;
   const espacador=lista.querySelector('[data-codigo="'+par+'"]');
   const quantidade=Number(bloco.value);
   bloco.setCustomValidity(!espacador && quantidade>0?'Inclua o espaçador correspondente na venda antes de preencher a remessa.':'');
   if(espacador && Number.isInteger(quantidade) && quantidade>=0)
    espacador.value=String(quantidade*4);
  });
  const corpoRemessas=q('[data-remessas]');
  function limiteRemessa(codigo,i){
   return (materiais.find(m=>m.codigo===codigo)?.quantidade || 0) -
    remessas.reduce((n,r,j)=>i===j?n:n+Number(r.quantidades[codigo] || 0),0);
  }
  function mostrarResumo(){
   q('[data-cabecalho-resumo]').innerHTML=['Produto','Venda total',...remessas.map((_,i)=>(i+1)+'ª remessa'),'Restam']
    .map(nome=>'<th scope="col">'+nome+'</th>').join('');
   const somas=new Map();
   for(const item of materiais)somas.set(item.codigo,{...item,enviado:0});
   for(const r of remessas)for(const [codigo,qtd] of Object.entries(r.quantidades)){
    if(!qtd)continue;
    if(!somas.has(codigo))somas.set(codigo,{codigo,descricao:codigo,quantidade:0,enviado:0});
    somas.get(codigo).enviado+=Number(qtd);
   }
   let excedeu=false;
   let eraEspacador=false;
   q('[data-resumo]').innerHTML=[...somas.values()].map((m,i)=>{
    const saldo=m.quantidade-m.enviado;
    if(saldo<0)excedeu=true;
    const atualEspacador=/^espa[cç]ador/i.test(m.descricao);
    const separador=i>0 && atualEspacador!==eraEspacador;
    eraEspacador=atualEspacador;
    return '<tr'+(separador?' data-separador':'')+'><th scope="row">'+esc(m.codigo+' · '+m.descricao)+'</th>'+
     [unidades.format(m.quantidade),...remessas.map(r=>unidades.format(r.quantidades[m.codigo] || 0)),saldo<0?'Excesso: '+unidades.format(-saldo):unidades.format(saldo)]
      .map(v=>'<td>'+v+'</td>').join('')+'</tr>';
   }).join('');
   const blocos=[...somas.values()].filter(ehBloco);
   const somar=valor=>blocos.reduce((n,m)=>n+valor(m),0);
   const totais=[somar(m=>m.quantidade),...remessas.map(r=>somar(m=>Number(r.quantidades[m.codigo] || 0))),
    somar(m=>Math.max(0,m.quantidade-m.enviado))];
   q('[data-total-blocos]').innerHTML='<th scope="row">Total de blocos</th>'+
    totais.map(v=>'<td>'+unidades.format(v)+'</td>').join('');
   const aviso=excedeu?'Há produtos com remessas acima do vendido. Ajuste as quantidades antes de salvar.':'';
   q('[data-aviso-remessa]').textContent=aviso;
   return aviso;
  }
  function desenharMateriais(){
   const listar=itens=>itens.map(i=>'<li>'+esc(i.codigo+' · '+i.descricao+' · '+i.quantidade+' un.')+'</li>').join('');
   q('[data-vendas]').innerHTML=vendas.map((itens,i)=>
    '<fieldset class="entrega-cartao"><legend><span class="entrega-legenda-acoes">'+
    botao(i?(i+1)+'ª venda':'Venda total','data-materiais="venda'+i+'"')+
    (!i?botao('+','data-mais-venda aria-label="Adicionar venda"'):botao('−','data-excluir-venda="'+i+'" aria-label="Excluir '+(i+1)+'ª venda" title="Excluir venda"'))+'</span></legend>'+
    (!i && vendas.length>1?'<small>1ª venda · Total no resumo</small>':'')+
    '<ul>'+listar(itens)+'</ul></fieldset>').join('');
   corpoRemessas.innerHTML=remessas.map((r,i)=>{
    const nome=nomeRemessa(i);
    return '<fieldset class="entrega-cartao"><legend><span class="entrega-legenda-acoes">'+botao(nome,'data-materiais="'+i+'"')+
     (i===remessas.length-1 && remessas.length<3?botao('+','data-nova-remessa aria-label="Adicionar '+nomeRemessa(i+1)+'"'):'')+
     '</span></legend>'+
     (i===0?botao('Ver','data-ver-pedido aria-label="Ver pedido total"'):'')+
     '<label>Data de entrega<input type="date" data-data-remessa="'+i+'" value="'+esc(r.data_entrega)+'"></label>'+
     '<label><input type="checkbox" data-confirmar-remessa="'+i+'"'+(r.entregue===true?' checked':'')+'> Entrega confirmada</label>'+
     (i>0?botao('Remover','data-remover="'+i+'" aria-label="Remover '+nome+'"'):'')+
     '<ul>'+listar(Object.entries(r.quantidades).filter(([,qtd])=>qtd>0).map(([codigo,quantidade])=>
      ({codigo,quantidade,descricao:materiais.find(m=>m.codigo===codigo)?.descricao || 'Produto fora da venda'})))+'</ul>'+
     '<label>Observação da remessa<textarea rows="3" data-obs-remessa="'+i+'">'+esc(r.observacao)+'</textarea></label>'+
     botao('Baixar PDF','data-pdf-remessa="'+i+'" aria-label="Baixar PDF da '+nome+'"')+'</fieldset>';
   }).join('');
   mostrarResumo();
  }
  corpoRemessas.addEventListener('input',e=>{
   if(e.target.dataset.obsRemessa!==undefined)remessas[Number(e.target.dataset.obsRemessa)].observacao=e.target.value;
   if(e.target.dataset.confirmarRemessa!==undefined)remessas[Number(e.target.dataset.confirmarRemessa)].entregue=e.target.checked;
   if(e.target.dataset.dataRemessa!==undefined)remessas[Number(e.target.dataset.dataRemessa)].data_entrega=e.target.value;
  });
  corpoRemessas.addEventListener('click',e=>{
   const controle=e.target.closest('button');
   if(controle?.hasAttribute('data-pdf-remessa')){
    const i=Number(controle.dataset.pdfRemessa);
    if(!Object.values(remessas[i].quantidades).some(q=>q>0)){
     window.alert('Selecione os materiais da '+nomeRemessa(i).toLowerCase()+' antes de baixar o PDF.');
     return;
    }
    try{gerarPdf({...cabecalho(),materiais,remessas},i);}
    catch(erro){window.alert(erro.message);}
    return;
   }
   if(controle?.hasAttribute('data-ver-pedido')){
    q('[data-itens-pedido]').innerHTML=materiais.length?
     '<table class="inova-tabela-sc"><thead><tr><th>Código</th><th>Produto</th><th>Quantidade vendida</th></tr></thead><tbody>'+
     materiais.map(m=>'<tr><td>'+esc(m.codigo)+'</td><td>'+esc(m.descricao)+'</td><td>'+unidades.format(m.quantidade)+'</td></tr>').join('')+
     '</tbody></table>':'<p>Preencha a Venda total para consultar o pedido.</p>';
    pedido.showModal();
   }
   if(controle?.hasAttribute('data-nova-remessa') && remessas.length<3){
    remessas.push(novaRemessa());desenharMateriais();
    q('[data-data-remessa="'+(remessas.length-1)+'"]').focus();
   }
   if(controle?.dataset.remover!==undefined){
    remessas.splice(Number(controle.dataset.remover),1);desenharMateriais();
   }
  });
  desenharMateriais();
  q('[data-fechar]').onclick=()=>dialog.close();
  form.addEventListener('click',event=>{
   const excluir=event.target.closest('[data-excluir-venda]');
   if(excluir){
    const indice=Number(excluir.dataset.excluirVenda);
    if(indice>0 && vendas[indice] && confirm('Excluir a '+(indice+1)+'ª venda? As remessas serão mantidas.')){
     vendas.splice(indice,1);
     somarVendas();
     desenharMateriais();
     q('[data-mais-venda]').focus();
    }
    return;
   }
   if(event.target.closest('[data-mais-venda]')){
    void selecionarMateriais('venda'+vendas.length);return;
   }
   const controle=event.target.closest('[data-materiais]');
   if(controle)void selecionarMateriais(controle.dataset.materiais);
  });
  async function selecionarMateriais(alvo){
   const venda=alvo.startsWith('venda'),indice=Number(venda?alvo.slice(5):alvo);
   const selecionados=venda?Object.fromEntries((vendas[indice] || []).map(m=>[m.codigo,m.quantidade])):remessas[indice].quantidades;
   if(!venda && !materiais.length){mensagem.textContent='Preencha Venda total antes de escolher os materiais da remessa.';return;}
   lista.replaceChildren();q('[data-aplicar]').disabled=true;
   const aviso=q('[data-catalogo-status]');aviso.textContent='Consultando estoque…';
   dialog.showModal();
   try{
    const catalogo=teste?.produtos || [];
    if(venda && !teste?.produtos){
     for(let offset=0;;offset+=200){
      const {data,error}=await client.from('inova_testes_produtos_compra').select('codigo,descricao,fisico,reservado').order('codigo').range(offset,offset+199);
      if(error)throw error;
      catalogo.push(...data);
      if(data.length<200)break;
     }
    }
    if(!atual() || !dialog.isConnected || !dialog.open)return;
    const opcoes=new Map((venda?catalogo.filter(i=>ehMaterial(i.descricao)):materiais).map(i=>[i.codigo,i]));
    for(const item of materiais)if(!opcoes.has(item.codigo))opcoes.set(item.codigo,item);
    if(!venda)for(const codigo of Object.keys(selecionados))if(!opcoes.has(codigo))opcoes.set(codigo,{codigo,descricao:'Produto fora da venda'});
    for(const item of opcoes.values()){
     const label=document.createElement('label');
     const titulo=document.createElement('span');titulo.textContent=item.codigo+' · '+item.descricao+
      (venda?(item.fisico==null?'':' · Disponível: '+unidades.format(item.fisico-item.reservado)):
       ' · Saldo para esta remessa: '+unidades.format(Math.max(0,limiteRemessa(item.codigo,indice))));
     const quantidade=document.createElement('input');quantidade.type='number';quantidade.min='0';quantidade.max='999999999';quantidade.step='1';
     if(!venda)quantidade.max=String(Math.max(0,limiteRemessa(item.codigo,indice)));
     quantidade.value=selecionados[item.codigo] ?? '';quantidade.dataset.codigo=item.codigo;
     quantidade.setAttribute('aria-label','Quantidade de '+item.descricao);
     label.append(titulo,quantidade);lista.append(label);
    }
    aviso.textContent=opcoes.size?'Informe a quantidade de cada material.':'Nenhum bloco ou espaçador cadastrado.';
    q('[data-aplicar]').disabled=!opcoes.size;
    q('[data-aplicar]').onclick=()=>{
     const quantidades=[...lista.querySelectorAll('input')];
     if(!quantidades.every(i=>i.reportValidity()))return;
     const escolhidos=quantidades.filter(i=>Number(i.value)>0).map(i=>({codigo:i.dataset.codigo,descricao:opcoes.get(i.dataset.codigo).descricao,quantidade:Number(i.value)}));
     if(venda){
      if(!escolhidos.length){
       if(!indice){aviso.textContent='Informe os materiais da primeira venda.';return;}
       vendas.splice(indice,1);
      }else vendas[indice]=escolhidos;
      somarVendas();
     }
     else {
      const remessa=remessas[indice];
      const quantidades=Object.fromEntries(escolhidos.map(i=>[i.codigo,i.quantidade]));
      if(Object.keys({...remessa.quantidades,...quantidades}).some(c=>(remessa.quantidades[c] || 0)!==(quantidades[c] || 0))){
       remessa.tipo='parcial';
       remessa.legadaSemData=false;
      }
      remessa.quantidades=quantidades;
     }
     desenharMateriais();dialog.close();
    };
   }catch{aviso.textContent='Não foi possível consultar os materiais.';}
  }
  const anexosSalvos=q('[data-anexos]'),salvos=[...(d.anexos || [])],pendentes=[];
  for(const b of form.querySelectorAll('[data-recibo]'))b.onclick=()=>campos[b.dataset.recibo].click();
  const deMotorista=a=>Object.hasOwn(recibosMotorista,a.grupo);
  function mostrarAnexos(){
   const ul=q('[data-pendentes]');
   const recibos=q('[data-recibos-pendentes]');
   recibos.replaceChildren();
   ul.replaceChildren();
   if(![...salvos,...pendentes].some(a=>!deMotorista(a)))ul.textContent='Nenhum anexo incluído.';
   for(const anexo of pendentes){
    const li=document.createElement('li'),b=document.createElement('button');
    li.textContent=(grupos[anexo.grupo] || recibosMotorista[anexo.grupo] || 'Anexo')+' · '+anexo.file.name+' (aguardando salvamento) ';
    b.type='button';b.className='inova-controle';b.textContent='Remover';
    b.onclick=()=>{pendentes.splice(pendentes.indexOf(anexo),1);mostrarAnexos();};
    li.append(b);(deMotorista(anexo)?recibos:ul).append(li);
   }
  }
  for(const campo of form.querySelectorAll('input[type=file]')){
   campo.multiple=true;campo.required=false;
   campo.onchange=()=>{
    for(let file of campo.files){
     const ext=file.name.split('.').pop().toLowerCase().replace(/^jpeg$/,'jpg');
     const tipo=Object.keys(extensoes).find(k=>extensoes[k]===ext);
     if(!file.type && tipo)file=new File([file],file.name,{type:tipo,lastModified:file.lastModified});
     if(!extensoes[file.type] || (campo.name==='fotos' && file.type==='application/pdf') || !file.size || file.size>20971520){
      window.alert(file.name+' inválido. Use imagens ou PDF de até 20 MB. Fotos aceitam apenas imagens.');continue;
     }
     pendentes.push({grupo:campo.name,file});
    }
    campo.value='';mostrarAnexos();
    (campo.closest('[data-motorista]') || q('[data-arquivos]')).scrollIntoView({block:'nearest'});
   };
  }
  mostrarAnexos();
  for(const a of salvos){
   const item=document.createElement('li');item.textContent=(recibosMotorista[a.grupo] || grupos[a.grupo] || 'Anexo')+' · ';
   const b=document.createElement('button');b.type='button';b.className='inova-controle';b.textContent='Baixar '+a.nome;
   b.onclick=async()=>{
    b.disabled=true;
    try{
     const resposta=teste?{data:teste.entregaArquivos?.get(a.caminho)}:await arquivos.download(a.caminho);
     if(resposta.error || !resposta.data)throw Error();
     const url=URL.createObjectURL(resposta.data), link=document.createElement('a');
     link.href=url;link.download=a.nome;link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
    }catch{mensagem.textContent='Não foi possível baixar o anexo.';}
    finally{b.disabled=false;}
   };
   item.append(b);
   const remover=document.createElement('button');
   remover.type='button';remover.className='inova-controle';remover.textContent='Remover da ficha';
   remover.onclick=()=>{
    if(!confirm('Retirar '+a.nome+' ao salvar a entrega?'))return;
    salvos.splice(salvos.indexOf(a),1);item.remove();mostrarAnexos();
   };
   item.append(remover);(deMotorista(a)?q('[data-recibos-salvos]'):anexosSalvos).append(item);
  }
  function cabecalho(){
   const dados=Object.fromEntries(['empresa','endereco','tipo_frete','fretebras','data_envio','satisfacao',
    'frete_motorista','tipo_caminhao','placa','valor_frete','pix_frete','pix_carga','pix_descarga','frete_empresa','descarga_empresa','descarga_responsavel','descarga_valor','descarga_observacoes'].map(k=>[k,campos[k].value.trim()]));
   if(dados.tipo_frete!=='fretebras')dados.fretebras='';
   if(dados.tipo_frete!=='outros'){
    dados.frete_empresa='';
   }
   dados.documentos_proposta=[...propostas.children].map(linha=>{
    const [link,comercial,venda,nota]=[...linha.querySelectorAll('input')].map(c=>c.value.trim());
    return {link,comercial,venda,nota};
   }).filter(p=>p.link || p.comercial || p.venda || p.nota);
   dados.numero_tarefa=dados.documentos_proposta.find(p=>p.link)?.link || '';
   dados.propostas=dados.documentos_proposta.map(p=>p.comercial).filter(Boolean);
   Object.assign(dados,documento());
   dados.negociacao=calcularNegociacao();
   return dados;
  }
  function coletar(salvando=false){
   const dados=cabecalho();

   if(!materiais.length || materiais.length>100)throw Error('Selecione de 1 a 100 materiais com quantidade.');
   const erroRemessas=mostrarResumo();
   if(erroRemessas)throw Error(erroRemessas);
   for(const [i,r] of remessas.entries()){
    const temQuantidade=Object.values(r.quantidades).some(v=>v>0);
    if(r.entregue && !temQuantidade){
     const aviso=nomeRemessa(i)+' sem quantidade. Para confirmar, clique em “'+nomeRemessa(i)+'” e informe os materiais.';
     if(!salvando)throw Error(aviso);
     if(!window.confirm(aviso+' Salvar como pendente, sem confirmar essa remessa?'))return null;
     r.entregue=false;
     q('[data-confirmar-remessa="'+i+'"]').checked=false;
    }
    if(r.entregue && !r.data_entrega)throw Error('Informe a data de entrega da '+nomeRemessa(i).toLowerCase()+'.');
    if(temQuantidade && !r.data_entrega && !r.legadaSemData)
     throw Error('Informe a data de entrega da '+nomeRemessa(i).toLowerCase()+'.');
   }
   const arquivosNovos=pendentes.slice();
   if(arquivosNovos.some(({file,grupo})=>!extensoes[file.type] || (grupo==='fotos' && file.type==='application/pdf') || file.size>20*1024*1024 || !file.size))
    throw Error('Anexe PDFs ou imagens válidas com até 20 MB cada. Fotos aceitam somente imagens.');
   return {dados:{...dados,vendas,materiais,anexos:salvos.slice(),
    remessas:remessas.slice(0,remessas.findLastIndex(r=>r.observacao?.trim() || r.data_entrega || Object.values(r.quantidades).some(v=>v>0))+1)
     .map(r=>({tipo:r.tipo,observacao:r.observacao || '',data_entrega:r.data_entrega || '',entregue:r.entregue===true,quantidades:{...r.quantidades}}))},arquivosNovos};
  }
  q('[data-relatorio]').onclick=()=>{
   if(!remessas.some(r=>Object.values(r.quantidades).some(n=>n>0)))return window.alert('Nenhuma remessa com materiais.');
   try{gerarPdf({...cabecalho(),materiais,remessas,anexos:salvos,relatorio:true});}
   catch(erro){window.alert(erro.message);}
  };
  q('[data-pdf]').onclick=()=>{
   if(gravando || !form.reportValidity())return;
   try{
    const {dados,arquivosNovos}=coletar();
    dados.anexos.push(...arquivosNovos.map(({grupo,file})=>({grupo,nome:file.name})));
    gerarPdf(dados);
   }catch(error){mensagem.textContent=error.message;}
  };
  form.addEventListener('submit',async event=>{
   event.preventDefault();
   if(gravando)return;
   const botoes=[...form.querySelectorAll('button,input[type=file]')];
   try{
    const resultado=coletar(true);
    if(!resultado)return;
    const {dados,arquivosNovos}=resultado;
    gravando=true;voltar.disabled=true;botoes.forEach(b=>b.disabled=true);
    mensagem.textContent='Salvando entrega…';
    for(const {grupo,file} of arquivosNovos){
     let anexo=uploads.get(file);
     if(!anexo){
      anexo={grupo,nome:file.name,caminho:id+'/'+crypto.randomUUID()+'.'+extensoes[file.type]};
      uploads.set(file,anexo);
     }
     if(!anexo.enviado){
      if(teste){teste.entregaArquivos ??= new Map();teste.entregaArquivos.set(anexo.caminho,file);}
      else{
       const {error}=await arquivos.upload(anexo.caminho,file,{contentType:file.type,upsert:false});
       if(error){uploads.delete(file);throw Error('Falha ao salvar '+file.name+' · '+error.message);}
      }
      anexo.enviado=true;
     }
     const {enviado,...salvo}=anexo;
     dados.anexos.push(salvo);
    }
    const revisao=registro?registro.revisao+1:0;
    if(teste){
     teste.entregas ??= [];
     if(registro)Object.assign(registro,{dados,revisao});
     else teste.entregas.unshift({id,dados,revisao,criado_em:new Date().toISOString()});
    }else{
     const consulta=registro?client.from(tabela).update({dados,revisao}).eq('id',id).eq('revisao',registro.revisao):
      client.from(tabela).insert({id,dados});
     const {data,error}=await consulta.select('id,dados');
     if(data?.length && (data[0].dados.cnpj!==dados.cnpj || (data[0].dados.cpf || '')!==(dados.cpf || '')))
      throw Error('O banco não confirmou o documento. Reabra a entrega para conferir.');
     if(error || !data?.length)throw Error('Não foi possível confirmar o salvamento. Confira a lista antes de enviar novamente.');
    }
    if(atual()){pagina=0;void listar();}
   }catch(error){mensagem.textContent=error.message;}
   finally{gravando=false;voltar.disabled=false;botoes.forEach(b=>b.disabled=false);}
  });
 }
 void listar();
}
