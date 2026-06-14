# Mini E-commerce - Módulo de Gestão (CRUD)

Esta é uma aplicação Full Stack compacta de um Mini E-commerce, desenvolvida como prova de conceito para cadastro e gerenciamento de produtos e usuários. A aplicação utiliza uma arquitetura limpa, com frontend dinâmico (Single Page Application), API REST e banco de dados SQLite persistente local.

---

## 🛠️ Tecnologias Utilizadas

### Frontend
- **HTML5**: Estrutura semântica do painel de controle.
- **Vanilla CSS (CSS3 Puro)**: Estilização moderna e responsiva utilizando variáveis CSS, sombras suaves, layouts flexíveis (Flexbox/Grid), efeito *glassmorphic* e animações de feedback.
- **Vanilla JavaScript (ES6+)**: Lógica da SPA com manipulação dinâmica do DOM, consumo de APIs assíncronas (`fetch`), validações em formulários e sistema de alertas customizados (*Toast*).

### Backend
- **Node.js**: Ambiente de execução Javascript no servidor.
- **Express.js**: Framework rápido e minimalista para criação das APIs REST.
- **CORS**: Middleware para habilitar requisições cruzadas com segurança.

### Banco de Dados
- **SQLite3**: Banco de dados relacional leve e embutido. Persiste os dados localmente no arquivo `database.sqlite` localizado na raiz do projeto.

---

## 📋 Requisitos e Esquema de Dados

### 📦 Produtos (produtos)
- **id**: Identificador numérico único (Chave Primária incremental).
- **nome**: Nome do produto (Ex: Camiseta Premium).
- **descricao**: Descrição detalhada do produto.
- **preco**: Preço de venda (Real / Flutuante).
- **quantidade_estoque**: Quantidade de itens disponíveis no estoque (Inteiro).
- **categoria**: Categoria do produto (Vestuário, Calçados, Utilidades, Eletrônicos).
- **ativo**: Flag indicando se o produto está ativo no catálogo (Booleano - representado por 1/0).

### 👥 Usuários (usuarios)
- **id**: Identificador numérico único (Chave Primária incremental).
- **nome**: Nome completo do usuário.
- **email**: Endereço de email do usuário (Único no sistema).
- **senha**: Senha de acesso.
- **perfil**: Nível de permissão administrativa (`admin` ou `user`).
- **ativo**: Flag indicando se o usuário possui acesso permitido ao sistema (Booleano - representado por 1/0).

---

## 🚀 Como Executar o Projeto

Certifique-se de ter o **Node.js** instalado em sua máquina.

1. **Instalar Dependências**:
   No diretório do projeto, execute o comando:
   ```bash
   NODE_OPTIONS="--dns-result-order=ipv4first" npm install
   ```
   *(Nota: A flag `--dns-result-order=ipv4first` garante a resolução rápida via IPv4 caso seu ambiente possua problemas de rede com IPv6).*

2. **Iniciar o Servidor**:
   Execute o script de inicialização do servidor:
   ```bash
   npm start
   ```

3. **Acessar a Interface**:
   O servidor abrirá na porta `3000`. Acesse em seu navegador:
   [http://localhost:3000](http://localhost:3000)

---

## 📡 Rotas da API REST

A API disponibiliza os seguintes endpoints para integração:

### Módulo de Produtos (`/api/products`)
- `GET /api/products` - Retorna a lista de todos os produtos cadastrados.
- `GET /api/products/:id` - Retorna os detalhes de um produto específico.
- `POST /api/products` - Cadastra um novo produto.
- `PUT /api/products/:id` - Atualiza as informações de um produto existente.
- `DELETE /api/products/:id` - Exclui fisicamente um produto do banco de dados.

### Módulo de Usuários (`/api/users`)
- `GET /api/users` - Retorna a lista de usuários (sem expor as senhas).
- `GET /api/users/:id` - Retorna os detalhes básicos de um usuário específico.
- `POST /api/users` - Cria um novo usuário (valida email único e formato).
- `PUT /api/users/:id` - Atualiza os dados de um usuário (atualização de senha é opcional).
- `DELETE /api/users/:id` - Exclui fisicamente um usuário do sistema.

---

## 📂 Organização dos Arquivos

```text
mini-ecommerce/
├── database.js          # Conexão e inicialização das tabelas/sementes no SQLite
├── server.js            # Definição do servidor Express e Endpoints da API
├── package.json         # Dependências e scripts de execução do projeto
├── package-lock.json    # Pinagem das versões das dependências instaladas
├── .gitignore           # Definições de exclusão do controle de versão
├── README.md            # Documentação do projeto (este arquivo)
└── public/              # Arquivos estáticos servidos no Frontend
    ├── index.html       # Estrutura base da interface da SPA
    ├── style.css        # Estilização premium da aplicação
    └── app.js           # Lógica JavaScript da SPA e chamadas de API
```
