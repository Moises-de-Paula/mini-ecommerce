// API Base URL
const API_URL = ''; // Rotas relativas no mesmo domínio

// Cache de dados locais para busca e filtros rápidos
let productsList = [];
let usersList = [];

// Elementos do DOM
const views = {
  dashboard: document.getElementById('view-dashboard'),
  produtos: document.getElementById('view-produtos'),
  usuarios: document.getElementById('view-usuarios')
};

const navItems = document.querySelectorAll('.nav-item');
const pageTitle = document.getElementById('page-title');
const pageSubtitle = document.getElementById('page-subtitle');

// Inicialização da aplicação
document.addEventListener('DOMContentLoaded', () => {
  // Configurar Navegação de Abas
  navItems.forEach(item => {
    item.addEventListener('click', () => {
      const tab = item.getAttribute('data-tab');
      switchTab(tab);
    });
  });

  // Configurar listeners de Produtos
  setupProductsListeners();

  // Configurar listeners de Usuários
  setupUsersListeners();

  // Carregar dados iniciais (Dashboard por padrão)
  loadDashboardData();
});

// ==========================================
// NAVEGAÇÃO DE ABAS
// ==========================================
function switchTab(tabName) {
  // Atualizar abas ativas na barra lateral
  navItems.forEach(item => {
    if (item.getAttribute('data-tab') === tabName) {
      item.classList.add('active');
    } else {
      item.classList.remove('active');
    }
  });

  // Alternar visualização da seção
  Object.keys(views).forEach(key => {
    if (key === tabName) {
      views[key].classList.add('active');
    } else {
      views[key].classList.remove('active');
    }
  });

  // Atualizar títulos do cabeçalho
  if (tabName === 'dashboard') {
    pageTitle.textContent = 'Dashboard';
    pageSubtitle.textContent = 'Visão geral do seu e-commerce';
    loadDashboardData();
  } else if (tabName === 'produtos') {
    pageTitle.textContent = 'Produtos';
    pageSubtitle.textContent = 'Cadastre e gerencie o catálogo de produtos';
    loadProducts();
  } else if (tabName === 'usuarios') {
    pageTitle.textContent = 'Usuários';
    pageSubtitle.textContent = 'Gerencie administradores e usuários do sistema';
    loadUsers();
  }
}

// ==========================================
// TOAST NOTIFICATIONS
// ==========================================
function showToast(message, type = 'success') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  
  toast.innerHTML = `
    <div class="toast-message">${message}</div>
    <button class="toast-close">&times;</button>
  `;
  
  container.appendChild(toast);
  
  // Evento para fechar ao clicar no X
  toast.querySelector('.toast-close').addEventListener('click', () => {
    closeToast(toast);
  });
  
  // Auto-remove após 3.5 segundos
  setTimeout(() => {
    closeToast(toast);
  }, 3500);
}

function closeToast(toast) {
  if (toast && toast.parentNode) {
    toast.style.animation = 'toastSlideOut 0.3s ease forwards';
    setTimeout(() => {
      if (toast.parentNode) {
        toast.parentNode.removeChild(toast);
      }
    }, 3000);
  }
}

// ==========================================
// CARREGAR DADOS DO DASHBOARD
// ==========================================
async function loadDashboardData() {
  try {
    const [productsRes, usersRes] = await Promise.all([
      fetch(`${API_URL}/api/products`),
      fetch(`${API_URL}/api/users`)
    ]);

    if (!productsRes.ok || !usersRes.ok) {
      throw new Error('Falha ao obter os dados do dashboard.');
    }

    const products = await productsRes.json();
    const users = await usersRes.json();

    // Calcular estatísticas de produtos
    const totalProducts = products.length;
    const activeProducts = products.filter(p => p.ativo === 1).length;
    const totalStock = products.reduce((acc, curr) => acc + curr.quantidade_estoque, 0);
    const outOfStock = products.filter(p => p.quantidade_estoque === 0).length;

    // Calcular estatísticas de usuários
    const totalUsers = users.length;
    const activeUsers = users.filter(u => u.ativo === 1).length;

    // Atualizar DOM
    document.getElementById('stat-total-products').textContent = totalProducts;
    document.getElementById('stat-active-products-count').textContent = `${activeProducts} ativos`;
    
    document.getElementById('stat-total-stock').textContent = totalStock;
    document.getElementById('stat-out-of-stock-count').textContent = `${outOfStock} sem estoque`;
    
    document.getElementById('stat-total-users').textContent = totalUsers;
    document.getElementById('stat-active-users-count').textContent = `${activeUsers} ativos`;

  } catch (error) {
    console.error(error);
    showToast('Erro ao carregar métricas do dashboard', 'error');
  }
}

// ==========================================
// MÓDULO: PRODUTOS (CRUD)
// ==========================================
function setupProductsListeners() {
  const modal = document.getElementById('modal-product');
  const btnAdd = document.getElementById('btn-add-product');
  const btnClose = document.getElementById('btn-close-product-modal');
  const btnCancel = document.getElementById('btn-cancel-product');
  const form = document.getElementById('form-product');
  const searchInput = document.getElementById('search-products');
  const categoryFilter = document.getElementById('filter-product-category');

  // Abrir modal de criação
  btnAdd.addEventListener('click', () => {
    document.getElementById('product-modal-title').textContent = 'Novo Produto';
    form.reset();
    document.getElementById('product-id').value = '';
    document.getElementById('product-ativo').checked = true;
    modal.classList.add('active');
  });

  // Fechar modal
  const closeModal = () => modal.classList.remove('active');
  btnClose.addEventListener('click', closeModal);
  btnCancel.addEventListener('click', closeModal);

  // Fechar ao clicar fora do conteúdo
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  // Submeter formulário (Criar / Editar)
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const id = document.getElementById('product-id').value;
    const productData = {
      nome: document.getElementById('product-nome').value,
      descricao: document.getElementById('product-descricao').value,
      preco: parseFloat(document.getElementById('product-preco').value),
      quantidade_estoque: parseInt(document.getElementById('product-estoque').value),
      categoria: document.getElementById('product-categoria').value,
      ativo: document.getElementById('product-ativo').checked ? 1 : 0
    };

    const isEdit = id !== '';
    const url = isEdit ? `${API_URL}/api/products/${id}` : `${API_URL}/api/products`;
    const method = isEdit ? 'PUT' : 'POST';

    try {
      const response = await fetch(url, {
        method: method,
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(productData)
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Erro ao salvar o produto');
      }

      showToast(isEdit ? 'Produto atualizado com sucesso!' : 'Produto cadastrado com sucesso!');
      closeModal();
      loadProducts();
    } catch (error) {
      showToast(error.message, 'error');
    }
  });

  // Filtros em tempo real
  searchInput.addEventListener('input', filterProducts);
  categoryFilter.addEventListener('change', filterProducts);
}

// Carregar produtos da API
async function loadProducts() {
  const tableBody = document.getElementById('products-table-body');
  tableBody.innerHTML = '<tr><td colspan="7" class="text-center text-muted py-4">Carregando produtos...</td></tr>';

  try {
    const response = await fetch(`${API_URL}/api/products`);
    if (!response.ok) throw new Error('Erro ao obter catálogo de produtos.');
    
    productsList = await response.json();
    renderProductsTable(productsList);
  } catch (error) {
    showToast(error.message, 'error');
    tableBody.innerHTML = '<tr><td colspan="7" class="text-center text-danger py-4">Erro ao carregar produtos.</td></tr>';
  }
}

// Renderizar a tabela filtrada
function renderProductsTable(products) {
  const tableBody = document.getElementById('products-table-body');
  
  if (products.length === 0) {
    tableBody.innerHTML = '<tr><td colspan="7" class="text-center text-muted py-4">Nenhum produto cadastrado ou correspondente aos filtros.</td></tr>';
    return;
  }

  tableBody.innerHTML = '';

  products.forEach(product => {
    const formattedPrice = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(product.preco);
    const statusBadge = product.ativo === 1 
      ? '<span class="badge badge-active">Ativo</span>' 
      : '<span class="badge badge-inactive">Inativo</span>';

    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${product.id}</td>
      <td>
        <span class="product-name-cell">${escapeHTML(product.nome)}</span>
        <span class="product-desc-sub">${escapeHTML(product.descricao || 'Sem descrição')}</span>
      </td>
      <td>${escapeHTML(product.categoria)}</td>
      <td>${formattedPrice}</td>
      <td>
        <span style="font-weight: 500; color: ${product.quantidade_estoque === 0 ? 'var(--danger)' : 'inherit'}">
          ${product.quantidade_estoque} un
        </span>
      </td>
      <td>${statusBadge}</td>
      <td class="text-right">
        <div class="actions-cell">
          <button class="btn-edit-link" onclick="editProduct(${product.id})">Editar</button>
          <button class="btn-edit-link" style="color: var(--text-muted);" onclick="toggleProductStatus(${product.id}, ${product.ativo})">
            ${product.ativo === 1 ? 'Inativar' : 'Ativar'}
          </button>
          <button class="btn-danger-link" onclick="deleteProduct(${product.id})">Excluir</button>
        </div>
      </td>
    `;
    tableBody.appendChild(row);
  });
}

// Filtro em tempo real
function filterProducts() {
  const query = document.getElementById('search-products').value.toLowerCase();
  const category = document.getElementById('filter-product-category').value;

  const filtered = productsList.filter(product => {
    const matchesQuery = product.nome.toLowerCase().includes(query) || 
                         (product.descricao && product.descricao.toLowerCase().includes(query));
    const matchesCategory = category === '' || product.categoria === category;
    
    return matchesQuery && matchesCategory;
  });

  renderProductsTable(filtered);
}

// Preparar modal para edição de produto
async function editProduct(id) {
  try {
    const response = await fetch(`${API_URL}/api/products/${id}`);
    if (!response.ok) throw new Error('Erro ao obter detalhes do produto.');
    
    const product = await response.json();
    
    document.getElementById('product-modal-title').textContent = 'Editar Produto';
    document.getElementById('product-id').value = product.id;
    document.getElementById('product-nome').value = product.nome;
    document.getElementById('product-descricao').value = product.descricao || '';
    document.getElementById('product-preco').value = product.preco;
    document.getElementById('product-estoque').value = product.quantidade_estoque;
    document.getElementById('product-categoria').value = product.categoria;
    document.getElementById('product-ativo').checked = product.ativo === 1;

    document.getElementById('modal-product').classList.add('active');
  } catch (error) {
    showToast(error.message, 'error');
  }
}

// Alternar status ativo/inativo direto do produto
async function toggleProductStatus(id, currentStatus) {
  const product = productsList.find(p => p.id === id);
  if (!product) return;

  const updatedProduct = {
    ...product,
    ativo: currentStatus === 1 ? 0 : 1
  };

  try {
    const response = await fetch(`${API_URL}/api/products/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(updatedProduct)
    });

    if (!response.ok) {
      const resData = await response.json();
      throw new Error(resData.error || 'Erro ao alterar status do produto.');
    }

    showToast('Status do produto atualizado!');
    loadProducts();
  } catch (error) {
    showToast(error.message, 'error');
  }
}

// Excluir produto
async function deleteProduct(id) {
  if (!confirm('Tem certeza de que deseja excluir este produto permanentemente?')) return;

  try {
    const response = await fetch(`${API_URL}/api/products/${id}`, {
      method: 'DELETE'
    });

    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'Erro ao excluir o produto.');

    showToast('Produto removido com sucesso!');
    loadProducts();
  } catch (error) {
    showToast(error.message, 'error');
  }
}


// ==========================================
// MÓDULO: USUÁRIOS (CRUD)
// ==========================================
function setupUsersListeners() {
  const modal = document.getElementById('modal-user');
  const btnAdd = document.getElementById('btn-add-user');
  const btnClose = document.getElementById('btn-close-user-modal');
  const btnCancel = document.getElementById('btn-cancel-user');
  const form = document.getElementById('form-user');
  const searchInput = document.getElementById('search-users');

  // Abrir modal de criação
  btnAdd.addEventListener('click', () => {
    document.getElementById('user-modal-title').textContent = 'Novo Usuário';
    form.reset();
    document.getElementById('user-id').value = '';
    document.getElementById('user-senha-required').style.display = 'inline';
    document.getElementById('user-senha').required = true;
    document.getElementById('user-senha-hint').textContent = '';
    document.getElementById('user-ativo').checked = true;
    modal.classList.add('active');
  });

  // Fechar modal
  const closeModal = () => modal.classList.remove('active');
  btnClose.addEventListener('click', closeModal);
  btnCancel.addEventListener('click', closeModal);

  // Fechar ao clicar fora do conteúdo
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  // Submeter formulário (Criar / Editar)
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const id = document.getElementById('user-id').value;
    const emailVal = document.getElementById('user-email').value;
    const senhaVal = document.getElementById('user-senha').value;

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(emailVal)) {
      showToast('Por favor, insira um email válido.', 'error');
      return;
    }
    
    const userData = {
      nome: document.getElementById('user-nome').value,
      email: emailVal,
      perfil: document.getElementById('user-perfil').value,
      ativo: document.getElementById('user-ativo').checked ? 1 : 0
    };

    // Só adiciona senha ao payload se estiver preenchida (útil para edição)
    if (senhaVal.trim() !== '') {
      userData.senha = senhaVal;
    }

    const isEdit = id !== '';
    const url = isEdit ? `${API_URL}/api/users/${id}` : `${API_URL}/api/users`;
    const method = isEdit ? 'PUT' : 'POST';

    try {
      const response = await fetch(url, {
        method: method,
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(userData)
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Erro ao salvar o usuário');
      }

      showToast(isEdit ? 'Usuário atualizado com sucesso!' : 'Usuário cadastrado com sucesso!');
      closeModal();
      loadUsers();
    } catch (error) {
      showToast(error.message, 'error');
    }
  });

  // Filtros em tempo real
  searchInput.addEventListener('input', filterUsers);
}

// Carregar usuários
async function loadUsers() {
  const tableBody = document.getElementById('users-table-body');
  tableBody.innerHTML = '<tr><td colspan="6" class="text-center text-muted py-4">Carregando usuários...</td></tr>';

  try {
    const response = await fetch(`${API_URL}/api/users`);
    if (!response.ok) throw new Error('Erro ao obter lista de usuários.');
    
    usersList = await response.json();
    renderUsersTable(usersList);
  } catch (error) {
    showToast(error.message, 'error');
    tableBody.innerHTML = '<tr><td colspan="6" class="text-center text-danger py-4">Erro ao carregar usuários.</td></tr>';
  }
}

// Renderizar tabela de usuários
function renderUsersTable(users) {
  const tableBody = document.getElementById('users-table-body');
  
  if (users.length === 0) {
    tableBody.innerHTML = '<tr><td colspan="6" class="text-center text-muted py-4">Nenhum usuário cadastrado.</td></tr>';
    return;
  }

  tableBody.innerHTML = '';

  users.forEach(user => {
    const perfilBadge = user.perfil === 'admin' 
      ? '<span class="badge badge-admin">Admin</span>' 
      : '<span class="badge badge-user">User</span>';
      
    const statusBadge = user.ativo === 1 
      ? '<span class="badge badge-active">Ativo</span>' 
      : '<span class="badge badge-inactive">Inativo</span>';

    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${user.id}</td>
      <td style="font-weight: 500; color: white;">${escapeHTML(user.nome)}</td>
      <td>${escapeHTML(user.email)}</td>
      <td>${perfilBadge}</td>
      <td>${statusBadge}</td>
      <td class="text-right">
        <div class="actions-cell">
          <button class="btn-edit-link" onclick="editUser(${user.id})">Editar</button>
          <button class="btn-edit-link" style="color: var(--text-muted);" onclick="toggleUserStatus(${user.id}, ${user.ativo})">
            ${user.ativo === 1 ? 'Bloquear' : 'Ativar'}
          </button>
          <button class="btn-danger-link" onclick="deleteUser(${user.id})">Excluir</button>
        </div>
      </td>
    `;
    tableBody.appendChild(row);
  });
}

// Filtro de usuários
function filterUsers() {
  const query = document.getElementById('search-users').value.toLowerCase();

  const filtered = usersList.filter(user => {
    return user.nome.toLowerCase().includes(query) || 
           user.email.toLowerCase().includes(query);
  });

  renderUsersTable(filtered);
}

// Carregar dados de usuário e abrir modal de edição
async function editUser(id) {
  try {
    const response = await fetch(`${API_URL}/api/users/${id}`);
    if (!response.ok) throw new Error('Erro ao obter detalhes do usuário.');
    
    const user = await response.json();
    
    document.getElementById('user-modal-title').textContent = 'Editar Usuário';
    document.getElementById('user-id').value = user.id;
    document.getElementById('user-nome').value = user.nome;
    document.getElementById('user-email').value = user.email;
    
    // Senha opcional no modo de edição
    document.getElementById('user-senha-required').style.display = 'none';
    document.getElementById('user-senha').required = false;
    document.getElementById('user-senha').value = '';
    document.getElementById('user-senha-hint').textContent = 'Deixe a senha em branco se não quiser alterá-la.';
    
    document.getElementById('user-perfil').value = user.perfil;
    document.getElementById('user-ativo').checked = user.ativo === 1;

    document.getElementById('modal-user').classList.add('active');
  } catch (error) {
    showToast(error.message, 'error');
  }
}

// Alternar status ativo/inativo do usuário
async function toggleUserStatus(id, currentStatus) {
  const user = usersList.find(u => u.id === id);
  if (!user) return;

  const updatedUser = {
    ...user,
    ativo: currentStatus === 1 ? 0 : 1
  };

  try {
    const response = await fetch(`${API_URL}/api/users/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(updatedUser)
    });

    if (!response.ok) {
      const resData = await response.json();
      throw new Error(resData.error || 'Erro ao alterar status do usuário.');
    }

    showToast('Status do usuário atualizado!');
    loadUsers();
  } catch (error) {
    showToast(error.message, 'error');
  }
}

// Excluir usuário
async function deleteUser(id) {
  if (!confirm('Tem certeza de que deseja excluir este usuário permanentemente?')) return;

  try {
    const response = await fetch(`${API_URL}/api/users/${id}`, {
      method: 'DELETE'
    });

    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'Erro ao excluir o usuário.');

    showToast('Usuário removido com sucesso!');
    loadUsers();
  } catch (error) {
    showToast(error.message, 'error');
  }
}

// ==========================================
// FUNÇÕES AUXILIARES
// ==========================================
function escapeHTML(str) {
  if (!str) return '';
  return str.replace(/[&<>'"]/g, 
    tag => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#39;',
      '"': '&quot;'
    }[tag] || tag)
  );
}
