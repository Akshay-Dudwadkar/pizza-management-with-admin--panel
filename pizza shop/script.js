// ===== INITIALIZATION =====
let cart = JSON.parse(localStorage.getItem('cart')) || [];
let adminLoggedIn = false;
let pizzaMenu = [];
// track logged in customer
let currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;

// load initial data after DOM
document.addEventListener('DOMContentLoaded', async function() {
  setYear();
  await loadPizzaList();       // populates menu
  setupEventListeners();
  renderCart();
  updateHeaderForUser();      // adjust login/account buttons
});

// ===== PAGE NAVIGATION =====
function showPage(pageId) {
  // Hide all pages
  document.querySelectorAll('.page').forEach(page => page.classList.remove('active'));
  
  // Show target page
  const targetPage = document.getElementById(pageId);
  if(targetPage) {
    targetPage.classList.add('active');
  }
  
  // Update nav links
  document.querySelectorAll('.nav-link').forEach(link => link.classList.remove('active'));
  document.querySelector(`.nav-link[onclick*="'${pageId}'"]`)?.classList.add('active');
  
  // Scroll to top
  window.scrollTo(0, 0);

  // Auto-load customer orders when navigating to orders or account pages
  if (pageId === 'orders' || pageId === 'account') {
    viewOrders(null, pageId === 'account' ? 'accountOrders' : 'ordersList');
  }
  // stop polling when leaving those views
  if (pageId !== 'orders' && pageId !== 'account') {
    stopOrderPolling();
  }

  // when navigating to account page, display stored email
  if (pageId === 'account') {
    if (currentUser) {
      const el = document.getElementById('accountEmail');
      if (el) el.textContent = currentUser.email;
      document.getElementById('accountOrders').innerHTML = '';
    } else {
      // not logged in – redirect to login
      showPage('login');
    }
  }

  // if showing admin page, prefill demo credentials for convenience
  if (pageId === 'admin') {
    const userField = document.getElementById('adminUser');
    const passField = document.getElementById('adminPass');
    if (userField) userField.value = 'admin';
    if (passField) passField.value = 'password123';
  }
}

// ===== MENU FILTERING =====
function filterMenu(category, btn) {
  // clear active state on all buttons
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  // mark this button active if provided
  if(btn) btn.classList.add('active');

  document.querySelectorAll('.menu-item').forEach(item => {
    if(category === 'all' || item.dataset.category === category) {
      item.style.display = 'block';
    } else {
      item.style.display = 'none';
    }
  });
}

// render menu items based on pizzaMenu array
function renderMenuItems() {
  const grid = document.getElementById('menu-grid');
  const featured = document.getElementById('featured-cards');
  grid.innerHTML = '';
  if(featured) featured.innerHTML = '';

  // customer menu
  pizzaMenu.forEach(p => {
    const item = document.createElement('div');
    item.className = 'menu-item';
    item.dataset.category = p.category;
    const imgMarkup = p.image ? `<img src="${p.image}" alt="${p.name}" class="menu-img" onerror="this.style.display='none'">` : '🍕';
    item.innerHTML = `
      <div class="menu-image">${imgMarkup}</div>
      <h3>${p.name}</h3>
      <p class="price">₹${p.price}</p>
      <button class="add-to-cart btn btn-small" data-name="${p.name}" data-price="${p.price}">Add to Cart</button>
    `;
    grid.appendChild(item);
  });

  // featured section (first 3 items)
  if(featured) {
    pizzaMenu.slice(0, 3).forEach(p => {
      const card = document.createElement('div');
      card.className = 'card';
      const imgMarkup = p.image ? `<img src="${p.image}" alt="${p.name}" class="card-img" onerror="this.style.display='none'">` : '🍕';
      // place add-to-cart button inside image container for featured cards
      card.innerHTML = `
        <div class="card-image">
          ${imgMarkup}
          <button class="add-to-cart btn btn-small overlay-btn" data-name="${p.name}" data-price="${p.price}">Add to Cart</button>
        </div>
        <h3>${p.name}</h3>
        <p class="price">₹${p.price}</p>
      `;
      featured.appendChild(card);
    });
  }

  // attach listeners
  document.querySelectorAll('.add-to-cart').forEach(btn => {
    btn.addEventListener('click', function() {
      addToCart(this.dataset.name, this.dataset.price);
    });
  });
}


// ===== CART FUNCTIONALITY =====
function addToCart(name, price) {
  const item = {
    id: Date.now(),
    name: name,
    price: parseInt(price),
    quantity: 1
  };
  cart.push(item);
  localStorage.setItem('cart', JSON.stringify(cart));
  renderCart();
  alert(`✅ ${name} added to cart!`);
}

function renderCart() {
  const cartItemsDiv = document.getElementById('cart-items');
  const cartCount = document.getElementById('cart-count');
  const subtotal = document.getElementById('subtotal');
  const totalAmount = document.getElementById('totalAmount');
  
  if(cart.length === 0) {
    cartItemsDiv.innerHTML = '<p style="text-align:center; color:#999;">Your cart is empty. Start ordering!</p>';
    cartCount.textContent = '0';
    subtotal.textContent = '₹0';
    totalAmount.textContent = '₹50';
    return;
  }
  
  cartItemsDiv.innerHTML = '';
  let total = 0;
  
  cart.forEach((item, index) => {
    total += item.price * item.quantity;
    cartItemsDiv.innerHTML += `
      <div class="cart-item">
        <span>${item.name} × ${item.quantity} = ₹${item.price * item.quantity}</span>
        <div>
          <button onclick="updateQuantity(${index}, -1)" class="btn btn-small">−</button>
          <button onclick="updateQuantity(${index}, 1)" class="btn btn-small">+</button>
          <button onclick="removeFromCart(${index})" class="btn btn-small">🗑️</button>
        </div>
      </div>
    `;
  });
  
  cartCount.textContent = cart.length;
  subtotal.textContent = '₹' + total;
  totalAmount.textContent = '₹' + (total + 50);
}

function updateQuantity(index, change) {
  cart[index].quantity += change;
  if(cart[index].quantity <= 0) {
    removeFromCart(index);
  } else {
    localStorage.setItem('cart', JSON.stringify(cart));
    renderCart();
  }
}

function removeFromCart(index) {
  cart.splice(index, 1);
  localStorage.setItem('cart', JSON.stringify(cart));
  renderCart();
}

function clearCart() {
  if(confirm('Are you sure you want to clear your cart?')) {
    cart = [];
    localStorage.setItem('cart', JSON.stringify(cart));
    renderCart();
  }
}

async function handlePayment() {
  const upi = document.getElementById('upi').value;
  if(!upi) {
    alert('Please enter your UPI ID');
    return;
  }
  if(cart.length === 0) {
    alert('Your cart is empty!');
    return;
  }

  const order = {
    items: [...cart],
    total: cart.reduce((sum, item) => sum + (item.price * item.quantity), 0) + 50,
    upi: upi,
    timestamp: new Date().toLocaleString(),
    status: 'Pending'
  };

  try {
    const res = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(order)
    });
    const saved = await res.json();
    document.getElementById('success-msg').textContent = `✅ Order placed successfully! Order ID: ${saved._id}`;
  } catch(err) {
    console.error('order error', err);
    alert('Failed to place order');
  }

  cart = [];
  localStorage.setItem('cart', JSON.stringify(cart));
  renderCart();

  // save UPI for order viewing
  localStorage.setItem('lastUpi', upi);

  setTimeout(() => {
    document.getElementById('success-msg').textContent = '';
    showPage('home');
  }, 3000);
}

// ===== FORM HANDLERS =====
function handleLogin(event) {
  event.preventDefault();
  const email = document.getElementById('loginEmail').value;
  // simple client‑side login stub
  currentUser = { email: email };
  localStorage.setItem('currentUser', JSON.stringify(currentUser));
  alert(`✅ Login successful! Welcome ${email}`);
  document.getElementById('loginForm').reset();
  updateHeaderForUser();
  showPage('home');
}

// update header based on whether a customer is logged in
function updateHeaderForUser() {
  const loginBtn = document.getElementById('openLoginBtn');
  const accountBtn = document.getElementById('accountBtn');
  if (currentUser) {
    loginBtn.style.display = 'none';
    accountBtn.style.display = 'inline-block';
  } else {
    loginBtn.style.display = 'inline-block';
    accountBtn.style.display = 'none';
  }
}

// logout the customer
function logoutUser() {
  if (confirm('Are you sure you want to log out?')) {
    currentUser = null;
    localStorage.removeItem('currentUser');
    updateHeaderForUser();
    showPage('home');
  }
}

// open orders from account page
function autoViewOrders() {
  if (currentUser) {
    // remain on account page and populate orders there
    viewOrders(null, 'accountOrders');
  } else {
    alert('Please login first');
    showPage('login');
  }
}

function handleRegister(event) {
  event.preventDefault();
  const name = document.getElementById('regName').value;
  const password = document.getElementById('regPassword').value;
  const confirm = document.getElementById('regConfirm').value;
  
  if(password !== confirm) {
    alert('Passwords do not match!');
    return;
  }
  
  // pretend to create account and log in
  currentUser = { email: document.getElementById('regEmail').value, name: name };
  localStorage.setItem('currentUser', JSON.stringify(currentUser));
  alert(`✅ Registration successful! Welcome ${name}`);
  document.getElementById('registerForm').reset();
  updateHeaderForUser();
  showPage('home');
}

function handleContact(event) {
  event.preventDefault();
  const name = document.getElementById('contactName').value;
  alert(`✅ Thank you ${name}! We received your message and will respond soon.`);
  document.getElementById('contactForm').reset();
}

let orderPollingInterval = null;

async function viewOrders(event, containerId) {
  if (event) event.preventDefault();
  let upi = document.getElementById('ordersUpi') ? document.getElementById('ordersUpi').value.trim() : '';
  if (!upi) {
    upi = localStorage.getItem('lastUpi');
    if (upi && document.getElementById('ordersUpi')) {
      document.getElementById('ordersUpi').value = upi;
    }
  }
  if (!upi) {
    alert('Please enter your UPI ID');
    return;
  }

  // always save last upi, even if called from account page
  localStorage.setItem('lastUpi', upi);

  // cancel any existing poll
  if(orderPollingInterval) clearInterval(orderPollingInterval);

  const fetchAndRender = async () => {
    const list = document.getElementById(containerId || 'ordersList');
    if(list) list.innerHTML = '<p>Loading orders...</p>';

    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(upi)}`);
      const orders = await res.json();

      if (orders.length === 0) {
        if(list) list.innerHTML = '<p style="color:#999;">No orders found for this UPI ID.</p>';
      } else {
        if(list) list.innerHTML = '';
        orders.forEach(order => {
          const orderDiv = document.createElement('div');
          orderDiv.className = 'order-card';
          orderDiv.innerHTML = `
            <h3>Order #${order._id.slice(-6)}</h3>
            <p><strong>Status:</strong> ${order.status}</p>
            <p><strong>Total:</strong> ₹${order.total}</p>
            <p><strong>Items:</strong></p>
            <ul>
              ${order.items.map(item => `<li>${item.name} × ${item.quantity} = ₹${item.price * item.quantity}</li>`).join('')}
            </ul>
            <p><strong>Ordered on:</strong> ${order.timestamp}</p>
          `;
          if(list) list.appendChild(orderDiv);
        });
      }
    } catch (err) {
      console.error('view orders error', err);
      if(list) list.innerHTML = '<p style="color:#f00;">Failed to load orders. Try again.</p>';
    }
  };

  // initial fetch
  await fetchAndRender();
  // set up polling every 5 seconds
  orderPollingInterval = setInterval(fetchAndRender, 5000);
}

function stopOrderPolling() {
  if(orderPollingInterval) {
    clearInterval(orderPollingInterval);
    orderPollingInterval = null;
  }
}

// ===== ADMIN FUNCTIONS =====
function loginAdmin(event) {
  event.preventDefault();
  const username = document.getElementById('adminUser').value;
  const password = document.getElementById('adminPass').value;
  
  if(username === 'admin' && password === 'password123') {
    adminLoggedIn = true;
    document.getElementById('adminLoginForm').style.display = 'none';
    document.getElementById('adminDashboard').style.display = 'block';
    loadAdminData();
  } else {
    alert(`❌ Invalid credentials!
Note: demo login is admin / password123. Be sure you typed both correctly.`);
  }
}

function logoutAdmin() {
  adminLoggedIn = false;
  document.getElementById('adminLoginForm').style.display = 'block';
  document.getElementById('adminDashboard').style.display = 'none';
  document.getElementById('adminUser').value = '';
  document.getElementById('adminPass').value = '';
}

function switchAdminTab(evt, tabName) {
  // sanitize input
  if(evt && evt.preventDefault) evt.preventDefault();
  // Hide all tabs and deactivate buttons
  document.querySelectorAll('.admin-tab').forEach(tab => tab.classList.remove('active'));
  document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));

  // Show target tab and mark button active
  const targetTab = document.getElementById(tabName + '-tab');
  if(targetTab) targetTab.classList.add('active');
  if(evt && evt.currentTarget) evt.currentTarget.classList.add('active');

  // load any data needed for this tab
  if(tabName === 'customers') loadCustomers();
  if(tabName === 'analytics') loadAnalytics();
}

async function addPizza(event) {
  event.preventDefault();
  
  const formData = new FormData();
  formData.append('name', document.getElementById('pizzaName').value);
  formData.append('price', document.getElementById('pizzaPrice').value);
  formData.append('category', document.getElementById('pizzaCategory').value);
  formData.append('desc', document.getElementById('pizzaDesc').value);
  const imageFile = document.getElementById('pizzaImage').files[0];
  if (imageFile) {
    formData.append('image', imageFile);
  }
  
  try {
    const res = await fetch('/api/pizzas', {
      method: 'POST',
      body: formData
    });
    const newPizza = await res.json();
    alert(`✅ Pizza added: ${newPizza.name}`);
    document.getElementById('pizzaName').value = '';
    document.getElementById('pizzaImage').value = '';
    document.getElementById('pizzaPrice').value = '';
    document.getElementById('pizzaCategory').value = '';
    document.getElementById('pizzaDesc').value = '';
    await loadPizzaList();
  } catch(err) {
    console.error('add pizza failed', err);
    alert('Failed to add pizza');
  }
}

async function loadPizzaList() {
  const list = document.getElementById('pizzasList');
  
  try {
    const res = await fetch('/api/pizzas');
    pizzaMenu = await res.json();
  } catch(err) {
    console.error('failed to load pizza menu', err);
    pizzaMenu = [];
  }
  
  // render admin list
  if(pizzaMenu.length === 0) {
    list.innerHTML = '<p style="color:#999;">No custom pizzas added yet.</p>';
  } else {
    list.innerHTML = '';
    pizzaMenu.forEach(pizza => {
      const imgTag = pizza.image ? `<img src="${pizza.image}" alt="${pizza.name}" class="admin-thumb" onerror="this.style.display='none'">` : '';
      list.innerHTML += `
        <div class="admin-item">
          <div style="display:flex;align-items:center;gap:0.5rem;">
            ${imgTag}
            <div>
              <strong>${pizza.name}</strong> - ₹${pizza.price}
              <br><small style="color:#888;">${pizza.category} | ${pizza.desc}</small>
            </div>
          </div>
          <button class="btn btn-danger btn-small" onclick="deletePizza('${pizza._id}')">🗑️ Delete</button>
        </div>
      `;
    });
  }
  
  // refresh customer-facing menu too
  renderMenuItems();
}

async function deletePizza(id) {
  if(confirm('Delete this pizza?')) {
    try {
      await fetch(`/api/pizzas/${id}`, { method: 'DELETE' });
    } catch(err) {
      console.error('delete failed', err);
    }
    await loadPizzaList();
  }
}

// orders tab has been removed; orders are now shown inside each customer card.
// function loadOrders() {}    // kept for reference if needed later


async function updateOrderStatus(id, status) {
  try {
    const res = await fetch(`/api/orders/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    });
    
    if (!res.ok) {
      const errorData = await res.json();
      throw new Error(errorData.error || `Server error: ${res.status}`);
    }
    
    const updatedOrder = await res.json();
    console.log('Order status updated:', updatedOrder);
    
    // immediately refresh any visible order list (admin or customer)
    if(document.getElementById('ordersList')) {
      viewOrders(null, 'ordersList');
    }
    if(document.getElementById('accountOrders')) {
      viewOrders(null, 'accountOrders');
    }
  } catch(err) {
    console.error('status update failed', err);
    alert('Failed to update order status: ' + err.message);
  }
}

async function loadAnalytics() {
  try {
    const res = await fetch('/api/orders');
    const allOrders = await res.json();
    const totalOrders = allOrders.length;
    const totalRevenue = allOrders.reduce((sum, order) => sum + order.total, 0);
    const todayDate = new Date().toLocaleDateString();
    const todayOrders = allOrders.filter(o => o.timestamp && o.timestamp.includes(todayDate)).length;

    document.getElementById('totalOrders').textContent = totalOrders;
    document.getElementById('totalRevenue').textContent = '₹' + totalRevenue;
    document.getElementById('todayOrders').textContent = todayOrders;
  } catch(err) {
    console.error('analytics load error', err);
  }
}

function loadAdminData() {
  loadPizzaList();
  loadCustomers();
  loadAnalytics();
}

async function loadCustomers() {
  const customersList = document.getElementById('customersList');
  const res = await fetch('/api/customers');
  const customers = await res.json();

  if(customers.length === 0) {
    customersList.innerHTML = '<p style="color:#999; grid-column: 1/-1;">No customers yet.</p>';
    return;
  }

  customersList.innerHTML = '';
  customers.forEach((customer, index) => {
    const initials = customer.upi.substring(0, 2).toUpperCase();
    const colors = [
      'linear-gradient(135deg, #6c63ff 0%, #8c7cff 100%)',
      'linear-gradient(135deg, #d4511e 0%, #ff7043 100%)',
      'linear-gradient(135deg, #4cd964 0%, #5dde64 100%)',
      'linear-gradient(135deg, #f39c12 0%, #f5a623 100%)',
      'linear-gradient(135deg, #e74c3c 0%, #c0392b 100%)'
    ];
    const bgGradient = colors[index % colors.length];

    // build orders markup for this customer
    let ordersMarkup = '';
    if (customer.orders && customer.orders.length) {
      ordersMarkup = '<div class="customer-orders"><h5>Orders</h5>';
      customer.orders.forEach(o => {
        ordersMarkup += `
          <div class="customer-order">
            <span>#${o._id.slice(-6)} - ₹${o.total} - ${o.timestamp}</span>
            <select onchange="updateOrderStatus('${o._id}', this.value)">
              ${['Pending','Preparing','Out for Delivery','Delivered','Cancelled'].map(s =>
                `<option value="${s}"${s===o.status?' selected':''}>${s}</option>`
              ).join('')}
            </select>
          </div>
        `;
      });
      ordersMarkup += '</div>';
    }

    customersList.innerHTML += `
      <div class="customer-card">
        <div class="customer-avatar" style="background: ${bgGradient};">${initials}</div>
        <div class="customer-info">
          <h4>👤 Customer ${index + 1}</h4>
          <p><strong>📧 UPI ID:</strong></p>
          <p style="color:#6c63ff; font-weight:bold;">${customer.upi}</p>
          <div class="customer-details">
            <span class="orders">📦 ${customer.orders.length} Orders</span>
            <span class="total-spent">💰 ₹${customer.totalSpent} Spent</span>
            ${customer.orders && customer.orders.length ? `<span>📅 Last Order: ${customer.orders[customer.orders.length - 1].timestamp}</span>` : ''}
          </div>
          ${ordersMarkup}
        </div>
        <div class="customer-actions">
          <button class="btn btn-danger btn-small" onclick="deleteCustomer('${customer._id}')">🗑️ Delete</button>
          <button class="btn btn-outline btn-small" onclick="banCustomer('${customer._id}')">🚫 Ban</button>
        </div>
      </div>
    `;
  });
}

async function deleteCustomer(id) {
  if (!confirm('Delete this customer?')) return;
  try {
    await fetch(`/api/customers/${id}`, { method: 'DELETE' });
    await loadCustomers();
  } catch(err) {
    console.error('delete customer failed', err);
  }
}

async function banCustomer(id) {
  if (!confirm('Ban this customer? (record will be removed)')) return;
  // for now ban = delete, could add flag later
  await deleteCustomer(id);
}


// ===== SETUP EVENT LISTENERS =====
function setupEventListeners() {
  // Cart button click
  document.getElementById('openCartBtn').addEventListener('click', () => showPage('cart'));
  
  // Set year in footer
  document.getElementById('year').textContent = new Date().getFullYear();
}

// ===== UTILITY FUNCTIONS =====
function setYear() {
  const yearEl = document.getElementById('year');
  if(yearEl) yearEl.textContent = new Date().getFullYear();
}
