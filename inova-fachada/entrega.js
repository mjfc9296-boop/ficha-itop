const tabela = 'inova_testes_entregas';
const bucket = 'inova-testes-entregas';
const extensoes = {'application/pdf':'pdf','image/jpeg':'jpg','image/png':'png','image/webp':'webp','image/heic':'heic','image/heif':'heif'};
const grupos = {envio:'Comprovante de envio',entrega:'Comprovante de entrega',fotos:'Fotos da carga',outros:'Outros anexos'};
const esc = valor => String(valor ?? '').replace(/[&<>"']/g, ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const dataBR = data => data?.split('-').reverse().join('/') || '—';
const formatarCnpj = valor => (valor || '').replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, '$1.$2.$3/$4-$5');
const botao = (texto, attrs='')=>'<button class="inova-controle" type="button" '+attrs+'>'+texto+'</button>';
const ehMaterial = descricao => /^(?:blocos?|espa[cç]ador(?:es)?)\b/i.test(descricao.trim());
const imagens = Object.keys(extensoes).filter(tipo=>tipo.startsWith('image/')).join(',');
const itensRemessa = [
 ['01','Blocos 10'],['02','Blocos 13'],['03','Blocos 15'],['04','Blocos 20'],
 ['05','Espaçadores 10'],['06','Espaçadores 13'],['07','Espaçadores 15'],['08','Espaçadores 20']
];
const unidades = new Intl.NumberFormat('pt-BR');
const novaRemessa = () => ({tipo:'parcial',quantidades:{}});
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
#inova-blocos .inova-entrega .entrega-remessas table {min-width:940px;width:100%}
#inova-blocos .inova-entrega .entrega-remessas :is(select,input) {width:100%;min-width:64px;font-size:12px!important}
#inova-blocos .inova-entrega .entrega-remessas select {min-width:78px}
#inova-blocos .inova-entrega .entrega-remessas input {text-align:center;min-height:30px}
`;

function gerarPdf(dados) {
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
 escrever('INOVA BLOCOS | Formulário de entrega',true);
 y+=4;
 for(const [rotulo,valor] of [['Empresa',dados.empresa],['CNPJ',formatarCnpj(dados.cnpj)],['Endereço',dados.endereco],['Fretebras',dados.fretebras],['Data de envio',dataBR(dados.data_envio)]])escrever(rotulo+': '+(valor || '—'));
 y+=4;escrever('Materiais de envio',true);
 for(const item of dados.materiais)escrever(item.codigo+' | '+item.descricao+' | '+item.quantidade+' un.');
 y+=4;escrever('Comprovantes e satisfação',true);
 escrever('Satisfação do cliente: '+(dados.satisfacao || '—'));
 for(const [grupo,rotulo] of Object.entries(grupos)){
  const nomes=dados.anexos.filter(a=>a.grupo===grupo).map(a=>a.nome);
  escrever(rotulo+': '+(nomes.join(', ') || '—'));
 }
 if(dados.remessas?.length){
  y+=4;escrever('Entrega fracionada',true);
  escrever('Total do pedido: '+unidades.format(dados.materiais.reduce((n,item)=>n+item.quantidade,0))+' un.');
  dados.remessas.forEach((remessa,i)=>{
   const itens=itensRemessa.filter(([codigo])=>remessa.quantidades[codigo])
    .map(([codigo,nome])=>nome+': '+unidades.format(remessa.quantidades[codigo]));
   escrever((i+1)+'ª remessa ('+(remessa.tipo==='total'?'Total':'Parcial')+'): '+itens.join(' | '));
  });
 }
 doc.save('entrega-'+dados.data_envio+'.pdf');
}

export function montarEntrega(painel,client,atual,teste) {
 const vazio=painel.querySelector('.inova-vazio');
 const tela=document.createElement('div');
 tela.className='inova-area inova-entrega';
 vazio.hidden=true;vazio.after(tela);
 const arquivos=teste?null:client.storage.from(bucket);
 let pagina=0,carga=0;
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
   if(rows.length)q('.entrega-tabela').innerHTML='<table class="inova-tabela-sc"><thead><tr><th>Empresa</th><th>CNPJ</th><th>Envio</th><th>Materiais</th><th>Ações</th></tr></thead><tbody>'+
    rows.slice(0,30).map(({dados:d},i)=>'<tr><td>'+esc(d.empresa)+'</td><td>'+esc(formatarCnpj(d.cnpj))+'</td><td>'+esc(dataBR(d.data_envio))+
     '</td><td>'+d.materiais.length+'</td><td>'+botao('Abrir','data-abrir="'+i+'"')+'</td></tr>').join('')+'</tbody></table>';
   for(const b of tela.querySelectorAll('[data-abrir]'))b.onclick=()=>editar(rows[Number(b.dataset.abrir)]);
   if(pagina || rows.length>30){
    const nav=document.createElement('div');nav.className='entrega-barra';
    nav.innerHTML=botao('Anterior','data-anterior'+(pagina?'':' disabled'))+botao('Próxima','data-proxima'+(rows.length>30?'':' disabled'));
    tela.append(nav);
    q('[data-anterior]').onclick=()=>{pagina--;void listar();};
    q('[data-proxima]').onclick=()=>{pagina++;void listar();};
   }
  }catch{if(atual() && versao===carga)q('[role=status]').textContent='Não foi possível carregar as entregas.';}
 }
 function editar(registro) {
  carga++;
  const id=registro?.id || crypto.randomUUID();
  const d=registro?.dados || {materiais:[],anexos:[]};
  let materiais=d.materiais.slice();
  const remessas=d.remessas?.length?d.remessas.map(r=>({tipo:r.tipo,quantidades:{...r.quantidades}})):[novaRemessa()];
  let gravando=false;
  const uploads=new WeakMap();
  const input=(nome,rotulo,atributos='')=>'<label>'+rotulo+'<input name="'+nome+'" value="'+esc(d[nome])+'" '+atributos+'></label>';
  voltar.hidden=false;
  voltar.onclick=()=>{if(!gravando)void listar();};
  tela.innerHTML='<style>'+estilos+'</style><h2 class="entrega-titulo">'+(registro?'Ficha de entrega':'Nova entrega')+'</h2><form>'+
   '<fieldset><legend>Dados do envio</legend><div class="entrega-grade">'+
   input('empresa','Nome da empresa','required maxlength="160"')+input('cnpj','CNPJ','required maxlength="18" inputmode="numeric"')+
   input('endereco','Endereço','required maxlength="500"')+input('fretebras','Fretebras','maxlength="240" placeholder="Código, referência ou link"')+
   input('data_envio','Data de envio','type="date" required')+'</div></fieldset>'+
   '<fieldset><legend>Materiais de envio</legend>'+botao('Selecionar blocos e espaçadores','data-materiais')+'<ul data-selecionados></ul></fieldset>'+
   '<fieldset><legend>Comprovantes, satisfação e fotos</legend><div class="entrega-grade">'+
   Object.entries(grupos).map(([grupo,rotulo])=>'<label>'+rotulo+'<input type="file" name="'+grupo+'" accept="'+
    (grupo==='fotos'?imagens:'application/pdf,'+imagens)+'" '+(['fotos','outros'].includes(grupo)?'multiple':'')+'></label>').join('')+
   '</div><label>Satisfação do cliente<textarea name="satisfacao" maxlength="1500" rows="3">'+esc(d.satisfacao)+'</textarea></label><ul data-anexos></ul></fieldset>'+
   '<fieldset><legend>Entrega fracionada</legend><p data-total-pedido></p><div class="entrega-tabela entrega-remessas" tabindex="0" aria-label="Quantidades por remessa">'+
   '<table class="inova-tabela-sc"><thead><tr><th scope="col">Remessa</th><th scope="col">Tipo</th>'+
   itensRemessa.map(([,nome])=>'<th scope="col">'+nome+'</th>').join('')+
   '<th scope="col">Ações</th></tr></thead><tbody data-remessas></tbody></table></div>'+
   '<p data-aviso-remessa role="status"></p>'+botao('Adicionar remessa','data-nova-remessa')+'</fieldset>'+
   '<div class="entrega-barra"><button class="inova-controle" type="submit">Salvar entrega</button>'+botao('Gerar PDF','data-pdf')+'</div><p role="status"></p></form>'+
   '<dialog aria-label="Materiais de envio"><h2>Materiais de envio</h2><p role="status" data-catalogo-status></p>'+
   '<div class="entrega-opcoes"></div><div class="entrega-barra">'+botao('Cancelar','data-fechar')+botao('Aplicar quantidades','data-aplicar')+'</div></dialog>';
  const form=q('form'), campos=form.elements, mensagem=form.querySelector('[role=status]');
  campos.cnpj.value=formatarCnpj(d.cnpj);
  const dialog=q('dialog'), lista=q('.entrega-opcoes');
  const mostrarMateriais=()=>{q('[data-selecionados]').innerHTML=materiais.map(i=>'<li>'+esc(i.codigo+' · '+i.descricao+' · '+i.quantidade+' un.')+'</li>').join('');};
  const corpoRemessas=q('[data-remessas]');
  const recalcularRemessas=()=>{
   const total=materiais.reduce((n,item)=>n+item.quantidade,0);
   const saldo=Object.fromEntries(itensRemessa.map(([codigo])=>[codigo,materiais.find(i=>i.codigo===codigo)?.quantidade || 0]));
   const foraDaGrade=total-Object.values(saldo).reduce((n,v)=>n+v,0);
   q('[data-total-pedido]').textContent='Total do pedido: '+unidades.format(total)+' un.'+
    (foraDaGrade?' · Outros materiais: '+unidades.format(foraDaGrade)+' un.':'');
   for(const celula of corpoRemessas.querySelectorAll('[data-total-item]'))celula.textContent=unidades.format(saldo[celula.dataset.totalItem]);
   let erro='';
   [...corpoRemessas.querySelectorAll('[data-remessa]')].forEach((linha,i)=>{
    const remessa=remessas[i];
    for(const input of linha.querySelectorAll('input')){
     const codigo=input.dataset.item;
     const limite=Math.max(0,saldo[codigo]);
     input.max=String(limite);
     input.readOnly=remessa.tipo==='total';
     if(input.readOnly){
      remessa.quantidades[codigo]=limite;
      input.value=String(limite);
     }
     const quantidade=remessa.quantidades[codigo] ?? 0;
     if(input.validity.badInput || !Number.isSafeInteger(quantidade) || quantidade<0 || quantidade>limite)
      erro='Confira as quantidades da '+(i+1)+'ª remessa. Elas devem ser inteiras e respeitar o saldo do pedido.';
     saldo[codigo]-=quantidade;
    }
   });
   for(const celula of corpoRemessas.querySelectorAll('[data-saldo]'))celula.textContent=unidades.format(saldo[celula.dataset.saldo]);
   q('[data-aviso-remessa]').textContent=erro;
   return erro;
  };
  const desenharRemessas=()=>{
   corpoRemessas.innerHTML='<tr><th scope="row" colspan="2">Total por item</th>'+
    itensRemessa.map(([codigo])=>'<td data-total-item="'+codigo+'"></td>').join('')+'<td></td></tr>'+
    remessas.map((r,i)=>'<tr data-remessa><th scope="row">'+(i+1)+'ª remessa</th>'+
    '<td><select aria-label="Tipo da '+(i+1)+'ª remessa"><option value="total" '+(r.tipo==='total'?'selected':'')+
    '>Total</option><option value="parcial" '+(r.tipo==='parcial'?'selected':'')+'>Parcial</option></select></td>'+
    itensRemessa.map(([codigo,nome])=>'<td><input type="number" min="0" step="1" data-item="'+codigo+
     '" aria-label="'+nome+' da '+(i+1)+'ª remessa" value="'+esc(r.quantidades[codigo] ?? '')+'"></td>').join('')+
    '<td>'+(remessas.length>1?botao('Remover','data-remover="'+i+'" aria-label="Remover '+(i+1)+'ª remessa"'):'')+'</td></tr>').join('')+
    '<tr><th scope="row" colspan="2">Saldo a enviar</th>'+itensRemessa.map(([codigo])=>'<td data-saldo="'+codigo+'"></td>').join('')+'<td></td></tr>';
   recalcularRemessas();
  };
  corpoRemessas.addEventListener('input',e=>{
   const linha=e.target.closest('[data-remessa]');
   if(!linha)return;
   const remessa=remessas[[...corpoRemessas.querySelectorAll('[data-remessa]')].indexOf(linha)];
   if(e.target.matches('select'))remessa.tipo=e.target.value;
   else if(e.target.dataset.item)remessa.quantidades[e.target.dataset.item]=Number(e.target.value);
   recalcularRemessas();
  });
  corpoRemessas.addEventListener('click',e=>{
   const botao=e.target.closest('[data-remover]');
   if(!botao)return;
   remessas.splice(Number(botao.dataset.remover),1);
   desenharRemessas();
   q('[data-nova-remessa]').focus();
  });
  q('[data-nova-remessa]').onclick=()=>{
   remessas.push(novaRemessa());desenharRemessas();
   corpoRemessas.querySelectorAll('select')[remessas.length-1].focus();
  };
  mostrarMateriais();
  desenharRemessas();
  q('[data-fechar]').onclick=()=>dialog.close();
  q('[data-materiais]').onclick=async()=>{
   lista.replaceChildren();q('[data-aplicar]').disabled=true;
   const aviso=q('[data-catalogo-status]');aviso.textContent='Consultando estoque…';
   dialog.showModal();
   try{
    const catalogo=teste?.produtos || [];
    if(!teste?.produtos){
     for(let offset=0;;offset+=200){
      const {data,error}=await client.from('inova_testes_produtos_compra').select('codigo,descricao,fisico,reservado').order('codigo').range(offset,offset+199);
      if(error)throw error;
      catalogo.push(...data);
      if(data.length<200)break;
     }
    }
    if(!atual() || !dialog.isConnected || !dialog.open)return;
    const opcoes=new Map(catalogo.filter(i=>ehMaterial(i.descricao)).map(i=>[i.codigo,i]));
    for(const item of materiais)if(!opcoes.has(item.codigo))opcoes.set(item.codigo,item);
    for(const item of opcoes.values()){
     const label=document.createElement('label');
     const titulo=document.createElement('span');titulo.textContent=item.codigo+' · '+item.descricao+
      (item.fisico==null?'':' · Disponível: '+new Intl.NumberFormat('pt-BR').format(item.fisico-item.reservado));
     const quantidade=document.createElement('input');quantidade.type='number';quantidade.min='0';quantidade.max='999999999';quantidade.step='1';
     quantidade.value=materiais.find(i=>i.codigo===item.codigo)?.quantidade ?? '';quantidade.dataset.codigo=item.codigo;
     quantidade.setAttribute('aria-label','Quantidade de '+item.descricao);
     label.append(titulo,quantidade);lista.append(label);
    }
    aviso.textContent=opcoes.size?'Informe a quantidade de cada material.':'Nenhum bloco ou espaçador cadastrado.';
    q('[data-aplicar]').disabled=!opcoes.size;
    q('[data-aplicar]').onclick=()=>{
     const quantidades=[...lista.querySelectorAll('input')];
     if(!quantidades.every(i=>i.reportValidity()))return;
     materiais=quantidades.filter(i=>Number(i.value)>0).map(i=>({codigo:i.dataset.codigo,descricao:opcoes.get(i.dataset.codigo).descricao,quantidade:Number(i.value)}));
     mostrarMateriais();recalcularRemessas();dialog.close();
    };
   }catch{aviso.textContent='Não foi possível consultar os materiais.';}
  };
  const anexosSalvos=q('[data-anexos]');
  for(const a of d.anexos){
   const item=document.createElement('li');item.textContent=(grupos[a.grupo] || 'Anexo')+' · ';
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
   item.append(b);anexosSalvos.append(item);
  }
  function coletar() {
   const dados=Object.fromEntries(['empresa','cnpj','endereco','fretebras','data_envio','satisfacao'].map(k=>[k,campos[k].value.trim()]));
   dados.cnpj=dados.cnpj.replace(/\D/g,'');
   if(!dados.empresa || !dados.endereco || !/^\d{14}$/.test(dados.cnpj))throw Error('Informe empresa, endereço e CNPJ com 14 dígitos.');
   if(!materiais.length || materiais.length>100)throw Error('Selecione de 1 a 100 materiais com quantidade.');
   const erroRemessas=recalcularRemessas();
   if(erroRemessas)throw Error(erroRemessas);
   const arquivosNovos=Object.keys(grupos).flatMap(grupo=>[...campos[grupo].files].map(file=>({grupo,file})));
   if(arquivosNovos.some(({file,grupo})=>!extensoes[file.type] || (grupo==='fotos' && file.type==='application/pdf') || file.size>20*1024*1024 || !file.size))
    throw Error('Anexe PDFs ou imagens válidas com até 20 MB cada. Fotos aceitam somente imagens.');
   return {dados:{...dados,materiais,anexos:d.anexos.slice(),
    remessas:remessas.filter(r=>Object.values(r.quantidades).some(v=>v>0))
     .map(r=>({tipo:r.tipo,quantidades:{...r.quantidades}}))},arquivosNovos};
  }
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
   const botoes=[...form.querySelectorAll('button')];
   try{
    const {dados,arquivosNovos}=coletar();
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
       const {error}=await arquivos.upload(anexo.caminho,file,{contentType:file.type,upsert:true});
       if(error)throw Error('Falha ao salvar '+file.name+'. Tente novamente.');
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
     const {data,error}=await consulta.select('id');
     if(error || !data?.length)throw Error('Não foi possível confirmar o salvamento. Confira a lista antes de enviar novamente.');
    }
    if(atual()){pagina=0;void listar();}
   }catch(error){mensagem.textContent=error.message;}
   finally{gravando=false;voltar.disabled=false;botoes.forEach(b=>b.disabled=false);}
  });
 }
 void listar();
}
