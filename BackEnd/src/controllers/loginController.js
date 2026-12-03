const db = require("../data/db");
const jwt = require("jsonwebtoken");

async function login(req, res) {
    try {
        const { nome, senha, tipo } = req.body;

        console.log("DADOS RECEBIDOS PELO BACKEND:", {
            nome,
            senha,
            tipo
        });

        if (!nome || !senha || !tipo) {
            return res.status(400).json({
                mensagem: "Nome, senha e tipo são obrigatórios."
            });
        }

        if (!["aluno", "bibliotecario"].includes(tipo)) {
            return res.status(400).json({
                mensagem: "Tipo de usuário inválido."
            });
        }

        const [usuarios] = await db.query(
            "SELECT * FROM usuarios WHERE nome = ? AND senha = ? AND tipo = ?",
            [nome, senha, tipo]
        );

        if (usuarios.length === 0) {
            return res.status(401).json({
                mensagem: "Nome, senha ou tipo de usuário incorretos."
            });
        }

        const usuario = usuarios[0];

        res.json({
            mensagem: "Login realizado com sucesso!",
            usuario: {
                id: usuario.id,
                nome: usuario.nome,
                tipo: usuario.tipo
            }
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            mensagem: "Erro ao realizar login."
        });
    }
}

async function listarUsuarios(req, res) {
    try {
        const [usuarios] = await db.query(
            "SELECT id, nome, tipo FROM usuarios"
        );

        res.json(usuarios);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            mensagem: "Erro ao buscar usuários."
        });
    }
}

async function cadastrarUsuario(req, res) {
    try {
        const { nome, cidade, senha } = req.body;

        if (!nome || !cidade || !senha) {
            return res.status(400).json({
                mensagem: "Nome, cidade e senha são obrigatórios."
            });
        }

        const [existente] = await db.query(
            "SELECT id FROM usuarios WHERE nome = ?",
            [nome]
        );

        if (existente.length > 0) {
            return res.status(409).json({
                mensagem: "Já existe um usuário com esse nome."
            });
        }

        const [resultado] = await db.query(
            "INSERT INTO usuarios (nome, cidade, senha, tipo) VALUES (?, ?, ?, ?)",
            [nome, cidade, senha, "aluno"]
        );

        res.status(201).json({
            mensagem: "Usuário cadastrado com sucesso!",
            id: resultado.insertId
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            mensagem: "Erro ao cadastrar usuário."
        });
    }
}


async function atualizarUsuario(req, res) {
    try {
        const { id } = req.params;
        const { nome, cidade, senha } = req.body;

        if (!nome || !cidade || !senha) {
            return res.status(400).json({
                mensagem: "Nome, cidade e senha são obrigatórios."
            });
        }

        const [resultado] = await db.query(
            `UPDATE usuarios
             SET nome = ?, cidade = ?, senha = ?
             WHERE id = ?`,
            [nome, cidade, senha, id]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                mensagem: "Usuário não encontrado."
            });
        }

        res.json({
            mensagem: "Usuário atualizado com sucesso!"
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            mensagem: "Erro ao atualizar usuário."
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
    login,
    listarUsuarios,
    cadastrarUsuario,
    atualizarUsuario,
    excluirUsuario
};