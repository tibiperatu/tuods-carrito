
(()=>{
  const K='tuods_cart_v1';
  const q=s=>document.querySelector(s);
  const fmt=n=>new Intl.NumberFormat('es-ES',{
    style:'currency',
    currency:'EUR'
  }).format(n||0);

  let cart=[];

  try{
    cart=JSON.parse(localStorage.getItem(K)||'[]');
    if(!Array.isArray(cart))cart=[];
  }catch(error){
    cart=[];
  }

  const save=()=>{
    try{
      localStorage.setItem(K,JSON.stringify(cart));
    }catch(error){
      console.warn('No se pudo guardar la cesta en este navegador.');
    }
    render();
  };

  const esc=s=>String(s).replace(/[&<>"']/g,c=>({
    '&':'&amp;',
    '<':'&lt;',
    '>':'&gt;',
    '"':'&quot;',
    "'":'&#39;'
  }[c]));

  function render(){
    const items=q('#items');
    if(!items)return;

    items.innerHTML=cart.length
      ?cart.map((p,i)=>`
        <div class="item">
          <div>
            <strong>${esc(p.name)}</strong>
            <small>${fmt(p.price)} unidad</small><br>
            <button type="button" data-a="-" data-i="${i}">−</button>
            <b>${p.qty}</b>
            <button type="button" data-a="+" data-i="${i}">+</button>
            <button type="button" data-a="x" data-i="${i}">Eliminar</button>
          </div>
          <b>${fmt(p.price*p.qty)}</b>
        </div>
      `).join('')+
      `<h3>Total orientativo: ${fmt(cart.reduce((s,p)=>s+p.price*p.qty,0))}</h3>`
      :'<p class="empty">Tu cesta está vacía. Vuelve al catálogo y añade productos.</p>';
  }

  function init(){
    const items=q('#items');
    const form=q('#form');

    if(!items||!form){
      console.error('No se encuentra el contenido del carrito o el formulario.');
      return;
    }

    const config=window.TUODS_CONFIG||{};
    const catalog=q('#catalog');
    if(catalog)catalog.href=config.catalogUrl||'#';

    items.addEventListener('click',e=>{
      const b=e.target.closest('button[data-a]');
      if(!b)return;

      const i=Number(b.dataset.i);
      if(!cart[i])return;

      if(b.dataset.a==='+')cart[i].qty++;
      else if(b.dataset.a==='-')cart[i].qty=Math.max(1,cart[i].qty-1);
      else if(b.dataset.a==='x')cart.splice(i,1);

      save();
    });

    const clear=q('#clear');
    if(clear){
      clear.addEventListener('click',()=>{
        cart=[];
        save();
      });
    }

    const u=new URLSearchParams(location.search);

    if(u.has('add')){
      const id=u.get('add');
      const price=Number(u.get('price'));
      const existing=cart.find(p=>p.id===id);

      if(existing){
        existing.qty++;
      }else{
        cart.push({
          id:id,
          name:u.get('name')||'Producto',
          price:Number.isFinite(price)?Math.max(0,price):0,
          qty:1
        });
      }

      try{
        history.replaceState({},'',location.pathname);
      }catch(error){}

      save();
    }else{
      render();
    }

    form.addEventListener('submit',async e=>{
      e.preventDefault();

      if(!cart.length){
        alert('Añade algún producto primero.');
        return;
      }

      const f=new FormData(form);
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

      const btn=form.querySelector('[type="submit"]');
      const originalText=btn?btn.textContent:'Enviar pedido';

      if(btn){
        btn.disabled=true;
        btn.textContent='Enviando pedido...';
      }

      try{
        const response=await fetch(
          'https://formsubmit.co/ajax/37e854835e2e1bfd36fc460165c08617',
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

        if(!response.ok||result.success==='false'||result.success===false){
          throw new Error('No se pudo enviar el pedido.');
        }

        alert('¡Pedido enviado correctamente! Gracias por comprar en Tuods.');
        cart=[];
        save();
        form.reset();

      }catch(error){
        alert('No se ha podido enviar el pedido. Comprueba tu conexión e inténtalo de nuevo.');
      }finally{
        if(btn){
          btn.disabled=false;
          btn.textContent=originalText;
        }
      }
    });
  }

  if(document.readyState==='loading'){
    document.addEventListener('DOMContentLoaded',init);
  }else{
    init();
  }
})();
