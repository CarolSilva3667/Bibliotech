const db = require("../data/db");

async function cadastrarUsuario(req, res) {
    try {
        const { nome, cidade, senha } = req.body;

        if (!nome || !cidade || !senha) {
            return res.status(400).json({
                mensagem: "Nome, cidade e senha são obrigatórios."
            });
        }

        const [usuarios] = await db.query(
            "SELECT id FROM usuarios WHERE nome = ?",
            [nome]
        );

        if (usuarios.length > 0) {
            return res.status(409).json({
                mensagem: "Já existe um usuário cadastrado com esse nome."
            });
        }

        const tipo = "aluno";

        const [resultado] = await db.query(
            "INSERT INTO usuarios (nome, cidade, senha, tipo) VALUES (?, ?, ?, ?)",
            [nome, cidade, senha, tipo]
        );

        return res.status(201).json({
            mensagem: "Cadastro realizado com sucesso!",
            usuario: {
                id: resultado.insertId,
                nome,
                cidade,
                tipo
            }
        });

    } catch (error) {
        console.error("Erro ao cadastrar usuário:", error);

        return res.status(500).json({
            mensagem: "Erro ao realizar cadastro."
        });
    }
}

async function excluirUsuario(req, res) {
    try {
        const { id } = req.params;

        const [resultado] = await db.query(
            "DELETE FROM usuarios WHERE id = ?",
            [id]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                mensagem: "Usuário não encontrado."
            });
        }

        res.json({
            mensagem: "Usuário excluído com sucesso!"
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            mensagem: "Erro ao excluir usuário."
        });
    }
}

module.exports = {
    cadastrarUsuario,
    excluirUsuario
};
