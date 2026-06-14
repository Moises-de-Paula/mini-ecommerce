const express = require('express');
const cors = require('cors');
const path = require('path');
const db = require('./database');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ==========================================
// ROTAS DE PRODUTOS (CRUD)
// ==========================================

// 1. Listar todos os produtos
app.get('/api/products', (req, res) => {
  const query = "SELECT * FROM produtos ORDER BY id DESC";
  db.all(query, [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: "Erro ao obter produtos", details: err.message });
    }
    res.json(rows);
  });
});

// 2. Visualizar detalhes de um produto
app.get('/api/products/:id', (req, res) => {
  const query = "SELECT * FROM produtos WHERE id = ?";
  db.get(query, [req.params.id], (err, row) => {
    if (err) {
      return res.status(500).json({ error: "Erro ao buscar produto", details: err.message });
    }
    if (!row) {
      return res.status(404).json({ error: "Produto não encontrado" });
    }
    res.json(row);
  });
});

// 3. Cadastrar um novo produto
app.post('/api/products', (req, res) => {
  const { nome, descricao, preco, quantidade_estoque, categoria, ativo } = req.body;

  // Validação simples
  if (!nome || preco === undefined || quantidade_estoque === undefined || !categoria) {
    return res.status(400).json({ error: "Nome, preço, quantidade em estoque e categoria são campos obrigatórios." });
  }

  const query = `
    INSERT INTO produtos (nome, descricao, preco, quantidade_estoque, categoria, ativo)
    VALUES (?, ?, ?, ?, ?, ?)
  `;
  const isAtivo = ativo !== undefined ? (ativo ? 1 : 0) : 1;

  db.run(query, [nome, descricao, parseFloat(preco), parseInt(quantidade_estoque), categoria, isAtivo], function(err) {
    if (err) {
      return res.status(500).json({ error: "Erro ao salvar produto", details: err.message });
    }
    res.status(201).json({
      id: this.lastID,
      nome,
      descricao,
      preco: parseFloat(preco),
      quantidade_estoque: parseInt(quantidade_estoque),
      categoria,
      ativo: isAtivo
    });
  });
});

// 4. Editar um produto existente
app.put('/api/products/:id', (req, res) => {
  const { nome, descricao, preco, quantidade_estoque, categoria, ativo } = req.body;
  const productId = req.params.id;

  if (!nome || preco === undefined || quantidade_estoque === undefined || !categoria) {
    return res.status(400).json({ error: "Nome, preço, quantidade em estoque e categoria são campos obrigatórios." });
  }

  const checkQuery = "SELECT id FROM produtos WHERE id = ?";
  db.get(checkQuery, [productId], (err, row) => {
    if (err) {
      return res.status(500).json({ error: "Erro no servidor ao buscar produto", details: err.message });
    }
    if (!row) {
      return res.status(404).json({ error: "Produto não encontrado" });
    }

    const updateQuery = `
      UPDATE produtos
      SET nome = ?, descricao = ?, preco = ?, quantidade_estoque = ?, categoria = ?, ativo = ?
      WHERE id = ?
    `;
    const isAtivo = ativo !== undefined ? (ativo ? 1 : 0) : 1;

    db.run(updateQuery, [nome, descricao, parseFloat(preco), parseInt(quantidade_estoque), categoria, isAtivo, productId], function(err) {
      if (err) {
        return res.status(500).json({ error: "Erro ao atualizar produto", details: err.message });
      }
      res.json({
        id: parseInt(productId),
        nome,
        descricao,
        preco: parseFloat(preco),
        quantidade_estoque: parseInt(quantidade_estoque),
        categoria,
        ativo: isAtivo
      });
    });
  });
});

// 5. Excluir (remoção física) um produto
app.delete('/api/products/:id', (req, res) => {
  const productId = req.params.id;

  const checkQuery = "SELECT id FROM produtos WHERE id = ?";
  db.get(checkQuery, [productId], (err, row) => {
    if (err) {
      return res.status(500).json({ error: "Erro no servidor", details: err.message });
    }
    if (!row) {
      return res.status(404).json({ error: "Produto não encontrado" });
    }

    const deleteQuery = "DELETE FROM produtos WHERE id = ?";
    db.run(deleteQuery, [productId], function(err) {
      if (err) {
        return res.status(500).json({ error: "Erro ao excluir produto", details: err.message });
      }
      res.json({ message: "Produto excluído com sucesso", id: parseInt(productId) });
    });
  });
});

// ==========================================
// ROTAS DE USUÁRIOS (CRUD)
// ==========================================

// 1. Listar todos os usuários
app.get('/api/users', (req, res) => {
  const query = "SELECT id, nome, email, perfil, ativo FROM usuarios ORDER BY id DESC";
  db.all(query, [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: "Erro ao obter usuários", details: err.message });
    }
    res.json(rows);
  });
});

// 2. Visualizar detalhes de um usuário
app.get('/api/users/:id', (req, res) => {
  const query = "SELECT id, nome, email, perfil, ativo FROM usuarios WHERE id = ?";
  db.get(query, [req.params.id], (err, row) => {
    if (err) {
      return res.status(500).json({ error: "Erro ao buscar usuário", details: err.message });
    }
    if (!row) {
      return res.status(404).json({ error: "Usuário não encontrado" });
    }
    res.json(row);
  });
});

// 3. Cadastrar um novo usuário
app.post('/api/users', (req, res) => {
  const { nome, email, senha, perfil, ativo } = req.body;

  if (!nome || !email || !senha || !perfil) {
    return res.status(400).json({ error: "Nome, email, senha e perfil são campos obrigatórios." });
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ error: "Formato de email inválido." });
  }

  if (perfil !== 'admin' && perfil !== 'user') {
    return res.status(400).json({ error: "O perfil deve ser 'admin' ou 'user'." });
  }

  const isAtivo = ativo !== undefined ? (ativo ? 1 : 0) : 1;

  const query = `
    INSERT INTO usuarios (nome, email, senha, perfil, ativo)
    VALUES (?, ?, ?, ?, ?)
  `;

  db.run(query, [nome, email, senha, perfil, isAtivo], function(err) {
    if (err) {
      if (err.message.includes('UNIQUE constraint failed')) {
        return res.status(400).json({ error: "Este email já está cadastrado no sistema." });
      }
      return res.status(500).json({ error: "Erro ao criar usuário", details: err.message });
    }
    res.status(201).json({
      id: this.lastID,
      nome,
      email,
      perfil,
      ativo: isAtivo
    });
  });
});

// 4. Editar um usuário existente
app.put('/api/users/:id', (req, res) => {
  const { nome, email, senha, perfil, ativo } = req.body;
  const userId = req.params.id;

  if (!nome || !email || !perfil) {
    return res.status(400).json({ error: "Nome, email e perfil são campos obrigatórios." });
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ error: "Formato de email inválido." });
  }

  if (perfil !== 'admin' && perfil !== 'user') {
    return res.status(400).json({ error: "O perfil deve ser 'admin' ou 'user'." });
  }

  const checkQuery = "SELECT id, senha FROM usuarios WHERE id = ?";
  db.get(checkQuery, [userId], (err, row) => {
    if (err) {
      return res.status(500).json({ error: "Erro no servidor ao buscar usuário", details: err.message });
    }
    if (!row) {
      return res.status(404).json({ error: "Usuário não encontrado" });
    }

    // Se uma nova senha for fornecida, atualiza; senão, mantém a atual
    const finalSenha = senha && senha.trim() !== "" ? senha : row.senha;
    const isAtivo = ativo !== undefined ? (ativo ? 1 : 0) : 1;

    const updateQuery = `
      UPDATE usuarios
      SET nome = ?, email = ?, senha = ?, perfil = ?, ativo = ?
      WHERE id = ?
    `;

    db.run(updateQuery, [nome, email, finalSenha, perfil, isAtivo, userId], function(err) {
      if (err) {
        if (err.message.includes('UNIQUE constraint failed')) {
          return res.status(400).json({ error: "Este email já está em uso por outro usuário." });
        }
        return res.status(500).json({ error: "Erro ao atualizar usuário", details: err.message });
      }
      res.json({
        id: parseInt(userId),
        nome,
        email,
        perfil,
        ativo: isAtivo
      });
    });
  });
});

// 5. Excluir (remoção física) um usuário
app.delete('/api/users/:id', (req, res) => {
  const userId = req.params.id;

  const checkQuery = "SELECT id FROM usuarios WHERE id = ?";
  db.get(checkQuery, [userId], (err, row) => {
    if (err) {
      return res.status(500).json({ error: "Erro no servidor", details: err.message });
    }
    if (!row) {
      return res.status(404).json({ error: "Usuário não encontrado" });
    }

    const deleteQuery = "DELETE FROM usuarios WHERE id = ?";
    db.run(deleteQuery, [userId], function(err) {
      if (err) {
        return res.status(500).json({ error: "Erro ao excluir usuário", details: err.message });
      }
      res.json({ message: "Usuário excluído com sucesso", id: parseInt(userId) });
    });
  });
});

// Fallback para SPA (caso precise de rotas que caiam no index)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});
