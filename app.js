// CarT Firebase configuration — project: cart-81e91
const firebaseConfig = {
  apiKey: "AIzaSyCZiqQKqMf3cQXMWISL9SFaEFpdDCJ0sig",
  authDomain: "cart-81e91.firebaseapp.com",
  projectId: "cart-81e91",
  storageBucket: "cart-81e91.firebasestorage.app",
  messagingSenderId: "531389055205",
  appId: "1:531389055205:web:449345e1de8c1653ed540c",
  measurementId: "G-2FH2GMBV3M"
};

firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();

const ADMIN_EMAIL = "mhkchowdhury2002@gmail.com";
let currentUser = null;
let products = [];
let cart = [];
let isRegister = false;
let currentCategory = "All";

const $ = id => document.getElementById(id);

function showAuth() { $("authModal").hidden = false; }
function hideAuth() { $("authModal").hidden = true; }
function showCart() { renderCart(); $("cartModal").hidden = false; }
function hideCart() { $("cartModal").hidden = true; }

function toggleAuthMode() {
  isRegister = !isRegister;
  $("authSubmit").textContent = isRegister ? "Register" : "Login";
  $("authTitle").textContent = isRegister ? "নতুন অ্যাকাউন্ট" : "CarT-এ স্বাগতম";
  $("authToggle").textContent = isRegister
    ? "আগে থেকেই অ্যাকাউন্ট আছে? Login"
    : "নতুন অ্যাকাউন্ট তৈরি করুন";
  $("authMessage").textContent = "";
}

$("authForm").addEventListener("submit", async event => {
  event.preventDefault();
  const email = $("email").value.trim().toLowerCase();
  const password = $("password").value;
  $("authSubmit").disabled = true;
  $("authMessage").textContent = "অপেক্ষা করুন...";
  try {
    if (isRegister) {
      await auth.createUserWithEmailAndPassword(email, password);
    } else {
      await auth.signInWithEmailAndPassword(email, password);
    }
    $("authForm").reset();
    hideAuth();
  } catch (error) {
    $("authMessage").textContent = friendlyError(error);
  } finally {
    $("authSubmit").disabled = false;
  }
});

function friendlyError(error) {
  const messages = {
    "auth/email-already-in-use": "এই ইমেইল দিয়ে আগে থেকেই অ্যাকাউন্ট আছে।",
    "auth/invalid-email": "সঠিক ইমেইল ঠিকানা লিখুন।",
    "auth/weak-password": "আরও শক্তিশালী পাসওয়ার্ড দিন।",
    "auth/user-not-found": "এই ইমেইলে অ্যাকাউন্ট পাওয়া যায়নি।",
    "auth/wrong-password": "পাসওয়ার্ড সঠিক নয়।",
    "auth/invalid-credential": "ইমেইল বা পাসওয়ার্ড সঠিক নয়।",
    "auth/too-many-requests": "অনেকবার চেষ্টা হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।"
  };
  return messages[error.code] || error.message || "একটি সমস্যা হয়েছে।";
}

async function logout() {
  try { await auth.signOut(); }
  catch (error) { alert(friendlyError(error)); }
}

auth.onAuthStateChanged(user => {
  currentUser = user;
  $("loginBtn").hidden = !!user;
  $("logoutBtn").hidden = !user;
  const admin = !!user && user.email.toLowerCase() === ADMIN_EMAIL;
  $("adminPanel").hidden = !admin;
  if (admin) loadOrders();
});

function safeImage(url) {
  try {
    const parsed = new URL(url);
    return ["https:", "http:"].includes(parsed.protocol) ? parsed.href : "";
  } catch { return ""; }
}

function filterProducts(category) {
  currentCategory = category;
  renderProducts();
}

async function loadProducts() {
  $("statusMessage").textContent = "পণ্য লোড হচ্ছে...";
  try {
    const snapshot = await db.collection("products").where("active", "==", true).get();
    products = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    $("statusMessage").textContent = products.length
      ? `${products.length}টি পণ্য পাওয়া গেছে।`
      : "এখনো কোনো পণ্য যোগ করা হয়নি। Admin Panel থেকে পণ্য যোগ করুন।";
    renderProducts();
  } catch (error) {
    $("statusMessage").textContent = "পণ্য লোড করা যায়নি: " + error.message;
  }
}

function renderProducts() {
  const search = $("search").value.trim().toLowerCase();
  const filtered = products.filter(product => {
    const name = (product.name || "").toLowerCase();
    const category = (product.category || "").toLowerCase();
    const matchesSearch = name.includes(search) || category.includes(search);
    const matchesCategory = currentCategory === "All" ||
      category === currentCategory.toLowerCase();
    return matchesSearch && matchesCategory;
  });

  const grid = $("productGrid");
  grid.replaceChildren();

  if (!filtered.length) {
    const empty = document.createElement("p");
    empty.className = "notice";
    empty.textContent = "এই অনুসন্ধানে কোনো পণ্য পাওয়া যায়নি।";
    grid.append(empty);
    return;
  }

  filtered.forEach(product => {
    const card = document.createElement("article");
    card.className = "product";

    const img = document.createElement("img");
    img.src = safeImage(product.image) || "https://placehold.co/400x300?text=CarT";
    img.alt = product.name || "CarT product";
    img.loading = "lazy";

    const title = document.createElement("h3");
    title.textContent = product.name || "পণ্য";

    const description = document.createElement("p");
    description.className = "description";
    description.textContent = product.description || product.category || "";

    const price = document.createElement("p");
    price.className = "price";
    price.textContent = "৳" + Number(product.price || 0).toFixed(2);

    const button = document.createElement("button");
    button.textContent = "কার্টে যোগ করুন";
    button.addEventListener("click", () => addToCart(product.id));

    card.append(img, title, description, price, button);
    grid.append(card);
  });
}

$("search").addEventListener("input", renderProducts);

function addToCart(id) {
  const product = products.find(item => item.id === id);
  if (!product) return;
  const existing = cart.find(item => item.id === id);
  if (existing) existing.qty += 1;
  else cart.push({
    id: product.id,
    name: product.name,
    price: Number(product.price),
    qty: 1
  });
  $("cartCount").textContent = cart.reduce((sum, item) => sum + item.qty, 0);
  renderCart();
}

function renderCart() {
  const container = $("cartItems");
  container.replaceChildren();
  let total = 0;

  if (!cart.length) {
    const empty = document.createElement("p");
    empty.textContent = "আপনার কার্ট খালি।";
    container.append(empty);
  }

  cart.forEach(item => {
    total += item.price * item.qty;
    const row = document.createElement("div");
    row.className = "cart-row";
    const label = document.createElement("span");
    label.textContent = `${item.name} × ${item.qty} — ৳${(item.price * item.qty).toFixed(2)}`;
    const remove = document.createElement("button");
    remove.textContent = "বাদ দিন";
    remove.addEventListener("click", () => {
      cart = cart.filter(product => product.id !== item.id);
      $("cartCount").textContent = cart.reduce((sum, p) => sum + p.qty, 0);
      renderCart();
    });
    row.append(label, remove);
    container.append(row);
  });
  $("cartTotal").textContent = total.toFixed(2);
}

async function checkout() {
  if (!currentUser) {
    hideCart();
    showAuth();
    $("authMessage").textContent = "অর্ডার করতে আগে Login করুন।";
    return;
  }
  if (!cart.length) {
    alert("আপনার কার্ট খালি।");
    return;
  }

  try {
    // Client-side order submission is a starter flow, not payment-grade checkout.
    const items = cart.map(item => ({
      productId: item.id,
      name: item.name,
      price: item.price,
      quantity: item.qty
    }));
    const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

    await db.collection("orders").add({
      uid: currentUser.uid,
      email: currentUser.email,
      items,
      total,
      status: "Pending",
      createdAt: firebase.firestore.FieldValue.serverTimestamp()
    });

    cart = [];
    $("cartCount").textContent = "0";
    renderCart();
    hideCart();
    alert("আপনার অর্ডার জমা হয়েছে!");
  } catch (error) {
    alert("অর্ডার জমা হয়নি: " + error.message);
  }
}

$("productForm").addEventListener("submit", async event => {
  event.preventDefault();
  if (!currentUser || currentUser.email.toLowerCase() !== ADMIN_EMAIL) {
    alert("Admin access required.");
    return;
  }

  const name = $("pName").value.trim();
  const price = Number($("pPrice").value);
  const category = $("pCategory").value;
  const image = safeImage($("pImage").value.trim());
  const description = $("pDescription").value.trim();

  if (!name || !category || !image || !Number.isFinite(price) || price <= 0) {
    alert("সঠিক পণ্যের তথ্য দিন। ছবির লিংক HTTPS হতে হবে।");
    return;
  }

  try {
    await db.collection("products").add({
      name, price, category, image, description,
      active: true,
      createdAt: firebase.firestore.FieldValue.serverTimestamp()
    });
    $("productForm").reset();
    alert("পণ্য যোগ হয়েছে!");
    await loadProducts();
  } catch (error) {
    alert("পণ্য যোগ করা যায়নি: " + error.message);
  }
});

async function loadOrders() {
  if (!currentUser || currentUser.email.toLowerCase() !== ADMIN_EMAIL) return;
  const list = $("orders");
  list.textContent = "অর্ডার লোড হচ্ছে...";
  try {
    const snapshot = await db.collection("orders")
      .orderBy("createdAt", "desc").limit(50).get();
    list.replaceChildren();
    if (snapshot.empty) {
      list.textContent = "এখনো কোনো অর্ডার নেই।";
      return;
    }
    snapshot.forEach(doc => {
      const order = doc.data();
      const card = document.createElement("article");
      card.className = "order-card";
      const title = document.createElement("strong");
      title.textContent = "Order: " + doc.id;
      const details = document.createElement("p");
      details.textContent = `${order.email || ""} | মোট: ৳${Number(order.total || 0).toFixed(2)} | অবস্থা: ${order.status || "Pending"}`;
      const items = document.createElement("p");
      items.textContent = (order.items || [])
        .map(item => `${item.name} × ${item.quantity}`).join(", ");
      card.append(title, details, items);
      list.append(card);
    });
  } catch (error) {
    list.textContent = "অর্ডার লোড করা যায়নি: " + error.message;
  }
}

loadProducts();
