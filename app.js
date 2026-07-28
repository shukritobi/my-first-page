const cart = {};
const money = n => `RM${Number(n).toFixed(2)}`;
const cartPanel = document.getElementById('cartPanel');
const cartItems = document.getElementById('cartItems');
const toastMsg = document.getElementById('toastMsg');
const deliverySelect = document.getElementById('delivery');
document.querySelectorAll('.product-card').forEach(card => {
const qtyText = card.querySelector('.qty');
card.querySelector('.minus').addEventListener('click', () => {
qtyText.textContent = Math.max(1, Number(qtyText.textContent) - 1);
});
card.querySelector('.plus').addEventListener('click', () => {
qtyText.textContent = Math.min(20, Number(qtyText.textContent) + 1);
});
card.querySelector('.add-btn').addEventListener('click', () => {
const id = card.dataset.id;
const qty = Number(qtyText.textContent);
if (!cart[id]) cart[id] = { id, name: card.dataset.name, price: Number(card.dataset.price), flavour: card.dataset.flavour, qty: 0 };
cart[id].qty += qty;
qtyText.textContent = 1;
updateCart();
showToast(`${card.dataset.name} ditambah ke cart`);
});
});
function totals() {
const items = Object.values(cart);
const count = items.reduce((a, b) => a + b.qty, 0);
const subtotal = items.reduce((a, b) => a + b.qty * b.price, 0);
const delivery = Number(deliverySelect.value || 0);
return { items, count, subtotal, delivery, total: subtotal + delivery };
}
function updateCart() {
const { items, count, subtotal, delivery, total } = totals();
document.getElementById('cartCount').textContent = count;
document.getElementById('drawerSubtotal').textContent = money(subtotal);
document.getElementById('checkoutItems').textContent = `${count} jar`;
document.getElementById('checkoutSubtotal').textContent = money(subtotal);
document.getElementById('checkoutDelivery').textContent = money(delivery);
document.getElementById('checkoutTotal').textContent = money(total);
if (!items.length) {
cartItems.innerHTML = '<div class="empty-cart"><div><div style="font-size:38px">🧈</div><p>Cart masih kosong.<br>Pilih flavour di catalogue.</p></div></div>';
return;
}
const emoji = { garlic: '🧄', choco: '🍫', coffee: '☕' };
cartItems.innerHTML = items.map(item => `
<div class="cart-item">
<div class="cart-thumb ${item.flavour}">${emoji[item.flavour]}</div>
<div><b>${item.name}</b><small>${money(item.price)} setiap jar</small>
<div class="cart-item-qty"><button onclick="changeCart('${item.id}',-1)">−</button><span>${item.qty}</span><button onclick="changeCart('${item.id}',1)">+</button></div>
</div>
<div style="text-align:right"><b>${money(item.qty * item.price)}</b><button class="remove" onclick="removeCart('${item.id}')">Remove</button></div>
</div>`).join('');
}
window.changeCart = (id, delta) => {
if (!cart[id]) return;
cart[id].qty += delta;
if (cart[id].qty <= 0) delete cart[id];
updateCart();
};
window.removeCart = id => { delete cart[id]; updateCart(); };
document.getElementById('openCart').addEventListener('click', openCart);
document.getElementById('closeCart').addEventListener('click', closeCart);
document.getElementById('cartBackdrop').addEventListener('click', closeCart);
document.getElementById('drawerCheckout').addEventListener('click', () => { closeCart(); document.getElementById('checkout').scrollIntoView({behavior:'smooth'}); });
deliverySelect.addEventListener('change', updateCart);
function openCart() { cartPanel.classList.add('open'); cartPanel.setAttribute('aria-hidden','false'); }
function closeCart() { cartPanel.classList.remove('open'); cartPanel.setAttribute('aria-hidden','true'); }
function showToast(text) { toastMsg.textContent = text; toastMsg.classList.add('show'); clearTimeout(window.toastTimer); window.toastTimer = setTimeout(() => toastMsg.classList.remove('show'), 1900); }
function orderText() {
const { items, count, subtotal, delivery, total } = totals();
if (!count) return null;
const name = document.getElementById('name').value.trim();
const phone = document.getElementById('phone').value.trim();
const address = document.getElementById('address').value.trim();
const note = document.getElementById('note').value.trim();
const deliveryLabel = deliverySelect.options[deliverySelect.selectedIndex].text;
const payment = document.querySelector('input[name="payment"]:checked').value;
const lines = items.map(x => `• ${x.name} x${x.qty} = ${money(x.qty*x.price)}`).join('\n');
return `Hi Le Beaurre, saya nak buat order:\n\n${lines}\n\nSubtotal: ${money(subtotal)}\nDelivery: ${money(delivery)}\nTotal: ${money(total)}\n\nNama: ${name || '-'}\nTelefon: ${phone || '-'}\nAlamat: ${address || '-'}\nKaedah delivery: ${deliveryLabel}\nPayment: ${payment}\nNota: ${note || '-'}`;
}
document.getElementById('waCheckout').addEventListener('click', () => {
const text = orderText();
if (!text) { showToast('Pilih sekurang-kurangnya satu produk'); document.getElementById('catalogue').scrollIntoView({behavior:'smooth'}); return; }
window.open(`https://wa.me/601164343922?text=${encodeURIComponent(text)}`, '_blank');
});
document.getElementById('checkoutForm').addEventListener('submit', e => {
e.preventDefault();
const { count } = totals();
if (!count) { showToast('Cart masih kosong'); document.getElementById('catalogue').scrollIntoView({behavior:'smooth'}); return; }
if (!e.currentTarget.reportValidity()) return;
document.getElementById('paymentModal').classList.add('open');
});
document.getElementById('closeModal').addEventListener('click', () => document.getElementById('paymentModal').classList.remove('open'));
document.getElementById('paymentModal').addEventListener('click', e => { if (e.target.id === 'paymentModal') e.currentTarget.classList.remove('open'); });
updateCart();