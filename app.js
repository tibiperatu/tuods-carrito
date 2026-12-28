(()=>{const C=window.TUODS_CONFIG||{},K='tuods_cart_v1',q=s=>document.querySelector(s),fmt=n=>new Intl.NumberFormat('es-ES',{style:'currency',currency:C.currency||'EUR'}).format(n||0);let cart=[];try{cart=JSON.parse(localStorage.getItem(K)||'[]')}catch{}const save=()=>{localStorage.setItem(K,JSON.stringify(cart));render()},esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));function render(){q('#items').innerHTML=cart.length?cart.map((p,i)=>`<div class="item"><div><strong>${esc(p.name)}</strong><small>${fmt(p.price)} unidad</small><br><button data-a="-" data-i="${i}">−</button><b>${p.qty}</b><button data-a="+" data-i="${i}">+</button><button data-a="x" data-i="${i}">Eliminar</button></div><b>${fmt(p.price*p.qty)}</b></div>`).join('')+`<h3>Total orientativo: ${fmt(cart.reduce((s,p)=>s+p.price*p.qty,0))}</h3>`:'<p class="empty">Tu cesta está vacía. Vuelve al catálogo y añade productos.</p>'}q('#catalog').href=C.catalogUrl||'#';q('#items').addEventListener('click',e=>{let b=e.target.closest('button[data-a]');if(!b)return;let i=+b.dataset.i;if(b.dataset.a==='+')cart[i].qty++;else if(b.dataset.a==='-')cart[i].qty=Math.max(1,cart[i].qty-1);else cart.splice(i,1);save()});q('#clear').onclick=()=>{cart=[];save()};let u=new URLSearchParams(location.search);if(u.has('add')){let id=u.get('add'),p=cart.find(x=>x.id===id);if(p)p.qty++;else cart.push({id,name:u.get('name')||'Producto',price:Math.max(0,+u.get('price')||0),qty:1});history.replaceState({},'',location.pathname);save()}
q('#form').onsubmit=async e=>{
  e.preventDefault();

  if(!cart.length){
    alert('Añade algún producto primero.');
    return;
  }

  if(!C.orderEmail || C.orderEmail.includes('EJEMPLO')){
    alert('Configura tu correo en config.js.');
    return;
  }

  const f=new FormData(e.target);
  const total=cart.reduce((s,p)=>s+p.price*p.qty,0);

  const body=[
    'SOLICITUD DE PEDIDO · TUODS',
    '',
    ...cart.map(p=>`${p.name} | Cantidad: ${p.qty} | ${fmt(p.price*p.qty)}`),
    '',
    `Total orientativo: ${fmt(total)}`,
    '',
    `Nombre: ${f.get('name')}`,
    `Correo: ${f.get('email')}`,
    `Teléfono: ${f.get('phone')||'No indicado'}`,
    `Dirección: ${f.get('address')}`,
    `Código postal: ${f.get('postal')}`,
    `Localidad/provincia: ${f.get('city')}`,
    `Notas: ${f.get('notes')||'Ninguna'}`,
    '',
    'Solicitud sin pago; pendiente de confirmación.'
  ].join('\n');

  const data=new URLSearchParams();
  data.append('name',f.get('name')||'');
  data.append('email',f.get('email')||'');
  data.append('_replyto',f.get('email')||'');
  data.append('_subject','Nuevo pedido Tuods');
  data.append('message',body);

  const btn=e.target.querySelector('[type="submit"]');
  if(btn) btn.disabled=true;

  try{
    const response=await fetch(
      'https://formsubmit.co/ajax/'+encodeURIComponent(C.orderEmail),
      {
        method:'POST',
        headers:{
          'Accept':'application/json',
          'Content-Type':'application/x-www-form-urlencoded;charset=UTF-8'
        },
        body:data.toString()
      }
    );

    const result=await response.json();

    if(!response.ok || result.success==='false' || result.success===false){
      throw new Error(result.message||'No se pudo enviar el pedido.');
    }

    alert('¡Pedido enviado correctamente! Gracias por comprar en Tuods.');
    cart=[];
    save();
    e.target.reset();

  }catch(error){
    alert('No se ha podido enviar el pedido. Comprueba tu conexión e inténtalo de nuevo.');
  }finally{
    if(btn) btn.disabled=false;
  }
};
;render()})();
