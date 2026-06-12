const express = require("express");
const cors = require("cors");
const fs = require("fs");

const app = express();

app.use(cors());
app.use(express.json());

// ==========================
// Carrega produtos do JSON
// ==========================

let produtos = [];

try {
  const dados = fs.readFileSync(
    "produtos.json",
    "utf8"
  );

  produtos = JSON.parse(dados);

  console.log(
    `${produtos.length} produtos carregados`
  );
} catch {
  console.log(
    "produtos.json não encontrado, criando lista vazia"
  );

  produtos = [];
}

// ==========================
// Rota principal
// ==========================

app.get("/", (req, res) => {
  res.send(
    "API do Sistema de Estoque funcionando!"
  );
});

// ==========================
// Listar produtos
// ==========================

app.get("/produtos", (req, res) => {
  res.json(produtos);
});

// ==========================
// Adicionar produto
// ==========================

app.post("/produtos", (req, res) => {
  const novoProduto = {
    id:
      produtos.length > 0
        ? produtos[produtos.length - 1].id + 1
        : 1,

    ...req.body,
  };

  produtos.push(novoProduto);

  fs.writeFileSync(
    "produtos.json",
    JSON.stringify(produtos, null, 2)
  );

  res.status(201).json(novoProduto);
});

// ==========================
// Atualizar produto
// ==========================

app.put("/produtos/:id", (req, res) => {
  const id = Number(req.params.id);

  const index = produtos.findIndex(
    (produto) => produto.id === id
  );

  if (index === -1) {
    return res.status(404).json({
      erro: "Produto não encontrado",
    });
  }

  produtos[index] = {
    ...produtos[index],
    ...req.body,
    id,
  };

  fs.writeFileSync(
    "produtos.json",
    JSON.stringify(produtos, null, 2)
  );

  res.json(produtos[index]);
});

// ==========================
// Excluir produto
// ==========================

app.delete("/produtos/:id", (req, res) => {
  const id = Number(req.params.id);

  produtos = produtos.filter(
    (produto) => produto.id !== id
  );

  fs.writeFileSync(
    "produtos.json",
    JSON.stringify(produtos, null, 2)
  );

  res.json({
    mensagem: "Produto removido com sucesso",
  });
});

// ==========================
// Inicialização
// ==========================

const PORT = 3001;

app.listen(PORT, () => {
  console.log(
    `Servidor rodando na porta ${PORT}`
  );
});