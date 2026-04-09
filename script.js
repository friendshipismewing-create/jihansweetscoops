const defaultProducts = [
  {
    id: 1,
    name: "Triple Choco Sundae",
    category: "Best Seller",
    price: "Rp28.000",
    description: "Es krim coklat premium dengan saus choco dan topping crunchy.",
    details: "Cocok untuk pecinta coklat. Perpaduan rasa manis dan lembut dengan topping spesial."
  },
  {
    id: 2,
    name: "Berry Strawberry Cup",
    category: "Fruit Series",
    price: "Rp22.000",
    description: "Es krim stroberi segar dengan topping buah berry.",
    details: "Rasa manis-asam yang segar dan cocok dinikmati saat cuaca panas."
  },
  {
    id: 3,
    name: "Vanilla Rainbow Cone",
    category: "Kids Favorite",
    price: "Rp18.000",
    description: "Es krim vanila lembut dengan cone renyah warna-warni.",
    details: "Favorit anak-anak karena tampilannya lucu dan rasanya ringan."
  }
];

const ADMIN_USERNAME = "admin";
const ADMIN_PASSWORD = "admin123";

const productList = document.getElementById("productList");
const searchInput = document.getElementById("searchInput");
const loginModal = document.getElementById("loginModal");
const openLogin = document.getElementById("openLogin");
const closeLogin = document.getElementById("closeLogin");
const loginForm = document.getElementById("loginForm");
const loginError = document.getElementById("loginError");
const adminNotice = document.getElementById("adminNotice");
const adminPanel = document.getElementById("adminPanel");
const logoutBtn = document.getElementById("logoutBtn");
const productForm = document.getElementById("productForm");
const resetFormBtn = document.getElementById("resetForm");
const formTitle = document.getElementById("formTitle");
const menuToggle = document.getElementById("menuToggle");
const menu = document.getElementById("menu");

function getProducts() {
  const saved = localStorage.getItem("icedream_products");
  return saved ? JSON.parse(saved) : defaultProducts;
}

function saveProducts(data) {
  localStorage.setItem("icedream_products", JSON.stringify(data));
}

function isAdminLoggedIn() {
  return localStorage.getItem("icedream_admin_login") === "true";
}

function setAdminLoggedIn(status) {
  localStorage.setItem("icedream_admin_login", status ? "true" : "false");
}

function renderProducts(keyword = "") {
  const products = getProducts();
  const filtered = products.filter(product => {
    const text = `${product.name} ${product.category} ${product.description} ${product.details}`.toLowerCase();
    return text.includes(keyword.toLowerCase());
  });

  if (filtered.length === 0) {
    productList.innerHTML = `
      <div class="card" style="grid-column: 1 / -1; text-align:center;">
        <h3>Produk tidak ditemukan</h3>
        <p>Coba gunakan kata kunci lain.</p>
      </div>
    `;
    return;
  }

  productList.innerHTML = filtered.map(product => `
    <div class="card product-card">
      <span class="category">${product.category}</span>
      <h3>${product.name}</h3>
      <p class="price">${product.price}</p>
      <p><strong>Deskripsi:</strong> ${product.description}</p>
      <p style="margin-top:10px;">${product.details}</p>
      ${
        isAdminLoggedIn()
          ? `
          <div class="actions">
            <button onclick="editProduct(${product.id})">Edit</button>
            <button class="delete" onclick="deleteProduct(${product.id})">Hapus</button>
          </div>
        `
          : ""
      }
    </div>
  `).join("");
}

function updateAdminView() {
  if (isAdminLoggedIn()) {
    adminNotice.classList.add("hidden");
    adminPanel.classList.remove("hidden");
    openLogin.textContent = "Admin Aktif";
  } else {
    adminNotice.classList.remove("hidden");
    adminPanel.classList.add("hidden");
    openLogin.textContent = "Login Admin";
  }
  renderProducts(searchInput.value);
}

function resetForm() {
  document.getElementById("productId").value = "";
  document.getElementById("name").value = "";
  document.getElementById("category").value = "";
  document.getElementById("price").value = "";
  document.getElementById("description").value = "";
  document.getElementById("details").value = "";
  formTitle.textContent = "Tambah Produk Baru";
}

function openModal() {
  loginModal.classList.remove("hidden");
}

function closeModal() {
  loginModal.classList.add("hidden");
  loginError.textContent = "";
  loginForm.reset();
}

openLogin.addEventListener("click", () => {
  if (!isAdminLoggedIn()) openModal();
});

closeLogin.addEventListener("click", closeModal);

loginModal.addEventListener("click", (e) => {
  if (e.target === loginModal) closeModal();
});

loginForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value.trim();

  if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
    setAdminLoggedIn(true);
    closeModal();
    updateAdminView();
    return;
  }

  loginError.textContent = "Username atau password salah.";
});

logoutBtn.addEventListener("click", () => {
  setAdminLoggedIn(false);
  updateAdminView();
  resetForm();
});

searchInput.addEventListener("input", (e) => {
  renderProducts(e.target.value);
});

productForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const id = document.getElementById("productId").value;
  const name = document.getElementById("name").value.trim();
  const category = document.getElementById("category").value.trim();
  const price = document.getElementById("price").value.trim();
  const description = document.getElementById("description").value.trim();
  const details = document.getElementById("details").value.trim();

  let products = getProducts();

  if (id) {
    products = products.map(product =>
      product.id == id ? { id: Number(id), name, category, price, description, details } : product
    );
  } else {
    products.unshift({
      id: Date.now(),
      name,
      category,
      price,
      description,
      details
    });
  }

  saveProducts(products);
  resetForm();
  renderProducts(searchInput.value);
});

resetFormBtn.addEventListener("click", resetForm);

menuToggle.addEventListener("click", () => {
  menu.classList.toggle("show");
});

function editProduct(id) {
  const products = getProducts();
  const product = products.find(item => item.id === id);
  if (!product) return;

  document.getElementById("productId").value = product.id;
  document.getElementById("name").value = product.name;
  document.getElementById("category").value = product.category;
  document.getElementById("price").value = product.price;
  document.getElementById("description").value = product.description;
  document.getElementById("details").value = product.details;
  formTitle.textContent = "Edit Produk";

  window.location.hash = "admin";
}

function deleteProduct(id) {
  const confirmed = confirm("Yakin ingin menghapus produk ini?");
  if (!confirmed) return;

  const products = getProducts().filter(product => product.id !== id);
  saveProducts(products);
  renderProducts(searchInput.value);
  resetForm();
}

window.editProduct = editProduct;
window.deleteProduct = deleteProduct;

renderProducts();
updateAdminView();
