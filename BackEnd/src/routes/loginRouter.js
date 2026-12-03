const express = require("express");
const router = express.Router();
const {validarToken} = require("../middlewares/auth");
const {validarCargo} = require("../middlewares/auth2");

const {
    login,
    listarUsuarios,
    cadastrarUsuario,
    atualizarUsuario,
    excluirUsuario
} = require("../controllers/loginController");

router.post("/login", login);
router.get("/usuarios", listarUsuarios);
router.post("/usuarios", cadastrarUsuario);
router.put("/usuarios/:id", validarToken, validarCargo, atualizarUsuario);
router.delete("/usuarios/:id", validarToken, validarCargo, excluirUsuario);

module.exports = router;