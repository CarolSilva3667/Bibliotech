const express = require("express");

const router = express.Router();

const {
    cadastrarUsuario,
    excluirUsuario
} = require("../controllers/cadastroController");

router.post("/cadastro", cadastrarUsuario);
router.delete("/cadastro/:id", excluirUsuario);

module.exports = router;
