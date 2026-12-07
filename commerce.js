// Carrinho demonstrativo: somente dados do catálogo e escolhas locais.
const CART_KEY = 'brejo.cart.v1';
const colorOptions = {
  camiseta: [{name:'Grafite',slug:'',hex:'#303a31'},{name:'Sálvia',slug:'salvia',hex:'#849779'},{name:'Areia',slug:'areia',hex:'#b3a17b'}],
  ecobag: [{name:'Natural',slug:'',hex:'#eee9d1'},{name:'Sálvia',slug:'salvia',hex:'#a3b393'},{name:'Terracota',slug:'terracota',hex:'#c09276'}]
};
let cart = [];
let storageAvailable = true;
let checkoutCep = '';
const escapeHtml = text => String(text).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const itemKey = r => [r.type,r.index,r.color,r.size].join('|');

function itemInfo(row) {
  if(row.type==='album') return {name:albums[row.index].title,price:editions[row.index].price,image:`assets/album-${row.index}.webp`,weight:editions[row.index].weight,colors:[],sizes:[],detail:editions[row.index].name};
  const p=products[row.index], colors=colorOptions[p.id]||[], c=colors.find(c=>c.name===row.color);
  return {name:p.name,price:[89,49,35,69][row.index],image:`assets/${p.id}${c?.slug?'-'+c.slug:''}.webp`,weight:[.25,.2,.15,.15][row.index],colors,sizes:p.variants,detail:[row.color,row.size].filter(Boolean).join(' · ')};
}

function normalizedCart(raw) {
  if(!Array.isArray(raw)) return [];
  const result=[];
  for(const r of raw.slice(0,100)) {
    if(!r || !['album','product'].includes(r.type) || !Number.isInteger(r.index) || r.index<0 || r.index>=(r.type==='album'?albums.length:products.length)) continue;
    const colors=r.type==='product'?(colorOptions[products[r.index].id]||[]):[];
    const sizes=r.type==='product'?products[r.index].variants:[];
    if(!Number.isInteger(r.qty)||r.qty<1||r.qty>99 || (colors.length?!colors.some(c=>c.name===r.color):r.color!=='') || (sizes.length?!sizes.includes(r.size):r.size!=='')) continue;
    const row={type:r.type,index:r.index,color:r.color,size:r.size,qty:r.qty};
    const same=result.find(x=>itemKey(x)===itemKey(row));
    if(same) same.qty=Math.min(99,same.qty+row.qty); else result.push(row);
  }
  return result;
}
try {cart=normalizedCart(JSON.parse(localStorage.getItem(CART_KEY)||'[]'));} catch {storageAvailable=false;}

function saveCart() {
  try {localStorage.setItem(CART_KEY,JSON.stringify(cart));} catch {storageAvailable=false;}
  updateCount();
}
function updateCount() {
  document.querySelectorAll('[data-cart-count]').forEach(el=>el.textContent=cart.reduce((sum,r)=>sum+r.qty,0));
}
function purchaseControls(type,index) {
  const colors=type==='product'?(colorOptions[products[index].id]||[]):[];
  return `<section class="purchase" data-purchase-type="${type}" data-purchase-index="${index}">
    ${colors.length?`<fieldset class="color-options"><legend>Cor: <span id="chosen-color">${colors[0].name}</span></legend>${colors.map((c,i)=>`<button type="button" data-pick-color="${i}" aria-label="Cor ${c.name}" aria-pressed="${i===0}"><span style="background:${c.hex}"></span>${c.name}</button>`).join('')}</fieldset><p class="color-note">Mesma modelagem e estampa em todas as cores.</p>`:''}
    <div class="purchase-row"><label>Quantidade<input id="purchase-qty" type="number" min="1" max="99" step="1" value="1" inputmode="numeric"></label><button class="action-primary" data-add-cart>ADICIONAR À SACOLA ↗</button></div>
    <p class="purchase-message" role="status"></p><button class="text-action" data-cart-open>VER CARRINHO (<span data-cart-count>${cart.reduce((n,r)=>n+r.qty,0)}</span>)</button>
  </section>`;
}
function shopHeader(active) {
  return `<div class="edition-bar"><a class="wordmark" href="#" data-return>brejo<span>®</span></a><span>SACOLA / PEDIDO DEMONSTRATIVO</span></div><div class="shop-shell"><nav class="shop-tabs" aria-label="Etapas do pedido"><button data-cart-open ${active==='cart'?'aria-current="page"':''}>01 / CARRINHO</button><button data-checkout-open ${active==='checkout'?'aria-current="page"':''}>02 / CHECKOUT</button></nav>`;
}
function emptyCart(active) {
  openDetail(shopHeader(active)+`<h2 id="detail-title">Sua sacola está vazia.</h2><p class="edition-description">Escolha um disco ou um objeto para começar.</p><button class="action-primary" data-back-catalog>EXPLORAR OBJETOS ↗</button><button class="text-action" data-browse-discs>EXPLORAR DISCOS ↗</button></div>`);
}
function subtotal() {return cart.reduce((sum,r)=>sum+itemInfo(r).price*r.qty,0);}
function cartRows() {
  return cart.map((r,i)=>{const p=itemInfo(r);return `<article class="cart-row"><img src="${p.image}" alt="${p.name}"><div class="cart-item-info"><h3>${p.name}</h3><p>${r.type==='album'?p.detail: 'OBJETO DA BANDA'} · ${money(p.price)} / un.</p><div class="cart-options">${p.colors.length?`<label>Cor<select data-row-color="${i}" aria-label="Cor de ${p.name}">${p.colors.map(c=>`<option ${r.color===c.name?'selected':''}>${c.name}</option>`).join('')}</select></label>`:''}${p.sizes.length?`<label>Tamanho<select data-row-size="${i}" aria-label="Tamanho de ${p.name}">${p.sizes.map(s=>`<option ${r.size===s?'selected':''}>${s}</option>`).join('')}</select></label>`:''}<label>Quantidade<input type="number" min="1" max="99" step="1" value="${r.qty}" data-row-qty="${i}" aria-label="Quantidade de ${p.name}"></label></div><button class="remove-item" data-remove-row="${i}" aria-label="Remover ${p.name}">REMOVER</button></div><strong>${money(p.price*r.qty)}</strong></article>`;}).join('');
}
function openCart(message='') {
  if(!cart.length) return emptyCart('cart');
  openDetail(shopHeader('cart')+`<span class="micro">ESCOLHAS QUE FICAM.</span><h2 id="detail-title">Sua sacola.</h2><div class="shop-layout"><section aria-label="Itens da sacola">${cartRows()}<p id="cart-feedback" role="status">${escapeHtml(message)}</p><button class="text-action" data-back-catalog>← CONTINUAR EXPLORANDO</button></section><aside class="order-summary"><span class="micro">RESUMO</span><div class="summary-line"><span>Itens (${cart.reduce((n,r)=>n+r.qty,0)})</span><strong>${money(subtotal())}</strong></div><div class="summary-line"><span>Frete</span><span>No checkout</span></div><div class="summary-line summary-total"><span>Subtotal</span><strong>${money(subtotal())}</strong></div><button class="action-primary" data-checkout-open>IR PARA CHECKOUT ↗</button><p class="demo-note">Simulação de compra. Nenhuma cobrança ou reserva de estoque.</p><p class="storage-note">${storageAvailable?'Sua sacola fica salva neste navegador.':'O navegador não permitiu salvar a sacola. Ela ficará disponível apenas nesta sessão.'}</p></aside></div></div>`);
}
function deliveryQuote(cep) {
  const n=cep.replace(/\D/g,'');
  if(n.length!==8 || /^(\d)\1{7}$/.test(n)) return null;
  const band=Number(n[0]), weight=cart.reduce((sum,r)=>sum+itemInfo(r).weight*r.qty,0);
  const days=[7,7,8,8,5,4,6,9,9,10][band];
  return {price:[29,29,32,32,22,18,26,34,36,39][band]+Math.round(weight*3),min:days,max:days+4};
}
function checkoutSummary() {
  const quote=deliveryQuote(checkoutCep);
  return `<span class="micro">SEU PEDIDO</span>${cart.map(r=>{const p=itemInfo(r);return `<div class="checkout-item"><img src="${p.image}" alt=""><div><strong>${p.name}</strong><small>${p.detail} · ${r.qty} un.</small></div><span>${money(p.price*r.qty)}</span></div>`;}).join('')}<div class="summary-line"><span>Subtotal</span><span>${money(subtotal())}</span></div><div class="summary-line"><span>Frete estimado</span><span>${quote?money(quote.price):'Informe o CEP'}</span></div><div class="summary-line summary-total"><span>${quote?'Total estimado':'Subtotal sem frete'}</span><strong>${money(subtotal()+(quote?.price||0))}</strong></div>`;
}
function openCheckout() {
  if(!cart.length) return emptyCart('checkout');
  openDetail(shopHeader('checkout')+`<span class="micro">QUASE NO ÚLTIMO ACORDE.</span><h2 id="detail-title">Checkout.</h2><p class="edition-description">Revise suas escolhas e simule a entrega. Este checkout não realiza compras.</p><div class="shop-layout"><section><div class="checkout-block"><h3>01 / Entrega estimada</h3><form id="checkout-shipping" novalidate><label for="checkout-cep">CEP de destino</label><div class="cep-row"><input id="checkout-cep" name="cep" inputmode="numeric" maxlength="9" placeholder="00000-000" value="${escapeHtml(checkoutCep)}" aria-describedby="checkout-delivery"><button>CALCULAR ↗</button></div></form><p id="checkout-delivery" role="status">${deliveryQuote(checkoutCep)?`${deliveryQuote(checkoutCep).min}–${deliveryQuote(checkoutCep).max} dias úteis após a postagem.`:'Informe 8 números para estimar o frete.'}</p><p class="storage-note">Simulação por faixa de CEP e peso. Não consulta endereço ou transportadora.</p></div><div class="checkout-block"><h3>02 / Pagamento</h3><p>Em breve.</p><p class="edition-description">Nenhuma forma de pagamento está habilitada. Não precisamos de dados pessoais ou de cartão para este teste.</p></div><button class="action-primary" data-finish-demo>CONCLUIR SIMULAÇÃO ↗</button><p id="checkout-feedback" role="status"></p><button class="text-action" data-cart-open>← EDITAR CARRINHO</button></section><aside class="order-summary" id="checkout-summary">${checkoutSummary()}</aside></div></div>`);
}

function mutateRow(index,field,value) {
  const row=cart[index]; if(!row) return;
  if(field==='qty' && (!Number.isInteger(value)||value<1||value>99)) {openCart('Use uma quantidade inteira entre 1 e 99.');return;}
  const draft=cart.map(r=>({...r})); draft[index][field]=value;
  if(draft.some((r,i)=>i!==index && itemKey(r)===itemKey(draft[index]) && r.qty+draft[index].qty>99)) {openCart('Essa combinação ultrapassa o limite de 99 unidades. Ajuste a quantidade antes de unir as opções.');return;}
  cart=normalizedCart(draft);saveCart();openCart('Sacola atualizada.');
}

document.addEventListener('click',event=>{
  const target=event.target.closest('button');if(!target)return;
  if(target.matches('[data-cart-open]')) {closeMenu();openCart();return;}
  if(target.matches('[data-checkout-open]')) {closeMenu();openCheckout();return;}
  if(target.matches('[data-browse-discs]')) {$('#detail').close();$('#discos').scrollIntoView({behavior:reduced.matches?'instant':'smooth'});return;}
  if(target.matches('[data-pick-color]')) {
    const section=target.closest('.purchase'), index=Number(section.dataset.purchaseIndex), p=products[index], c=colorOptions[p.id][Number(target.dataset.pickColor)];
    section.querySelectorAll('[data-pick-color]').forEach(b=>b.setAttribute('aria-pressed',String(b===target)));
    $('#chosen-color').textContent=c.name;
    $('.object-hero').src=`assets/${p.id}${c.slug?'-'+c.slug:''}.webp`;
    $('.object-hero').alt=`${p.name} — ${c.name}`;
    if($('#object-color-spec')) $('#object-color-spec').textContent=c.name;
    $('.art-caption').textContent=`${c.name.toUpperCase()} · ${p.tag}`;
    return;
  }
  if(target.matches('[data-add-cart]')) {
    const section=target.closest('.purchase'), type=section.dataset.purchaseType, index=Number(section.dataset.purchaseIndex), qty=Number($('#purchase-qty').value);
    const color=section.querySelector('[data-pick-color][aria-pressed=true]');
    const row={type,index,qty,color:color?colorOptions[products[index].id][Number(color.dataset.pickColor)].name:'',size:type==='product'?($('.variants button[aria-pressed=true]')?.textContent||''):''};
    const existing=cart.find(r=>itemKey(r)===itemKey(row));
    if(!Number.isInteger(qty)||qty<1||qty>99||(existing?.qty||0)+qty>99) {section.querySelector('.purchase-message').textContent='Use de 1 a 99 unidades por combinação no carrinho.';return;}
    if(existing)existing.qty+=qty;else cart.push(row);
    saveCart();section.querySelector('.purchase-message').textContent=`${qty} ${qty===1?'item adicionado':'itens adicionados'} à sacola.${storageAvailable?'':' Não foi possível salvar neste navegador.'}`;
    return;
  }
  if(target.matches('[data-remove-row]')) {cart.splice(Number(target.dataset.removeRow),1);saveCart();openCart('Item removido.');return;}
  if(target.matches('[data-finish-demo]')) {
    const q=deliveryQuote(checkoutCep);
    if(!q){$('#checkout-feedback').textContent='Calcule a entrega com um CEP de 8 números antes de concluir.';$('#checkout-cep').focus();return;}
    openDetail(shopHeader('checkout')+`<div class="demo-complete"><span class="micro">TESTE CONCLUÍDO</span><h2 id="detail-title">Tudo pronto.<br>Só uma simulação.</h2><p>Nenhum pedido foi enviado, nenhum pagamento foi cobrado e nenhum item foi reservado.</p><div class="order-summary">${checkoutSummary()}</div><p class="storage-note">Sua sacola foi mantida para continuar testando.</p><button class="action-primary" data-cart-open>VOLTAR AO CARRINHO ↗</button></div></div>`);
  }
});
document.addEventListener('change',event=>{
  const t=event.target;
  if(t.matches('[data-row-qty]'))mutateRow(Number(t.dataset.rowQty),'qty',Number(t.value));
  if(t.matches('[data-row-color]'))mutateRow(Number(t.dataset.rowColor),'color',t.value);
  if(t.matches('[data-row-size]'))mutateRow(Number(t.dataset.rowSize),'size',t.value);
});
document.addEventListener('input',event=>{
  if(event.target.id!=='checkout-cep')return;
  const n=event.target.value.replace(/\D/g,'').slice(0,8);
  event.target.value=n.length>5?n.slice(0,5)+'-'+n.slice(5):n;
  checkoutCep='';$('#checkout-summary').innerHTML=checkoutSummary();$('#checkout-delivery').textContent='Calcule novamente para atualizar a entrega.';
});
document.addEventListener('submit',event=>{
  if(event.target.id!=='checkout-shipping')return;
  event.preventDefault();const input=$('#checkout-cep'), q=deliveryQuote(input.value);
  $('#checkout-feedback').textContent='';
  checkoutCep=q?input.value:'';input.setAttribute('aria-invalid',String(!q));
  $('#checkout-delivery').textContent=q?`${q.min}–${q.max} dias úteis após a postagem. Frete demonstrativo: ${money(q.price)}.`:'Digite um CEP com 8 números válidos.';
  $('#checkout-summary').innerHTML=checkoutSummary();
});
updateCount();
