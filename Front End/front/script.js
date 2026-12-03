async function realizarLogin(nome, senha, tipo) {
    try {
        console.log("DADOS ENVIADOS:", {
    nome: nome,
    senha: senha,
    tipo: tipo
});
        const resposta = await fetch("http://localhost:3000/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                nome: nome,
                senha: senha,
                tipo: tipo
            })
        });

        if (!resposta.ok) {
            const erro = await resposta.json();
            alert(erro.mensagem || "Falha ao realizar login.");
            return;
        }

        const dados = await resposta.json();

        console.log("DADOS DO LOGIN:", dados);

        localStorage.setItem("usuario", dados.usuario.nome);
        localStorage.setItem("tipoUsuario", dados.usuario.tipo);
        localStorage.setItem("usuarioId", dados.usuario.id);

        if (dados.token) {
            localStorage.setItem("token", dados.token);
        }

        alert("Login realizado com sucesso!");
        window.location.href = "catalogo.html";
    } catch (erro) {
        console.error("Erro no login:", erro);
        alert("Erro ao conectar com o servidor.");
    }
}


async function cadastrarUsuario(nome, cidade, senha) {
    try {
        const resposta = await fetch("http://localhost:3000/usuarios", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                nome: nome,
                cidade: cidade,
                senha: senha
            })
        });

        const dados = await resposta.json();

        if (!resposta.ok) {
            alert(dados.mensagem || "Não foi possível realizar o cadastro.");
            return;
        }

        alert("Cadastro realizado com sucesso! 📚");
        window.location.href = "login.html";

    } catch (erro) {
        console.error("Erro ao cadastrar usuário:", erro);
        alert("Erro ao conectar com o servidor.");
    }
}


function protegerBibliotecario() {
    const tipo = localStorage.getItem("tipoUsuario");

    if (tipo !== "bibliotecario") {
        alert("Acesso permitido apenas para bibliotecários.");
        window.location.href = "login.html";
    }
}

function atualizarMenu() {
    const tipo = localStorage.getItem("tipoUsuario");
    const links = document.querySelectorAll(".somente-bibliotecario");

    links.forEach(function(link) {
        if (tipo === "bibliotecario") {
            link.style.display = "";
        } else {
            link.style.display = "none";
        }
    });
}

function pegarLivrosEmprestados() {
    return JSON.parse(localStorage.getItem("livrosEmprestados") || "[]");
}

function salvarLivrosEmprestados(livros) {
    localStorage.setItem("livrosEmprestados", JSON.stringify(livros));
}

function livroEstaEmprestado(id) {
    const livros = pegarLivrosEmprestados();
    return livros.some(function(livro) {
        return Number(livro.id) === Number(id);
    });
}

async function emprestarLivro(id, nome, event) {
    const usuario = localStorage.getItem("usuario");
    const tipo = localStorage.getItem("tipoUsuario");

    if (!usuario) {
        alert("Você precisa fazer login para emprestar um livro.");
        window.location.href = "login.html";
        return;
    }

    if (tipo !== "aluno") {
        alert("Apenas alunos podem realizar empréstimos.");
        return;
    }

    const botao = event?.currentTarget;

    if (botao) {
        botao.disabled = true;
        botao.textContent = "Processando...";
    }

    try {
        const resposta = await fetch("http://localhost:3000/emprestimos", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                livroId: id,
                usuarioId: localStorage.getItem("usuarioId")
            })
        });

        const resultado = await resposta.json();

        if (!resposta.ok) {
            alert(resultado.mensagem || "Não foi possível realizar o empréstimo.");
            if (botao) {
                botao.disabled = false;
                botao.textContent = "Emprestar";
            }
            return;
        }

        alert("Livro emprestado com sucesso! 📚");
        location.reload();

    } catch (erro) {
        console.error("Erro ao efetuar empréstimo:", erro);
        alert("Erro ao se comunicar com o servidor.");

        if (botao) {
            botao.disabled = false;
            botao.textContent = "Emprestar";
        }
    }
}

async function devolverLivro(id) {
    const tipo = localStorage.getItem("tipoUsuario");

    if (tipo !== "bibliotecario") {
        alert("Apenas bibliotecários podem registrar devoluções.");
        return;
    }

    try {
        const resposta = await fetch(
            `http://localhost:3000/emprestimos/${id}/devolver`,
            {
                method: "PUT"
            }
        );

        const dados = await resposta.json();

        if (!resposta.ok) {
            alert(dados.mensagem || "Não foi possível devolver o livro.");
            return;
        }

        alert("Livro devolvido com sucesso! 📖");

        location.reload();

    } catch (erro) {
        console.error("Erro ao devolver livro:", erro);
        alert("Erro ao se comunicar com o servidor.");
    }
}

async function excluirLivro(id) {
    const tipo = localStorage.getItem("tipoUsuario");

    if (tipo !== "bibliotecario") {
        alert("Apenas bibliotecários podem excluir livros.");
        return;
    }

    const confirmar = confirm("Tem certeza que deseja excluir este livro?");

    if (!confirmar) {
        return;
    }

    try {
        const resposta = await fetch(`http://localhost:3000/livros/${id}`, {
            method: "DELETE"
        });

        const dados = await resposta.json();

        if (!resposta.ok) {
            alert(dados.mensagem || "Não foi possível excluir o livro.");
            return;
        }

        alert("Livro excluído com sucesso!");

        await carregarLivrosCadastrados();

    } catch (erro) {
        console.error("Erro ao excluir livro:", erro);
        alert("Erro ao se comunicar com o servidor.");
    }
}

function cadastrarEmprestimosIniciais() {
    let emprestimos = pegarLivrosEmprestados();

    const livrosIniciais = [
        { id: 5, livro: "Chama de Ferro", aluno: "Maria Oliveira", dataEmprestimo: "08/08/2026", dataDevolucao: "22/08/2026" },
        { id: 7, livro: "A Paciente Silenciosa", aluno: "Ana Costa", dataEmprestimo: "20/07/2026", dataDevolucao: "03/08/2026" },
        { id: 14, livro: "Conflitos de Sangue", aluno: "Pedro Lima", dataEmprestimo: "16/08/2026", dataDevolucao: "30/08/2026" },
        { id: 16, livro: "Casamento Perfeito", aluno: "João Silva", dataEmprestimo: "08/08/2026", dataDevolucao: "22/08/2026" }
    ];

    livrosIniciais.forEach(function(livroInicial) {
        const existe = emprestimos.some(function(emprestimo) {
            return Number(emprestimo.id) === Number(livroInicial.id);
        });

        if (!existe) {
            emprestimos.push({
                id: livroInicial.id,
                livro: livroInicial.livro,
                aluno: livroInicial.aluno,
                dataEmprestimo: livroInicial.dataEmprestimo,
                dataDevolucao: livroInicial.dataDevolucao,
                status: "Emprestado"
            });
        }
    });

    salvarLivrosEmprestados(emprestimos);
}



async function carregarLivrosCadastrados() {
    const lista = document.getElementById("listaLivros");

    if (!lista) return;

    try {
        const resposta = await fetch("http://localhost:3000/livros");

        if (!resposta.ok) {
            throw new Error("Erro ao buscar livros.");
        }

        const livros = await resposta.json();

        lista.innerHTML = "";

        if (livros.length === 0) {
            lista.innerHTML = "<p>Nenhum livro cadastrado ainda.</p>";
            return;
        }

        livros.forEach(function(livro) {
            const card = document.createElement("div");
            card.className = "card";

            card.dataset.id = livro.id;
            card.dataset.genero = livro.genero || "";

            const emprestado = livro.status === "Emprestado";

            if (emprestado) {
                card.classList.add("livro-emprestado");
            }

            if (livro.imagem) {
                const imagem = document.createElement("img");
                imagem.src = livro.imagem;
                imagem.alt = livro.titulo;
                card.appendChild(imagem);
            }

            const titulo = document.createElement("h3");
            titulo.textContent = livro.titulo;
            card.appendChild(titulo);

            const autor = document.createElement("p");
            autor.textContent = "Autor: " + (livro.autor || "Não informado");
            card.appendChild(autor);

            const publicacao = document.createElement("p");
            publicacao.textContent = "Publicação: " + (livro.publicacao || "Não informada");
            card.appendChild(publicacao);

            const descricao = document.createElement("p");
            descricao.textContent = livro.descricao || "Sem descrição.";
            card.appendChild(descricao);

            const genero = document.createElement("p");
            genero.textContent = "Gênero: " + (livro.genero || "Não informado");
            card.appendChild(genero);

            const botao = document.createElement("button");
            botao.className = "btn-emprestar";

            if (emprestado) {
                botao.textContent = "Indisponível";
                botao.disabled = true;
            } else {
                botao.textContent = "Emprestar";
                botao.onclick = function() {
                    emprestarLivro(livro.id, livro.titulo);
                };
            }

            card.appendChild(botao);

            if (localStorage.getItem("tipoUsuario") === "bibliotecario") {
                const botaoExcluir = document.createElement("button");

                botaoExcluir.className = "btn-excluir";
                botaoExcluir.textContent = "Excluir";

                botaoExcluir.onclick = function() {
                    excluirLivro(livro.id);
                };

                card.appendChild(botaoExcluir);
            }

            lista.appendChild(card);
        });

        configurarBuscaCatalogo();

    } catch (erro) {
        console.error("Erro ao carregar livros:", erro);
        lista.innerHTML = "<p>Não foi possível carregar os livros.</p>";
    }
}


function marcarComoEmprestado(card) {
    card.classList.add("emprestado");

    let status = card.querySelector(".status");
    if (!status) {
        status = document.createElement("span");
        status.className = "status";
        status.innerText = "EMPRESTADO";
        card.prepend(status);
    }

    const botao = card.querySelector(".btn-emprestar");
    if (botao) {
        botao.style.display = "none";
        botao.onclick = null;
    }

    const paragrafos = card.querySelectorAll("p");
    paragrafos.forEach(function(p) {
        if (p.innerText.includes("Status:")) {
            p.innerHTML = "<strong>Status:</strong> 🔴 Emprestado";
        }
    });
}

function marcarComoDisponivel(card, id, nome) {
    card.classList.remove("emprestado");

    const status = card.querySelector(".status");
    if (status) {
        status.remove();
    }

    const botao = card.querySelector(".btn-emprestar");
    if (botao) {
        botao.style.display = "";
        botao.innerText = "Emprestar";
        botao.onclick = function(event) {
        emprestarLivro(livro.id, livro.titulo, event);
    }
};

    const paragrafos = card.querySelectorAll("p");
    paragrafos.forEach(function(p) {
        if (p.innerText.includes("Status:")) {
            p.innerHTML = "<strong>Status:</strong> 🟢 Disponível";
        }
    });
}

function configurarCatalogo() {
    const cards = document.querySelectorAll("#listaLivros .card");

    cards.forEach(function(card, index) {
        const imagem = card.querySelector("img");
        const titulo = card.querySelector("h3");

        if (!titulo) return;

        const nome = titulo.innerText.trim();
        let id = card.dataset.id;

        if (!id && imagem) {
            const caminho = imagem.getAttribute("src");
            const resultado = caminho.match(/Livro\s*(\d+)/i);
            if (resultado) {
                id = resultado[1];
            }
        }

        if (!id) {
            id = index + 1;
        }

        id = Number(id);
        card.dataset.id = id;
        card.dataset.nome = nome;

        if (livroEstaEmprestado(id)) {
            marcarComoEmprestado(card);
        } else {
            marcarComoDisponivel(card, id, nome);
        }
    });
}

function configurarBuscaCatalogo() {
    const busca = document.getElementById("campoBusca");
    const lista = document.getElementById("listaLivros");

    if (!lista) return;

    const cards = lista.querySelectorAll(".card");
    const parametroGenero = new URLSearchParams(window.location.search).get("genero");
    const tituloCatalogo = document.querySelector("#catalogo h2");

    const nomesGeneros = {
        "romance": "Romance",
        "dark-romance": "Dark Romance",
        "fantasia": "Fantasia",
        "suspense": "Suspense"
    };

    if (parametroGenero && nomesGeneros[parametroGenero] && tituloCatalogo) {
        tituloCatalogo.innerText = "Catálogo - " + nomesGeneros[parametroGenero];
    }

    function filtrarLivros() {
        const valor = busca ? busca.value.toLowerCase().trim() : "";

        cards.forEach(function(card) {
            const texto = card.innerText.toLowerCase();
            const generoLivro = card.dataset.genero;

            const combinaBusca = texto.includes(valor);
            const combinaGenero = !parametroGenero || generoLivro === parametroGenero;

            if (combinaBusca && combinaGenero) {
                card.style.display = "";
            } else {
                card.style.display = "none";
            }
        });
    }

    filtrarLivros();

    if (busca) {
        busca.addEventListener("keyup", filtrarLivros);
    }
}

function pegarEventos() {
    return JSON.parse(localStorage.getItem("eventosCadastrados") || "[]");
}

function salvarEventos(eventos) {
    localStorage.setItem("eventosCadastrados", JSON.stringify(eventos));
}

function formatarData(data) {
    if (!data || !data.includes("-")) return data;
    const partes = data.split("-");
    return partes[2] + "/" + partes[1] + "/" + partes[0];
}

function carregarEventos() {
    const lista = document.getElementById("listaEventos");

    if (!lista) return;

    const eventos = pegarEventos();

    eventos.forEach(function(evento) {
        const card = document.createElement("div");
        card.className = "card";

        card.innerHTML = `
            <h3>📅 ${evento.nome}</h3>
            <p><strong>Data:</strong> ${formatarData(evento.data)}</p>
            <p><strong>Horário:</strong> ${evento.horaInicio} às ${evento.horaFim}</p>
        `;

        lista.appendChild(card);
    });
}

document.addEventListener("DOMContentLoaded", function() {
    atualizarMenu();

    const listaLivros = document.getElementById("listaLivros");

    if (listaLivros) {
        carregarLivrosCadastrados();

        listaLivros.addEventListener("click", function(event) {
            const botao = event.target.closest(".btn-emprestar");

            if (!botao) return;

            const card = botao.closest(".card");

            if (!card) return;

            const id = Number(card.dataset.id);
            const titulo = card.querySelector("h3").innerText.trim();

            emprestarLivro(id, titulo);
        });
    }

    if (document.getElementById("listaEventos")) {
        carregarEventos();
    }
});

async function carregarDashboard() {
    try {
        const resposta = await fetch('http://localhost:3000/api/dashboard/resumo', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
            }
        });

        if (!resposta.ok) {
            throw new Error('Erro ao carregar os dados do painel.');
        }

        const dados = await resposta.json();

        document.getElementById('total-cadastrado').innerText = dados.totalCadastrados ?? 0;
        document.getElementById('total-disponiveis').innerText = dados.totalDisponiveis ?? 0;
        document.getElementById('total-emprestados').innerText = dados.totalEmprestados ?? 0;
        document.getElementById('total-atrasados').innerText = dados.totalAtrasados ?? 0;

    } catch (erro) {
        console.error('Erro:', erro);
    }
}

