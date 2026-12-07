const albums = [
  { title: 'Devagar também é caminho.', html: 'Devagar<br> também é<br> <em>caminho.</em>', year: 'ÁLBUM DE ESTREIA · 2026', description: 'Guitarras macias, tardes compridas e um pouco de terra nos pés. O primeiro capítulo do nosso pequeno universo.', tracks: ['O quintal', 'Devagar também é caminho', 'Musgo', 'Sol de fim de tarde', 'Pé no chão', 'Entre um acorde e outro', 'Casa de folha', 'Fique mais um pouco'], format: 'LP · 33⅓ RPM' },
  { title: 'Entre folhas e frequências.', html: 'Entre folhas<br> e <em>frequências.</em>', year: 'EP EXPERIMENTAL · 2026', description: 'Quatro pequenos encontros entre cordas, ruídos e natureza. Um passeio por paisagens que só existem quando a gente escuta.', tracks: ['Frequência verde', 'Folhas ao vento', 'Um lugar dentro', 'Raiz'], format: 'EP · 45 RPM' },
  { title: 'Depois da chuva.', html: 'Depois<br> da <em>chuva.</em>', year: 'SESSÃO ACÚSTICA · 2026', description: 'Canções despidas de pressa. Voz, violão e o silêncio bom que chega quando a chuva passa.', tracks: ['Garoa', 'Janela aberta', 'Terra molhada', 'O que fica', 'Recomeço'], format: 'LP · 33⅓ RPM' }
];
const products = [
  { id:'camiseta', name:'Camiseta Quintal', category:'vestir', label:'ALGODÃO · GRAFITE', price:'R$ 89', tag:'ESSENCIAL', description:'Modelagem ampla, cores à escolha e a estampa analógica do sapo Brejo no peito. Uma peça para acompanhar qualquer lado do disco.', variants:['P','M','G','GG'] },
  { id:'ecobag', name:'Ecobag Sem Pressa', category:'levar', label:'LONA · NATURAL', price:'R$ 49', tag:'PARA TODO DIA', description:'Uma bolsa de lona em cores à escolha para seus discos, livros e pequenos achados. Colagem em preto e verde-musgo, textura de impressão e alças longas.', variants:[] },
  { id:'poster', name:'Pôster Primeiro Capítulo', category:'guardar', label:'ARTE · 30 × 40 CM', price:'R$ 35', tag:'EDIÇÃO DE ATELIÊ', description:'Um pedaço do universo Brejo para morar na sua parede. Colagem underground com sapo em retícula, preto, verde-musgo e papel creme. Moldura não incluída.', variants:[] },
  { id:'bone', name:'Boné Raízes', category:'vestir', label:'SARJA · SÁLVIA', price:'R$ 69', tag:'NOVO', description:'Verde-sálvia, aplicação frontal com a marca e aba curva. Um companheiro para as tardes ao ar livre.', variants:['Ajustável'] }
];
const $ = (s) => document.querySelector(s);
const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
const groups = [];
let lastTrigger;
let scheduled = false;
const vinyl = '<div class="vinyl" aria-hidden="true"><div class="vinyl-label"><img src="assets/symbol.svg" alt=""></div></div>';

function openDetail(html) {
  if (!$('#detail').open) lastTrigger = document.activeElement;
  $('#detail').classList.add('album-fullscreen');
  document.body.classList.add('modal-open');
  $('#detail-body').innerHTML = html;
  if (!$('#detail').open) $('#detail').showModal();
  $('#detail').scrollTop = 0;
  $('.close').focus({preventScroll:true});

}
const editions = [
  { name:'Edição Quintal', price:249, color:'Verde-musgo translúcido', weight:1.45, run:300, items:[['Vinil de 180 g','LP de 12” · 8 faixas · envelope interno ilustrado'],['Caneca Quintal','Cerâmica · 325 ml · estampa do sapo Brejo'],['Pôster da edição','30 × 40 cm · papel fosco 180 g/m²'],['Disquete personalizado','Peça decorativa de 3,5” · etiqueta exclusiva, sem arquivos'],['Caixa numerada','Caixa rígida · certificado numerado de 001 a 300']] },
  { name:'Edição Frequência', price:219, color:'Verde-sálvia opaco', weight:1.2, run:200, items:[['Vinil de 140 g','EP de 10” · 4 faixas · envelope ilustrado'],['Caneca Frequência','Cerâmica · 250 ml · arte de ondas sonoras'],['Pôster experimental','21 × 29,7 cm · impressão em duas cores'],['Disquete personalizado','Peça decorativa de 3,5” · etiqueta Frequência, sem arquivos'],['Caixa numerada','Caixa rígida · certificado numerado de 001 a 200']] },
  { name:'Edição Garoa', price:269, color:'Cristal com efeito verde', weight:1.6, run:150, items:[['Vinil de 180 g','LP de 12” · 5 faixas acústicas · capa dupla'],['Caneca Depois da Chuva','Cerâmica · 350 ml · acabamento verde fosco'],['Pôster da sessão','30 × 40 cm · arte exclusiva da sessão acústica'],['Disquete personalizado','Peça decorativa de 3,5” · etiqueta Garoa, sem arquivos'],['Caixa e encarte','Caixa rígida numerada · encarte de 12 páginas · 150 exemplares']] }
];
const money = value => value.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});

function albumDetail(index) {
  const a = albums[index], e = editions[index];
  openDetail(`<div class="edition-bar"><a class="wordmark" href="#" data-return>brejo<span>®</span></a><span>DISCOS / ${e.name.toUpperCase()}</span></div>
    <div class="edition-layout">
      <section class="edition-art" aria-label="Arte da edição">
        <span class="micro">${String(index+1).padStart(2,'0')} / EDIÇÕES DE COLECIONADOR</span>
        <div class="edition-display"><div class="edition-record">${vinyl}<img src="assets/album-${index}.webp" alt="Capa do disco ${a.title}"></div></div>
        <p class="art-caption">${e.color} <span>•</span> ${e.run} exemplares conceituais</p>
        <div class="art-switch" role="group" aria-label="Visualizar edição"><button data-art="cover" aria-pressed="true">01 / DISCO</button><button data-art="kit" aria-pressed="false">02 / CONTEÚDO DA CAIXA</button></div>
      </section>
      <section class="edition-info"><span class="micro">${a.year} / ${e.name}</span><h2 id="detail-title">${a.title}</h2><p class="edition-description">${a.description}</p>
        <div class="edition-price">${money(e.price)}<small>Valor ilustrativo da caixa completa</small></div>
        ${purchaseControls("album",index)}<p class="edition-tag">EDIÇÃO DE COLECIONADOR · CAIXA NUMERADA</p>
        <section class="shipping"><h3>Estime a entrega</h3><form id="shipping-form" data-album="${index}" novalidate><label for="shipping-cep">CEP de destino</label><div class="cep-row"><input id="shipping-cep" name="cep" inputmode="numeric" autocomplete="postal-code" placeholder="00000-000" maxlength="9" aria-describedby="shipping-note shipping-result" required><button type="submit">CALCULAR ↗</button></div></form><p id="shipping-note">Simulação por faixa de CEP. Não consulta endereço nem transportadora.</p><div id="shipping-result" role="status" aria-live="polite"></div></section>
        <details class="edition-section" open><summary>O que acompanha a caixa <span>05 ITENS</span></summary><ul class="box-items">${e.items.map((it,i)=>`<li><span>0${i+1}</span><div><strong>${it[0]}</strong><p>${it[1]}</p></div></li>`).join('')}</ul></details>
        <details class="edition-section"><summary>Ficha técnica <span>＋</span></summary><dl><div><dt>Formato</dt><dd>${a.format}</dd></div><div><dt>Cor do vinil</dt><dd>${e.color}</dd></div><div><dt>Peso da caixa</dt><dd>${e.weight.toLocaleString('pt-BR')} kg (aproximado)</dd></div><div><dt>Lançamento</dt><dd>2026 · independente</dd></div></dl></details>
        <details class="edition-section"><summary>Faixas do disco <span>${a.tracks.length} FAIXAS</span></summary><ol class="edition-tracks">${a.tracks.map(t=>`<li>${t}</li>`).join('')}</ol></details>
        <p class="demo-note">Edição fictícia para demonstração. Imagens conceituais, valores e prazos ilustrativos. Sem compra, reserva ou reprodução de áudio.</p>
      </section>
    </div>`);
  $('#detail').classList.add('album-fullscreen');
  $('#detail').scrollTop = 0;
}

function estimateShipping(cep,index) {
  const digits = cep.replace(/\D/g,'');
  if(digits.length !== 8 || /^(\d)\1{7}$/.test(digits)) return null;
  const band = Number(digits[0]);
  const base = [29,29,32,32,22,18,26,34,36,39][band];
  const days = [7,7,8,8,5,4,6,9,9,10][band];
  return {price:base + Math.round(editions[index].weight*3), min:days, max:days+4};
}
const objectSpecs = [
  [['Material','Algodão'],['Cor','Grafite'],['Modelagem','Ampla'],['Estampa','Sapo Brejo · Analógico Underground']],
  [['Material','Lona natural'],['Cor','Natural / verde-musgo'],['Alças','Longas'],['Conteúdo','1 ecobag']],
  [['Dimensões','30 × 40 cm'],['Arte','Primeiro Capítulo'],['Cores','Preto, verde-musgo e creme'],['Moldura','Não incluída']],
  [['Material','Sarja'],['Cor','Verde-sálvia'],['Tamanho','Ajustável'],['Acabamento','Aplicação frontal e aba curva']]
];
function productDetail(index) {
  const p = products[index];
  openDetail(`<div class="edition-bar"><a class="wordmark" href="#" data-return>brejo<span>®</span></a><span>OBJETOS / ${p.name.toUpperCase()}</span></div><div class="edition-layout">
    <section class="edition-art object-art" aria-label="Imagem do objeto"><span class="micro">${String(index+1).padStart(2,'0')} / OBJETOS DA BANDA</span><div class="edition-display"><img class="object-hero" src="assets/${p.id}.webp" alt="${p.name}"></div><p class="art-caption">${p.label} · ${p.tag}</p></section>
    <section class="edition-info"><span class="micro">${p.tag} / COLEÇÃO BREJO</span><h2 id="detail-title">${p.name}</h2><p class="edition-description">${p.description}</p><div class="edition-price">${p.price}<small>Valor ilustrativo da peça</small></div>
    ${p.variants.length ? `<div class="object-options"><h3>Escolha o tamanho</h3><div class="variants" role="group" aria-label="Tamanho">${p.variants.map((v,i)=>`<button aria-pressed="${i===0}">${v}</button>`).join('')}</div><p id="selected-size">Tamanho selecionado: ${p.variants[0]}</p></div>` : ''}
    ${purchaseControls("product",index)}<details class="edition-section" open><summary>Especificações <span>＋</span></summary><dl>${objectSpecs[index].map(([k,v])=>`<div><dt>${k}</dt><dd${k==='Cor'?' id="object-color-spec"':''}>${v}</dd></div>`).join('')}</dl></details>
    <button class="back-catalog" data-back-catalog>← VER TODOS OS OBJETOS</button><p class="demo-note">Peça conceitual. Sem compra, pagamento ou reserva neste protótipo.</p></section></div>`);
}

function makeGroup(type, data, id) {
  const stage = $(`[data-showcase="${type}"]`);
  const isAlbum = type === 'albums';
  const group = {stage, section:stage.parentElement, data, index:-1, position:0, isAlbum};
  stage.querySelector('.gallery').innerHTML = data.map((item,i) => `<button class="exhibit ${isAlbum ? 'album' : 'product'}-exhibit" data-index="${i}" aria-label="${isAlbum ? item.title : item.name}">${isAlbum ? vinyl : ''}<img src="assets/${isAlbum ? 'album-' + i : item.id}.webp" alt="${isAlbum ? 'Capa: ' + item.title : item.name}" draggable="false"></button>`).join('');
  group.cards = [...stage.querySelectorAll('.exhibit')];
  stage.querySelector('.dots').innerHTML = data.map((item,i) => `<button data-index="${i}" aria-pressed="false" aria-label="${isAlbum ? 'Disco' : 'Produto'} ${i+1}: ${isAlbum ? item.title : item.name}"></button>`).join('');
  stage.querySelectorAll('[data-step]').forEach(b => b.addEventListener('click', () => navigate(group, group.index + Number(b.dataset.step))));
  stage.querySelectorAll('.dots button').forEach(b => b.addEventListener('click', () => navigate(group, Number(b.dataset.index))));
  group.cards.forEach((b,i) => b.addEventListener('click', () => { if (group.index === i) (isAlbum ? albumDetail : productDetail)(i); else navigate(group,i); }));
  stage.querySelector('.detail-link').addEventListener('click', () => (isAlbum ? albumDetail : productDetail)(Math.max(0,group.index)));
  stage.addEventListener('keydown', e => {
    if (!['ArrowLeft','ArrowRight'].includes(e.key)) return;
    e.preventDefault(); navigate(group, group.index + (e.key === 'ArrowRight' ? 1 : -1));
  });
  groups.push(group);
  renderGroup(group, 0);
}
function navigate(group, index) {
  const next = clamp(index, 0, group.data.length - 1);
  if (reduced.matches) { renderGroup(group,next); return; }
  const travel = group.section.offsetHeight - window.innerHeight;
  const progress = .12 + .76 * (next / (group.data.length - 1));
  window.scrollTo({top:group.section.offsetTop + progress * travel,behavior:'smooth'});
}
function renderGroup(group, position) {
  group.position = position;
  const active = Math.round(position);
  const mobile = window.innerWidth < 700;
  const gap = mobile ? window.innerWidth * .60 : Math.min(window.innerWidth * .31, 490);
  group.cards.forEach((card,i) => {
    const distance = i - position;
    const abs = Math.abs(distance);
    const scale = 1 - Math.min(abs,.999) * .35;
    const opacity = abs > 1.75 ? 0 : Math.max(.12, 1 - abs * .68);
    card.style.transform = `translate(-50%,-50%) translateX(${distance*gap}px) scale(${scale}) rotateY(${clamp(distance,-1,1)*-9}deg)`;
    card.style.opacity = opacity;
    card.style.filter = `brightness(${Math.max(.30,1-abs*.57)}) blur(${Math.max(0,abs-1)*2}px)`;
    card.style.zIndex = String(10-Math.round(abs*3));
    card.style.pointerEvents = abs > 1.75 ? 'none' : 'auto';
    card.inert = abs > 1.75;
    card.classList.toggle('current',i===active);
  });
  if (active === group.index) return;
  group.index = active;
  const item = group.data[active];
  group.stage.querySelector('.counter').textContent = `${String(active+1).padStart(2,'0')} / ${String(group.data.length).padStart(2,'0')}`;
  group.stage.querySelector('.item-caption h3').textContent = group.isAlbum ? item.title : item.name;
  group.stage.querySelector('.item-caption p').textContent = group.isAlbum ? `${item.format} · ${item.tracks.length} FAIXAS · 2026` : `${item.label} · ${item.price}`;
  group.stage.querySelectorAll('.dots button').forEach((b,i) => b.setAttribute('aria-pressed',String(i===active)));
  group.stage.querySelector('[data-step="-1"]').disabled = active===0;
  group.stage.querySelector('[data-step="1"]').disabled = active===group.data.length-1;
}
makeGroup('albums',albums,'discos');
makeGroup('products',products,'objetos');

function updateScroll() {
  scheduled = false;
  const y = window.scrollY;
  const height = window.innerHeight;
  const intro = $('#inicio');
  const p = clamp(y / Math.max(1,intro.offsetHeight-height));
  if (!reduced.matches) {
    const word = $('.intro-word');
    word.style.opacity = 1-clamp((p-.07)/.2);
    word.style.transform = `scale(${1+p*1.2}) translateY(${-p*90}px)`;
    const disc = $('.intro-disc');
    disc.style.opacity = clamp((p-.13)/.15) * (1-clamp((p-.64)/.17));
    disc.style.transform = `translate(-50%,-50%) scale(${.65+clamp((p-.15)/.48)*.65}) rotate(${-25+p*240}deg)`;
    $('.intro-stage').style.setProperty('--glow', String(Math.sin(p*Math.PI)*.8));
    const cutProgress = clamp((p-.60)/.22);
    $('.light-cut').style.opacity = Math.sin(cutProgress*Math.PI)*.9;
    $('.light-cut').style.transform = `translateY(${(cutProgress-.5)*height*1.2}px) rotate(-24deg) scaleX(${.6+cutProgress*.5})`;
    $('.intro-end').style.opacity = clamp((p-.75)/.12)*(1-clamp((p-.94)/.06));
    $('.intro-end').style.transform = `scale(${.94+clamp((p-.75)/.25)*.12})`;
  }
  for (const group of groups) {
    if(reduced.matches) continue;
    const rect = group.section.getBoundingClientRect();
    const progress = clamp(-rect.top/Math.max(1,group.section.offsetHeight-height));
    const position = clamp((progress-.12)/.76)*(group.data.length-1);
    renderGroup(group,position);
    const entrance = clamp((height-rect.top)/(height*.55));
    group.stage.querySelector('.gallery').style.opacity = entrance;
  }
  const chapters = ['inicio','discos','objetos'];
  const current = chapters.reduce((best,id,i)=> y+height*.45 >= $('#'+id).offsetTop ? i : best,0);
  $('#header-chapter').textContent = ['VOL. 01 / O UNIVERSO','VOL. 01 / DISCOS','VOL. 01 / OBJETOS'][current];
  $('.skip-intro').style.visibility = current===0 ? 'visible' : 'hidden';
  document.querySelectorAll('.chapter-nav a').forEach((a,i)=>{if(i===current)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});
  $('.reading-progress').style.transform = `scaleX(${clamp(y/Math.max(1,document.documentElement.scrollHeight-height))})`;
}
function scheduleScroll(){if(!scheduled){scheduled=true;requestAnimationFrame(updateScroll);}}
window.addEventListener('scroll',scheduleScroll,{passive:true});
window.addEventListener('resize',scheduleScroll);
reduced.addEventListener('change',scheduleScroll);
updateScroll();

function closeMenu(){ $('#menu').hidden=true; $('#menu-toggle').setAttribute('aria-expanded','false'); }
$('#menu-toggle').addEventListener('click',()=>{const open=$('#menu').hidden;$('#menu').hidden=!open;$('#menu-toggle').setAttribute('aria-expanded',String(open));});
$('#menu').addEventListener('click',e=>{if(e.target.closest('a,button'))closeMenu();});
document.addEventListener('click',e=>{if(!e.target.closest('header'))closeMenu();});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#menu').hidden){closeMenu();$('#menu-toggle').focus();}});
$('.close').addEventListener('click',()=>$('#detail').close());
$('#detail').addEventListener('close',()=>{document.body.classList.remove('modal-open');if(lastTrigger?.isConnected)lastTrigger.focus({preventScroll:true});});
$('#detail').addEventListener('click',e=>{if(e.target!==$('#detail'))return;const r=$('#detail').getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)$('#detail').close();});
function renderCatalog(filter='all'){
  $('.catalog-grid').innerHTML = products.map((p,i)=>({p,i})).filter(({p})=>filter==='all'||p.category===filter).map(({p,i})=>`<button data-product="${i}"><img src="assets/${p.id}.webp" alt="${p.name}"><h3>${p.name}</h3><p>${p.price} · ${p.label}</p></button>`).join('');
}
function openCatalog(){
  openDetail('<div class="edition-bar"><a class="wordmark" href="#" data-return>brejo<span>®</span></a><span>OBJETOS / CATÁLOGO COMPLETO</span></div><section class="catalog-fullscreen"><span class="micro">03 / TODOS OS OBJETOS</span><h2 id="detail-title">Catálogo da banda</h2><div class="filters" role="group" aria-label="Filtrar produtos"><button data-filter="all" aria-pressed="true">Todos</button><button data-filter="vestir" aria-pressed="false">Para vestir</button><button data-filter="levar" aria-pressed="false">Para levar</button><button data-filter="guardar" aria-pressed="false">Para guardar</button></div><div class="catalog-grid"></div><p class="demo-note">Catálogo fictício, com valores ilustrativos. Sem compra ou reserva.</p></section>');
  renderCatalog();
}
document.querySelectorAll('.catalog-link,#catalog-open').forEach(b=>b.addEventListener('click',openCatalog));
$('#detail-body').addEventListener('click',e=>{
  if(e.target.closest('[data-back-catalog]')) {openCatalog();return;}
  const size=e.target.closest('.variants button');
  if(size){document.querySelectorAll('.variants button').forEach(b=>b.setAttribute('aria-pressed',String(b===size)));$('#selected-size').textContent=`Tamanho selecionado: ${size.textContent}`;}
  const filter=e.target.closest('[data-filter]');
  if(filter){document.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b===filter)));renderCatalog(filter.dataset.filter);}
  const product=e.target.closest('[data-product]');
  if(product){const trigger=lastTrigger;productDetail(Number(product.dataset.product));lastTrigger=trigger;}
});

$('#detail-body').addEventListener('input',e=>{
  if(e.target.id !== 'shipping-cep') return;
  const n=e.target.value.replace(/\D/g,'').slice(0,8);
  e.target.value=n.length>5 ? n.slice(0,5)+'-'+n.slice(5) : n;
  e.target.removeAttribute('aria-invalid');
  $('#shipping-result').textContent='';
});
$('#detail-body').addEventListener('submit',e=>{
  if(e.target.id !== 'shipping-form') return;
  e.preventDefault();
  const input=$('#shipping-cep'), index=Number(e.target.dataset.album);
  const result=estimateShipping(input.value,index);
  input.setAttribute('aria-invalid',String(!result));
  $('#shipping-result').innerHTML=result ? `<strong>Frete estimado: ${money(result.price)}</strong><span>${result.min}–${result.max} dias úteis após a postagem</span><small>Caixa + frete: ${money(editions[index].price+result.price)} · simulação, sem validação de existência do CEP.</small>` : 'Digite um CEP com 8 números válidos para simular.';
  if(!result) input.focus();
});
$('#detail-body').addEventListener('click',e=>{
  if(e.target.closest('[data-return]')) {e.preventDefault();$('#detail').close();}
  const button=e.target.closest('[data-art]');
  if(!button) return;
  const index=Number($('#shipping-form').dataset.album);
  document.querySelectorAll('[data-art]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
  $('.edition-display').innerHTML=button.dataset.art==='cover' ? `<div class="edition-record">${vinyl}<img src="assets/album-${index}.webp" alt="Capa do disco ${albums[index].title}"></div>` : `<div class="kit-preview"><img class="kit-cover" src="assets/album-${index}.webp" alt="Disco e caixa da ${editions[index].name}"><img class="kit-objects" src="assets/kit-${index}.webp" alt="Ilustrações da caneca, pôster e disquete da edição"><span>COMPOSIÇÃO ILUSTRATIVA</span></div>`;
});
