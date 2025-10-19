// admin.js (module) - admin total (add / edit / delete) using Firestore + Storage
import { db, storage, productsCollection, collection, addDoc, doc, setDoc, updateDoc, deleteDoc, onSnapshot, storageRef, uploadBytes, getDownloadURL } from './firebase.js';

// Simple local admin credentials (still client-side)
// Consider replacing with Firebase Auth for production
const ADMIN_USER = "juanse";
const ADMIN_PASS = "1234";

const loginForm = document.getElementById('loginForm');
const adminPanel = document.getElementById('adminPanel');
const loginBtn = document.getElementById('loginBtn');
const logoutBtn = document.getElementById('logoutBtn');
const loginError = document.getElementById('loginError');

loginBtn.addEventListener('click', () => {
  const user = document.getElementById('adminUser').value.trim();
  const pass = document.getElementById('adminPass').value.trim();
  if (user === ADMIN_USER && pass === ADMIN_PASS) {
    loginForm.style.display = 'none';
    adminPanel.style.display = 'block';
    loginError.textContent = '';
  } else {
    loginError.textContent = 'Usuario o contraseña incorrectos';
  }
});
logoutBtn.addEventListener('click', () => {
  loginForm.style.display = 'block';
  adminPanel.style.display = 'none';
});

// Add product
document.getElementById('addBtn').addEventListener('click', async () => {
  const name = document.getElementById('newName').value.trim();
  const price = parseFloat(document.getElementById('newPrice').value);
  const category = document.getElementById('newCategory').value.trim().toLowerCase();
  const stock = parseInt(document.getElementById('newStock').value);
  const promo = document.getElementById('newPromo').value === 'true';
  const file = document.getElementById('newImage').files[0];

  if (!name || Number.isNaN(price) || !category || Number.isNaN(stock) || !file) {
    alert('Completa todos los campos correctamente.');
    return;
  }

  try {
    // create a new doc first to get an id
    const newDocRef = await addDoc(collection(db, 'products'), {
      name, price, category, stock, promo, imgs: [], createdAt: new Date().toISOString()
    });

    // upload image to storage under products/<docId>/main
    const storagePath = `products/${newDocRef.id}/main`;
    const storageReference = storageRef(storage, storagePath);
    const uploadResult = await uploadBytes(storageReference, file);
    const url = await getDownloadURL(storageReference);

    // update doc with image url
    await updateDoc(doc(db, 'products', newDocRef.id), { imgs: [url] });

    // clear inputs
    document.getElementById('newName').value = '';
    document.getElementById('newPrice').value = '';
    document.getElementById('newCategory').value = '';
    document.getElementById('newStock').value = '';
    document.getElementById('newImage').value = '';
    alert('Producto agregado correctamente.');
  } catch (err) {
    console.error(err);
    alert('Error agregando producto: ' + err.message);
  }
});

// Real-time listener and admin UI render
onSnapshot(collection(db, 'products'), (snapshot) => {
  const container = document.getElementById('adminProducts');
  container.innerHTML = '';
  snapshot.forEach((docSnap) => {
    const p = docSnap.data();
    p.id = docSnap.id;
    const div = document.createElement('div');
    div.className = 'adminProduct';
    div.innerHTML = `
      <span class="close" data-id="${p.id}">X</span>
      <img src="${p.imgs && p.imgs[0] ? p.imgs[0] : 'IMAGENES/placeholder.png'}" alt="${p.name}">
      <p>Nombre: <input type="text" value="${p.name}" data-field="name" data-id="${p.id}"></p>
      <p>Precio: <input type="number" value="${p.price}" data-field="price" data-id="${p.id}"></p>
      <p>Categoría: <input type="text" value="${p.category}" data-field="category" data-id="${p.id}"></p>
      <p>Stock: <input type="number" value="${p.stock}" data-field="stock" data-id="${p.id}"></p>
      <label>Promoción:</label>
      <select data-field="promo" data-id="${p.id}">
        <option value="true" ${p.promo ? 'selected' : ''}>Sí</option>
        <option value="false" ${!p.promo ? 'selected' : ''}>No</option>
      </select>
      <input type="file" data-id="${p.id}" class="changeImage">
    `;
    container.appendChild(div);
  });

  // attach events
  document.querySelectorAll('.close').forEach(btn=>{
    btn.onclick = async (e) => {
      const id = e.target.getAttribute('data-id');
      if (!confirm('¿Eliminar producto?')) return;
      try {
        await deleteDoc(doc(db, 'products', id));
        alert('Producto eliminado.');
      } catch(err) {
        console.error(err);
        alert('Error eliminando: ' + err.message);
      }
    };
  });

  container.querySelectorAll('input[data-field], select[data-field]').forEach(inp=>{
    inp.onchange = async (e) => {
      const id = e.target.getAttribute('data-id');
      const field = e.target.getAttribute('data-field');
      let value = e.target.value;
      if (field === 'price' || field === 'stock') value = Number(value);
      if (field === 'promo') value = (value === 'true');
      try {
        await updateDoc(doc(db, 'products', id), { [field]: value });
      } catch(err) {
        console.error(err);
        alert('Error actualizando: ' + err.message);
      }
    };
  });

  // image change
  container.querySelectorAll('.changeImage').forEach(input=>{
    input.onchange = async (e) => {
      const file = e.target.files[0];
      const id = e.target.getAttribute('data-id');
      if (!file) return;
      try {
        const storagePath = `products/${id}/main`;
        const storageReference = storageRef(storage, storagePath);
        await uploadBytes(storageReference, file);
        const url = await getDownloadURL(storageReference);
        await updateDoc(doc(db, 'products', id), { imgs: [url] });
        alert('Imagen actualizada.');
      } catch(err) {
        console.error(err);
        alert('Error subiendo imagen: ' + err.message);
      }
    };
  });

});
