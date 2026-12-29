(()=>{
 const menu=document.querySelector('.itop-module-menu'), links=document.querySelector('.itop-link-menu');
 const main=document.querySelector('main'), moduleRail=menu.closest('.itop-work-rail');

 const securityTab = menu.querySelector('[data-module="portaria-seguranca"]');
 if (!securityTab.querySelector('.step-ball')) {
  const number = document.createElement('span');
  number.className = 'step-ball';
  number.textContent = '11';
  number.setAttribute('aria-hidden', 'true');
  securityTab.prepend(number);
 }
 securityTab.setAttribute('aria-label', '11 Security');

 const clearCalculator = document.getElementById('limparPacote');
 const clearPackage = document.createElement('button');
 clearPackage.id = 'limparPacoteTudo';
 clearPackage.type = 'button';
 clearPackage.className = 'clear-button';
 clearPackage.textContent = 'Limpar tudo';
 clearCalculator.before(clearPackage);
 clearCalculator.parentElement.style.setProperty('justify-content', 'center', 'important');
 clearCalculator.parentElement.style.flexWrap = 'wrap';

 clearPackage.addEventListener('click', () => {
  const customerName = document.getElementById('pacoteNome');
  if (customerName.readOnly) {
   alert('O cabeçalho está vinculado a uma proposta em andamento. Conclua a proposta para iniciar outro atendimento.');
   return;
  }
  if (!confirm('Limpar a calculadora e os dados do cliente do cabeçalho?')) return;
  for (const suffix of ['Nome', 'Telefone', 'Cidade', 'Vendedor']) {
   document.getElementById('pacote' + suffix).value = '';
  }
  syncCustomer('pacote');
  for (const row of compactRows) {
   row.savedPlan = null;
   row.savedPrice = null;
   row.sourceIndex = undefined;
   row.sel.selectedIndex = 0;
   row.quantity.value = 0;
   if (row.checkbox) row.checkbox.checked = false;
  }
  managedPackageRows.clear();
  recalc();
 });
 for (const panel of [menu, links]) {
  panel.style.setProperty('border', '1px solid #fff', 'important');
  panel.style.setProperty('border-radius', '14px', 'important');
  panel.style.setProperty('box-shadow', 'inset 0 1px 2px rgba(255,255,255,.35), 0 2px 4px rgba(0,0,0,.42)', 'important');
 }
 // Reserve a faixa entre as capas e a moldura dos dois menus.
 for (const list of [menu.querySelector('.nav-tabs'), links.querySelector('.itop-useful-links')]) {
  list.style.setProperty('box-sizing', 'border-box', 'important');
  list.style.setProperty('padding-inline', '6px', 'important');
 }
 const railLayout = document.createElement('style');
 railLayout.textContent = `

  @media screen and (min-width: 901px) {
   html body > main:has(> .itop-work-rail) {
    --itop-rail-width: clamp(198.4px, 16.8%, 299.712px);
    max-width: none !important;
    grid-template-columns: var(--itop-rail-width) minmax(0, 1fr) var(--itop-rail-width) !important;
    padding-inline: 8px !important;
    column-gap: 6px !important;
   }
   html body > main > .itop-work-rail {
    padding-inline: 3px !important;
   }
   html body > main > .itop-work-rail :is(.itop-module-menu, .itop-link-menu) {
    width: 100% !important;
    max-width: none !important;
    margin-inline: 0 !important;
   }
  }
 `;
 document.head.append(railLayout);
 const linkRail=document.createElement('aside');
 linkRail.className='itop-work-rail itop-links-rail';
 linkRail.setAttribute('aria-label','Links úteis');
 main.append(linkRail);
 const tarjaHeader = document.querySelector('body > header');
 tarjaHeader.dataset.itopTarjaLoading = '';
 import('./capas/topos-20261123/alinhamento.js?v=20261128-estavel')
  .then(({alinharTarjas}) => alinharTarjas(menu, links))
  .catch(() => delete tarjaHeader.dataset.itopTarjaLoading);
 const mq=matchMedia('(max-width:900px)');
 function resize(){
  if(mq.matches){moduleRail.append(links);linkRail.hidden=true;}
  else{linkRail.append(links);linkRail.hidden=false;}
  menu.open=!mq.matches;links.open=!mq.matches;
 }
 resize();mq.addEventListener('change',resize);
 const financeLink = document.createElement('a');
 financeLink.id = 'itop-fluxo-eficiente';
 financeLink.href = 'https://financeiro.fluxoeficiente.com/';
 financeLink.target = '_blank';
 financeLink.rel = 'noopener';
 financeLink.setAttribute('aria-label', '17 Inova Blocos — Fluxo Eficiente');
 financeLink.hidden = true;
 financeLink.style.cssText = 'position:relative;width:100%;border-radius:9px;background:#050505';

 const financeCover = document.createElement('img');
 financeCover.src = 'capas/fluxo-eficiente-16.webp';
 financeCover.alt = '';
 financeCover.width = 688;
 financeCover.height = 382;
 financeCover.style.cssText = 'display:block;width:100%;height:auto;border-radius:inherit';

 const financeNumber = document.createElement('span');
 financeNumber.textContent = '17';
 financeNumber.setAttribute('aria-hidden', 'true');
 financeNumber.style.cssText = 'position:absolute;top:5px;left:5px;display:grid;place-items:center;width:24px;height:24px;border-radius:50%;background:#fff;color:#111;font-size:13px;font-weight:800;line-height:1';
 financeLink.append(financeCover, financeNumber);
 menu.querySelector('.nav-tabs').append(financeLink);

 let financeAccessCheck = 0;
 async function updateFinanceAccess(profile) {
  const check = ++financeAccessCheck;
  financeLink.hidden = true;
  financeLink.style.display = 'none';
  if (profile?.papel !== 'administrador') return;
  try {
   const {data, error} = await window.itopAuthClient.auth.getUser();
   if (check !== financeAccessCheck || error || data?.user?.email?.toLowerCase() !== 'mjfc9296@gmail.com') return;
   financeLink.hidden = false;
   financeLink.style.display = 'flex';
  } catch {
   // O atalho permanece oculto enquanto a sessão não pode ser confirmada.
  }
 }
 window.addEventListener('itop:authorized', event => void updateFinanceAccess(event.detail));
 window.addEventListener('itop:logged-out', () => void updateFinanceAccess());
 if (document.documentElement.classList.contains('itop-authorized')) {
  void updateFinanceAccess(window.itopAuthorizedProfile);
 }

 const inovaTab = document.createElement('button');
 inovaTab.type = 'button';
 inovaTab.className = 'nav-tab';
 inovaTab.hidden = true;
 inovaTab.dataset.module = 'inova-blocos';
 inovaTab.setAttribute('aria-label', '18 Inova Blocos — Testes');
 inovaTab.setAttribute('aria-controls', 'inova-blocos');
 inovaTab.innerHTML = '<img alt="Inova Blocos — Testes" class="itop-tab-art" src="capas/menu-bronze-inova-blocos.webp?v=arte-20261129"><span class="step-ball" aria-hidden="true">18</span>';
 const moduleList = menu.querySelector('.nav-tabs');
 moduleList.append(inovaTab);

 const inovaPanel = document.createElement('section');
 inovaPanel.className = 'module';
 inovaPanel.id = 'inova-blocos';
 inovaPanel.hidden = true;

 const inovaStyle = document.createElement('style');
 inovaStyle.textContent = "\n#inova-blocos:not(.active), #inova-blocos[hidden] { display:none!important; }\n#inova-blocos.active:not([hidden]) {\n --lilas:#dff2f2; --lilas-forte:#c8e9eb; --texto:#24565c; --linha:#d8ebec;\n position:fixed!important; inset:0!important; z-index:10000;\n display:grid!important; grid-template-columns:88px minmax(0,1fr);\n grid-template-rows:auto minmax(0,1fr); margin:0!important; padding:0!important;\n width:100%!important; max-width:none!important; height:auto!important;\n color:var(--texto); background:#f7fbfb!important;\n font: 15px/1.5 system-ui,sans-serif; overflow:hidden;\n}\n#inova-blocos *, #inova-blocos *::before { box-sizing:border-box; }\n#inova-blocos .inova-topo {\n grid-column:1/-1; display:flex; align-items:center; justify-content:space-between;\n gap:12px; padding:14px 24px; background:var(--lilas-forte); border-bottom:1px solid #aad7db;\n}\n#inova-blocos .inova-marca { display:flex; gap:12px; align-items:center; font-size:19px; font-weight:400; }\n#inova-blocos button.inova-controle {\n appearance:none; min-height:42px; margin:0!important; padding:9px 14px!important;\n border:1px solid #aad7db!important; border-radius:9px!important; box-shadow:none!important;\n background:var(--lilas)!important; color:var(--texto)!important; -webkit-text-fill-color:var(--texto)!important;\n font:400 14px/1.25 system-ui,sans-serif!important; text-align:left; cursor:pointer;\n}\n#inova-blocos button.inova-controle:is(:hover,[aria-current=\"page\"]) { background:var(--lilas-forte)!important; }\n#inova-blocos button.inova-controle:focus-visible { outline:2px solid #8869a3!important; outline-offset:2px; }\n#inova-blocos .inova-menu { display:flex; flex-direction:column; gap:7px; padding:12px 7px; background:#ebf7f7; border-right:1px solid var(--linha); overflow:auto; }\n#inova-blocos .inova-conteudo { min-width:0; display:grid; grid-template-rows:auto minmax(0,1fr); min-height:0; overflow:hidden; padding:clamp(16px,3vw,42px); }\n#inova-blocos .inova-titulo { margin:0 0 20px!important; color:var(--texto)!important; font:400 clamp(24px,3vw,36px)/1.2 system-ui,sans-serif!important; }\n#inova-blocos .inova-atalhos { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,155px),1fr)); gap:12px; margin-bottom:24px; }\n#inova-blocos .inova-atalhos button { min-height:66px; }\n#inova-blocos .inova-quadro { overflow:hidden; background:#fff!important; margin:0!important; padding:0!important; border:1px solid var(--linha)!important; border-radius:14px!important; box-shadow:none!important; }\n#inova-blocos .inova-tarja { padding:12px 18px; background:var(--lilas); color:var(--texto); font-weight:400; }\n#inova-blocos .inova-vazio { min-height:190px; display:grid; place-items:center; margin:0!important; padding:20px; color:#3c6469; text-align:center; }\n#inova-blocos [hidden] { display:none!important; }\n@media(max-width:720px) {\n #inova-blocos.active:not([hidden]) { grid-template-columns:minmax(0,1fr); grid-template-rows:auto auto minmax(0,1fr); }\n #inova-blocos .inova-menu { flex-direction:row; border-right:0; border-bottom:1px solid var(--linha); padding:10px; }\n #inova-blocos .inova-menu button { white-space:nowrap; }\n #inova-blocos .inova-topo { padding:12px; }\n #inova-blocos .inova-marca { font-size:15px; }\n}\n@media print { #inova-blocos { display:none!important; } }\n\n#inova-blocos.active:not([hidden]) :is(h1,div,span,p,button) {\n font-weight:400!important; text-shadow:none!important;\n}\n#inova-blocos.active:not([hidden]) .inova-topo {\n background:#064d42 url('inova-fachada/topos/fundo-esmeralda.webp') center / cover no-repeat!important;\n color:#fff!important; border-bottom-color:#146c61;\n}\n#inova-blocos.active:not([hidden]) .inova-menu { background:#e5f5f5!important; }\n#inova-blocos.active:not([hidden]) .inova-tarja { background:#361469 url('inova-fachada/topos/fundo-roxo.webp') center / cover no-repeat!important;color:#fff!important; }\nhtml body main .itop-work-rail .itop-module-menu nav.nav-tabs > button.nav-tab[data-module=\"inova-blocos\"]:not([hidden]) {\n background:#009ca6!important; color:#fff!important; aspect-ratio:auto!important;\n min-height:72px!important; border:1px solid #aad7db!important; box-shadow:none!important;\n}\nhtml body main .itop-module-menu nav.nav-tabs > button.nav-tab[data-module=\"inova-blocos\"] > .step-ball {\n background:#c8e9eb!important; color:#24565c!important; -webkit-text-fill-color:#24565c!important;\n font-weight:400!important; box-shadow:none!important;\n}\n\n#inova-blocos .inova-logo { width:120px; height:63px; display:block; overflow:hidden; position:relative; flex:none; border-radius:12px; }\n#inova-blocos .inova-logo img { position:absolute; width:160%!important; max-width:none!important; height:auto!important; left:-30%; top:-21px; }\n#inova-blocos .inova-icone { display:block; width:22px; height:22px; flex:none; }\n#inova-blocos.active:not([hidden]) .inova-menu button.inova-controle {\n display:flex; flex-direction:column; align-items:center; justify-content:center; gap:4px;\n min-height:57px; width:100%; padding:5px 2px!important; border:0!important;\n background:var(--inova-fundo-botao)!important;\n color:#fff!important; -webkit-text-fill-color:#fff!important; text-align:center; font-size:11px!important;\n}\n#inova-blocos.active:not([hidden]) .inova-menu button.inova-controle[aria-current=\"page\"] {\n background:var(--inova-fundo-selecionado)!important;\n}\n#inova-blocos .inova-atalhos button.inova-controle { display:flex; align-items:center; gap:8px; }\n#inova-blocos.active:not([hidden]) .inova-atalhos button.inova-controle {\n background:var(--inova-fundo-botao)!important;\n color:#fff!important; -webkit-text-fill-color:#fff!important;\n}\n@media(max-width:720px) {\n #inova-blocos.active:not([hidden]) .inova-menu button.inova-controle { width:74px; flex:none; }\n #inova-blocos .inova-marca > span:last-child { display:none; }\n}\n\n#inova-blocos.active:not([hidden]) { min-height:0!important; }\n#inova-blocos .inova-topo { min-height:76px; }\n\n#inova-blocos .inova-area {padding:clamp(14px,2vw,24px);color:#294f54;}\n#inova-blocos .inova-area h2,#inova-blocos .inova-area legend {color:#294f54;font-weight:400;margin:0 0 12px;}\n#inova-blocos.active:not([hidden]) .inova-area button.inova-controle {background:var(--inova-fundo-botao)!important;color:#fff!important;-webkit-text-fill-color:#fff!important;}\n#inova-blocos.active:not([hidden]) .inova-area button.inova-controle[aria-pressed=true] {background:var(--inova-fundo-selecionado)!important;}\n#inova-blocos .inova-area button:disabled {opacity:.65;cursor:wait;}\n#inova-blocos .inova-documentos {display:grid;grid-template-columns:minmax(125px,190px) minmax(0,1fr);gap:18px;}\n#inova-blocos .inova-documentos nav,#inova-blocos .inova-compras {display:grid;align-content:start;gap:10px;}\n#inova-blocos .inova-sem-registros {border:1px dashed #c8e9eb;border-radius:12px;padding:24px;text-align:center;}\n#inova-blocos .inova-compras {margin-bottom:24px;}\n#inova-blocos .inova-cabecalho-sc,#inova-blocos .inova-item-sc,#inova-blocos .inova-cotacoes {display:grid;gap:12px;}\n#inova-blocos .inova-cabecalho-sc {grid-template-columns:repeat(4,minmax(0,1fr));}\n#inova-blocos .inova-item-sc {grid-template-columns:2fr repeat(4,minmax(0,1fr));}\n#inova-blocos .inova-cotacoes {grid-template-columns:repeat(3,minmax(0,1fr));}\n#inova-blocos .inova-area label {display:grid;gap:4px;font-size:14px;min-width:0;}\n#inova-blocos .inova-area :is(input,select,textarea,output) {width:100%;min-width:0;min-height:38px;border:1px solid #c7dfe0!important;border-radius:8px;padding:8px;background:#fff!important;color:#294f54!important;-webkit-text-fill-color:#294f54!important;}\n#inova-blocos .inova-area fieldset {border:1px solid #c7dfe0;border-radius:10px;display:grid;gap:10px;min-width:0;}\n#inova-blocos .inova-lista-sc {display:grid;gap:10px;}\n#inova-blocos .inova-lista-sc article {display:flex;flex-wrap:wrap;align-items:center;gap:10px;padding:12px;border:1px solid #c7dfe0;border-radius:10px;}\n#inova-blocos .inova-lista-sc article p {flex-basis:100%;margin:0;}\n#inova-blocos .inova-lista-sc select {width:auto;max-width:100%;}\n#inova-blocos .inova-sc-codigo {border-radius:7px;padding:5px 9px;background:#009ca6;color:#fff;}\n#inova-blocos .inova-sc-codigo.aprovada {background:#009ca6;}\n#inova-blocos .inova-sc-codigo.reprovada {background:#b42318;}\n@media(max-width:800px) {\n #inova-blocos .inova-cabecalho-sc,#inova-blocos .inova-item-sc {grid-template-columns:repeat(2,minmax(0,1fr));}\n #inova-blocos .inova-cotacoes {grid-template-columns:minmax(0,1fr);}\n}\n@media(max-width:520px) {#inova-blocos .inova-documentos {grid-template-columns:minmax(0,1fr);}}\n\n#inova-blocos .inova-compras-nav {display:flex;flex-wrap:wrap;gap:10px;margin-bottom:14px;}\n#inova-blocos .inova-pedido-sc {margin:0 0 15px!important;padding:12px!important;border:1px solid #c7dfe0!important;display:grid;gap:10px;}\n#inova-blocos .inova-pedido-sc [data-unico],#inova-blocos .inova-compras button[type=submit] {width:195px!important;max-width:100%;justify-self:start;text-align:center;}\n#inova-blocos .inova-precos-sc {display:grid;grid-template-columns:1fr 1fr;gap:8px;}\n#inova-blocos .inova-lista-sc {overflow-x:auto;}\n#inova-blocos .inova-tabela-sc {width:100%;min-width:720px;border-collapse:collapse;}\n#inova-blocos .inova-tabela-sc :is(th,td) {text-align:left;padding:10px;border-bottom:1px solid #d8ebec;color:#294f54;}\n#inova-blocos .inova-tabela-sc th {background:#e4f5f5;}\n#inova-blocos .inova-tabela-sc td article {border:0;padding:0;}\n@media(min-width:801px){#inova-blocos .inova-item-sc {grid-template-columns:2fr repeat(5,minmax(0,1fr));}}\n\nhtml body main .itop-work-rail .itop-module-menu nav.nav-tabs > button.nav-tab[data-module=\"inova-blocos\"]:not([hidden]) {\n border:0!important; background:transparent!important; min-height:0!important; padding:0!important;\n}\nhtml body main .itop-work-rail .itop-module-menu nav.nav-tabs > button.nav-tab[data-module=\"inova-blocos\"] > img.itop-tab-art {\n position:static!important; width:100%!important; height:auto!important; display:block!important;\n}\n#inova-blocos .inova-topo-acoes {display:flex;flex-wrap:wrap;justify-content:flex-end;gap:6px;}\n#inova-blocos .inova-topo-acoes button {min-width:0;text-align:center;}\n#inova-blocos.active:not([hidden]) .inova-topo-acoes button[data-inova-teste][aria-pressed=true] {filter:brightness(1.35);}\n#inova-blocos .inova-compras-nav > button {width:225px!important;max-width:100%;text-align:center;min-height:42px;}\n#inova-blocos [data-compras-extra]:not([hidden]) {margin-bottom:16px;}\n#inova-blocos :is(.inova-cabecalho-sc,.inova-item-sc,.inova-precos-sc) > label {align-content:end;}\n#inova-blocos :is(.inova-cabecalho-sc,.inova-item-sc,.inova-precos-sc) > label > :is(input,select,output) {\n box-sizing:border-box!important;height:40px!important;min-height:40px!important;margin:0!important;\n}\n@media(min-width:1000px){#inova-blocos .inova-compras>.inova-cabecalho-sc {grid-template-columns:repeat(5,minmax(0,1fr));}}\n\n/* Referência da marca: valores RGB fornecidos para uso na interface. */\n#inova-blocos {\n --inova-fundo-selecionado:#6736bf linear-gradient(133deg,#7947d1 0%,#7340cc 28%,#6736bf 29%,#703ec7 69%,#7a47d0 70%,#6b3ac2 100%);\n --inova-roxo-266c:#a02bff;\n --inova-rosa-rhodamine-red-c:#ea288c;\n --inova-amarelo-101c:#ffff00;\n --inova-fundo-botao:#064d42 url('inova-fachada/topos/fundo-esmeralda.webp') center / cover no-repeat;\n --inova-azul-2995c:#00ceff;\n}\n#inova-blocos.active:not([hidden]) nav[aria-label=\"Cadastros de compras\"] button.inova-controle {\n background:var(--inova-fundo-botao)!important;\n}\n#inova-blocos [data-estoque-alerta]:not(:empty),\n#inova-blocos .inova-tabela-sc td.inova-alerta-compra {\n color:#9d3e00!important;background:#fff0e4;\n}\n#inova-blocos [data-estoque-alerta]:not(:empty) {padding:10px 14px;border-radius:8px;}\n#inova-blocos .inova-tabela-sc td input[type=number] {min-width:84px;}\n\n#inova-blocos .inova-adm-badge,#inova-blocos .inova-adm-contagens,#inova-blocos .inova-adm-grupo {\n display:flex;flex-wrap:wrap;align-items:center;gap:4px;\n}\n#inova-blocos .inova-adm-contagens {gap:16px;margin-bottom:12px;}\n#inova-blocos .inova-adm-badge {justify-content:center;font-size:11px;}\n#inova-blocos .inova-adm-badge:empty {display:none;}\n#inova-blocos .inova-status-dot {--status:#f0c400;}\n#inova-blocos .inova-status-dot.aprovada {--status:#009ca6;}\n#inova-blocos .inova-status-dot.reprovada {--status:#df2424;}\n#inova-blocos i.inova-status-dot,#inova-blocos span.inova-status-dot::before {\n content:'';display:inline-block;width:9px;height:9px;border-radius:50%;background:var(--status);\n}\n#inova-blocos span.inova-status-dot::before {margin-right:6px;}\n@media(min-width:801px) {\n #inova-blocos .inova-cabecalho-pedido {grid-template-columns:repeat(2,minmax(0,1fr)) minmax(0,2fr) minmax(0,1fr);}\n #inova-blocos .inova-dados-cotacao {grid-template-columns:repeat(2,minmax(0,1fr));}\n}\n@media(min-width:1350px){#inova-blocos .inova-dados-cotacao {grid-template-columns:repeat(4,minmax(0,1fr));}}\n\n#inova-blocos .inova-estoque-categorias {display:grid;grid-template-columns:minmax(128px,180px) minmax(0,1fr);gap:16px;}\n#inova-blocos .inova-estoque-nav {display:grid;align-content:start;gap:8px;}\n#inova-blocos .inova-estoque-nav button.inova-controle {width:100%;text-align:center;}\n#inova-blocos [data-estoque-categoria] {min-width:0;}\n@media(max-width:620px){\n #inova-blocos .inova-estoque-categorias {grid-template-columns:minmax(0,1fr);}\n #inova-blocos .inova-estoque-nav {grid-template-columns:repeat(2,minmax(0,1fr));}\n}\n\n#inova-blocos .inova-area .inova-dados-cotacao > label,\n#inova-blocos .inova-area .inova-dados-cotacao :is(input,select,output) {font-weight:400!important;}\n#inova-blocos .inova-area .inova-dados-cotacao > label {font-size:12px;}\n\n@media(min-width:801px) {\n #inova-blocos .inova-area .inova-cadastro-produto {grid-template-columns:minmax(0,1fr) minmax(0,3fr) minmax(0,1fr);}\n #inova-blocos .inova-area .inova-cadastro-categoria {grid-template-columns:minmax(0,1fr) minmax(0,3fr);}\n}\n#inova-blocos .inova-area .inova-compras-nav :is([data-add],[data-criar-pdf],[type=submit]) {width:225px!important;max-width:100%;text-align:center;}\n#inova-blocos .inova-area .inova-dados-cotacao output {white-space:nowrap!important;overflow-x:auto;padding-inline:4px;font-variant-numeric:tabular-nums;}\n\n#inova-blocos .inova-dados-fornecedor {display:grid;gap:7px;}\n#inova-blocos .inova-area .inova-dados-fornecedor input::placeholder {color:#587278;opacity:1;-webkit-text-fill-color:#587278;}\n@media(min-width:801px) {\n #inova-blocos .inova-area .inova-cabecalho-cotacao {grid-template-columns:minmax(0,3fr) minmax(0,1fr) minmax(0,1fr);}\n #inova-blocos .inova-area .inova-cabecalho-pedido {grid-template-columns:repeat(3,minmax(0,1fr));}\n}\n@media(max-width:800px) {\n #inova-blocos .inova-area .inova-cabecalho-cotacao > label:first-child {grid-column:1/-1;}\n}\n\n#inova-blocos .inova-area .inova-cotacoes {margin-top:14px;gap:16px;}\n#inova-blocos .inova-area .inova-dados-fornecedor {gap:9px;margin-bottom:5px;}\n#inova-blocos .inova-area .inova-dados-fornecedor input[type=tel] {text-align:center!important;}\n#inova-blocos .inova-tabela-adm {table-layout:fixed;min-width:850px;}\n#inova-blocos .inova-tabela-adm th:nth-child(1) {width:100px;}\n#inova-blocos .inova-tabela-adm th:nth-child(2) {width:19%;}\n#inova-blocos .inova-tabela-adm th:nth-child(3) {width:125px;}\n#inova-blocos .inova-tabela-adm th:nth-child(4) {width:145px;}\n#inova-blocos .inova-tabela-adm th:nth-child(6) {width:105px;}\n#inova-blocos .inova-tabela-adm :is(th,td) {overflow-wrap:normal!important;word-break:normal!important;vertical-align:top;}\n#inova-blocos .inova-tabela-adm td:nth-child(1),#inova-blocos .inova-tabela-adm td:nth-child(3) {white-space:nowrap;}\n#inova-blocos .inova-tabela-adm .inova-sc-codigo {display:inline-block;white-space:nowrap;}\n#inova-blocos .inova-tabela-adm article {display:grid;min-width:0;}\n#inova-blocos .inova-tabela-adm article :is(p,select) {min-width:0;max-width:100%;overflow-wrap:anywhere;}\n#inova-blocos .inova-adm-links {display:grid;gap:6px;}\n#inova-blocos .inova-adm-observacoes {margin:0;padding:8px 10px;background:#eaf7f7;border-radius:6px;white-space:pre-wrap;overflow-wrap:anywhere;}\n\n#inova-blocos .inova-tabela-estoque :is(th,td) {\n text-align:center!important;vertical-align:middle;padding:5px 7px!important;font-size:12px!important;\n}\n#inova-blocos .inova-tabela-estoque td input[type=number] {\n display:block;text-align:center!important;margin-inline:auto!important;min-height:28px;font-size:12px!important;\n}\n#inova-blocos .inova-tabela-estoque td .inova-controle {text-align:center;}\n\n#inova-blocos .inova-topo {\n display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center;\n position:relative;isolation:isolate;min-height:70px;\n}\n#inova-blocos .inova-marca {min-width:0;}\n#inova-blocos .inova-marca > .inova-logo:last-child,\n#inova-blocos .inova-topo > .inova-topo-area {\n display:block;width:min(100%,clamp(52px,9vw,100px));height:auto;border-radius:0;\n}\n#inova-blocos .inova-topo > .inova-topo-area {grid-column:3;justify-self:end;\n clip-path:inset(6.15% 4.55% 6.25% 4.55% round 8.5% / 11.5%);\n}\n#inova-blocos .inova-logo img {position:static;width:100%!important;height:auto!important;display:block;}\n#inova-blocos.active:not([hidden]) .inova-topo > .inova-topo-titulo {\n grid-column:2;justify-self:center;text-align:center;white-space:nowrap;\n font-family:'Arial Black',Arial,system-ui,sans-serif;font-size:clamp(12px,2.7vw,30px);\n font-weight:900!important;line-height:1.15;letter-spacing:.045em;color:#a3c6b7!important;\n -webkit-text-fill-color:#a3c6b7; text-shadow:0 -1px 1px #002f27,0 1px 0 #d4ecdc!important;\n}\n#inova-blocos .inova-topo > .inova-topo-entrega {grid-column:3;justify-self:end;font-size:clamp(11px,2vw,16px);color:#fff;}\n#inova-blocos .inova-topo > :is(.inova-topo-entrega,.inova-topo-area)[hidden] {display:none!important;}\n#inova-blocos .inova-barra-controles {display:flex;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:20px;}\n#inova-blocos .inova-barra-controles .inova-atalhos {flex:1 1 580px;margin:0;}\n#inova-blocos .inova-barra-controles .inova-atalhos button {min-height:42px;}\n#inova-blocos .inova-topo-acoes {margin-left:auto;}\n#inova-blocos.active:not([hidden]) button.inova-controle:is([aria-current=\"page\"],[aria-pressed=\"true\"],:active) {\n background:var(--inova-fundo-selecionado)!important;\n}\n\n#inova-blocos .inova-tabela-compras {table-layout:fixed;min-width:1010px;}\n#inova-blocos .inova-tabela-compras th:nth-child(1) {width:104px;}\n#inova-blocos .inova-tabela-compras th:nth-child(2) {width:18%;}\n#inova-blocos .inova-tabela-compras th:nth-child(3) {width:124px;}\n#inova-blocos .inova-tabela-compras th:nth-child(4) {width:103px;}\n#inova-blocos .inova-tabela-compras th:nth-child(5) {width:126px;}\n#inova-blocos .inova-tabela-compras th:nth-child(6) {width:138px;}\n#inova-blocos .inova-tabela-compras :is(th,td) {\n vertical-align:top;word-break:normal!important;overflow-wrap:normal!important;\n}\n#inova-blocos .inova-tabela-compras :is(td:nth-child(1),td:nth-child(3),td:nth-child(4),.inova-sc-codigo) {white-space:nowrap;}\n#inova-blocos .inova-tabela-compras .inova-sc-codigo {display:inline-block;}\n#inova-blocos .inova-cotacoes-compactas {flex-basis:100%;min-width:0;}\n#inova-blocos .inova-cotacoes-seletores {display:flex;flex-wrap:wrap;gap:7px;}\n#inova-blocos.active:not([hidden]) :is(.inova-tabela-compras,.inova-tabela-adm) button.inova-cotacao-compacta {\n border:1px solid #146c61!important;border-radius:7px!important;padding:5px 11px!important;\n background:var(--inova-fundo-botao)!important;color:#fff!important;-webkit-text-fill-color:#fff!important;\n box-shadow:none!important;font:600 12px/1.25 system-ui,sans-serif!important;cursor:pointer;\n}\n#inova-blocos.active:not([hidden]) :is(.inova-tabela-compras,.inova-tabela-adm) button.inova-cotacao-compacta[aria-expanded=true] {\n background:var(--inova-fundo-selecionado)!important;color:#fff!important;-webkit-text-fill-color:#fff!important;\n}\n#inova-blocos .inova-cotacao-detalhe {margin-top:7px;padding:8px;border:1px solid #c7dfe0;border-radius:7px;overflow-wrap:anywhere;}\n#inova-blocos .inova-cotacao-detalhe p+p {margin-top:4px;}\n\n#inova-blocos .inova-filtros-cotacao {display:flex;flex-wrap:wrap;gap:8px;margin:0 0 14px;}\n#inova-blocos .inova-filtros-cotacao button.inova-controle {min-width:132px;text-align:center;}\n#inova-blocos .inova-filtros-cotacao .inova-status-dot {white-space:nowrap;}\n#inova-blocos .inova-filtros-cotacao .inova-status-dot::before {box-shadow:0 0 0 1px #fff;}\n\n#inova-blocos :is(.inova-tabela-adm,.inova-tabela-compras) th {\n text-align:center!important;vertical-align:middle!important;\n}\n#inova-blocos :is(.inova-tabela-adm,.inova-tabela-compras) :is(th,td)+:is(th,td) {border-left:1px solid #c7dfe0;}\n#inova-blocos :is(.inova-tabela-adm,.inova-tabela-compras) td:not(:last-child) {text-align:center;}\n#inova-blocos .inova-tabela-adm td:nth-child(5) {text-align:left;}\n#inova-blocos .inova-tabela-adm .inova-adm-links {text-align:center;}\n\n#inova-blocos .inova-tabela-compras {min-width:1380px;}\n#inova-blocos .inova-tabela-compras th:nth-child(1) {width:132px;}\n#inova-blocos .inova-tabela-adm th:nth-child(1) {width:132px;}\n#inova-blocos .inova-tabela-compras th:nth-child(2) {width:150px;}\n#inova-blocos .inova-tabela-compras .inova-cotacoes-seletores,\n#inova-blocos .inova-anexo-compacto,#inova-blocos .inova-numero-pedido {\n display:flex;flex-wrap:nowrap;align-items:center;gap:5px;\n}\n#inova-blocos .inova-numero-pedido {justify-content:center;}\n#inova-blocos .inova-tabela-compras .inova-cotacoes-seletores button,\n#inova-blocos .inova-tabela-sc button.inova-lixeira {min-height:31px!important;padding:4px 6px!important;font-size:11px!important;white-space:nowrap;}\n#inova-blocos .inova-tabela-sc button.inova-lixeira svg {width:15px;height:15px;display:block;}\n\n#inova-blocos .inova-area.inova-estoque-categorias {display:block;}\n#inova-blocos .inova-area .inova-estoque-nav {\n display:grid;grid-template-columns:repeat(7,minmax(182px,1fr));gap:8px;\n overflow-x:auto;padding:2px 2px 8px;margin:0 0 14px;\n}\n#inova-blocos .inova-area .inova-estoque-nav button.inova-controle {\n min-height:42px;padding-inline:6px!important;font-size:12px!important;white-space:nowrap;\n}\n\n#inova-blocos .inova-alerta-decisao {\n display:inline-block;width:10px;height:10px;flex:none;border-radius:50%;\n background:#df2424;box-shadow:0 0 0 1px #fff;margin-left:7px;\n}\n#inova-blocos .inova-alerta-decisao[hidden] {display:none!important;}\n#inova-blocos .inova-menu button[data-inova-area=\"compras\"] {position:relative;}\n#inova-blocos .inova-menu button[data-inova-area=\"compras\"] .inova-alerta-decisao {position:absolute;top:6px;right:6px;}\n#inova-blocos .inova-conteudo {padding-top:12px!important;}\n#inova-blocos .inova-tarja {\n display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;\n padding:7px 18px;border-radius:14px!important;margin:0 0 8px!important;\n}\n#inova-blocos .inova-tarja .inova-tarja-nome {\n margin:0!important;color:#fff!important;font:400 16px/1.4 system-ui,sans-serif!important;\n}\n#inova-blocos .inova-tarja .inova-topo-acoes button.inova-controle {\n background:var(--inova-fundo-selecionado)!important;border:1px solid #ffffffb3!important;color:#fff!important;-webkit-text-fill-color:#fff!important;min-height:32px;padding:4px 9px!important;font-size:12px!important;\n}\n#inova-blocos .inova-topo-acoes > [hidden] {display:none!important;}\n@media(max-width:720px){#inova-blocos .inova-conteudo {padding-top:10px!important;}}\n\n#inova-blocos .inova-area .inova-estoque-nav {grid-template-columns:repeat(7,minmax(0,1fr));overflow:visible;}\n#inova-blocos .inova-area .inova-estoque-nav button.inova-controle {\n display:flex;flex-direction:column;justify-content:center;align-items:center;gap:4px;\n min-width:0;min-height:64px;white-space:normal!important;\n}\n#inova-blocos .inova-estoque-sigla {font-size:15px;line-height:1.1;}\n#inova-blocos .inova-estoque-nome {font-size:11px;line-height:1.2;overflow-wrap:anywhere;}\n@media(max-width:900px){#inova-blocos .inova-area .inova-estoque-nav {grid-template-columns:repeat(4,minmax(0,1fr));}}\n@media(max-width:520px){#inova-blocos .inova-area .inova-estoque-nav {grid-template-columns:repeat(2,minmax(0,1fr));}}\n\n#inova-blocos.inova-comercial-aberto .inova-conteudo {padding-inline:clamp(6px,1vw,14px)!important;}\n#inova-blocos.inova-comercial-aberto .inova-area.inova-comercial {\n grid-template-columns:minmax(146px,158px) minmax(0,1fr);gap:10px;\n padding:clamp(6px,1vw,12px);margin:0;width:100%;max-width:none;box-sizing:border-box;\n}\n#inova-blocos.inova-comercial-aberto .inova-comercial > section {min-width:0;margin:0!important;width:100%;max-width:none;}\n@media(max-width:880px){\n #inova-blocos.inova-comercial-aberto .inova-area.inova-comercial {grid-template-columns:minmax(0,1fr);}\n}\n\n#inova-blocos .inova-painel-rolagem {min-width:0;min-height:0;overflow:auto;}\n#inova-blocos .inova-conteudo > .inova-tarja {position:static!important;inset:auto!important;border-bottom:0!important;box-shadow:none!important;}\n\n#inova-blocos .inova-estoque-categorias {--estoque-colunas:7;}\n#inova-blocos [data-estoque-tela] > [data-estoque-voltar] {margin-bottom:8px!important;min-height:32px;padding:4px 9px!important;font-size:12px!important;}\n#inova-blocos [data-estoque-menu] > .inova-compras-nav {margin-bottom:8px;}\n#inova-blocos .inova-estoque-painel {\n border:1px solid #c7dfe0!important;border-radius:12px;padding:12px!important;\n min-width:0;margin:0!important;background:#fff;\n}\n#inova-blocos .inova-estoque-painel + .inova-estoque-painel {margin-top:16px!important;}\n#inova-blocos .inova-estoque-painel .inova-estoque-nav {margin:0;padding:0;}\n#inova-blocos .inova-estoque-grupos {\n display:flex;flex-wrap:wrap;justify-content:center;align-items:flex-start;gap:8px;\n}\n#inova-blocos .inova-estoque-grupos > div {\n flex:0 0 calc((100% + 8px) / var(--estoque-colunas) - 8px);min-width:0;\n}\n#inova-blocos .inova-estoque-painel :is([data-estoque-categoria],[data-estoque-operacao]) {margin-top:14px;}\n#inova-blocos .inova-estoque-grupos button.inova-controle {\n width:100%;min-width:0;text-align:center;font-size:12px!important;\n padding-inline:5px!important;overflow-wrap:anywhere;white-space:normal;\n}\n#inova-blocos .inova-estoque-grupos > div > button.inova-controle {min-height:64px;}\n#inova-blocos.active:not([hidden]) .inova-estoque-grupos button[aria-expanded=\"true\"] {background:var(--inova-fundo-selecionado)!important;}\n#inova-blocos .inova-estoque-submenu {display:grid;gap:5px;margin-top:6px;}\n#inova-blocos .inova-estoque-submenu button.inova-controle {min-height:32px;padding-block:5px!important;}\n@media(max-width:900px){#inova-blocos .inova-estoque-categorias {--estoque-colunas:4;}}\n@media(max-width:520px){#inova-blocos .inova-estoque-categorias {--estoque-colunas:2;}}\n\n#inova-blocos .inova-cadastros-nav {display:grid;grid-template-columns:repeat(4,minmax(0,170px));gap:8px;margin-bottom:16px;}\n#inova-blocos .inova-cadastros-nav button.inova-controle {width:100%;min-width:0;text-align:center;overflow-wrap:anywhere;}\n#inova-blocos .inova-area label.inova-cadastro-papel {display:flex;align-items:center;gap:8px;}\n#inova-blocos .inova-area label.inova-cadastro-papel input {width:16px;min-height:16px;margin:0;}\n#inova-blocos .inova-area [data-cep-status]:empty,#inova-blocos .inova-area [data-aviso-cadastro]:empty {display:none;}\n@media(max-width:520px){#inova-blocos .inova-cadastros-nav {grid-template-columns:repeat(2,minmax(0,1fr));}}\n\n#inova-blocos .inova-cadastro-contato {display:flex;flex-wrap:wrap;align-items:end;gap:5px;margin-bottom:6px;}\n#inova-blocos .inova-cadastro-contato label {flex:1 1 120px;}\n#inova-blocos .inova-cadastro-contato button.inova-controle {min-height:34px;padding:4px 7px!important;font-size:12px!important;}\n";
 inovaStyle.textContent += `
  @media (min-width:721px) {
   #inova-blocos.active:not([hidden]) {grid-template-columns:140px minmax(0,1fr);}
  }
  #inova-blocos.active:not([hidden]) .inova-menu button.inova-controle {
   flex-shrink:0;width:110px!important;min-height:78px!important;font-size:15px!important;
  }
  #inova-blocos .inova-menu .inova-icone {width:33px;height:33px;}
  #inova-blocos .inova-logo:focus-within {outline:2px solid white;outline-offset:3px;}
  #inova-blocos .inova-logo > button[data-documentos-empresa] {
   position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;cursor:pointer;
  }
  @media (max-width:720px) {
   #inova-blocos.active:not([hidden]) .inova-menu button.inova-controle {width:111px!important;}
  }
  #inova-blocos.inova-estoque-aberto .inova-tarja {
   margin-inline:var(--inova-estoque-tarja-esquerda,0px) var(--inova-estoque-tarja-direita,0px)!important;
  }
 `;
 inovaStyle.textContent += `

  #inova-merchan-conteudo {display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,235px),1fr));gap:12px;margin-top:12px;}
  #inova-merchan-conteudo figure {margin:0;padding:10px;border:1px solid var(--linha);border-radius:10px;background:#fff;}
  #inova-merchan-conteudo :is(img,video) {display:block;width:100%;height:auto;max-height:420px;object-fit:contain;border-radius:6px;}
  #inova-merchan-conteudo figcaption {margin-top:8px;color:#24565c;}
  html:has(#inova-blocos.active:not([hidden])) body > header {
   display: none !important;
  }
 `;
 document.head.append(inovaStyle);
 const inovaAreas = [
  ['inicio', 'Início'], ['documentos', 'Documentos'], ['compras', 'Compras'],
  ['comercial', 'Comercial'], ['estoque', 'Estoque'], ['producao', 'Produção'],
  ['servicos', 'Serviços'], ['cadastros', 'Cadastros'], ['adm', 'ADM'], ['entrega', 'Entrega'], ['merchan', 'Merchan']
 ];

 const inovaIconPaths = [
  'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  'M3 19V5h6l2 3h10v11z', 'M2 3h3l3 12h11l2-8H6 M9 20h1 M17 20h1',
  'M3 18l6-6 4 4 8-10 M15 6h6v6', 'M12 2l9 5v10l-9 5-9-5V7z M3 7l9 5 9-5 M12 12v10',
  'M3 21V8l6 4V7l6 5V4h6v17z M7 17h1 M12 17h1 M17 17h1',
  'M14 6l4-4 3 3-4 4 1 3-3 3-4-1-6 7-3-3 7-6-1-4 3-3z',
  'M4 6c0-4 16-4 16 0v12c0 4-16 4-16 0z M4 6c0 4 16 4 16 0 M4 12c0 4 16 4 16 0',
  'M12 2l8 4v6c0 5-4 8-8 10-4-2-8-5-8-10V6z M8 12l3 3 5-6',
  'M2 5h12v12H2z M14 9h4l4 4v4h-8 M7 17a2 2 0 1 0 0 4 2 2 0 1 0 0-4 M18 17a2 2 0 1 0 0 4 2 2 0 1 0 0-4',
  'M3 4h18v12H3z M12 16v5 M8 21h8 M10 7l5 3-5 3z'
 ];
 const inovaButton = ([id, label]) =>
  '<button class="inova-controle" type="button" data-inova-area="' + id + '">' +
  '<svg class="inova-icone" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="' +
  inovaIconPaths[inovaAreas.findIndex(([key]) => key === id)] + '"/></svg><span>' + label + '</span>' + (id === 'adm' ? '<span class="inova-adm-badge" aria-live="polite"></span>' : id === 'compras' ? '<span class="inova-alerta-decisao" data-alerta-compras="todos" hidden></span>' : '') + '</button>';
 inovaPanel.innerHTML =
  '<div class="inova-topo"><div class="inova-marca"><span class="inova-logo"><img src="inova-fachada/topos/inova-blocos.webp" alt=""><button type="button" data-documentos-empresa aria-haspopup="dialog" aria-label="Documentos da empresa — Inova Blocos" title="Documentos da empresa"></button></span></div>' +
  '<span class="inova-topo-titulo">FLUXO EFICIENTE</span><img class="inova-topo-area" src="inova-fachada/topos/inicio.webp" alt=""><span class="inova-topo-entrega" hidden>Entrega</span></div>' +
  '<nav class="inova-menu" aria-label="Áreas do Inova Blocos">' + inovaAreas.map(inovaButton).join('') + '</nav>' +
  '<div class="inova-conteudo"><header class="inova-tarja"><h1 class="inova-tarja-nome">Visão geral</h1></header><div class="inova-painel-rolagem"><div class="inova-barra-controles"><div class="inova-atalhos">' +
  inovaAreas.filter(([id]) => ['comercial', 'estoque', 'compras', 'producao', 'cadastros'].includes(id)).map(inovaButton).join('') +
  '</div><div class="inova-topo-acoes"><button class="inova-controle" type="button" data-inova-laudos aria-expanded="false" aria-controls="inova-adm-laudos" hidden>Testes</button><button class="inova-controle" type="button" data-agenda-facil>Agenda Fácil</button><button class="inova-controle" type="button" data-inova-teste aria-pressed="false">Teste</button><button class="inova-controle" type="button" data-entrega-voltar hidden>Voltar às entregas</button><button class="inova-controle" type="button" data-inova-voltar>Voltar para ITOP</button></div></div><section class="inova-quadro">' +
  '<p class="inova-vazio">Nenhum conteúdo nesta área.</p></section></div></div>';
 for (const band of inovaPanel.querySelectorAll('.inova-topo,.inova-tarja')) {
  band.style.setProperty('color', '#fff', 'important');
  band.style.setProperty('-webkit-text-fill-color', '#fff', 'important');
 }
 main.querySelector('.itop-work-content').append(inovaPanel);
 const logoDocumentos = inovaPanel.querySelector('[data-documentos-empresa]');
 logoDocumentos.addEventListener('click', async () => {
  logoDocumentos.disabled = true;
  try {
   const {abrirDocumentosEmpresa} = await import('./inova-fachada/documentos-empresa.js?v=2');
   if (!inovaPanel.hidden && inovaPanel.classList.contains('active')) {
    abrirDocumentosEmpresa(inovaPanel, window.itopAuthClient);
   }
  } catch {
   window.alert('Não foi possível abrir os documentos da empresa.');
  } finally {
   logoDocumentos.disabled = false;
  }
 });

 const topoAreaTexto = inovaPanel.querySelector('.inova-topo-entrega');
 const imagemTopoArea = inovaPanel.querySelector('.inova-topo-area');
 const inovaTarja = inovaPanel.querySelector('.inova-tarja');
 const inovaTarjaNome = inovaTarja.querySelector('.inova-tarja-nome');
 const acoesTopo = inovaPanel.querySelector('.inova-topo-acoes');
 const painelRolagem = inovaPanel.querySelector('.inova-painel-rolagem');
 const faixaControles = inovaPanel.querySelector('.inova-barra-controles');
 const alinharTarjaEstoque = new ResizeObserver(([{target}]) => {
  if (!target.isConnected) return;
  const area = target.getBoundingClientRect();
  const painel = painelRolagem.getBoundingClientRect();
  const {paddingLeft, paddingRight} = getComputedStyle(target);
  inovaTarja.style.setProperty('--inova-estoque-tarja-esquerda', (area.left - painel.left + parseFloat(paddingLeft)) + 'px');
  inovaTarja.style.setProperty('--inova-estoque-tarja-direita', (painel.right - area.right + parseFloat(paddingRight)) + 'px');
 });
 inovaTarja.append(acoesTopo);
 let inovaAreaVersion = 0;
 let versaoIndicadores = 0;
 function atualizarAdm() {
  if (inovaPanel.hidden || !inovaPanel.classList.contains('active')) return;
  const version = ++versaoIndicadores;
  const current = () => version === versaoIndicadores && !inovaPanel.hidden && inovaPanel.classList.contains('active');
  import('./inova-fachada/areas-testes.js?v=20261204-ordem-estoque')
   .then(({atualizarIndicadoresAdm,atualizarAlertasCompras}) => {
    if(current()) return Promise.all([
     atualizarIndicadoresAdm(inovaPanel,window.itopAuthClient,simulacao,current),
     atualizarAlertasCompras(inovaPanel,window.itopAuthClient,simulacao,current)
    ]);
   }).catch(() => {});
 }
 inovaPanel.addEventListener('inova:solicitacoes',atualizarAdm);
 window.addEventListener('focus',atualizarAdm);
 setInterval(atualizarAdm,10000);
 let areaAtual = 'inicio';
 let simulacao = null;
 const rascunhosCotacao = new Map();
 let modoFormulario = null;
 function capturarCotacao() {
  const form = inovaPanel.querySelector('form.inova-compras:has([data-pedidos])');
  if(!form)return null;
  const pedidos = Array.from(form.querySelector('[data-pedidos]').children, pedido => {
   const campos=Array.from(pedido.querySelectorAll('[name]'));
   return {
    campos:Object.fromEntries(campos.map(campo=>[campo.name,campo.value])),
    unico:pedido.querySelector('[data-unico]').getAttribute('aria-pressed')==='true',
    alterado:campos.some(campo=>campo.tagName==='SELECT'?campo.selectedIndex!==0:campo.value!==campo.defaultValue)
   };
  });
  return {form,pedidos,preenchido:pedidos.length>1 || pedidos.some(p=>p.unico||p.alterado)};
 }
 inovaPanel.addEventListener('inova:cotacao-enviada',event=>{
  const {form,teste}=event.detail;
  if(rascunhosCotacao.get(teste)?.form===form)rascunhosCotacao.delete(teste);
 });
 const laudosBotao = inovaPanel.querySelector('[data-inova-laudos]');
function abrirAgenda(client,teste,painel){
 const host=document.createElement('div');
 document.body.append(host);
 const root=host.attachShadow({mode:'open'});
 root.innerHTML=`<style>
 *{box-sizing:border-box}[hidden]{display:none!important}dialog{width:100vw;max-width:none;height:100dvh;max-height:none;margin:0;border:0;border-radius:16px;padding:0;color:#343143;font:15px system-ui}
 dialog::backdrop{background:#170b32a0}
 header,section{display:flex;align-items:center;justify-content:space-between;gap:10px}
 header{padding:12px 20px;background:linear-gradient(110deg,#58259a,#230946);color:white;font-size:19px}
 main{max-width:1200px;margin:auto;padding:18px}form{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}
 label{font-size:13px;min-width:0}input,textarea,select,button{font:inherit;border-radius:8px;padding:9px}
 input,textarea,select{display:block;margin-top:4px;width:100%;border:1px solid #cbc6de;font-size:16px}
 textarea{resize:vertical}button{cursor:pointer;background:#6552b6;color:white;border:0;padding-inline:15px}
 header button{background:#ffffff24}button:hover{background:#007d78}
 section{grid-column:1/-1}section button{background:#008575}button:disabled{opacity:.6}
 aside{margin-top:15px;border-top:1px solid #ddd;padding-top:12px}article{display:grid;grid-template-columns:1fr 1fr 1fr;gap:5px 14px;padding:12px;border-bottom:1px solid #eee;overflow-wrap:anywhere}
 aside article{grid-template-columns:minmax(0,1fr) auto;align-items:center}article:nth-child(odd){background:#f6f5fc}small{display:block;color:#656075}article div:last-child{grid-column:1/-1;white-space:pre-wrap}
 output{color:#633c87}p{font-size:14px}a{color:#006b66}
 @media(max-width:680px){form,article{grid-template-columns:1fr 1fr}main{padding:12px}label:nth-child(n+5){grid-column:1/-1}}
 dialog[open]{display:flex;flex-direction:column;overflow:hidden}main{width:100%;min-height:0;flex:1;overflow:auto;margin:0 auto}
 [data-agenda-pagina],aside{display:flex;flex-direction:column;min-height:0;flex:1}
 [data-agenda-pagina]{height:100%}aside>div{overflow:auto;min-height:0}
 aside article,aside nav{display:grid;grid-template-columns:2fr 1.2fr 1.1fr 1.1fr 102px;align-items:center;gap:10px;min-width:692px;padding:9px 12px}
 aside article button{display:grid;place-items:center;width:30px;height:30px;padding:0;border-radius:7px}
 aside article button,aside article button:hover{background:transparent;color:#6552b6}
 aside article button:hover{color:#43248f}
 aside article button:focus-visible{outline:2px solid #6552b6}
 aside article svg{pointer-events:none;width:19px;height:19px}
 aside nav{position:sticky;top:0;background:#51418e;color:white;border-radius:8px 8px 0 0}
 aside article span:last-child{display:flex;gap:6px}
 </style><dialog aria-label="Agenda Fácil"><header>Agenda Fácil${teste?' · Teste':''}<button>Fechar</button></header>
 <main><div data-agenda-pagina><section><h2>Contatos</h2><button type="button" data-cadastrar autofocus>Cadastrar</button></section>

 <aside><label>Buscar contatos<input type="search" placeholder="Nome, telefone, cidade, apelido, tipo ou observações"></label>
 <p aria-live="polite">Carregando contatos…</p><div></div></aside></div><div data-agenda-cadastro hidden><section><h2>Cadastrar contato</h2><button type="button" data-voltar>Voltar</button></section><form> <label>Nome *<input name="nome" required maxlength="150"></label>
 <label>Telefone *<input name="telefone" type="tel" required maxlength="40"></label>
 <label>Cidade<input name="cidade" maxlength="120"></label>
 <label>Apelido<input name="cargo" maxlength="120"></label>
 <label>Tipo de contato<select name="tipo_contato"><option value="">Selecione</option><option>Cliente comprador</option><option>Fornecedor</option><option>Caminhoneiro</option><option>Frete Bras</option><option>Indicador de frete</option><option>Loja</option><option>Prefeitura</option><option>Empresa de frete</option><option>Transportadora</option><option>Químicos</option><option>Empresas de entregas</option></select></label>
 <label>Observações<textarea name="obs" rows="2" maxlength="3000"></textarea></label>
 <label>Tipo de chave<select name="tipo_chave_pix"><option value="">Selecione</option><option>Aleatória</option><option>CPF</option><option>CNPJ</option><option>E-mail</option></select></label>
 <label>Chave Pix<input name="chave_pix" maxlength="254"></label>
 <section><output>* Campos obrigatórios</output><button type="submit" disabled>Salvar contato</button></section></form></div><div data-agenda-detalhes hidden><section><h2>Dados do contato</h2><button type="button" data-voltar>Voltar</button></section><article></article></div></main></dialog>`;
 const $=s=>root.querySelector(s);
 const dialog=$('dialog'),form=$('form'),busca=$('aside input'),lista=$('aside div'),status=$('output'),salvar=$('form button');
 const monitor=new MutationObserver(()=>{if(painel.hidden||!painel.isConnected||!painel.classList.contains('active'))dialog.close()});
 monitor.observe(painel,{attributes:true,attributeFilter:['hidden','class']});
 dialog.onclose=()=>{monitor.disconnect();host.remove()};
 $('header button').onclick=()=>dialog.close();
 dialog.showModal();
 const pagina=$('[data-agenda-pagina]'),cadastro=$('[data-agenda-cadastro]'),detalhes=$('[data-agenda-detalhes]');
 const cadastrar=$('[data-cadastrar]'),voltarCadastro=cadastro.querySelector('button');
 let contatoAberto;
 cadastrar.disabled=true;
 function abrirTela(tela,foco){
  for(const parte of [pagina,cadastro,detalhes])parte.hidden=parte!==tela;
  foco.focus();
 }
 let editando;
 function preencher(c){
  editando=c;
  form.reset();
  if(c)for(const campo of form.elements)if(campo.name)campo.value=c[campo.name]??'';
  cadastro.querySelector('h2').textContent=c?'Editar contato':'Cadastrar contato';
  salvar.textContent=c?'Salvar alterações':'Salvar contato';
  status.textContent='* Campos obrigatórios';
  abrirTela(cadastro,form.elements.nome);
 }
 cadastrar.onclick=()=>preencher(null);
 for(const voltar of root.querySelectorAll('[data-voltar]'))voltar.onclick=()=>abrirTela(pagina,voltar.closest('[data-agenda-cadastro]')?cadastrar:contatoAberto||cadastrar);
 const excluindo=new Set();
 const contatos=teste?(teste.agenda??=[]):[];
 const normalizar=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const digitos=s=>s.replace(/\D/g,'');
 function listar(){
  const termo=normalizar(busca.value.trim());
  lista.innerHTML='<nav><span>Nome</span><span>Telefone</span><span>Cidade</span><span>Tipo de contato</span><span>Ações</span></nav>';
  const totaisPorTipo=new Map();
  for(const {tipo_contato:tipo} of contatos)totaisPorTipo.set(tipo,(totaisPorTipo.get(tipo)||0)+1);
  contatos.sort((a,b)=>Number(!a.tipo_contato)-Number(!b.tipo_contato)
   || totaisPorTipo.get(b.tipo_contato)-totaisPorTipo.get(a.tipo_contato)
   || (a.tipo_contato||'').localeCompare(b.tipo_contato||'','pt-BR')
   || a.nome.localeCompare(b.nome,'pt-BR'));
  for(const c of contatos){
   if(!normalizar([c.nome,c.telefone,c.cidade,c.cargo,c.tipo_contato,c.obs].join(' ')).includes(termo)
    && !(/^[+()\d .-]+$/.test(termo)&&digitos(termo)&&digitos(c.telefone).includes(digitos(termo))))continue;
   const item=document.createElement('article');
   const nome=document.createElement('strong'),ver=document.createElement('button');
   nome.textContent=c.nome;
   const icone=(b,acao,figura)=>{
    b.type='button';b.title=acao+' contato';b.setAttribute('aria-label',acao+' '+c.nome);
    b.innerHTML='<svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+figura+'</svg>';
   };
   icone(ver,'Ver','<path d="M2 12Q12 -3 22 12Q12 27 2 12Z"/><circle cx="12" cy="12" r="3"/>');
   ver.onclick=()=>{
    const ficha=detalhes.querySelector('article');
    contatoAberto=ver;
    ficha.replaceChildren();
    for(const [key,label] of Object.entries({nome:'Nome',telefone:'Telefone',cidade:'Cidade',cargo:'Apelido',tipo_contato:'Tipo de contato',tipo_chave_pix:'Tipo de chave',chave_pix:'Chave Pix',obs:'Observações'})){
     const box=document.createElement('div'),title=document.createElement('small'),value=document.createElement(key==='telefone'?'a':key==='nome'?'strong':'span');
     title.textContent=label;
     value.textContent=c[key]||'—';
     if(key==='telefone')value.href='tel:'+c.telefone.replace(/[^+0-9]/g,'');
     box.append(title,value);ficha.append(box);
    }
    abrirTela(detalhes,detalhes.querySelector('button'));
   };
   item.append(nome);
   for(const valor of [c.telefone,c.cidade,c.tipo_contato]){
    const cel=document.createElement('span');cel.textContent=valor||'—';item.append(cel);
   }
   const editar=document.createElement('button'),acoes=document.createElement('span');
   icone(editar,'Editar','<path d="M3 21l1-5L17 3a2.83 2.83 0 0 1 4 4L8 20Z M14 6l4 4"/>');editar.onclick=()=>preencher(c);
   const excluir=document.createElement('button');
   icone(excluir,'Excluir','<path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7"/>');
   editar.disabled=excluir.disabled=excluindo.has(c);
   excluir.onclick=async()=>{
    if(excluindo.has(c) || !confirm('Excluir o contato '+c.nome+' ('+c.telefone+')? Esta ação não pode ser desfeita.'))return;
    excluindo.add(c);
    editar.disabled=excluir.disabled=true;
    let mensagem='Contato excluído.';
    try{
     if(!teste){
      const {data,error}=await client.from('inova_agenda').delete().eq('id',c.id).select('id').single();
      if(error || data?.id!==c.id)throw Error();
     }
     const indice=contatos.indexOf(c);
     if(indice>=0)contatos.splice(indice,1);
    }catch{
     mensagem='Não foi possível confirmar a exclusão. Reabra a agenda para conferir.';
    }finally{
     excluindo.delete(c);
     listar();
     $('p').textContent+=' · '+mensagem;
    }
   };
   acoes.append(ver,editar,excluir);item.append(acoes);
   lista.append(item);
  }
  const n=lista.childElementCount-1;
  $('p').textContent=n?n+(n===1?' contato':' contatos'):termo?'Nenhum contato encontrado.':'Nenhum contato cadastrado.';
 }
 busca.oninput=listar;
 form.onsubmit=async e=>{
  e.preventDefault();
  if(salvar.disabled)return;
  const contato=Object.fromEntries([...new FormData(form)].map(([k,v])=>[k,v.trim()]));
  contato.tipo_contato ||= null;
  if(!contato.nome||!digitos(contato.telefone)){status.textContent='Informe o nome e um telefone com números.';return}
  salvar.disabled=true;voltarCadastro.disabled=true;
  status.textContent='Salvando…';
  try{
   if(!teste){
    const tabela=client.from('inova_agenda');
    const {data,error}=await (editando?tabela.update(contato).eq('id',editando.id):tabela.insert(contato)).select('id').single();
    if(data)contato.id=data.id;
    if(error)throw error;
   }
   if(editando)Object.assign(editando,contato);else contatos.push(contato);editando=null;form.reset();busca.value='';listar();
   status.textContent='* Campos obrigatórios';
   $('p').textContent+=' · '+(teste?'Contato salvo em teste.':'Contato salvo.');
   abrirTela(pagina,cadastrar);
  }catch{status.textContent='Falha ao salvar. Confira a conexão e tente novamente.'}
  finally{salvar.disabled=false;voltarCadastro.disabled=false}
 };
 (async()=>{
  try{
   if(!teste)for(let i=0;dialog.open;i+=200){
    const {data,error}=await client.from('inova_agenda').select('id,nome,telefone,cidade,cargo,tipo_contato,obs,chave_pix,tipo_chave_pix').order('id').range(i,i+199);
    if(error)throw error;
    contatos.push(...data);
    if(data.length<200)break;
   }
   listar();salvar.disabled=false;cadastrar.disabled=false;
  }catch{$('p').textContent='Erro ao carregar a agenda. Feche e abra novamente.'}
 })();
}
 acoesTopo.querySelector('[data-agenda-facil]').onclick=()=>abrirAgenda(window.itopAuthClient,simulacao,inovaPanel);
 const testeBotao = inovaPanel.querySelector('[data-inova-teste]');
 function encerrarTeste() {
  versaoIndicadores++;
  inovaPanel.querySelector('.inova-adm-badge').replaceChildren();
  if(simulacao)rascunhosCotacao.delete(simulacao);
  simulacao = null;
  testeBotao.setAttribute('aria-pressed','false');
  testeBotao.textContent = 'Teste';
 }
 function showInovaArea(id, rascunho, fixarMenu = false) {
  const anterior=capturarCotacao();
  if(anterior?.preenchido)rascunhosCotacao.set(modoFormulario,anterior);
  else if(anterior && rascunhosCotacao.get(modoFormulario)?.form===anterior.form)rascunhosCotacao.delete(modoFormulario);
  modoFormulario=simulacao;
  if(id==='compras' && !rascunho)rascunho=rascunhosCotacao.get(simulacao)?.pedidos;
  if (areaAtual !== id) painelRolagem.scrollTop = 0;
  acoesTopo.querySelector('[data-entrega-voltar]').hidden = true;
  areaAtual = id;
  laudosBotao.hidden = id !== 'adm' || !!simulacao;
  laudosBotao.setAttribute('aria-expanded','false');
  inovaPanel.querySelector('#inova-adm-laudos')?.remove();
  alinharTarjaEstoque.disconnect();
  inovaPanel.classList.toggle('inova-estoque-aberto',id === 'estoque');
  inovaPanel.classList.toggle('inova-cadastros-aberto',id === 'cadastros');
  inovaPanel.classList.toggle('inova-comercial-aberto',id === 'comercial');
  atualizarAdm();
  const version = ++inovaAreaVersion;
  const empty = inovaPanel.querySelector('.inova-vazio');
  inovaPanel.querySelector('.inova-area')?.remove();
  empty.hidden = false;
  empty.textContent = 'Nenhum conteúdo nesta área.';
  if (id === 'comercial') {
   empty.textContent = 'Carregando…';
   const current = () => version === inovaAreaVersion && !inovaPanel.hidden;
   import('./inova-fachada/comercial-testes.js?v=20261211-documentos')
    .then(({mountComercial}) => {
     if (current()) return mountComercial(inovaPanel, window.itopAuthClient, current, simulacao, fixarMenu);
    })
    .catch(() => { if (current()) empty.textContent = 'Não foi possível abrir o Comercial.'; });
  }
  if (['documentos','compras','estoque','producao','cadastros','adm'].includes(id)) {
   empty.textContent = 'Carregando…';
   const current = () => version === inovaAreaVersion && !inovaPanel.hidden;
   import('./inova-fachada/areas-testes.js?v=20261204-ordem-estoque')
    .then(({ mountInovaAreas }) => {
     if (!current()) return;
     mountInovaAreas(inovaPanel, id, window.itopAuthClient, current, simulacao, rascunho);
     const estoque = id === 'estoque' && inovaPanel.querySelector('.inova-estoque-categorias');
     if (estoque) alinharTarjaEstoque.observe(estoque);
    })
    .catch(() => { if (current()) empty.textContent = 'Não foi possível abrir esta área.'; });
  }
  if (id === 'merchan') {
   const area = document.createElement('div');
   area.className = 'inova-area';
   area.innerHTML =
    '<nav class="inova-compras-nav" aria-label="Materiais de Merchan">' +
    '<button class="inova-controle" type="button" aria-pressed="false" aria-controls="inova-merchan-conteudo">Slides Úteis</button>' +
    '<button class="inova-controle" type="button" aria-pressed="false" aria-controls="inova-merchan-conteudo">Vídeos Úteis</button></nav>' +
    '<div id="inova-merchan-conteudo"></div>';
   const botoes = area.querySelectorAll('button');
   const conteudo = area.querySelector('#inova-merchan-conteudo');
   const materiais = [
    [
     ['Cálculo', 'calculo.webp'],
     ['Capacidade de carregamento', 'capacidade-de-carregamento.webp'],
     ['Folheto Inova', 'folheto-inova.webp'],
     ['Comparativo de custo', 'comparativo-de-custo.webp']
    ],
   ];
   const filmes = [
    ['Polimento','polimento','0:49',8424423],
    ['Lavagem','lavagem','1:42',12396271],
    ['Início da Obra','inicio','2:00',12546026],
    ['Cortes para Caixa de Luz','cortes','0:43',7349240],
    ['Kitnet','kitnet','0:48',8181612],
    ['Composição dos Blocos','composicao','0:37',5852426],
    ['Facilidade no Assentamento','assentamento','1:34',11410109],
    ['Comparativo de Tamanho','comparativo','0:59',10195025],
    ['Alinhamento e Esquadramento','alinhamento','2:27',15263687],
    ['Paredes Prontas','paredes','0:45',7776346],
    ['Fiadas','fiadas','0:29',4429487],
    ['Vigas aéreas','vigas','0:34',5775750],
    ['Vigas aéreas 2','vigas2','0:31',5361366],
    ['Economia','economia','2:50'],
    ['Tratamento com tela de vidro','tratamento-com-tela-de-vidro','2:59']
   ];
   const estilo = document.createElement('style');
   estilo.textContent = `
    #inova-merchan-conteudo.videoteca{grid-template-columns:repeat(3,minmax(0,1fr));gap:20px 16px;align-items:start;max-width:1330px;margin:18px auto}
    #inova-merchan-conteudo .filme-cartao{display:grid;min-width:0;gap:8px;align-content:start}
    #inova-merchan-conteudo .filme-cartao .filme>span:last-child{min-height:2.6em}
    #inova-merchan-conteudo .filme>span:last-child,#inova-merchan-conteudo figcaption{text-align:center!important;display:block;width:100%;line-height:1.35}
    #inova-merchan-conteudo figure.filme-cartao{position:relative;display:grid;grid-template-columns:minmax(0,1fr);gap:10px}
    #inova-merchan-conteudo figure.filme-cartao>:is(a,button){display:block;aspect-ratio:3/2;width:100%;overflow:hidden;border-radius:7px;cursor:pointer;padding:0!important;border:none!important;box-shadow:none!important;background:#eef4f4!important}
    #inova-merchan-conteudo figure.filme-cartao img{width:100%!important;height:100%!important;max-height:none!important;object-fit:cover!important;object-position:center top}
    #inova-merchan-conteudo figure.filme-cartao label{top:8px;right:8px}
    #inova-merchan-conteudo figure.filme-cartao:has(:checked)>:is(a,button){outline:3px solid #7340cc}
    #inova-merchan-conteudo figure small:empty{display:none}
    #inova-merchan-conteudo .filme-cartao{position:relative}
    #inova-merchan-conteudo .filme-cartao label{position:absolute;top:0;right:0;z-index:2;padding:11px;cursor:pointer}
    #inova-merchan-conteudo .filme-cartao input{appearance:auto!important;width:21px!important;height:21px!important;min-height:21px!important;margin:0;accent-color:#6736bf;cursor:pointer;box-shadow:0 1px 6px #0006}
    #inova-merchan-conteudo .filme-cartao:has(:checked) .cartaz{outline:3px solid #7340cc}
    #inova-blocos .filme-acoes{display:flex;flex-wrap:wrap;align-items:center;gap:10px}
    #inova-blocos .filme-acoes button{background:#543398!important;color:white!important;-webkit-text-fill-color:white!important;border:none!important;border-radius:9px!important;padding:8px 22px!important;min-height:42px;cursor:pointer}
    #inova-blocos .filme-acoes button:last-of-type{background:#08764d!important}
    #inova-blocos .filme-acoes button:disabled{cursor:default}
    #inova-merchan-conteudo .filme{display:grid;gap:10px;width:100%;min-width:0;padding:0!important;background:none!important;color:#124d45!important;-webkit-text-fill-color:#124d45!important;border:none!important;box-shadow:none!important;text-align:left;font:600 16px/1.3 system-ui;cursor:pointer}
    #inova-merchan-conteudo .cartaz{position:relative;display:block;aspect-ratio:9/16;overflow:hidden;background:#162b2b;border-radius:12px;box-shadow:0 4px 12px #092f302b}
    #inova-merchan-conteudo .cartaz img{height:100%;max-height:none;object-fit:cover}
    #inova-merchan-conteudo .cartaz:after{content:"";position:absolute;inset:60% 0 0;background:linear-gradient(transparent,#06151dbc)}
    #inova-merchan-conteudo .cartaz svg{width:36px;position:absolute;bottom:12px;left:12px;z-index:1;transition:transform .15s}
    #inova-merchan-conteudo .filme:is(:hover,:focus-visible) svg{transform:scale(1.14)}
    #inova-merchan-conteudo .cartaz small{position:absolute;bottom:13px;right:12px;z-index:1;color:white;-webkit-text-fill-color:white;font:600 13px system-ui}
    #inova-blocos dialog.inova-cinema{position:fixed;inset:0;margin:auto;padding:0;max-width:96vw;max-height:96dvh;width:fit-content;border:0;background:#101719;color:white;border-radius:14px}
    #inova-blocos dialog.inova-cinema::backdrop{background:#04090bec}
    #inova-blocos .inova-cinema header{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:8px 14px;color:white}
    #inova-blocos .inova-cinema video{display:block;width:min(94vw,46.125dvh);height:min(167.11vw,82dvh);object-fit:contain;background:black}
    #inova-blocos .inova-cinema video.horizontal{width:min(94vw,145.77dvh);height:min(52.875vw,82dvh)}
    #inova-blocos .inova-cinema [role=status]:not(:empty){display:block;padding:12px;max-width:88vw}
    @media(min-width:1270px){#inova-merchan-conteudo.videoteca{grid-template-columns:repeat(6,minmax(0,1fr))}}
    @media(max-width:790px){#inova-merchan-conteudo.videoteca{grid-template-columns:repeat(2,minmax(0,1fr));gap:16px 10px}#inova-merchan-conteudo .filme{font-size:14px}}
   `;
   area.append(estilo);
   const tabelaVideos='inova_merchan_videos';
   const apresentacao=['APRESENTAÇÃO',null];
   async function arquivoSlide([titulo,arquivo],signal){
    if(arquivo){
     const resposta=await fetch('inova-fachada/merchan/'+arquivo,{signal});
     if(!resposta.ok)throw Error();
     const blob=await resposta.blob();
     if(!blob.size||!blob.type.startsWith('image/'))throw Error();
     return new File([blob],titulo+'.webp',{type:'image/webp'});
    }
        const {data,error} = await window.itopAuthClient.from('inova_merchan_apresentacao').select('parte,conteudo').gte('parte',0).order('parte');
        if (error || data?.length!==32 || data.some((p,i)=>p.parte!==i)) throw Error();
        const pdf = new Blob(data.map(p=>Uint8Array.from(atob(p.conteudo),c=>c.charCodeAt(0))),{type:'application/pdf'});
        if (pdf.size!==11489452) throw Error();
    return new File([pdf],titulo+'.pdf',{type:'application/pdf'});
   }
   async function arquivoFilme([titulo,idVideo,,bytes],signal){
    let blob;
    if(bytes){
     const {data,error}=await window.itopAuthClient.from(tabelaVideos).select('parte,conteudo')
      .eq('video',idVideo).gte('parte',0).order('parte').abortSignal(signal);
     if(error || !data?.length || data.some((p,i)=>p.parte!==i))throw Error();
     blob=new Blob(data.map(p=>Uint8Array.from(atob(p.conteudo),c=>c.charCodeAt(0))),{type:'video/mp4'});
     if(blob.size!==bytes)throw Error();
    }else{
     const resposta=await fetch('inova-fachada/merchan/'+idVideo+'.mp4',{signal});
     if(!resposta.ok)throw Error();
     blob=await resposta.blob();
     if(!blob.size || blob.type.includes('html'))throw Error();
    }
    return new File([blob],titulo+'.mp4',{type:'video/mp4'});
   }
   function baixarFilme(arquivo){
    const a=document.createElement('a');
    a.href=URL.createObjectURL(arquivo);
    a.download=arquivo.name;
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),60000);
   }
   // ZIP sem recompressão para baixar vários MP4 em uma única operação.
   async function pacote(files){
    if(files.length===1)return files[0];
    const tabela=Uint32Array.from({length:256},(_,c)=>{
     for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0);
     return c;
    });
    const partes=[],indice=[];
    let offset=0,tamanho=0;
    for(const file of files){
     let crc=-1;
     for(const b of new Uint8Array(await file.arrayBuffer()))crc=tabela[(crc^b)&255]^(crc>>>8);
     const nome=new TextEncoder().encode(file.name);
     const h=new DataView(new ArrayBuffer(30));
     h.setUint32(0,0x04034b50,true);
     h.setUint16(4,20,true);
     h.setUint16(6,2048,true);
     h.setUint16(12,33,true);
     h.setUint32(14,~crc,true);
     h.setUint32(18,file.size,true);
     h.setUint32(22,file.size,true);
     h.setUint16(26,nome.length,true);
     const d=new DataView(new ArrayBuffer(46));
     d.setUint32(0,0x02014b50,true);
     d.setUint16(4,20,true);
     new Uint8Array(d.buffer,6).set(new Uint8Array(h.buffer,4));
     d.setUint32(42,offset,true);
     partes.push(h,nome,file);
     indice.push(d,nome);
     offset+=30+nome.length+file.size;
     tamanho+=46+nome.length;
    }
    const fim=new DataView(new ArrayBuffer(22));
    fim.setUint32(0,0x06054b50,true);
    fim.setUint16(8,files.length,true);
    fim.setUint16(10,files.length,true);
    fim.setUint32(12,tamanho,true);
    fim.setUint32(16,offset,true);
    return new File([...partes,...indice,fim],(tipo==='slides'?'Slides':'Videos')+' Inova.zip',{type:'application/zip'});
   }
   const barra=document.createElement('div');
   barra.className='filme-acoes';
   barra.innerHTML='<button type="button">Baixar</button><button type="button">WhatsApp</button><small role="status"></small>';
   barra.hidden=true;
   botoes[1].after(barra);
   const [baixar,compartilhar,aviso]=barra.children;
   const marcados=new Set();
   let prontos,controle,tipo;
   function atualizar(ocupado=false){
    baixar.disabled=compartilhar.disabled=ocupado||!marcados.size;
    conteudo.querySelectorAll('.filme-cartao input').forEach(c=>c.disabled=ocupado);
    if(!ocupado){
     prontos=null;
     aviso.textContent=marcados.size ? marcados.size+(marcados.size===1?' selecionado':' selecionados') : 'Marque os '+tipo+' nas capas';
    }
   }
   function cartaoFilme(filme,item){
    const cartao=document.createElement('div');
    cartao.className='filme-cartao';
    adicionarSelecao(cartao,filme);
    cartao.prepend(item);
    return cartao;
   }
   function adicionarSelecao(cartao,filme){
    cartao.classList.add('filme-cartao');
    cartao.insertAdjacentHTML('beforeend','<label><input type="checkbox"></label>');
    const caixa=cartao.querySelector('input');
    caixa.setAttribute('aria-label','Selecionar '+filme[0]);
    caixa.onchange=()=>{
     if(caixa.checked)marcados.add(filme);else marcados.delete(filme);
     atualizar();
    };
   }
   async function executar(enviar){
    const {signal}=controle=new AbortController();
    const valido=()=>!signal.aborted&&barra.isConnected;
    atualizar(true);
    let files=prontos;
    try{
     if(!files){
      files=[];
      for(const filme of marcados){
       aviso.textContent='Preparando '+(files.length+1)+' de '+marcados.size+'…';
       files.push(await (tipo==='slides'?arquivoSlide:arquivoFilme)(filme,signal));
       if(!valido())return;
      }
     }
     prontos=null;
     if(enviar && navigator.share && navigator.canShare?.({files})){
      if(navigator.userActivation?.isActive===false){
       prontos=files;
       aviso.textContent='Tudo pronto. Toque de novo em WhatsApp.';
       return;
      }
      try{
       await navigator.share({files});
       if(valido())atualizar();
       return;
      }catch(e){if(e.name==='AbortError'||!valido())return;}
     }
     const arquivo=await pacote(files);
     if(!valido())return;
     baixarFilme(arquivo);
     if(enviar){
      const abrir=document.createElement('a');
      abrir.href='https://wa.me/?text='+encodeURIComponent('Inova Blocos — '+[...marcados].map(f=>f[0]).join(', '));
      abrir.target='_blank';abrir.rel='noopener';abrir.textContent='Abrir WhatsApp';
      aviso.replaceChildren(files.length>1?'Extraia o ZIP e anexe os arquivos na conversa. ':'Anexe o arquivo baixado na conversa. ',abrir);
     }else atualizar();
    }catch(e){
     if(valido())aviso.textContent='Não foi possível preparar os arquivos. Tente novamente.';
    }finally{
     if(valido()){
      baixar.disabled=compartilhar.disabled=false;
      conteudo.querySelectorAll('.filme-cartao input').forEach(c=>c.disabled=false);
     }
    }
   }
   baixar.onclick=()=>executar(false);
   compartilhar.onclick=()=>executar(true);
   async function reproduzir(filme){
    const [titulo,idVideo,,bytes]=filme;
    const janela=document.createElement('dialog');
    janela.className='inova-cinema';
    janela.setAttribute('aria-label',titulo);
    janela.innerHTML='<header><strong></strong><button type="button" class="inova-controle" autofocus>Fechar</button></header><span role="status">Carregando vídeo…</span><video controls playsinline></video>';
    const player=janela.querySelector('video'),aviso=janela.querySelector('span');
    janela.querySelector('strong').textContent=titulo;
    const abortar=new AbortController();
    let url;
    janela.querySelector('button').onclick=()=>janela.close();
    janela.onclose=()=>{
     abortar.abort();
     player.pause();player.removeAttribute('src');player.load();
     if(url)URL.revokeObjectURL(url);
     janela.remove();
    };
    area.append(janela);
    janela.showModal();
    player.onloadedmetadata=()=>{
     player.classList.toggle('horizontal',player.videoWidth>player.videoHeight);
     aviso.textContent='';
    };
    player.onerror=()=>{aviso.textContent='Não foi possível reproduzir o vídeo. Feche e tente novamente.';};
    try{
     if(bytes){
      const blob=await arquivoFilme(filme,abortar.signal);
      if(!janela.open || !janela.isConnected)return;
      url=URL.createObjectURL(blob);
     }
     player.src=url || 'inova-fachada/merchan/'+idVideo+'.mp4';
     await player.play();
    }catch(e){
     if(janela.open)aviso.textContent=e.name==='NotAllowedError'?'Toque em reproduzir.':'Não foi possível carregar o vídeo. Confira sua conexão e tente novamente.';
    }
   }
   async function mostrarFilmes(){
    conteudo.replaceChildren();
    const capas=new Map();
    for(const filme of filmes){
     const [titulo,slug,tempo]=filme;
     const item=document.createElement('button');
     item.type='button';item.className='filme';
     item.setAttribute('aria-label','Assistir '+titulo);
     item.innerHTML='<span class="cartaz"><img alt=""><svg aria-hidden="true" viewBox="0 0 40 40"><circle cx="20" cy="20" r="19" fill="white"/><path d="M16 11L30 20L16 29Z" fill="#005648"/></svg><small>'+tempo+'</small></span><span>'+titulo+'</span>';
     item.onclick=()=>reproduzir(filme);
     capas.set(slug,item.querySelector('img'));
     conteudo.append(cartaoFilme(filme,item));
    }
    try{
     const {data,error}=await window.itopAuthClient.from(tabelaVideos).select('video,conteudo').eq('parte',-1);
     if(error)throw error;
     for(const {video,conteudo:imagem} of data)if(capas.has(video))capas.get(video).src='data:image/webp;base64,'+imagem;
    }catch{
     if(conteudo.querySelector('.filme'))conteudo.append('Capas indisponíveis. Reabra Vídeos Úteis para tentar novamente.');
    }
   }
   botoes.forEach((botao, indice) => {
    botao.addEventListener('click', () => {
     if (botao.getAttribute('aria-pressed') === 'true') return;
     botoes.forEach(item => item.setAttribute('aria-pressed', String(item === botao)));
     const videos = indice === 1;
     controle?.abort();
     marcados.clear();
     barra.hidden=false;
     tipo=videos?"vídeos":"slides";
     atualizar();
     conteudo.classList.toggle('videoteca',videos);
     if(videos){void mostrarFilmes();return;}
     conteudo.innerHTML = materiais[indice].map(([titulo, arquivo]) => {
      const url = 'inova-fachada/merchan/' + arquivo;
      const midia = '<a href="' + url + '" target="_blank" rel="noopener"><img loading="lazy" src="' + url + '" alt="' + titulo + '"></a>';
      return '<figure>' + midia + '<figcaption>' + titulo + '</figcaption></figure>';
     }).join('');
     conteudo.querySelectorAll('figure').forEach((fig,i)=>adicionarSelecao(fig,materiais[indice][i]));
     {
      const figura = document.createElement('figure');
      figura.innerHTML = '<button type="button" data-abrir-slide aria-label="Visualizar apresentação em PDF"><img alt="Inova Blocos"></button>'+
       '<figcaption>APRESENTAÇÃO</figcaption><small role="status"></small>';
      adicionarSelecao(figura,apresentacao);
      conteudo.append(figura);
      const tabela = 'inova_merchan_apresentacao';
      const aviso = figura.querySelector('small');
      const cliente = window.itopAuthClient;
      async function capa() {
       try {
        const {data} = await cliente.from(tabela).select('conteudo').eq('parte',-1).single();
        if (data) figura.querySelector('img').src = 'data:image/jpeg;base64,' + data.conteudo;
       } catch { figura.querySelector('img').hidden = true; }
      }
      void capa();
      figura.addEventListener('click', async e => {
       const acao = e.target.closest('button');
       if (!acao || acao.disabled) return;
       const aba = window.open('about:blank','_blank');
       if (!aba) { aviso.textContent='Permita abrir outra aba para visualizar o PDF.'; return; }
       if (aba) { aba.opener=null; aba.document.body.textContent='Carregando apresentação…'; }
       const controles = figura.querySelectorAll('button');
       controles.forEach(b=>b.disabled=true);
       aviso.textContent='Carregando apresentação…';
       try {
        const pdf=await arquivoSlide(apresentacao);
        const url=URL.createObjectURL(pdf);
        setTimeout(()=>URL.revokeObjectURL(url),120000);
        aba.location.replace(url);
        aviso.textContent='';
       } catch {
        aba?.close();
        aviso.textContent='Não foi possível carregar a apresentação. Confira a conexão e tente novamente.';
       } finally { controles.forEach(b=>b.disabled=false); }
      });
     }
    });
   });
   empty.hidden = true;
   empty.after(area);
  }
  if (id === 'entrega') {
   empty.textContent = 'Carregando…';
   const current = () => version === inovaAreaVersion && !inovaPanel.hidden;
   import('./inova-fachada/entrega.js?v=campo-url-4')
    .then(({montarEntrega}) => { if (current()) montarEntrega(inovaPanel, window.itopAuthClient, current, simulacao); })
    .catch(() => { if (current()) empty.textContent = 'Não foi possível abrir Entrega.'; });
  }
  const label = inovaAreas.find(([key]) => key === id)[1];
  const topoEmTexto = id === 'entrega' || id === 'merchan';
  imagemTopoArea.hidden = topoEmTexto;
  topoAreaTexto.hidden = !topoEmTexto;
  if (topoEmTexto) topoAreaTexto.textContent = label;
  else imagemTopoArea.src = 'inova-fachada/topos/' + id + '.webp';
  inovaTarjaNome.textContent = id === 'inicio' ? 'Visão geral' : label;
  faixaControles.hidden = id !== 'inicio';
  for (const button of inovaPanel.querySelectorAll('button.inova-controle')) {
   const selected = button.dataset.inovaArea === id;
   if (button.dataset.inovaArea) button.setAttribute('aria-current', selected ? 'page' : 'false');
   // O tema global da ITOP também define fundos de botões com !important.
   button.style.setProperty('color', '#fff', 'important');
   button.style.setProperty('-webkit-text-fill-color', '#fff', 'important');
  }
 }
 showInovaArea('inicio');
 inovaPanel.addEventListener('click', event => {
  const control = event.target.closest('button');
  if (control?.hasAttribute('data-inova-voltar')) {
   if(simulacao)inovaPanel.querySelector('.inova-area')?.remove();
   encerrarTeste();
   showInovaArea('inicio');
   switchModule('sondagem');
  } else if (control === laudosBotao && areaAtual === 'adm' && !simulacao && !inovaPanel.hidden) {
   const painel = inovaPanel.querySelector('#inova-adm-laudos');
   if (painel) {
    painel.remove();
    laudosBotao.setAttribute('aria-expanded','false');
    return;
   }
   const destino = document.createElement('div');
   destino.id = 'inova-adm-laudos';
   destino.className = 'inova-area inova-adm-laudos';
   destino.textContent = 'Carregando testes e análises…';
   painelRolagem.prepend(destino);
   painelRolagem.scrollTop = 0;
   laudosBotao.setAttribute('aria-expanded','true');
   import('./inova-fachada/laudos-laboratorio.js?v=4')
    .then(({montarLaudos}) => {
     if (destino.isConnected && !inovaPanel.hidden) {
      return montarLaudos(destino, window.itopAuthClient, {noAdm:true});
     }
    })
    .catch(() => {
     if (destino.isConnected) destino.textContent = 'Não foi possível abrir os testes e análises.';
    });
  } else if (control?.hasAttribute('data-inova-teste')) {
   const cotacao=capturarCotacao();
   if(cotacao?.form.querySelector('[type=submit]:disabled'))return;
   const rascunho=!simulacao && cotacao?.preenchido ? cotacao.pedidos : null;
   if (simulacao) {
    inovaPanel.querySelector('.inova-area')?.remove();
    encerrarTeste();
   }
   else {
    inovaPanel.querySelector('.inova-adm-badge').replaceChildren();
    simulacao = {pedidos:[], anexos:new Map(), sequencia:0};
    testeBotao.setAttribute('aria-pressed','true');
    testeBotao.textContent = 'Teste ativo';
   }
   showInovaArea(areaAtual, rascunho);
  } else if (control?.dataset.inovaArea) {
   const fixarMenu = control.dataset.inovaArea === 'comercial' && !!control.closest('.inova-menu');
   showInovaArea(control.dataset.inovaArea, undefined, fixarMenu);
  }
 });
 inovaTab.addEventListener('click', () => {
  if (!inovaTab.hidden) {
   showInovaArea('inicio');
   switchModule(inovaPanel.id);
   atualizarAdm();
  }
 });

 let inovaAccessCheck = 0;
 function hideInova() {
  rascunhosCotacao.clear();
  encerrarTeste();
  inovaAreaVersion += 1;
  inovaPanel.querySelector('.inova-area')?.remove();
  inovaPanel.querySelector('#inova-adm-laudos')?.remove();
  inovaAccessCheck += 1;
  if (inovaPanel.classList.contains('active')) switchModule('sondagem');
  inovaTab.hidden = inovaPanel.hidden = true;
 }
 async function verifyInovaAccess(profile) {
  if (profile?.papel !== 'administrador') {
   hideInova();
   return;
  }
  const check = ++inovaAccessCheck;
  try {
   const {data, error} = await window.itopAuthClient.rpc('inova_compras_e_administrador');
   if (check !== inovaAccessCheck || error) return;
   if (data === true) {
    inovaTab.hidden = inovaPanel.hidden = false;
   } else {
    hideInova();
   }
  } catch {
   // Uma falha temporária de rede não interrompe uma sessão já autorizada.
  }
 }
 window.addEventListener('itop:authorized', event => void verifyInovaAccess(event.detail));
 window.addEventListener('itop:logged-out', hideInova);
 if (document.documentElement.classList.contains('itop-authorized')) {
  void verifyInovaAccess(window.itopAuthorizedProfile);
 }
 try {
  for (const key of Object.keys(localStorage)) {
   if (key.startsWith('inova-abertura:')) localStorage.removeItem(key);
  }
 } catch {
  // A tela vazia funciona mesmo sem armazenamento local.
 }

 const tabs=[...document.querySelectorAll('.nav-tab[data-module]')];
 function sync(){tabs.forEach(tab=>tab.setAttribute('aria-current',tab.classList.contains('active')?'page':'false'));}
 tabs.forEach(tab=>{tab.addEventListener('click',()=>{sync();if(mq.matches){menu.open=false;document.querySelector('.module.active')?.scrollIntoView({behavior:'smooth',block:'start'});}});});
 new MutationObserver(sync).observe(document.querySelector('nav.nav-tabs'),{subtree:true,attributes:true,attributeFilter:['class']});
 const action=document.getElementById('simulateEnergy')?.closest('.actions');
 if(action)document.querySelector('#pacote')?.append(action);
 sync();

 const telemedicineScript = document.createElement('script');
 telemedicineScript.src = 'telemedicina.js?v=20261128-artes';
 document.head.append(telemedicineScript);
})();

/* Canais e procedimentos da ITOP TV são dois materiais independentes. */
(() => {
  const cover = document.querySelector('#svas-area a.training-cover[href="itop-tv-canais-disponiveis.webp"]');
  const channels = cover?.closest('.training-card');
  const pdf = channels?.querySelector('a.training-open');
  if (!pdf) return;

  const procedures = channels.cloneNode(true);
  const proceduresCover = procedures.querySelector('a.training-cover');
  proceduresCover.href = pdf.href;
  proceduresCover.setAttribute('aria-label', 'Visualizar PDF de procedimentos da ITOP TV');
  const image = proceduresCover.querySelector('img');
  image.src = 'sva-capa-1.png';
  image.alt = 'ITOP TV — Procedimentos';
  procedures.querySelector('h3').textContent = 'ITOP TV — Procedimentos';
  channels.after(procedures);

  channels.querySelector('h3').textContent = 'ITOP TV — Canais disponíveis';
  channels.querySelector('p').textContent = 'Consulte a grade de canais da ITOP TV.';
  channels.querySelector('.training-format').textContent = 'GRADE DE CANAIS';
  channels.querySelector('.training-meta span:last-child')?.remove();
  pdf.href = cover.href;
  pdf.textContent = 'Ver canais disponíveis';
  channels.querySelector('.training-download')?.remove();
})();

(() => {
  const style = document.createElement('style');
  style.textContent = `
    html body main .module[id] :is(.training-wa,.useful-link-wa,#supportWhatsApp,#energiaWhatsapp,#sondagemWhatsapp,#pacoteWhatsapp,#shareClosing,a[href*="wa.me/"],a[href*="whatsapp.com/"]),
    html body dialog[id] :is(#webPDF,#appPDF,#openWebChat) {
      box-sizing: border-box;
      display: inline-grid;
      place-items: center;
      position: relative;
      width: 44px !important;
      height: 44px !important;
      min-width: 44px !important;
      min-height: 44px !important;
      padding: 0 !important;
      border: 0 !important;
      border-radius: 9px !important;
      background: transparent !important;
      font-size: 0 !important;
    }
    html body main .module[id] :is(.training-wa,.useful-link-wa,#supportWhatsApp,#energiaWhatsapp,#sondagemWhatsapp,#pacoteWhatsapp,#shareClosing,a[href*="wa.me/"],a[href*="whatsapp.com/"])::before,
    html body dialog[id] :is(#webPDF,#appPDF,#openWebChat)::before {
      content: '';
      position: absolute;
      inset: 3px;
      clip-path: inset(0 round 9px);
      background: transparent url("data:image/png;base64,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") center / 38px 38px no-repeat !important;
      pointer-events: none;
    }
    html body dialog[id] :is(#webPDF,#appPDF,#openWebChat) :is(strong,span) {
      font-size: 0 !important;
    }
    html body :is(.training-wa,.useful-link-wa,#supportWhatsApp,#energiaWhatsapp,#sondagemWhatsapp,#pacoteWhatsapp,#shareClosing,#webPDF,#appPDF,#openWebChat)[hidden] {
      display: none !important;
    }
    html body :is(.training-wa,.useful-link-wa,#supportWhatsApp,#energiaWhatsapp,#sondagemWhatsapp,#pacoteWhatsapp,#shareClosing,#webPDF,#appPDF,#openWebChat):focus-visible {
      outline: 2px solid #00134c;
      outline-offset: 2px;
    }
  `;
  document.head.append(style);
  const shareLabels = { webPDF: 'Baixar ou compartilhar PDF pelo WhatsApp', appPDF: 'Compartilhar PDF pelo aplicativo', openWebChat: 'Abrir conversa no WhatsApp Web' };
  for (const [id, label] of Object.entries(shareLabels)) {
    const button = document.getElementById(id);
    if (!button) continue;
    button.setAttribute('aria-label', label);
    button.title = label;
  }
})();

/* Use a sequência da lateral como referência para os atalhos da U.V.I. */
(() => {
  const sidebar = [...document.querySelectorAll('.itop-link-menu a.itop-shortcut')];
  const grid = document.querySelector('#usefulLinksPanel .useful-links-grid');
  if (!sidebar.length || !grid) return;

  const netz = sidebar.find(link => link.href === 'https://www.netzenergia.com.br/');
  const mkMovidesk = sidebar.find(link => link.hostname === 'mksolutions.movidesk.com');
  if (netz && mkMovidesk) {
    mkMovidesk.after(netz);
    sidebar.splice(sidebar.indexOf(netz), 1);
    sidebar.splice(sidebar.indexOf(mkMovidesk) + 1, 0, netz);
  }

  const dryRecharge = sidebar.find(link => link.hostname === 'itop.drytelecom.tech');
  const brazRecharge = sidebar.find(link => link.href === 'https://parceiro.brazmovel.com.br/');
  if (dryRecharge && brazRecharge) {
    dryRecharge.after(brazRecharge);
    sidebar.splice(sidebar.indexOf(brazRecharge), 1);
    sidebar.splice(sidebar.indexOf(dryRecharge) + 1, 0, brazRecharge);
    brazRecharge.title = 'Recarga Braz';
    brazRecharge.setAttribute('aria-label', 'Recarga Braz (abre em nova aba)');
    brazRecharge.querySelector('img').alt = 'Recarga Braz';
  }

  const links = [...grid.querySelectorAll('.useful-link-item')];
  const sidebarOrder = new Map(sidebar.map((link, position) => [link.href, position]));
  const primaryLink = item => item.querySelector('a.useful-link');
  const position = item => sidebarOrder.get(primaryLink(item)?.href) ?? sidebar.length;
  links.sort((first, second) => position(first) - position(second));
  grid.append(...links);
  grid.style.setProperty('grid-template-columns', 'minmax(0, 1fr)', 'important');

  const zeusUrl = 'https://administrator.tipbrasil.com.br/zeus_admin/cp_zeus/login';
  const covers = new Map([
    ['mkbot.itop.net.br/mk/mkcore/Login/', 'capas/link-portal-mk.webp?v=20261122-artes'],
    ['mksolutions.movidesk.com/Account/Login', 'capas/link-mk-movidesk.webp?v=20261122-artes'],
    ['tip.movidesk.com/Ticket/Create', 'capas/link-tip-movidesk.webp?v=20261122-artes'],
    ['easy2use.com.br/mvno/wp-login.php', 'capas/link-tip-easy.webp?v=20261122-artes'],
    ['tip.movidesk.com/kb/pt-br/article/526696/portabilidade-via-easy-servicos', 'capas/link-tip-manual.webp?v=20261122-artes'],
    ['administrator.tipbrasil.com.br/zeus_admin/cp_zeus/login', 'capas/link-tip-zeus.webp?v=20261122-artes'],
    ['site.dryconecta.com.br/ativar-chip/informacoes-basicas', 'capas/link-dry-ativar.webp?v=20261122-artes'],
    ['www.tim.com.br/para-voce/cobertura-e-roaming/mapa-de-cobertura', 'capas/link-dry-cobertura.webp?v=20261122-artes'],
    ['itop.drytelecom.tech/index.php', 'capas/link-dry-recargas.webp?v=20261122-artes'],
    ['vivo.com.br/para-voce/por-que-vivo/qualidade/cobertura', 'capas/link-braz-cobertura.webp?v=20261122-artes'],
    ['parceiro.brazmovel.com.br/', 'capas/link-braz-recargas.webp?v=20261122-artes'],
    ['www.google.com/maps/d/u/0/viewer', 'capas/link-itop-fibra.webp?v=20261122-artes'],
    ['www.portaldoassinante.com/itoptelecom/login', 'capas/link-assinante.webp?v=20261122-artes'],
    ['tarefas.fluxoeficiente.com/sectors', 'capas/link-tarefas.webp?v=20261122-artes'],
    ['www.netzenergia.com.br/', 'capas/link-netz.webp?v=20261122-artes'],
    ['remuneratop.itop.net.br/product/', 'capas/link-remunera.webp?v=20261122-artes'],
    ['www.playhub.com.br/APP/login', 'capas/link-playhub.webp?v=20261122-artes'],
    ['plataforma.celetihub.com.br/login', 'capas/link-celeti.webp?v=20261122-artes'],
    ['dashboard.aliviaapp.com.br/authentication/sign-in', 'capas/link-telemedicina.webp?v=20261122-artes'],
    ['consultanumero.abrtelecom.com.br/consultanumero/consulta/consultaHistoricoRecenteCtg', 'capas/link-consulta-numero.webp?v=20261122-artes'],
  ]);
  const coverFor = link => {
    const url = new URL(link.href);
    return covers.get(url.host + url.pathname);
  };

  for (const link of sidebar) {
    const cover = coverFor(link);
    if (cover) link.querySelector('img').src = cover;
  }
  for (const item of links) {
    const link = primaryLink(item);
    const cover = link && coverFor(link);
    if (link && link.href === brazRecharge?.href) {
      item.querySelector('.useful-link-copy strong').textContent = 'Recarga Braz';
      item.querySelector('.itop-useful-cover').alt = 'Recarga Braz';
    }
    if (cover) item.querySelector('.itop-useful-cover').src = cover;
  }
  const shortcut = sidebar.find(link => link.href === zeusUrl);
  if (shortcut) {
    shortcut.title = 'TIP Zeus';
    shortcut.setAttribute('aria-label', 'TIP Zeus (abre em nova aba)');
    const image = shortcut.querySelector('img');
    image.alt = 'TIP Zeus';
  }

  const card = links.find(item => primaryLink(item)?.href === zeusUrl);
  if (card) {
    card.querySelector('.useful-link-copy strong').textContent = 'TIP Zeus';
    const image = card.querySelector('.itop-useful-cover');
    image.alt = 'TIP Zeus';
    const coverLink = document.createElement('a');
    coverLink.href = zeusUrl;
    coverLink.target = '_blank';
    coverLink.rel = 'noopener noreferrer';
    image.replaceWith(coverLink);
    coverLink.append(image);
  }
})();

/* Cartões de materiais e atalhos com ações compactas sob o título. */
(() => {
  const style = document.createElement('style');
  style.textContent = `
    html body main .module[id] .itop-compact-card.itop-compact-card {
      display: grid !important;
      grid-template: "cover title" auto "cover details" auto "cover actions" auto / clamp(82px, 13vw, 140px) minmax(0, 1fr) !important;
      gap: 5px 16px !important;
      align-items: center !important;
      padding: 12px 14px !important;
    }
    html body main .module[id] .itop-compact-card > :is(.training-cover,.itop-useful-cover,.itop-compact-cover) {
      grid-area: cover !important;
      width: 100% !important;
      min-width: 0 !important;
      height: auto !important;
      align-self: center !important;
    }
    html body main .module[id] .itop-compact-card > :is(h3,.useful-link-copy) { grid-area: title !important; margin: 0 !important; }
    html body main .module[id] .itop-compact-card > :is(p,.training-meta) { display: none !important; }
    html body main .module[id] .itop-compact-card > .training-card-top {
      display: block !important;
      grid-area: details !important;
      margin: 0 !important;
    }
    html body main .module[id] .itop-compact-card .training-monogram { display: none !important; }
    html body main .module[id] .itop-compact-card > :is(.training-actions,.useful-link-actions) {
      grid-area: actions !important;
      display: flex !important;
      align-items: center !important;
      justify-content: flex-start !important;
      flex-wrap: wrap !important;
      gap: 8px !important;
      margin: 0 !important;
    }
    html body main .module[id] .itop-compact-card.itop-compact-card :is(.training-open,.training-download,.useful-link,.useful-link-copy-btn) {
      box-sizing: border-box !important;
      display: inline-flex !important;
      justify-content: center !important;
      align-items: center !important;
      width: min(134px, 100%) !important;
      min-width: 0 !important;
      height: 30px !important;
      min-height: 30px !important;
      padding: 0 8px !important;
      margin: 0 !important;
      background: #000000 !important;
      color: #fff !important;
      border: 0 !important;
      border-radius: 7px !important;
      box-shadow: none !important;
      font-size: 11px !important;
      line-height: 1.15 !important;
    }
    html body main .module[id] .itop-compact-card :is(.training-wa,.useful-link-wa) {
      margin: 0 0 0 8px !important;
      box-shadow: none !important;
      text-indent: 0 !important;
    }
    html body main .module[id] .itop-compact-card :is(.training-wa,.useful-link-wa)::after { content: none !important; }
  `;
  document.head.append(style);

  function prepareCards() {
    for (const card of document.querySelectorAll('.training-card,.useful-link-item')) {
      if (!card.querySelector('.training-actions,.useful-link-actions')) continue;
      card.classList.add('itop-compact-card');
      card.querySelector('.itop-useful-cover')?.closest('a')?.classList.add('itop-compact-cover');
      const button = card.querySelector('.training-wa,.useful-link-wa');
      if (!button) continue;
      button.replaceChildren();
      button.setAttribute('aria-label', 'Compartilhar pelo WhatsApp');
      button.title = 'Compartilhar pelo WhatsApp';
    }
  }
  document.addEventListener('DOMContentLoaded', prepareCards);

  // Preserve the destination of each card, including cards cloned at startup.
  document.addEventListener('click', event => {
    const button = event.target.closest('.training-wa,.useful-link-wa');
    const card = button?.closest('.training-card,.useful-link-item');
    const link = card?.querySelector('.training-open,.useful-link');
    if (!link || button.disabled) return;
    event.preventDefault();
    event.stopImmediatePropagation();

    const field = document.getElementById('trainingWhatsAppNumber');
    const hint = document.getElementById('trainingWhatsappHint');
    let number = field?.value.replace(/\D/g, '') || '';
    if (number.length === 13 && number.startsWith('55')) number = number.slice(2);
    if (number && !/^\d{2}9\d{8}$/.test(number)) {
      field.setAttribute('aria-invalid', 'true');
      field.focus();
      if (hint) hint.textContent = 'Informe um celular válido com DDD ou deixe em branco para escolher o destinatário no WhatsApp.';
      return;
    }
    field?.removeAttribute('aria-invalid');
    const title = card.querySelector('h3,.useful-link-copy strong')?.textContent.trim() || 'Material ITOP';
    const text = encodeURIComponent('ITOP · ' + title + '\n' + link.href);
    if (/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)) {
      window.open('https://wa.me/' + (number ? '55' + number : '') + '?text=' + text, '_blank', 'noopener,noreferrer');
      return;
    }

    const dialog = document.createElement('dialog');
    const titleLabel = document.createElement('h2');
    titleLabel.textContent = 'Compartilhar pelo WhatsApp';
    const instructions = document.createElement('p');
    instructions.textContent = 'Copie a mensagem e cole na conversa que já está aberta no WhatsApp.';
    const message = document.createElement('textarea');
    message.value = decodeURIComponent(text);
    message.readOnly = true;
    message.rows = 4;
    message.setAttribute('aria-label', 'Mensagem para compartilhar');
    const actions = document.createElement('div');
    const copy = document.createElement('button');
    copy.type = 'button';
    copy.textContent = 'Copiar mensagem';
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(message.value);
        copy.textContent = 'Mensagem copiada';
      } catch {
        message.focus();
        message.select();
        instructions.textContent = 'Pressione Ctrl+C e cole na conversa aberta.';
      }
    });
    const open = document.createElement('a');
    open.href = 'https://wa.me/' + (number ? '55' + number : '') + '?text=' + text;
    open.target = '_blank';
    open.rel = 'noopener noreferrer';
    open.textContent = 'Abrir WhatsApp';
    const close = document.createElement('button');
    close.type = 'button';
    close.textContent = 'Fechar';
    close.onclick = () => dialog.close();
    actions.style.cssText = 'display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-top:12px';
    message.style.cssText = 'width:100%;box-sizing:border-box';
    dialog.style.cssText = 'width:min(460px,90vw);padding:20px;border:1px solid #ddd;border-radius:12px';
    dialog.setAttribute('aria-label', titleLabel.textContent);
    actions.append(copy, open, close);
    dialog.append(titleLabel, instructions, message, actions);
    dialog.addEventListener('close', () => dialog.remove(), {once: true});
    document.body.append(dialog);
    dialog.showModal();
  }, true);
})();

(() => {
  const label = document.querySelector('.support-context label[for="supportNumber"]');
  if (!label) return;
  label.textContent = 'WhatsApp cliente';

  const style = document.createElement('style');
  style.textContent = `
    html body main #itop-return-bell {
      box-sizing: border-box;
      height: 34px !important;
      min-height: 34px !important;
      padding: 0 4px !important;
      line-height: 1 !important;
      white-space: nowrap !important;
    }
    html body main .support-context { align-items: end; }
    html body main .support-context > .field > :is(input,select) {
      box-sizing: border-box;
      height: 40px !important;
      min-height: 40px !important;
    }
  `;
  document.head.append(style);
})();

/* Os módulos antigos têm regras próprias de coluna e largura. */
document.addEventListener('DOMContentLoaded', () => {
  const apply = (element, declarations) => {
    if (!element) return;
    for (const [property, value] of Object.entries(declarations)) {
      element.style.setProperty(property, value, 'important');
    }
  };
  for (const row of document.querySelectorAll('main .module :is(.training-actions,.useful-link-actions,.commission-doc-actions)')) {
    const card = row.closest('.itop-compact-card');
    if (card) {
      apply(card, {
        'border-color': '#8b94a5',
        'grid-template': '"cover title" auto "cover details" auto "cover actions" auto / clamp(82px, 16vw, 196px) minmax(0, 1fr)',
        'column-gap': 'clamp(16px, calc(22vw - 150px), 192px)'
      });
      const cover = card.querySelector(':scope > :is(.training-cover,.itop-useful-cover,.itop-compact-cover)');
      apply(cover, {'grid-area': 'cover', width: '100%', 'min-width': '0', 'max-width': '100%', height: 'auto', 'align-self': 'center'});
      apply(cover?.querySelector('img'), {width: '100%', 'max-width': '100%', height: 'auto', 'object-fit': 'contain'});
      apply(card.querySelector(':scope > :is(h3,.useful-link-copy)'), {'grid-area': 'title'});
      apply(card.querySelector(':scope > .training-card-top'), {'grid-area': 'details', 'justify-self': 'start'});
      apply(row, {'grid-area': 'actions'});
    }
    apply(row, {
      display: 'flex', 'flex-direction': 'row', 'flex-wrap': 'nowrap',
      'justify-content': 'flex-start', 'align-items': 'center',
      'justify-self': 'stretch', width: '100%', 'max-width': 'none',
      'min-width': '0', gap: '8px', overflow: 'auto', 'padding-block': '3px'
    });
    for (const button of row.querySelectorAll(':scope > :is(a,button)')) {
      const isWhatsApp = button.matches('.training-wa,.useful-link-wa');
      if (isWhatsApp) {
        apply(button, {
          flex: '0 0 44px', width: '44px', 'min-width': '44px', height: '44px',
          'min-height': '44px', margin: '0', padding: '0', border: '0',
          background: 'transparent', 'box-shadow': 'none', 'font-size': '0'
        });
        continue;
      }
      apply(button, {
        display: 'inline-flex', flex: '0 0 134px', width: '134px',
        'min-width': '134px', 'max-width': '134px', height: '30px',
        'min-height': '30px', padding: '0 8px', margin: '0',
        'box-sizing': 'border-box', 'align-items': 'center', 'justify-content': 'center',
        'white-space': 'nowrap', 'font-size': '11px', 'line-height': '1.15',
        background: '#000000', color: '#fff', border: '0',
        'border-radius': '7px', 'box-shadow': 'none'
      });
    }
  }
});

/* Materiais comerciais e capa do treinamento de Portaria e Segurança. */
(() => {
  const plans = document.querySelector('#procedimentos [data-category="planos-combos"][data-training]');
  if (plans) {
    function setMaterial(card, {title, cover, pdf, pages, description}) {
      const image = card.querySelector('.training-cover img');
      image.src = cover;
      image.alt = 'Capa: ' + title;
      card.dataset.training = title;
      card.querySelector('h3').textContent = title;
      card.querySelector('p').textContent = description;
      card.querySelector('.training-format').textContent = 'PDF · ' + pages + ' PÁGINAS';
      card.querySelector('.training-meta span:last-child')?.remove();
      for (const link of card.querySelectorAll('.training-cover,.training-open,.training-download')) {
        link.href = pdf;
        if (link.hasAttribute('download')) link.download = pdf;
      }
      card.querySelector('.training-cover').setAttribute('aria-label', 'Visualizar PDF: ' + title);
    }

    const blackFriday = plans.cloneNode(true);
    setMaterial(plans, {
      title: 'Novos planos e combos',
      cover: 'capas/uvi-novos-planos-capa.webp',
      pdf: 'Itop-Apresentacao-Comercial-11-11-2026-v2-versao-clara.pdf',
      pages: 10,
      description: 'Tabela comercial atualizada em 11/11/2026.'
    });
    setMaterial(blackFriday, {
      title: 'Black Friday 2026',
      cover: 'capas/uvi-black-friday-2026-capa.webp',
      pdf: 'Itop-Black-Friday-2026-v2.pdf',
      pages: 4,
      description: 'Material da campanha Black Friday 2026.'
    });
    blackFriday.dataset.category = 'black-friday';
    blackFriday.querySelector('.training-meta').textContent = 'Black Friday';
    plans.after(blackFriday);
    const count = document.querySelector('[data-filter="planos-combos"] b');
    if (count) count.textContent = String(document.querySelectorAll('#procedimentos .training-grid [data-category="planos-combos"]').length);
    const allCount = document.querySelector('[data-filter="all"] b');
    if (allCount && /^\d+$/.test(allCount.textContent.trim())) allCount.textContent = Number(allCount.textContent) + 1;
    document.querySelector('#trainingSearch')?.dispatchEvent(new Event('input'));
  }

  const hub = document.querySelector('#procedimentos .itop-hub');
  const svaList = document.querySelector('#svas-area .sva-horizontal-list');
  if (hub && svaList) {
    const videos = [...hub.querySelectorAll('.hub-material:has(video)')];
    for (const source of videos) {
      const video = source.querySelector('video');
      const title = source.querySelector('h3').textContent;
      const link = source.querySelector('a');
      const row = document.createElement('article');
      row.className = 'training-card sva-horizontal-row';
      const cover = link.cloneNode();
      cover.className = 'training-cover';
      cover.setAttribute('aria-label', 'Abrir vídeo: ' + title);
      const image = document.createElement('img');
      image.src = video.getAttribute('poster');
      image.alt = '';
      image.loading = 'lazy';
      cover.append(image);
      const description = document.createElement('p');
      description.textContent = 'Vídeo de ativação';
      const actions = document.createElement('div');
      actions.className = 'training-actions';
      link.className = 'training-open';
      actions.append(link);
      row.append(cover, source.querySelector('h3'), description, actions);
      svaList.append(row);
      source.remove();
    }
    const count = document.querySelector('#svas-area .section-tag');
    if (count) count.textContent = svaList.children.length + ' MATERIAIS';
    hub.querySelector('p').textContent = 'Campanhas e materiais internos para a equipe de vendas.';
  }

  const talos = document.querySelector('#procedimentos [data-training^="TALOS"]');
  const talosCover = talos?.querySelector('.training-cover img');
  if (talosCover) talosCover.src = 'capa-talos-uvi.webp';
  const moduleHeading = document.querySelector('#portaria-seguranca section > h3');
  const moduleActions = moduleHeading?.nextElementSibling;
  if (moduleActions?.matches('.training-actions')) {
    const portfolio = 'Itop-Apresentacao-Comercial-11-11-2026-v2-versao-clara.pdf';
    const card = document.createElement('article');
    card.className = 'training-card';
    card.innerHTML = `
      <a class="training-cover" href="${portfolio}" target="_blank" rel="noopener" aria-label="Visualizar portfólio Security">
        <img src="capas/security-portfolio.webp" alt="ITOP Security — Portfólio de planos" loading="lazy" style="object-fit:contain">
      </a>
      <h3>Security · Portfólio de planos</h3>
      <div class="training-actions">
        <a class="training-open" href="${portfolio}" target="_blank" rel="noopener">Visualizar PDF</a>
        <a class="training-download" href="${portfolio}" download>Baixar</a>
      </div>`;
    moduleHeading.replaceWith(card);
    const manual = card.cloneNode(true);
    const titulo = 'Manual Smart Alarm Monitorada';
    manual.querySelector('h3').textContent = titulo;
    manual.querySelector('img').alt = titulo;
    manual.querySelector('.training-cover').setAttribute('aria-label', 'Visualizar ' + titulo);
    manual.style.marginTop = '12px';
    for (const link of manual.querySelectorAll('a')) {
      const baixar = link.hasAttribute('download');
      link.href = '#manual-smart-alarm';
      link.removeAttribute('download');
      link.addEventListener('click', async event => {
        event.preventDefault();
        const aba = baixar ? null : window.open('about:blank', '_blank');
        if (!baixar && !aba) return alert('Permita abrir uma nova aba para visualizar o manual.');
        if (aba) {
          aba.opener = null;
          aba.document.title = titulo;
          aba.document.body.textContent = 'Carregando manual…';
        }
        try {
          const {data, error} = await window.itopAuthClient.from('itop_manual_smart_alarm')
            .select('parte,conteudo').order('parte');
          if (error || !data?.length) throw Error();
          const binario = atob(data.map(p => p.conteudo).join(''));
          if (!binario.startsWith('%PDF-') || !binario.trimEnd().endsWith('%%EOF')) throw Error();
          const pdf = new Blob([Uint8Array.from(binario, c => c.charCodeAt(0))], {type:'application/pdf'});
          const url = URL.createObjectURL(pdf);
          setTimeout(() => URL.revokeObjectURL(url), 60000);
          if (aba) aba.location.replace(url);
          else {
            const arquivo = document.createElement('a');
            arquivo.href = url;
            arquivo.download = titulo + '.pdf';
            arquivo.click();
          }
        } catch {
          aba?.close();
          alert('Não foi possível abrir o manual. Confira sua conexão e seu acesso ao setor comercial.');
        }
      });
    }
    card.after(manual);
    moduleActions.remove();
  }
  const security = document.getElementById('portaria-seguranca');
  if (security) import('./comercial/orcamento-security.js?v=20261202')
    .then(({montarOrcamentoSecurity}) => montarOrcamentoSecurity(security))
    .catch(error => console.error('Não foi possível iniciar o orçamento Security.', error));
})();

/* Barra de ações e campos de identificação da sondagem. */
(() => {
  const fields = {
    nome: 'Cliente',
    telefone: 'WhatsApp',
    cidade: 'Cidade',
    vendedor: 'Consultor'
  };
  for (const [id, title] of Object.entries(fields)) {
    const input = document.getElementById(id);
    const label = input?.closest('.field')?.querySelector('label');
    if (label) {
      label.htmlFor = id;
      label.textContent = title;
      label.closest('.grid')?.classList.add('itop-survey-customer-fields');
    }
  }

  const style = document.createElement('style');
  style.textContent = `
    html body #sondagem .itop-survey-customer-fields {
      align-items: start !important;
    }
    html body #sondagem .itop-survey-customer-fields > .field {
      display: grid;
      grid-template-rows: auto auto;
      align-content: start;
    }
    html body #sondagem .itop-survey-customer-fields > .field > label {
      line-height: 1.25;
      min-height: 1.25em;
    }
  `;
  document.head.append(style);
})();

(() => {
  const fields = 'input:not([type=hidden],[type=checkbox],[type=radio],[type=range],[type=color],[type=button],[type=submit],[type=reset]), select, textarea';
  const buttons = 'button, input[type=button], input[type=submit], [role=button], a.training-open, a.training-download, a.useful-link, .training-actions a';

  function hasColor(value, matches) {
    return [...value.matchAll(/rgba?\(([^)]+)\)/g)].some((color) => {
      const [red, green, blue, alpha = 1] = color[1].split(',').map(Number);
      return alpha > 0 && matches(red, green, blue);
    });
  }

  const orange = (red, green, blue) => red >= 150 && red - green >= 30 && green - blue >= 30;
  const blue = (red, green, blue) => blue - red >= 24 && blue - green >= 14;

  function applyColors() {
    for (const element of document.querySelectorAll(fields + ', ' + buttons)) {
      if (element.closest('#inova-blocos, .nav-tab[data-module="inova-blocos"]')) continue;
      const style = getComputedStyle(element);
      if (element.matches(fields)) {
        const orangeBorder = ['Top', 'Right', 'Bottom', 'Left'].some((side) =>
          parseFloat(style['border' + side + 'Width']) > 0 &&
          hasColor(style['border' + side + 'Color'], orange)
        );
        if (orangeBorder) element.style.setProperty('background-color', '#fff1e3', 'important');
      } else if (element.id !== 'itop-closing-energy-simulation' && !style.backgroundImage.includes('url(') &&
        (hasColor(style.backgroundColor, blue) || hasColor(style.backgroundImage, blue))) {
        element.style.setProperty('background', '#000', 'important');
        element.style.setProperty('color', '#fff', 'important');
        element.style.setProperty('-webkit-text-fill-color', '#fff', 'important');
      }
    }
  }

  let pending = false;
  function scheduleColors() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => {
      pending = false;
      applyColors();
    });
  }

  const styles = document.createElement('style');
  styles.textContent = `
    html.itop-authorized body main #sondagem .itop-sondagem-panel .itop-survey-proposal-row
    :is(#itop-flow-new, #recover-proposal, #itop-phone-action, #itop-search-toggle, #itop-return-bell, .commercial-test-toggle):not([hidden]) {
      box-sizing: border-box;
      width: 100% !important;
      height: 40px !important;
      min-height: 40px !important;
      max-height: 40px !important;
      margin: 0 !important;
      padding: 2px 5px !important;
      display: flex !important;
      align-items: center;
      justify-content: center;
      font-size: 12px !important;
      line-height: 1.1 !important;
      white-space: normal !important;
    }
  `;
  document.head.append(styles);
  new MutationObserver(scheduleColors).observe(document.documentElement, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['class', 'hidden']
  });
  document.addEventListener('load', (event) => {
    if (event.target.matches?.('link[rel=stylesheet]')) scheduleColors();
  }, true);
  window.addEventListener('resize', scheduleColors);
  scheduleColors();
})();


/* A fatura aceita valor com separador decimal ou digitação direta em centavos. */
(() => {
 const conta = document.getElementById('conta');
 if (!conta) return;
 conta.placeholder = 'Ex.: 450,25';
 const dica = document.createElement('small');
 dica.id = 'itop-cemig-formato';
 dica.textContent = 'Digite 450,25 ou 45025 para R$ 450,25.';
 conta.after(dica);
 const descricoes = conta.getAttribute('aria-describedby');
 conta.setAttribute('aria-describedby', [descricoes, dica.id].filter(Boolean).join(' '));
 const formato = new Intl.NumberFormat('pt-BR', {minimumFractionDigits:2, maximumFractionDigits:2});
 let editado = false;

 function concluirEdicao() {
  if (!editado) return;
  editado = false;
  const bruto = conta.value.trim().replace(/^R\$\s*/i, '');
  let valor;
  if (/^\d+$/.test(bruto)) valor = Number(bruto) / 100;
  else if (/^\d+(?:\.\d{3})*,\d{1,2}$/.test(bruto)) valor = Number(bruto.replace(/\./g, '').replace(',', '.'));
  else if (/^\d+\.\d{1,2}$/.test(bruto)) valor = Number(bruto);
  if (Number.isFinite(valor)) {
   conta.value = formato.format(valor);
   conta.dispatchEvent(new Event('input', {bubbles:true}));
  }
 }

 conta.addEventListener('input', evento => {
  if (evento.isTrusted) editado = true;
  // Evita recalcular com reais inteiros enquanto o usuário ainda digita centavos.
  if (editado && /^\d+$/.test(conta.value.trim().replace(/^R\$\s*/i, ''))) evento.stopImmediatePropagation();
 }, {capture:true});
 conta.addEventListener('blur', concluirEdicao);
 conta.addEventListener('keydown', evento => { if (evento.key === 'Enter') concluirEdicao(); });
})();
