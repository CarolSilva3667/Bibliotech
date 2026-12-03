const express = require("express");
const {validarToken} = require("../middlewares/auth");
const {validarCargo} = require("../middlewares/auth2");
const router = express.Router();

const {
    listarLivros,
    buscarLivro,
    cadastrarLivro,
    atualizarLivro,
    excluirLivro
} = require("../controllers/livroController");

router.get("/livros", listarLivros);
router.get("/livros/:id", buscarLivro);
router.post("/livros", validarToken, validarCargo, cadastrarLivro);
router.put("/livros/:id", validarToken, validarCargo, atualizarLivro);
router.delete("/livros/:id", validarToken, validarCargo, excluirLivro);

module.exports = router;