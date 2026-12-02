import {securityPlans, securityExtras, minimumQuantity} from './catalogo-security.js?v=20261202';

const dinheiro = new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
const reais = centavos => dinheiro.format(centavos / 100);
const descricoes = {avulso:'Security sem contratar internet',combo:'Internet + Security',portaria:'Portaria Virtual'};
const selecionarOpcao = ([nome,mensal,,setup]) => new Option(nome+' — '+reais(mensal)+'/mês · Setup '+reais(setup),nome);

export function montarOrcamentoSecurity(modulo) {
 const secao = modulo?.querySelector('section');
 if (!secao || secao.querySelector('[data-security-abrir]')) return;
 const topo = document.createElement('div');
 topo.className = 'actions';
 const botao = document.createElement('button');
 botao.type='button';
 botao.textContent='Montar orçamento Security';
 botao.dataset.securityAbrir='';
 botao.setAttribute('aria-expanded','false');
 botao.setAttribute('aria-controls','itop-orcamento-security');
 topo.append(botao);
 secao.querySelector('h2')?.after(topo);
 const form = document.createElement('form');
 form.id='itop-orcamento-security';
 form.hidden=true;
 form.innerHTML=`
  <style>
   #itop-orcamento-security:not([hidden]) {display:grid;gap:10px;margin:10px 0 18px;padding:14px;border:1px solid #d27a2f;border-radius:12px}
   #itop-orcamento-security h3,#itop-orcamento-security p {margin:0}
   #itop-orcamento-security .security-grade {display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,195px),1fr));gap:8px}
   #itop-orcamento-security label {display:grid;gap:4px;min-width:0}
   #itop-orcamento-security :is(select,input,textarea) {box-sizing:border-box;max-width:100%;min-width:0}
   #itop-orcamento-security .security-linha {display:grid;grid-template-columns:minmax(0,1fr) 95px auto;gap:8px;align-items:end;margin-bottom:8px}
   #itop-orcamento-security .security-linha p {grid-column:1/-1}
   #itop-orcamento-security .security-totais {display:flex;flex-wrap:wrap;gap:8px 20px;padding:8px;background:#f1f5fc;border-radius:8px}
   @media(max-width:480px){#itop-orcamento-security .security-linha {grid-template-columns:minmax(0,1fr) 80px}
   #itop-orcamento-security .security-linha label:first-child {grid-column:1/-1}}
  </style>
  <h3>Orçamento Security</h3>
  <div class="security-grade">
   <label>Nome completo<input name="cliente_nome" required maxlength="160"></label>
   <label>Cidade<input name="cliente_cidade" required maxlength="120"></label>
   <label>WhatsApp<input name="cliente_whatsapp" type="tel" required maxlength="20"></label>
   <label>Operador<input name="consultor_nome" required maxlength="120"></label>
  </div>
  <label>Modalidade<select name="modalidade">
   <option value="avulso">Sem contratar internet · para quem já tem internet</option>
   <option value="combo">Com internet · combo com fibra ITOP</option>
   <option value="portaria">Portaria Virtual · contratação separada</option>
  </select></label>
  <div data-planos-security></div>
  <div class="actions"><button type="button" data-adicionar-security>Adicionar serviço</button></div>
  <div class="security-totais" aria-live="polite"><strong data-mensal-security></strong><strong data-setup-security></strong></div>
  <label>Observações<textarea name="observacoes" rows="2" maxlength="1600"></textarea></label>
  <div class="actions"><button type="submit">Baixar PDF do orçamento</button></div>
  <p role="status"></p>`;
 topo.after(form);
 const buscar=s=>form.querySelector(s);
 const modalidade=form.elements.modalidade;
 const linhas=buscar('[data-planos-security]');
 const adicionar=buscar('[data-adicionar-security]');
 const mensagem=buscar('[role=status]');
 const emitir=buscar('[type=submit]');

 function lerItens() {
  const modo=modalidade.value;
  const grupos=Object.entries(securityPlans(modo));
  const catalogo=new Map(grupos.flatMap(([categoria,planos])=>planos.map(plano=>[plano[0],{plano,categoria}])));
  const combo=linhas.querySelector('select')?.value || '';
  for(const extra of modo==='combo'?securityExtras(combo):[])catalogo.set(extra[0],{plano:extra,categoria:'Câmera adicional'});
  const selecionados=[...linhas.children].flatMap(linha=>{
   const escolha=linha.querySelector('select');
   const campo=linha.querySelector('input');
   const aviso=linha.querySelector('p');
   const encontrado=catalogo.get(escolha.value);
   const minimo=minimumQuantity(escolha.value);
   campo.min=String(minimo);
   if(!encontrado){aviso.textContent='';return [];}
   const {plano:[name,mensal,,setup],categoria}=encontrado;
   const q=Number(campo.value);
   aviso.textContent=reais(mensal*q)+'/mês · Setup por unidade: '+reais(setup)+
    (q>1?' · Setup total: '+reais(setup*q):'');
   return [{name,category:modo==='combo' && categoria!=='Câmera adicional'?'Internet + Security':categoria,
    q,price:mensal/100,setup_cents:setup}];
  });
  buscar('[data-mensal-security]').textContent='Mensalidade total: '+reais(selecionados.reduce((n,p)=>n+Math.round(p.price*100)*p.q,0));
  buscar('[data-setup-security]').textContent='Setup total (pagamento único): '+reais(selecionados.reduce((n,p)=>n+p.setup_cents*p.q,0));
  return selecionados;
 }

 function criarLinha(grupos, fixa=false, adicional=false) {
  const linha=document.createElement('div');
  linha.className='security-linha';
  if(adicional)linha.dataset.extraSecurity='';
  linha.innerHTML='<label>'+(adicional?'Câmera adicional':'Plano')+'<select '+(adicional?'':'required')+'></select></label>'+
   '<label>Quantidade<input type="number" min="1" max="99" step="1" value="1" required '+(fixa?'readonly':'')+'></label>'+
   (modalidade.value==='avulso'?'<button type="button" data-remover-security>Remover</button>':'<span></span>')+'<p class="hint"></p>';
  const select=linha.querySelector('select');
  select.add(new Option(adicional?'Sem câmera adicional':'Selecione um plano',''));
  for(const [categoria,planos] of Object.entries(grupos)){
   const grupo=document.createElement('optgroup');
   grupo.label=categoria;
   grupo.append(...planos.map(selecionarOpcao));
   select.append(grupo);
  }
  linha.querySelector('[data-remover-security]')?.addEventListener('click',()=>{
   linha.remove();
   if(!linhas.children.length)criarLinha(securityPlans('avulso'));
   lerItens();
  });
  if(fixa && modalidade.value==='combo')select.addEventListener('change',()=>{
   linhas.querySelector('[data-extra-security]')?.remove();
   const extras=securityExtras(select.value);
   if(extras.length)criarLinha({'Câmeras adicionais':extras},false,true);
  });
  linhas.append(linha);
 }

 function montarPlanos(){
  linhas.replaceChildren();
  adicionar.hidden=modalidade.value!=='avulso';
  criarLinha(securityPlans(modalidade.value),modalidade.value==='combo');
  lerItens();
  mensagem.textContent='';
 }
 modalidade.addEventListener('change',montarPlanos);
 adicionar.addEventListener('click',()=>{
  criarLinha(securityPlans('avulso'));
  linhas.lastElementChild.querySelector('select').focus();
 });
 linhas.addEventListener('input',lerItens);
 linhas.addEventListener('change',event=>{
  if(event.target.matches('select')){
   const campo=event.target.closest('.security-linha').querySelector('input');
   const minimo=minimumQuantity(event.target.value);
   if(Number(campo.value)<minimo)campo.value=String(minimo);
  }
  lerItens();
 });
 botao.addEventListener('click',()=>{
  form.hidden=!form.hidden;
  botao.setAttribute('aria-expanded',String(!form.hidden));
  if(!form.hidden){
   const nome=window.itopAuthorizedProfile?.nome;
   if(nome && !form.elements.consultor_nome.value)form.elements.consultor_nome.value=nome;
   form.elements.cliente_nome.focus();
  }
 });
 montarPlanos();

 form.addEventListener('submit',async event=>{
  event.preventDefault();
  if(emitir.disabled || !form.reportValidity())return;
  const campos=Object.fromEntries(['cliente_nome','cliente_cidade','cliente_whatsapp','consultor_nome','observacoes']
   .map(key=>[key,form.elements[key].value.trim()]));
  if(Object.values(campos).slice(0,4).some(value=>!value) || campos.cliente_whatsapp.replace(/\D/g,'').length<10){
   mensagem.textContent='Confira os dados obrigatórios e o WhatsApp com DDD.';return;
  }
  const produtos=lerItens();
  if(!produtos.length){mensagem.textContent='Selecione um plano.';return;}
  if(new Set(produtos.map(p=>p.name)).size!==produtos.length){
   mensagem.textContent='Use uma única linha por plano e ajuste a quantidade.';return;
  }
  emitir.disabled=true;
  const modo=modalidade.value;
  try{
   await import('./orcamento-pdf.js?v=20261202-setup-security');
   const data=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Sao_Paulo'}).format(new Date());
   const condicao=modo==='portaria'?'Portaria Virtual tem contratação separada. A visita técnica define o projeto e o orçamento final.':'';
   const draft={...campos,produtos,modalidade_security:descricoes[modo],emissao_data:data,
    valor_mensal:produtos.reduce((sum,p)=>sum+Math.round(p.price*100)*p.q,0)/100,
    observacoes:[campos.observacoes,condicao].filter(Boolean).join('\n')};
   const pdf=window.ITOPBudgetPDF.create(draft,null,{}, {security:true});
   await pdf.doc.save(pdf.name,{returnPromise:true});
   mensagem.textContent='PDF gerado.';
  }catch(error){mensagem.textContent='Não foi possível gerar o PDF. '+error.message;}
  finally{emitir.disabled=false;}
 });
}
