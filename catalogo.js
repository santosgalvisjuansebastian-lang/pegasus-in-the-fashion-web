// catalogo.js (module) - display products in real-time
import { db, productsCollection, onSnapshot, query, orderBy } from './firebase.js';

let products = [];

// DOM elements
const productsContainer = document.getElementById('products');
const promoContainer = document.getElementById('promo-products');
const searchBar = document.getElementById('searchBar');
const themeBtn = document.getElementById('themeBtn');

function renderProducts(arr){
  productsContainer.innerHTML = '';
  arr.forEach(p=>{
    const div = document.createElement('div');
    div.className = 'product';
    div.setAttribute('data-category', p.category ? p.category.toLowerCase() : '');
    div.innerHTML = `<img src="${p.imgs && p.imgs[0] ? p.imgs[0] : 'IMAGENES/placeholder.png'}" alt="${p.name}"><h3>${p.name}</h3><p>$${p.price} | ${p.stock>0?'Stock: '+p.stock:'Agotado'}</p>`;
    productsContainer.appendChild(div);
  });
}

function renderPromos(arr){
  promoContainer.innerHTML = '';
  arr.filter(p=>p.promo).forEach(p=>{
    const div = document.createElement('div');
    div.className = 'product';
    div.innerHTML = `<img src="${p.imgs && p.imgs[0] ? p.imgs[0] : 'IMAGENES/placeholder.png'}" alt="${p.name}"><h3>${p.name}</h3><p>$${p.price}</p>`;
    promoContainer.appendChild(div);
  });
}

function applyFilter(cat){
  document.querySelectorAll('.product').forEach(p=>{
    const category = p.getAttribute('data-category');
    p.style.display = (cat==='all' || category===cat)?'block':'none';
  });
}
window.filterProducts = applyFilter; // expose to global

function applySearch(){
  const q = searchBar.value.toLowerCase();
  document.querySelectorAll('.product').forEach(p=>{
    p.style.display = p.querySelector('h3').textContent.toLowerCase().includes(q)?'block':'none';
  });
}
window.searchProducts = applySearch;

function toggleTheme(){
  document.body.classList.toggle('light');
  themeBtn.textContent = document.body.classList.contains('light')?'Modo Oscuro':'Modo Claro';
}
window.toggleTheme = toggleTheme;

// real-time listener
const q = query(collection(db, 'products'), orderBy('createdAt','desc'));
onSnapshot(q, (snapshot) => {
  products = [];
  snapshot.forEach(docSnap=>{
    const data = docSnap.data();
    data.id = docSnap.id;
    products.push(data);
  });
  renderProducts(products);
  renderPromos(products);
});

// storage event not needed anymore

// initial text placeholders
renderProducts([]);
renderPromos([]);
