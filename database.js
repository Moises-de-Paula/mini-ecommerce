const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Erro ao conectar ao banco de dados SQLite:', err.message);
  } else {
    console.log('Conectado ao banco de dados SQLite com sucesso.');
  }
});

db.serialize(() => {
  // Criar tabela de produtos se não existir
  db.run(`
    CREATE TABLE IF NOT EXISTS produtos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL,
      descricao TEXT,
      preco REAL NOT NULL,
      quantidade_estoque INTEGER NOT NULL DEFAULT 0,
      categoria TEXT NOT NULL,
      ativo INTEGER DEFAULT 1
    )
  `, (err) => {
    if (err) {
      console.error('Erro ao criar tabela de produtos:', err.message);
    } else {
      console.log('Tabela "produtos" verificada/criada.');
      // Inserir dados iniciais se a tabela estiver vazia
      db.get("SELECT COUNT(*) as count FROM produtos", [], (err, row) => {
        if (!err && row.count === 0) {
          const insertStmt = db.prepare(`
            INSERT INTO produtos (nome, descricao, preco, quantidade_estoque, categoria, ativo)
            VALUES (?, ?, ?, ?, ?, ?)
          `);
          insertStmt.run("Camiseta Premium", "Camiseta 100% algodão fio 30.1 penteado", 79.90, 15, "Vestuário", 1);
          insertStmt.run("Tênis Running Max", "Tênis esportivo ideal para corrida e caminhada", 349.90, 8, "Calçados", 1);
          insertStmt.run("Caneca Cerâmica Termo", "Caneca de cerâmica fosca com tampa de bambu", 45.00, 30, "Utilidades", 1);
          insertStmt.run("Mouse Wireless Pro", "Mouse sem fio ergonômico com sensor de 16000 DPI", 189.90, 12, "Eletrônicos", 1);
          insertStmt.run("Teclado Mecânico RGB", "Teclado mecânico switch brown com layout ABNT2", 299.90, 0, "Eletrônicos", 0); // Exemplo de inativo/sem estoque
          insertStmt.finalize();
          console.log('Dados iniciais de produtos inseridos.');
        }
      });
    }
  });

  // Criar tabela de usuários se não existir
  db.run(`
    CREATE TABLE IF NOT EXISTS usuarios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      senha TEXT NOT NULL,
      perfil TEXT NOT NULL,
      ativo INTEGER DEFAULT 1
    )
  `, (err) => {
    if (err) {
      console.error('Erro ao criar tabela de usuários:', err.message);
    } else {
      console.log('Tabela "usuarios" verificada/criada.');
      // Inserir dados iniciais se a tabela estiver vazia
      db.get("SELECT COUNT(*) as count FROM usuarios", [], (err, row) => {
        if (!err && row.count === 0) {
          const insertStmt = db.prepare(`
            INSERT INTO usuarios (nome, email, senha, perfil, ativo)
            VALUES (?, ?, ?, ?, ?)
          `);
          insertStmt.run("Administrador", "admin@ecommerce.com", "admin123", "admin", 1);
          insertStmt.run("João Silva", "joao@ecommerce.com", "senha123", "user", 1);
          insertStmt.run("Maria Souza", "maria@ecommerce.com", "maria456", "user", 1);
          insertStmt.run("Ex-Usuário Inativo", "inativo@ecommerce.com", "bloqueado", "user", 0);
          insertStmt.finalize();
          console.log('Dados iniciais de usuários inseridos.');
        }
      });
    }
  });
});

module.exports = db;
