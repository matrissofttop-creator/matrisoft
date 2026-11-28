/* Add before </body>: <script src="satpage-link.js?v=11"></script>
   satpage.html opens in a separate tab on the same site. Buyer data is sent
   only by a source- and origin-checked message, never in a URL or storage. */
(()=>{'use strict';
const labels={ar:'طلب شراء',de:'Bestellung',en:'satpage order',es:'Pedido de compra',fa:'سفارش خرید',fr:'Commande',it:'Ordine di acquisto',pt:'Pedido de compra',ru:'Заказ',tr:'Satın alma siparişi'};
const notices={ar:['تم فتح نموذج الشراء في علامة تبويب أخرى.','حظر المتصفح فتح علامة التبويب. استخدم هذا الرابط.','فتح نموذج الشراء'],de:['Das Bestellformular wurde in einem anderen Tab geöffnet.','Der Browser hat den Tab blockiert. Verwenden Sie diesen Link.','Bestellformular öffnen'],en:['The satpage form is open in another tab.','The browser blocked the new tab. Use this link.','Open satpage form'],es:['El formulario de compra está abierto en otra pestaña.','El navegador bloqueó la pestaña. Utilice este enlace.','Abrir formulario de compra'],fa:['فرم سفارش خرید در تب دیگری باز شد.','مرورگر از بازشدن تب جلوگیری کرد. از این پیوند استفاده کنید.','باز کردن فرم سفارش'],fr:['Le formulaire de commande est ouvert dans un autre onglet.','Le navigateur a bloqué l’onglet. Utilisez ce lien.','Ouvrir le formulaire de commande'],it:['Il modulo d’acquisto è aperto in un’altra scheda.','Il browser ha bloccato la scheda. Usa questo link.','Apri modulo d’acquisto'],pt:['O formulário de compra está aberto em outra aba.','O navegador bloqueou a aba. Use este link.','Abrir formulário de compra'],ru:['Форма заказа открыта в другой вкладке.','Браузер заблокировал вкладку. Используйте эту ссылку.','Открыть форму заказа'],tr:['Satın alma formu başka bir sekmede açıldı.','Tarayıcı yeni sekmeyi engelledi. Bu bağlantıyı kullanın.','Satın alma formunu aç']};
function init(){const form=document.getElementById('inquiry-form');if(!form||form.dataset.matrisShopReady)return false;form.dataset.matrisShopReady='yes';const language=typeof window.matrisPriceLanguage==='function'?window.matrisPriceLanguage():(document.documentElement.lang||'en').split('-')[0],lang=labels[language]?language:'en',words=notices[lang];const get=(name,id)=>form.elements.namedItem(name)||document.getElementById(id);let satpageWindow=null,lastDraft=null,bundleRequested=false,catalog=null,inquiryId='',ready=false,lastSent='';
const style=document.createElement('style');
style.textContent=`
  .matris-shop-actions{display:flex;gap:12px;flex-wrap:wrap;align-items:center;margin:0 0 22px}
  .matris-shop-notice{font-size:17px;line-height:1.9;color:#42675a;margin-block:0 15px}
  .matris-shop-notice a{text-decoration:underline;color:#155c53}
  .matris-shop-notice[hidden]{display:none!important}
  .matris-demo-order-heading .form-title{margin:0;flex:1;min-width:180px}
  .matris-offer-order{margin-inline-start:12px;margin-block:8px}
  .product-actions{flex-wrap:wrap}
  .matris-card-order{white-space:normal}
  .matris-satpage-launch{margin-block-start:20px;white-space:normal}
  /* All "satpage order" buttons share the same solid background as the button by Request demo. */
  .matris-shop-actions button,
  .product-actions .matris-card-order,
  .portfolio-offer .matris-offer-order,
  .offer-ribbon .matris-ribbon-order,
  .module-pricing .matris-satpage-launch{
    display:inline-flex;
    align-items:center;
    justify-content:center;
    min-block-size:46px;
    padding:10px 16px;
    background:#257e74!important;
    background-image:none!important;
    color:#fff!important;
    border:1px solid #257e74!important;
    border-radius:7px;
    font-family:inherit;
    font-size:20px;
    font-weight:700;
    line-height:1.5;
    text-decoration:none;
    text-align:center;
    white-space:normal;
    cursor:pointer;
    box-shadow:0 3px 10px rgba(16,40,56,.13);
    transition:background-color .2s,box-shadow .2s,transform .2s;
  }
  .matris-shop-actions button:hover,
  .product-actions .matris-card-order:hover,
  .portfolio-offer .matris-offer-order:hover,
  .offer-ribbon .matris-ribbon-order:hover,
  .module-pricing .matris-satpage-launch:hover{
    background:#1b625a!important;
    border-color:#1b625a!important;
    color:#fff!important;
    box-shadow:0 5px 14px rgba(16,40,56,.2);
  }
  .matris-shop-actions button:focus-visible,
  .product-actions .matris-card-order:focus-visible,
  .portfolio-offer .matris-offer-order:focus-visible,
  .offer-ribbon .matris-ribbon-order:focus-visible,
  .module-pricing .matris-satpage-launch:focus-visible{
    outline:3px solid #ffce45;
    outline-offset:3px;
  }
  @media(max-width:480px){.matris-satpage-launch,.matris-offer-order{width:100%;margin-inline-start:0}}
  .matris-live-offer{background:#17353e;color:#fff;border:1px solid #6b9282;border-radius:12px;padding:28px;font-size:22px}
  .matris-live-offer p{color:#cde7d9;font-size:20px}
  .matris-live-offer strong{display:block;font-size:45px;color:#ffda66;overflow-wrap:anywhere}
`;
document.head.append(style);
const actions=document.createElement('div');actions.className='matris-shop-actions';const order=document.createElement('button');order.type='button';order.textContent=labels[lang];actions.append(order);form.prepend(actions);const notice=document.createElement('p');notice.className='matris-shop-notice';notice.hidden=true;notice.setAttribute('role','status');actions.after(notice);
function draft(){const values={inquiryId};for(const [name,id]of [['fullName','full-name'],['company','company'],['email','email'],['country','country']])values[name]=get(name,id)?.value||'';const chosen=[...form.querySelectorAll('input[name="product"]:checked')].map(e=>e.value);values.productIds=(window.PRODUCTS||[]).filter(p=>chosen.includes(p.requestValue||p.name)).map(p=>p.id);return values;}
function prefill(){if(!satpageWindow||satpageWindow.closed||!ready)return;const data=draft();if(lastDraft){for(const key of ['fullName','company','email','country'])if(!data[key])data[key]=lastDraft[key]||'';if(!data.productIds.length)data.productIds=lastDraft.productIds||[];}if(genericRequested)data.productIds=[];const payload={type:'matris-shop-prefill',...data,bundle:bundleRequested},signature=JSON.stringify(payload);if(signature===lastSent)return;satpageWindow.postMessage(payload,location.origin==='null'?'*':location.origin);lastSent=signature;}
let genericRequested=false;function openOrder(bundle=false,generic=false){genericRequested=generic;bundleRequested=bundle;const u=new URL('satpage.html',location.href);u.searchParams.set('v','11');u.searchParams.set('lang',lang);notice.replaceChildren();notice.hidden=false;if(satpageWindow&&!satpageWindow.closed){try{satpageWindow.focus();prefill();notice.textContent=words[0];return;}catch(_){satpageWindow=null;}}ready=false;lastSent='';try{satpageWindow=window.open(u.href,'_blank');}catch(_){satpageWindow=null;}if(satpageWindow){notice.textContent=words[0];}else{notice.append(document.createTextNode(words[1]+' '));const link=document.createElement('a');link.href=u.href;link.target='_blank';link.rel='noopener noreferrer';link.textContent=words[2];notice.append(link);}}
order.addEventListener('click',()=>openOrder(false,true));
const ribbonOrder=document.querySelector('.offer-ribbon .matris-ribbon-order');
if(ribbonOrder)ribbonOrder.addEventListener('click',()=>openOrder(true));
// Generic order buttons: leave product selection to the buyer.
document.querySelectorAll('[data-product-card]').forEach(card=>{const area=card.querySelector('.product-actions');if(!area||area.querySelector('.matris-card-order'))return;const button=document.createElement('button');button.type='button';button.className='matris-card-order';button.textContent=labels[lang];button.addEventListener('click',()=>openOrder(false,true));area.append(button);});
const title=form.querySelector('.form-title');if(title){actions.prepend(title);actions.classList.add('matris-demo-order-heading');}
document.querySelectorAll('.offer-copy .offer-cta').forEach(demo=>{const button=document.createElement('button');button.type='button';button.className='button offer-cta matris-offer-order';button.textContent=labels[lang];button.addEventListener('click',()=>openOrder(false,true));demo.after(button);});
form.addEventListener('submit',()=>{lastDraft=draft();},true);
form.addEventListener('matris-inquiry-recorded',e=>{const id=e.detail&&e.detail.inquiryId;if(typeof id==='string'&&/^[a-f0-9-]{36}$/i.test(id))inquiryId=id;});
form.addEventListener('input',()=>{lastDraft=draft();});
form.addEventListener('reset',()=>{const saved=draft();if(lastDraft){for(const key of ['fullName','company','email','country'])if(!saved[key])saved[key]=lastDraft[key]||'';if(!saved.productIds.length)saved.productIds=lastDraft.productIds||[];}lastDraft=saved;setTimeout(()=>{for(const [name,id]of [['fullName','full-name'],['company','company'],['email','email'],['country','country']])if(get(name,id))get(name,id).value=saved[name]||'';},0);});
window.addEventListener('message',e=>{if(!satpageWindow||e.source!==satpageWindow||e.origin!==location.origin||!e.data)return;if(e.data.type==='matris-shop-ready'){ready=true;prefill();}});
const pricing=document.querySelector('.module-pricing');if(pricing){const launch=document.createElement('button');launch.type='button';launch.className='button offer-cta matris-satpage-launch';launch.textContent=labels[lang];launch.addEventListener('click',()=>openOrder(true));pricing.append(launch);}
function quoteBundle(c){const p=c.products.find(p=>p.id==='full_suite');if(!p||p.priceCents===null)return null;return {p,discount:p.discountCents,total:p.finalPriceCents,reason:p.discountCents>0?c.discountReason:c.ui.discountNone};}
async function livePrices(){document.querySelectorAll('.offer-old,.offer-new').forEach(node=>node.textContent='…');const pendingSaving=document.querySelector('.offer-saving');if(pendingSaving)pendingSaving.hidden=true;if(pricing){const table=pricing.querySelector('table');if(table){table.replaceChildren();const caption=document.createElement('caption');caption.textContent=window.matrisPriceText('loading',lang);caption.setAttribute('role','status');caption.className='matris-price-loading-notice';table.setAttribute('aria-busy','true');table.append(caption);}}try{const endpoint=window.MATRIS_CONTACT_ENDPOINT;if(!endpoint)throw new Error('CATALOG_UNAVAILABLE');const u=new URL(endpoint);u.searchParams.set('action','catalog');u.searchParams.set('lang',labels[lang]?lang:'en');const response=await fetch(u.href,{credentials:'omit',redirect:'follow'});if(!response.ok)throw new Error('CATALOG_UNAVAILABLE');const result=await response.json();if(!result.ok||result.type!=='matris-catalog-v4')throw new Error('CATALOG_UNAVAILABLE');catalog=result.catalog;const c=catalog,money=cents=>new Intl.NumberFormat(c.language,{style:'currency',currency:c.currency}).format(cents/100);
  if(pricing){const table=pricing.querySelector('table');if(table){table.dir=c.direction;table.lang=c.language;
 const sourceLabels={fa:'قیمت سورس‌کد',ar:'سعر الشفرة المصدرية',en:'Source-code price',de:'Quellcodepreis',fr:'Prix du code source',it:'Prezzo del codice sorgente',es:'Precio del código fuente',pt:'Preço do código-fonte',ru:'Цена исходного кода',tr:'Kaynak kod fiyatı'};
 table.replaceChildren();table.setAttribute('aria-busy','false');const head=document.createElement('thead'),header=document.createElement('tr');[c.ui.products,sourceLabels[lang],c.ui.discount,c.ui.total].forEach(label=>{const th=document.createElement('th');th.scope='col';th.textContent=label;header.append(th);});head.append(header);table.append(head);
 const body=document.createElement('tbody');let gross=0,discount=0;for(const p of c.products.filter(p=>!p.isBundle)){const row=document.createElement('tr');row.dataset.module=p.id;const name=document.createElement('th');name.scope='row';name.textContent=p.name;row.append(name);for(const amount of [p.priceCents,p.discountCents,p.finalPriceCents]){const cell=document.createElement('td'),value=document.createElement('bdi');value.dir='ltr';value.textContent=p.priceCents===null?c.ui.priceOnRequest:money(amount);cell.append(value);row.append(cell);}body.append(row);if(p.priceCents!==null){gross+=p.priceCents;discount+=p.discountCents;}}table.append(body);
 const foot=document.createElement('tfoot');function totalRow(label,values,cls){const row=document.createElement('tr');if(cls)row.className=cls;const title=document.createElement('th');title.scope='row';title.textContent=label;row.append(title);values.forEach(amount=>{const cell=document.createElement('td'),value=document.createElement('bdi');value.dir='ltr';value.textContent=amount===null?c.ui.priceOnRequest:money(amount);cell.append(value);row.append(cell);});foot.append(row);}
 totalRow(c.ui.subtotal,[gross,discount,gross-discount]);const suite=c.products.find(p=>p.id==='full_suite');if(suite)totalRow(suite.name,[suite.priceCents,suite.discountCents,suite.finalPriceCents],'bundle-total');table.append(foot);
 const old=document.querySelector('.offer-old'),final=document.querySelector('.offer-new'),saving=document.querySelector('.offer-saving');
 if(old)old.textContent=money(gross);
 const available=suite&&suite.finalPriceCents!==null;
 if(final)final.textContent=available?money(suite.finalPriceCents):c.ui.priceOnRequest;
 document.querySelectorAll('.offer-prices small[dir="ltr"]').forEach(node=>node.textContent='');
 if(saving){const saved=available?Math.max(0,gross-suite.finalPriceCents):0,rate=gross>0?saved/gross:0;
 const words={fa:['صرفه‌جویی','تخفیف'],ar:['توفير','خصم'],en:['saved','discount'],de:['Ersparnis','Rabatt'],fr:['économisés','de remise'],it:['di risparmio','di sconto'],es:['de ahorro','de descuento'],pt:['de economia','de desconto'],ru:['экономии','скидка'],tr:['tasarruf','indirim']}[lang]||['saved','discount'];
 const percent=new Intl.NumberFormat(c.language,{style:'percent',minimumFractionDigits:1,maximumFractionDigits:1}).format(rate);
 saving.textContent=available?money(saved)+' '+words[0]+' · '+percent+' '+words[1]:c.ui.priceOnRequest;
 saving.hidden=!available||saved===0;}

 if(c.products.some(p=>p.discountCents>0)){const row=document.createElement('tr'),reason=document.createElement('td');reason.colSpan=4;reason.textContent=c.discountReason;row.append(reason);foot.append(row);}
 }}
 }catch(_){document.querySelectorAll('.offer-old,.offer-new').forEach(node=>node.textContent='—');const unavailableSaving=document.querySelector('.offer-saving');if(unavailableSaving)unavailableSaving.hidden=true;const table=pricing?.querySelector('table');if(table){table.replaceChildren();const caption=document.createElement('caption');caption.textContent=window.matrisPriceText('error',lang);caption.setAttribute('role','status');table.setAttribute('aria-busy','false');table.append(caption);}/* Demo remains usable while sales setup is incomplete. satpage validates prices on the server. */}}
livePrices();return true;}
if(!init()){const observer=new MutationObserver(()=>{if(init())observer.disconnect();});observer.observe(document.documentElement,{subtree:true,childList:true});setTimeout(()=>observer.disconnect(),20000);}
})();
