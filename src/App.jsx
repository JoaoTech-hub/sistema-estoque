import { useState, useEffect } from "react";
import "./App.css";

function App() {
  const [produto, setProduto] = useState("");
  const [quantidade, setQuantidade] = useState("");
  const [preco, setPreco] = useState("");
  const [categoria, setCategoria] = useState("");
  const [ordenacao, setOrdenacao] = useState("");
  const [busca, setBusca] = useState("");
  const [editandoIndex, setEditandoIndex] = useState(null);
  const [estoque, setEstoque] = useState([]);
  const [usuario, setUsuario] = useState("");
  const [senha, setSenha] = useState("");
  const [logado, setLogado] = useState(false);

  useEffect(() => {
    fetch("http://localhost:3001/produtos")
    .then((res) => res.json())
    .then((dados) => {
      setEstoque(dados);
    })
    .catch((erro) => {
      console.error("Erro ao carregar produtos:", erro);
    });
  }, []);

  useEffect(() => {
    localStorage.setItem(
      "estoque",
      JSON.stringify(estoque)
    );
  }, [estoque]);

  const fazerLogin = () => {
  if (
    usuario === "admin" &&
    senha === "1234"
  ) {
    setLogado(true);
  } else {
    alert("Usuário ou senha inválidos");
  }
};

if (!logado) {
  return (
    <div className="login">
      <h2>🔐 Login</h2>

      <input
        type="text"
        placeholder="Usuário"
        value={usuario}
        onChange={(e) =>
          setUsuario(e.target.value)
        }
      />

      <input
        type="password"
        placeholder="Senha"
        value={senha}
        onChange={(e) =>
          setSenha(e.target.value)
        }
      />

      <button onClick={fazerLogin}>
        Entrar
      </button>
    </div>
  );
}

  const adicionarProduto = () => {
    if (
      produto === "" ||
      quantidade === "" ||
      preco === "" ||
      categoria === ""
    ) {
      return;
    }

    const novoProduto = {
      nome: produto,
      quantidade: Number(quantidade),
      preco: Number(preco),
      categoria: categoria,
      dataCadastro: new Date().toLocaleDateString("pt-BR"),
    };

    // EDITAR
    if (editandoIndex !== null) {
      const produtoEditado = estoque[editandoIndex];

      fetch(
        `http://localhost:3001/produtos/${produtoEditado.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(novoProduto),
        }
      )
        .then((res) => res.json())
        .then((produtoAtualizado) => {
          const novaLista = [...estoque];

          novaLista[editandoIndex] = produtoAtualizado;

          setEstoque(novaLista);
          setEditandoIndex(null);

          setProduto("");
          setQuantidade("");
          setPreco("");
          setCategoria("");
        })
        .catch((erro) => {
          console.error(
            "Erro ao atualizar produto:",
            erro
          );
        });

  } else {

    // ADICIONAR
    fetch("http://localhost:3001/produtos", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(novoProduto),
    })
      .then((res) => res.json())
      .then((produtoCriado) => {
        setEstoque([
          ...estoque,
          produtoCriado,
        ]);

        setProduto("");
        setQuantidade("");
        setPreco("");
        setCategoria("");
      })
      .catch((erro) => {
        console.error(
          "Erro ao adicionar produto:",
          erro
        );
      });
  }
};

  const removerProduto = (id) => {
  fetch(`http://localhost:3001/produtos/${id}`, {
    method: "DELETE",
  })
    .then(() => {
      setEstoque(
        estoque.filter(
          (produto) => produto.id !== id
        )
      );
    })
    .catch((erro) => {
      console.error(
        "Erro ao remover produto:",
        erro
      );
    });
};

  const editarProduto = (index) => {
    const produtoSelecionado = estoque[index];

    setProduto(produtoSelecionado.nome);
    setQuantidade(
      produtoSelecionado.quantidade
    );
    setPreco(produtoSelecionado.preco);
    setCategoria(produtoSelecionado.categoria);

    setEditandoIndex(index);
  };

  const exportarCSV = () => {
    const cabecalho =
      "Nome,Categoria,Quantidade,Preco,DataCadastro\n";

    const linhas = estoque.map(
      (item) =>
        `${item.nome},${item.categoria},${item.quantidade},${item.preco},${item.dataCadastro}`
  );

    const csv = cabecalho + linhas.join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
  });

  const link = document.createElement("a");

  link.href = URL.createObjectURL(blob);
  link.download = "estoque.csv";

  link.click();
};

  const produtosFiltrados = estoque.filter(
    (item) =>
      item.nome
        .toLowerCase()
        .includes(busca.toLowerCase())
  );

  const produtosOrdenados = [...produtosFiltrados];

  switch (ordenacao) {
    case "az":
      produtosOrdenados.sort((a, b) =>
        a.nome.localeCompare(b.nome)
      );
      break;

    case "za":
      produtosOrdenados.sort((a, b) =>
        b.nome.localeCompare(a.nome)
      );
      break;

    case "menorPreco":
      produtosOrdenados.sort(
        (a, b) => a.preco - b.preco
      );
      break;

    case "maiorPreco":
      produtosOrdenados.sort(
        (a, b) => b.preco - a.preco
      );
      break;

    case "menorQtd":
      produtosOrdenados.sort(
        (a, b) => a.quantidade - b.quantidade
      );
      break;

    case "maiorQtd":
      produtosOrdenados.sort(
        (a, b) => b.quantidade - a.quantidade
      );
      break;

    default:
      break;
}

  const valorTotalEstoque = estoque.reduce(
    (total, item) =>
      total + item.quantidade * item.preco,
    0
  );

  const estoqueBaixo = estoque.filter(
    (item) => item.quantidade < 5
  ).length;

  const totalCategorias = new Set(
    estoque.map((item) => item.categoria)
  ).size;

  return (
    <div className="container">
      <h1>📦 Sistema de Estoque</h1>

      <button onClick={() => setLogado(false)}>
      🚪 Sair
      </button>

      <div className="formulario">
        <input
          type="text"
          placeholder="Nome do produto"
          value={produto}
          onChange={(e) =>
            setProduto(e.target.value)
          }
        />

        <input
          type="number"
          placeholder="Quantidade"
          value={quantidade}
          onChange={(e) =>
            setQuantidade(e.target.value)
          }
        />

        <input
          type="number"
          placeholder="Preço"
          value={preco}
          onChange={(e) =>
            setPreco(e.target.value)
          }
        />

        <select
          value={categoria}
          onChange={(e) =>
            setCategoria(e.target.value)
          }
       >
          <option value="">
            Selecione uma categoria
          </option>

          <option value="Tintas">
            Tintas
          </option>

          <option value="Ferramentas">
            Ferramentas
          </option>

          <option value="Materiais">
            Materiais
          </option>

          <option value="Elétrica">
            Elétrica
          </option>

          <option value="Hidráulica">
            Hidráulica
          </option>
        </select>

        <button onClick={adicionarProduto}>
          {editandoIndex !== null
            ? "Salvar Alteração"
            : "Adicionar Produto"}
        </button>
      </div>

      <input
        type="text"
        placeholder="Pesquisar produto..."
        value={busca}
        onChange={(e) =>
          setBusca(e.target.value)
        }
      />

      <select
        value={ordenacao}
        onChange={(e) =>
          setOrdenacao(e.target.value)
      }
>
      <option value="">
        Ordenar
      </option>

      <option value="az">
        Nome A-Z
      </option>

      <option value="za">
        Nome Z-A
      </option>

      <option value="menorPreco">
        Menor Preço
      </option>

      <option value="maiorPreco">
        Maior Preço
      </option>

      <option value="menorQtd">
        Menor Quantidade
      </option>

      <option value="maiorQtd">
        Maior Quantidade
      </option>
</select>

      <h3>
        Produtos cadastrados: {estoque.length}
      </h3>

      <h3>
        Valor Total do Estoque: R$
        {" "}
        {valorTotalEstoque.toFixed(2)}
      </h3>

      <button onClick={exportarCSV}>
        📄 Exportar CSV
      </button>

      <div className="dashboard">

        <div className="card">
          <h3>📦 Produtos</h3>
          <p>{estoque.length}</p>
        </div>

        <div className="card">
          <h3>💰 Valor Total</h3>
          <p>
            R$ {valorTotalEstoque.toFixed(2)}
          </p>
        </div>

        <div className="card">
          <h3>⚠️ Estoque Baixo</h3>
          <p>{estoqueBaixo}</p>
        </div>

        <div className="card">
          <h3>🏷️ Categorias</h3>
          <p>{totalCategorias}</p>
        </div>

</div>

      <ul>
        {produtosOrdenados.map(
          (item, index) => (
            <li key={index}>
              <div>
                <strong>{item.nome}</strong>

                {" | "}
                Data:
                {" "}
                {item.dataCadastro}

                {" | "}
                Categoria:
                {" "}
                {item.categoria}

                {" | "}
                Quantidade:
                {" "}
                {item.quantidade}

                {item.quantidade < 5 && (
                  <span className="alerta">
                    ⚠️ Estoque Baixo
                  </span>
               )}

                {" | "}
                Preço:
                {" "}
                R$ {item.preco}

                {" | "}
                Total:
                {" "}
                R$
                {" "}
                {(
                  item.quantidade *
                  item.preco
                ).toFixed(2)}
              </div>

              <div className="botoes">
                <button
                  onClick={() =>
                    editarProduto(index)
                  }
                >
                  ✏️
                </button>

                <button
                  className="btn-remover"
                  onClick={() =>
                    removerProduto(item.id)
                  }
                >
                  ❌
                </button>
              </div>
            </li>
          )
        )}
      </ul>
    </div>
  );
}

export default App;