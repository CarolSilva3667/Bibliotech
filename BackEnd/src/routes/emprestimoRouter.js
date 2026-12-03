const express = require("express");
const {validarToken} = require("../middlewares/auth");
const {validarCargo} = require("../middlewares/auth2");
const router = express.Router();

const {
    realizarEmprestimo,
    listarEmprestimos,
    devolverEmprestimo
} = require("../controllers/emprestimoController");

router.post("/emprestimos", realizarEmprestimo);
router.get("/emprestimos", listarEmprestimos);
router.put("/emprestimos/:id/devolver", validarCargo, validarToken, devolverEmprestimo);

module.exports = router;