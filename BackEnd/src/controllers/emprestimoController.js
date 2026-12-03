
const db = require("../data/db");

async function realizarEmprestimo(req, res) {
    try {
        const { livroId, usuarioId } = req.body;

        if (!livroId || !usuarioId) {
            return res.status(400).json({
                mensagem: "Livro e usuário são obrigatórios."
            });
        }

        const [emprestimoExistente] = await db.query(
            `SELECT id FROM emprestimos
             WHERE livro_id = ?
             AND usuario_id = ?
             AND status = 'Emprestado'`,
            [livroId, usuarioId]
        );

        if (emprestimoExistente.length > 0) {
            return res.status(400).json({
                mensagem: "Você já possui este livro emprestado."
            });
        }

        const [livros] = await db.query(
            "SELECT * FROM livros WHERE id = ?",
            [livroId]
        );

        if (livros.length === 0) {
            return res.status(404).json({
                mensagem: "Livro não encontrado."
            });
        }

        if (livros[0].status === "Emprestado") {
            return res.status(400).json({
                mensagem: "Este livro já está emprestado."
            });
        }

        const [usuarios] = await db.query(
            "SELECT * FROM usuarios WHERE id = ?",
            [usuarioId]
        );

        if (usuarios.length === 0) {
            return res.status(404).json({
                mensagem: "Usuário não encontrado."
            });
        }

        const dataEmprestimo = new Date();
        const dataDevolucao = new Date();

        dataDevolucao.setDate(dataDevolucao.getDate() + 14);

        const formatarData = (data) => {
            return data.toISOString().split("T")[0];
        };

        await db.query(
            `INSERT INTO emprestimos
            (livro_id, usuario_id, data_emprestimo, data_devolucao, status)
            VALUES (?, ?, ?, ?, 'Emprestado')`,
            [
                livroId,
                usuarioId,
                formatarData(dataEmprestimo),
                formatarData(dataDevolucao)
            ]
        );

        await db.query(
            "UPDATE livros SET status = 'Emprestado' WHERE id = ?",
            [livroId]
        );

        return res.status(201).json({
            mensagem: "Livro emprestado com sucesso!"
        });

    } catch (error) {
        console.error("Erro ao realizar empréstimo:", error);

        return res.status(500).json({
            mensagem: "Erro ao realizar empréstimo."
        });
    }
}


async function listarEmprestimos(req, res) {
    try {
        const [emprestimos] = await db.query(`
            SELECT
                emprestimos.id,
                emprestimos.usuario_id AS usuarioId,
                livros.titulo AS livro,
                livros.autor AS autor,
                livros.imagem AS imagem,
                usuarios.nome AS aluno,
                emprestimos.data_emprestimo AS dataEmprestimo,
                emprestimos.data_devolucao AS dataDevolucao,
                emprestimos.status
            FROM emprestimos
            INNER JOIN livros
                ON emprestimos.livro_id = livros.id
            INNER JOIN usuarios
                ON emprestimos.usuario_id = usuarios.id
            ORDER BY emprestimos.id DESC
        `);

        return res.json(emprestimos);

    } catch (error) {
        console.error("Erro ao listar empréstimos:", error);

        return res.status(500).json({
            mensagem: "Erro ao buscar empréstimos."
        });
    }
}


async function devolverEmprestimo(req, res) {
    try {
        const { id } = req.params;

        const [emprestimos] = await db.query(
            "SELECT * FROM emprestimos WHERE id = ?",
            [id]
        );

        if (emprestimos.length === 0) {
            return res.status(404).json({
                mensagem: "Empréstimo não encontrado."
            });
        }

        const emprestimo = emprestimos[0];

        if (emprestimo.status === "Devolvido") {
            return res.status(400).json({
                mensagem: "Este livro já foi devolvido."
            });
        }

        await db.query(
            `UPDATE emprestimos
             SET status = 'Devolvido'
             WHERE id = ?`,
            [id]
        );

        await db.query(
            `UPDATE livros
             SET status = 'Disponível'
             WHERE id = ?`,
            [emprestimo.livro_id]
        );

        return res.json({
            mensagem: "Livro devolvido com sucesso!"
        });

    } catch (error) {
        console.error("Erro ao devolver livro:", error);

        return res.status(500).json({
            mensagem: "Erro ao devolver livro."
        });
    }
}


module.exports = {
    realizarEmprestimo,
    listarEmprestimos,
    devolverEmprestimo
};
