const FAVORITES_VERSION='2';
if(localStorage.getItem('flowers:favorites-version')!==FAVORITES_VERSION){
 localStorage.removeItem('flowers:favorites');
 localStorage.setItem('flowers:favorites-version',FAVORITES_VERSION);
}
const app=document.getElementById('app');
const state={
 products:[],
 cart:read('flowers:cart',[]),
 favorites:read('flowers:favorites',[]),
 category:'Букеты',
 priceRanges:[],
 query:'',
 sort:'popular',
 detailQuantity:1,
 delivery:read('flowers:delivery',{}),
 recipient:read('flowers:recipient',{})
};
function read(key,fallback){try{return JSON.parse(localStorage.getItem(key))||fallback}catch{return fallback}}
function write(key,value){localStorage.setItem(key,JSON.stringify(value))}
function save(){localStorage.setItem('flowers:cart',JSON.stringify(state.cart));localStorage.setItem('flowers:favorites',JSON.stringify(state.favorites));updateCounts()}
function formatPrice(n){return Number(n||0).toLocaleString('ru-RU').replace(/\u00a0/g,' ')+' ₽'}
function esc(value){return String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function toast(message){const el=document.getElementById('toast');el.textContent=message;el.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove('show'),2200)}
function updateCounts(){document.getElementById('cart-count').textContent=state.cart.reduce((s,i)=>s+i.quantity,0);document.getElementById('favorite-count').textContent=state.favorites.length}
function loadProducts(){state.products=[
 {id:1,name:'Букет из роз «Классика»',category:'Розы',description:'Элегантный букет из красных роз, с декоративной зеленью.',price:3990,image:'images/bouquet-white-roses.png',featured:1},
 {id:2,name:'Композиция «Розовый сад»',category:'Композиции',description:'Розовые и кремовые цветы в мягкой упаковке.',price:4990,image:'images/bouquet-mix-pink.png',featured:1},
 {id:3,name:'Тюльпаны «Нежность»',category:'Букеты',description:'Букет розовых тюльпанов.',price:3990,image:'images/bouquet-tulips-pink.png',featured:1},
 {id:4,name:'Букет «Розовый микс»',category:'Букеты',description:'Нежный букет из розовых и кремовых роз.',price:4490,image:'images/bouquet-roses-mix.png',featured:1},
 {id:5,name:'Букет «Пастель»',category:'Букеты',description:'Авторский букет из цветов пастельных оттенков.',price:5490,image:'images/bouquet-pastel-mix.png',featured:0},
 {id:6,name:'Букет «Красные розы»',category:'Розы',description:'Красные и белые розы с декоративной зеленью.',price:4990,image:'images/bouquet-red-roses.png',featured:0},
 {id:7,name:'Букет «Цветочное поле»',category:'Букеты',description:'Сезонный букет в нежной упаковке.',price:3990,image:'images/bouquet-wildflowers.png',featured:0},
 {id:8,name:'Пионы «Нежность»',category:'Букеты',description:'Воздушный букет из розовых и белых пионов.',price:5490,image:'images/bouquet-peonies.png',featured:0}
]}
function icon(name,alt){return '<img src="icons/'+name+'.png" alt="'+(alt||'')+'">'}
function productImage(product,cls){return '<img class="'+(cls||'')+'" src="'+esc(product.image)+'" alt="'+esc(product.name)+'" onerror="this.onerror=null;this.src=\'images/flower-placeholder.svg\'">'}
function heartButton(product,extra){const liked=state.favorites.includes(product.id);return '<button type="button" class="heart-button '+(liked?'active ':'')+(extra||'')+'" data-action="favorite" data-id="'+product.id+'" aria-pressed="'+liked+'" aria-label="'+(liked?'Убрать из избранного':'Добавить в избранное')+'">'+icon('heart','')+'</button>'}
function card(product){
 return '<article class="product-card"><a class="product-photo" href="#product/'+product.id+'" aria-label="'+esc(product.name)+'">'+productImage(product)+'</a><div class="product-card-info"><span class="price">'+formatPrice(product.price)+'</span>'+heartButton(product)+'</div></article>'
}
function grid(products){return products.length?'<div class="product-grid">'+products.map(card).join('')+'</div>':'<div class="no-results">Ничего не найдено</div>'}
function homePage(){
 const popular=state.products.filter(p=>p.featured).slice(0,4);
 return '<section class="hero"><div class="hero-content"><h1>ЦВЕТЫ<br>С ДОСТАВКОЙ</h1><p class="hero-subtitle">Для особенных моментов</p><a class="button" href="#catalog">Выбрать букет <span class="arrow">→</span></a></div><div class="hero-petals" aria-hidden="true"></div><img class="hero-flowers" src="images/hero-bouquet-roses.png" alt="Букет роз"></section>'+ 
 '<section class="home-benefits"><div class="benefit">'+icon('delivery-ui','')+'<span>Быстрая<br>доставка</span></div><div class="benefit">'+icon('heart','')+'<span>Свежие<br>цветы</span></div><div class="benefit">'+icon('quality-ui','')+'<span>Гарантия<br>качества</span></div></section>'+
 '<section class="popular"><div class="section-title"><h2>Популярные букеты</h2><a class="link-all" href="#catalog">Смотреть все <span>⟶</span></a></div>'+grid(popular)+'</section>'
}
const categories=['Букеты','Композиции','Розы','Подарки','Растения','Цветы в коробке'];
function catalogPage(){
 let products=[...state.products];
 if(state.category==='Розы')products=products.filter(p=>p.category==='Розы'||p.name.toLowerCase().includes('роз'));
 else if(state.category!=='Все'&&state.category!=='Букеты')products=products.filter(p=>p.category===state.category);
 if(state.sort==='cheap')products.sort((a,b)=>a.price-b.price);
 if(state.sort==='expensive')products.sort((a,b)=>b.price-a.price);
 if(state.sort==='name')products.sort((a,b)=>a.name.localeCompare(b.name,'ru'));
 if(state.priceRanges.length)products=products.filter(p=>state.priceRanges.some(r=>r==='low'?p.price<=3000:r==='mid'?p.price>3000&&p.price<=5000:p.price>5000));
 return '<div class="page catalog-page"><div class="catalog-layout"><aside class="filters"><h2>Категории</h2><div class="filter-categories">'+categories.map(c=>'<button type="button" class="'+(state.category===c?'active':'')+'" data-category="'+c+'">'+c+'</button>').join('')+'</div><h3>Цена</h3><div class="filter-price"><label><input type="checkbox" value="low" '+(state.priceRanges.includes('low')?'checked':'')+'>до 3 000 ₽</label><label><input type="checkbox" value="mid" '+(state.priceRanges.includes('mid')?'checked':'')+'>3 000 - 5 000 ₽</label><label><input type="checkbox" value="high" '+(state.priceRanges.includes('high')?'checked':'')+'>от 5 000 ₽</label></div><button class="button filter-button" id="show-filters">Показать</button></aside><section class="catalog-main"><div class="catalog-toolbar"><select id="sort-select"><option value="popular">Популярные</option><option value="cheap">Сначала дешевле</option><option value="expensive">Сначала дороже</option><option value="name">По названию</option></select></div><h1>Букеты</h1>'+grid(products)+'</section></div></div>'
}
const popularTerms=['Розы','Пионы','Букеты на день рождения','Композиции'];
function searchPage(){
 let products=state.products.filter(p=>!state.query||(p.name+' '+p.category+' '+p.description).toLowerCase().includes(state.query.toLowerCase()));
 return '<div class="page search-page"><form class="search-field" id="search-page-form">'+icon('search','')+'<input id="search-page-input" value="'+esc(state.query)+'" placeholder="Поиск по каталогу..."><button type="button" data-action="clear-search" aria-label="Очистить поиск">×</button></form><section class="popular-searches"><h3>Популярные запросы:</h3><div class="chips">'+popularTerms.map(t=>'<button class="chip" data-term="'+t+'">'+t+'</button>').join('')+'</div></section><div class="search-results-head"><div><h2>Результаты поиска</h2><p>Найдено: '+products.length+' товара</p></div><select id="search-sort"><option value="popular">По популярности</option><option value="cheap">Сначала дешевле</option><option value="expensive">Сначала дороже</option></select></div>'+grid(products)+'</div>'
}
function productPage(id){
 const p=state.products.find(item=>item.id===Number(id));
 if(!p)return '<div class="page"><h1>Букет не найден</h1></div>';
 const liked=state.favorites.includes(p.id);
 return '<div class="page"><div class="breadcrumb"><a href="#home">Главная</a> / <a href="#catalog">Букеты</a> / '+esc(p.name)+'</div><section class="product-detail"><div class="detail-photo">'+productImage(p)+'</div><div class="detail-info"><h1>'+esc(p.name)+'</h1><p class="detail-price">'+formatPrice(p.price)+'</p><p class="detail-description">'+esc(p.description)+'</p><div class="quantity"><span class="quantity-label">Количество:</span><button data-action="detail-minus">-</button><span id="detail-qty">'+state.detailQuantity+'</span><button data-action="detail-plus">+</button></div><div class="detail-actions"><button class="button" data-action="add" data-id="'+p.id+'">Добавить в корзину</button><button type="button" class="detail-heart '+(liked?'active':'')+'" data-action="favorite" data-id="'+p.id+'" aria-pressed="'+liked+'" aria-label="'+(liked?'Убрать из избранного':'Добавить в избранное')+'">'+icon('heart','')+'</button></div><div class="accordions"><details><summary>Описание</summary><p>'+esc(p.description)+'</p></details><details><summary>Уход за цветами</summary><p>Подрежьте стебли и поставьте букет в чистую прохладную воду.</p></details><details><summary>Доставка</summary><p>Курьерская доставка по городу. Дата и время выбираются при оформлении.</p></details></div></div></section></div>'
}
function basketItems(){return state.cart.map(i=>{const p=state.products.find(x=>x.id===i.id);return p?{...p,quantity:i.quantity}:null}).filter(Boolean)}
function cartPage(){
 const items=basketItems();
 if(!items.length)return '<div class="page"><h1>Корзина</h1><div class="no-results">В корзине пока нет букетов. <a class="link-all" href="#catalog">Выбрать букет →</a></div></div>';
 const total=items.reduce((s,p)=>s+p.price*p.quantity,0);
 return '<div class="page"><div class="cart-topline"><h1>Корзина</h1><button class="clear-cart" data-action="clear-cart">Очистить корзину</button></div><div class="cart-list">'+items.map(p=>'<article class="cart-row"><div class="cart-thumb">'+productImage(p)+'</div><div><h3>'+esc(p.name)+'</h3><span class="item-price">'+formatPrice(p.price)+'</span></div><div class="quantity"><button data-action="cart-minus" data-id="'+p.id+'">−</button><span>'+p.quantity+'</span><button data-action="cart-plus" data-id="'+p.id+'">+</button></div><strong class="cart-line-total">'+formatPrice(p.price*p.quantity)+'</strong><button class="remove" data-action="remove" data-id="'+p.id+'" aria-label="Удалить">'+icon('trash','')+'</button></article>').join('')+'</div><div class="cart-total-row"><strong>Итого:</strong><strong>'+formatPrice(total)+'</strong><a class="button" href="#delivery">Оформить заказ</a></div></div>'
}
function stepper(active){
 const labels=['Доставка','Данные','Оплата'];return '<div class="checkout-stepper">'+labels.map((label,i)=>'<span class="step '+(i+1===active?'active':i+1<active?'done':'')+'"><b class="step-dot">'+(i+1<active?'✓':i+1)+'</b>'+label+'</span>'+(i<2?'<i class="step-line"></i>':'')).join('')+'</div>'
}
function summary(){
 const items=basketItems(),total=items.reduce((s,p)=>s+p.price*p.quantity,0);
 return '<aside class="order-summary"><h2>Ваш заказ:</h2>'+items.map(p=>'<div class="summary-product">'+productImage(p)+'<div><strong>'+esc(p.name)+'</strong><p>'+formatPrice(p.price)+' × '+p.quantity+'</p></div></div>').join('')+'<div class="summary-line"><span>Доставка</span><strong>Бесплатно</strong></div><div class="summary-total"><span>Итого</span><strong>'+formatPrice(total)+'</strong></div></aside>'
}
function deliveryPage(){
 return '<div class="page">'+stepper(1)+'<div class="checkout-layout"><section><h1 class="checkout-title">Способ доставки</h1><div class="choice-list"><label class="delivery-choice"><span><input type="radio" name="deliveryType" value="Курьер" '+(state.delivery.type!=='Самовывоз'?'checked':'')+'><strong>Курьер</strong><small>Доставка по вашему адресу</small></span><b>Бесплатно</b></label><label class="delivery-choice"><span><input type="radio" name="deliveryType" value="Самовывоз" '+(state.delivery.type==='Самовывоз'?'checked':'')+'><strong>Самовывоз</strong><small>Забрать из нашего магазина</small></span><b>Бесплатно</b></label></div></section><section><h1 class="checkout-title">Дата и время</h1><div class="delivery-datetime"><div class="field"><input name="deliveryDate" id="delivery-date" type="date" value="'+esc(state.delivery.date||'')+'"></div><div class="field"><select id="delivery-slot"><option>10:00 - 12:00</option><option>12:00 - 15:00</option><option>15:00 - 18:00</option><option>18:00 - 21:00</option></select></div></div></section></div><div class="checkout-next"><button class="button" data-action="continue-delivery">Продолжить</button></div></div>'
}
function recipientPage(){
 return '<div class="page">'+stepper(2)+'<div class="checkout-layout"><form class="recipient-form" id="recipient-form"><div class="field"><label>Имя покупателя *</label><input name="customerName" value="'+esc(state.recipient.customerName||'')+'" required placeholder="Иван Иванов"></div><div class="field"><label>Телефон *</label><input name="phone" value="'+esc(state.recipient.phone||'')+'" required type="tel" placeholder="+7(900) 123-45-67"></div><div class="field"><label>Email</label><input name="email" value="'+esc(state.recipient.email||'')+'" type="email" placeholder="example@mail.ru"></div><label class="check-row"><input type="checkbox" name="buyerIsRecipient">Покупатель - я</label><div class="field"><label>Адрес доставки *</label><input name="address" value="'+esc(state.recipient.address||'')+'" required placeholder="Адрес доставки"></div><div class="checkout-next"><button class="button">К оплате</button></div></form>'+summary()+'</div></div>'
}
function paymentPage(){
 const total=basketItems().reduce((s,p)=>s+p.price*p.quantity,0);
 return '<div class="page">'+stepper(3)+'<div class="payment-layout"><section><div class="payment-box"><h1 class="checkout-title">Оплата</h1><label class="payment-option"><input type="radio" name="pay-method" value="Банковская карта" checked>Банковская карта</label><div class="card-form" id="card-fields"><input placeholder="Номер карты" inputmode="numeric" maxlength="19"><div class="card-split"><input placeholder="ММ / ГГ" maxlength="5"><input placeholder="CVC" inputmode="numeric" maxlength="3"></div></div><label class="payment-option"><input type="radio" name="pay-method" value="СБП">СБП</label><div class="sbp-note" id="sbp-note" hidden>Оплата через Систему быстрых платежей</div></div></section><aside class="payment-summary"><h2>Сумма заказа:</h2><p class="sum">'+formatPrice(total)+'</p><button class="button" data-action="pay">Оплатить заказ</button></aside></div></div>'
}
function aboutPage(){
 return '<section class="about-hero"><div><h1>О нас</h1><p>Делаем мир добрее<br>с помощью цветов</p><a href="#catalog" class="button">Выбрать букет</a></div><div class="about-hero-image"></div></section><section class="about-story"><h2>Наша история</h2><p>Мы - команда, которая верит, что цветы делают жизнь ярче.<br>Уже более 5 лет мы помогаем людям говорить о главном<br>с помощью красивых букетов.</p><img class="about-story-image" src="images/bouquet-pink-tulips.png" alt="Букет тюльпанов"></section><section class="advantages"><h2>Наши преимущества</h2><div class="advantage-grid"><div class="advantage">'+icon('diamond','')+'<span>Свежие цветы<br>каждый день</span></div><div class="advantage">'+icon('truck','')+'<span>Быстрая<br>доставка</span></div><div class="advantage">'+icon('heart','')+'<span>Индивидуальный<br>подход</span></div><div class="advantage">'+icon('medal','')+'<span>Гарантия<br>качества</span></div></div></section><section class="subscribe-band"><p>Будьте в курсе наших новинок<br>и акций</p><form class="subscribe-form" id="subscribe-form"><input name="email" type="email" placeholder="Ваш e-mail" required><button class="button" type="submit">Подписаться</button></form><span id="subscribe-message"></span></section>'
}
function contactsPage(){
 return '<section class="contact-hero"><div><h1>Контакты</h1><p>Мы всегда на связи<br>и рады помочь</p><button class="button" type="button" data-action="focus-contact-form">Написать нам</button></div><div class="contact-hero-image">'+icon('mail','')+'</div></section><section class="contact-content"><div><h2>Наши контакты</h2><div class="contact-list"><a class="contact-item" href="tel:+79993452662">'+icon('phone','')+'<span>+7(999)345-26-62</span></a><div class="contact-item">'+icon('marker','')+'<span>г. Санкт-Петербург, ул.Букетная, д.20</span></div><a class="contact-item" href="mailto:flowers@mail.ru">'+icon('mail','')+'<span>flowers@mail.ru</span></a></div><h2 class="social-title">Мы в соцсетях</h2><div class="socials"><a href="https://t.me/" aria-label="Telegram">'+icon('telegram','')+'</a><a href="https://vk.com/" aria-label="VK">'+icon('vk','')+'</a><a href="https://instagram.com/" aria-label="Instagram">'+icon('instagram','')+'</a></div></div><form class="contact-form" id="contact-form"><h2>Напишите нам</h2><input name="name" required placeholder="Ваше имя"><input name="email" required type="email" placeholder="Ваш e-mail"><textarea name="message" required placeholder="Сообщение"></textarea><button class="button">Отправить сообщение</button><span id="contact-message"></span></form></section>'
}
function successPage(){
 const order=sessionStorage.getItem('flowers:lastOrder')||'№12345';
 return '<section class="success-page"><div class="success-check">✓</div><h1>Спасибо! Заказ оформлен</h1><p>Номер заказа: '+esc(order)+'</p><p>Заказ сохранён в этом браузере.</p><p>Доставка: '+esc(state.delivery.date||'')+' с '+esc(state.delivery.slot||'10:00 - 12:00')+'</p><a class="button" href="#home">Вернуться на главную</a></section>'
}
function favoritesPage(){return '<div class="page"><h1>Избранное</h1>'+grid(state.products.filter(p=>state.favorites.includes(p.id)))+'</div>'}
function bindPage(){
 const sort=document.getElementById('sort-select');if(sort){sort.value=state.sort;sort.addEventListener('change',()=>{state.sort=sort.value;render()})}
 const ssort=document.getElementById('search-sort');if(ssort)ssort.addEventListener('change',()=>{state.sort=ssort.value;render()});
 const filter=document.getElementById('show-filters');if(filter)filter.addEventListener('click',render);
 const date=document.getElementById('delivery-date');if(date&&!date.value){date.value=new Date().toISOString().slice(0,10);date.min=date.value}
 const slot=document.getElementById('delivery-slot');if(slot&&state.delivery.slot)slot.value=state.delivery.slot;
 const search=document.getElementById('search-page-form');
 if(search)search.addEventListener('submit',e=>{e.preventDefault();state.query=document.getElementById('search-page-input').value.trim();render()});
 const sub=document.getElementById('subscribe-form');
 if(sub)sub.addEventListener('submit',e=>{e.preventDefault();const email=sub.elements.email.value.trim().toLowerCase(),items=read('flowers:subscribers',[]);if(!items.includes(email))items.push(email);write('flowers:subscribers',items);document.getElementById('subscribe-message').textContent='Спасибо за подписку!';sub.reset()});
 const contact=document.getElementById('contact-form');
 if(contact)contact.addEventListener('submit',e=>{e.preventDefault();const form=new FormData(contact),items=read('flowers:messages',[]);items.push({name:form.get('name'),email:form.get('email'),message:form.get('message'),createdAt:new Date().toISOString()});write('flowers:messages',items);document.getElementById('contact-message').textContent='Спасибо! Ваше сообщение сохранено.';contact.reset()});
 const recipient=document.getElementById('recipient-form');
 if(recipient)recipient.addEventListener('submit',e=>{e.preventDefault();const f=new FormData(recipient);state.recipient={customerName:f.get('customerName'),phone:f.get('phone'),email:f.get('email'),address:f.get('address')};localStorage.setItem('flowers:recipient',JSON.stringify(state.recipient));location.hash='payment'});
 const pay=document.querySelectorAll('input[name="pay-method"]');
 pay.forEach(input=>input.addEventListener('change',()=>{const card=document.getElementById('card-fields'),sbp=document.getElementById('sbp-note');card.hidden=input.value==='СБП';sbp.hidden=input.value!=='СБП'}));
}
function render(){
 const route=decodeURIComponent(location.hash.slice(1)||'home');
 document.body.dataset.page=route.startsWith('product/')?'product':route;
 app.innerHTML='<div class="loading">Загрузка…</div>';
 try{
  if(!state.products.length)loadProducts();
  if(route==='home')app.innerHTML=homePage();
  else if(route==='catalog')app.innerHTML=catalogPage();
  else if(route==='search')app.innerHTML=searchPage();
  else if(route==='cart')app.innerHTML=cartPage();
  else if(route==='favorites')app.innerHTML=favoritesPage();
  else if(route==='about')app.innerHTML=aboutPage();
  else if(route==='contacts')app.innerHTML=contactsPage();
  else if(route==='delivery')app.innerHTML=deliveryPage();
  else if(route==='recipient')app.innerHTML=recipientPage();
  else if(route==='payment')app.innerHTML=paymentPage();
  else if(route==='success')app.innerHTML=successPage();
  else if(route.startsWith('product/'))app.innerHTML=productPage(route.split('/')[1]);
  else app.innerHTML=homePage();
  updateCounts();bindPage();window.scrollTo({top:0,behavior:'smooth'});
 }catch(error){app.innerHTML='<div class="page"><h1>Не удалось отобразить страницу</h1><p>'+esc(error.message)+'</p></div>'}
}
function addToCart(id,qty){const productId=Number(id),item=state.cart.find(x=>x.id===productId);if(item)item.quantity=Math.min(50,item.quantity+(qty||1));else state.cart.push({id:productId,quantity:qty||1});save();toast('Букет добавлен в корзину')}
function changeQty(id,delta){const item=state.cart.find(x=>x.id===Number(id));if(!item)return;item.quantity+=delta;if(item.quantity<1)state.cart=state.cart.filter(x=>x!==item);save();render()}
document.addEventListener('click',async e=>{
 const category=e.target.closest('[data-category]');if(category){state.category=category.dataset.category;render();return}
 const term=e.target.closest('[data-term]');if(term){state.query=term.dataset.term;render();return}
 const button=e.target.closest('[data-action]');if(!button)return;
 const id=Number(button.dataset.id),action=button.dataset.action;
 if(action==='focus-contact-form'){const form=document.getElementById('contact-form');form?.scrollIntoView({behavior:'smooth',block:'center'});form?.querySelector('input[name="name"]')?.focus({preventScroll:true});return}
 if(action==='favorite'){state.favorites=state.favorites.includes(id)?state.favorites.filter(x=>x!==id):[...state.favorites,id];save();render()}
 if(action==='add')addToCart(id,state.detailQuantity);
 if(action==='cart-plus')changeQty(id,1);
 if(action==='cart-minus')changeQty(id,-1);
 if(action==='remove'){state.cart=state.cart.filter(x=>x.id!==id);save();render()}
 if(action==='clear-cart'){state.cart=[];save();render()}
 if(action==='detail-plus'){state.detailQuantity++;document.getElementById('detail-qty').textContent=state.detailQuantity}
 if(action==='detail-minus'){state.detailQuantity=Math.max(1,state.detailQuantity-1);document.getElementById('detail-qty').textContent=state.detailQuantity}
 if(action==='clear-search'){state.query='';document.getElementById('search-page-input').value='';render()}
 if(action==='continue-delivery'){
  const picked=document.querySelector('input[name="deliveryType"]:checked');
  state.delivery={type:picked?.value||'Курьер',date:document.getElementById('delivery-date').value,slot:document.getElementById('delivery-slot').value};
  localStorage.setItem('flowers:delivery',JSON.stringify(state.delivery));location.hash='recipient'
 }
 if(action==='pay'){if(!state.cart.length){toast('Корзина пуста');return}const order={orderNumber:'FL-'+Date.now().toString().slice(-8),items:basketItems().map(p=>({id:p.id,name:p.name,price:p.price,quantity:p.quantity})),total:basketItems().reduce((sum,p)=>sum+p.price*p.quantity,0),delivery:state.delivery,recipient:state.recipient,paymentMethod:document.querySelector('input[name="pay-method"]:checked')?.value||'Банковская карта',createdAt:new Date().toISOString()};const orders=read('flowers:orders',[]);orders.push(order);write('flowers:orders',orders);sessionStorage.setItem('flowers:lastOrder',order.orderNumber);state.cart=[];save();location.hash='success'}
});
document.addEventListener('change',e=>{if(e.target.matches('.filter-price input')){const vals=[...document.querySelectorAll('.filter-price input:checked')].map(i=>i.value);state.priceRanges=vals}});
document.getElementById('search-page-input');
window.addEventListener('hashchange',()=>{state.detailQuantity=1;render()});
render();


