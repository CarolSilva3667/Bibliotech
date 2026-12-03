const express = require("express");
const cors = require("cors");
require("dotenv").config();

const db = require("./src/data/db"); 

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    res.json({
        mensagem: "API da Biblioteca Virtual funcionando!"
    });
});

const loginRouter = require("./src/routes/loginRouter");
const livroRouter = require("./src/routes/livroRouter");
const emprestimoRouter = require("./src/routes/emprestimoRouter");

app.use("/", loginRouter);
app.use("/", livroRouter);
app.use("/", emprestimoRouter);

app.get('/api/dashboard/resumo', async (req, res) => {
    try {
        // CORRIGIDO: Removido o .promise() pois o db já usa mysql2/promise
        const [rowsTotal] = await db.query('SELECT COUNT(*) AS total FROM livros');
        const totalCadastrados = rowsTotal[0].total;

        // CORRIGIDO: Ajustado o status para 'Disponível' (com inicial maiúscula conforme o banco/controladores)
        const [rowsDisponiveis] = await db.query("SELECT COUNT(*) AS total FROM livros WHERE status = 'Disponível'");
        const totalDisponiveis = rowsDisponiveis[0].total;

        // CORRIGIDO: Ajustado o status para 'Emprestado'
        const [rowsEmprestados] = await db.query("SELECT COUNT(*) AS total FROM livros WHERE status = 'Emprestado'");
        const totalEmprestados = rowsEmprestados[0].total;

        // CORRIGIDO: Ajustado o status para corresponder ao padrão do sistema
        const [rowsAtrasados] = await db.query("SELECT COUNT(*) AS total FROM emprestimos WHERE status = 'Atrasado'");
        const totalAtrasados = rowsAtrasados[0].total;

        res.json({
            totalCadastrados,
            totalDisponiveis,
            totalEmprestados,
            totalAtrasados
        });

    } catch (error) {
        console.error('Erro ao buscar resumo do banco:', error);
        res.status(500).json({ error: 'Erro interno no servidor' });
    }
});

const PORT = 3000;

app.listen(PORT, () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`);
});