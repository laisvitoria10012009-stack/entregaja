const express = require("express");
const bcrypt = require("bcryptjs");
const pool = require("../db");

const router = express.Router();

// CADASTRAR USUÁRIO
router.post("/register", async (req, res) => {
    try {
        const { nome, email, senha } = req.body;

        if (!nome || !email || !senha) {
            return res.status(400).json({
                mensagem: "Preencha todos os campos."
            });
        }

        if (senha.length < 6) {
            return res.status(400).json({
                mensagem: "A senha deve ter pelo menos 6 caracteres."
            });
        }

        const emailFormatado = email.trim().toLowerCase();

        const usuarioExistente = await pool.query(
            "SELECT id FROM usuarios WHERE email = $1",
            [emailFormatado]
        );

        if (usuarioExistente.rows.length > 0) {
            return res.status(409).json({
                mensagem: "Este e-mail já está cadastrado."
            });
        }

        const senhaCriptografada = await bcrypt.hash(senha, 10);

        const resultado = await pool.query(
            `INSERT INTO usuarios (nome, email, senha, tipo_usuario)
             VALUES ($1, $2, $3, 'aluno')
             RETURNING id, nome, email, tipo_usuario`,
            [nome.trim(), emailFormatado, senhaCriptografada]
        );

        const usuario = resultado.rows[0];

        await pool.query(
            "INSERT INTO configuracoes (usuario_id) VALUES ($1)",
            [usuario.id]
        );

        req.session.usuario = usuario;

        return res.status(201).json({
            mensagem: "Cadastro realizado com sucesso!",
            usuario
        });

    } catch (erro) {
        console.error("Erro no cadastro:", erro);

        return res.status(500).json({
            mensagem: "Erro ao realizar cadastro."
        });
    }
});

// FAZER LOGIN
router.post("/login", async (req, res) => {
    try {
        const { email, senha } = req.body;

        if (!email || !senha) {
            return res.status(400).json({
                mensagem: "Informe o e-mail e a senha."
            });
        }

        const resultado = await pool.query(
            `SELECT id, nome, email, senha, tipo_usuario, ativo
             FROM usuarios
             WHERE email = $1`,
            [email.trim().toLowerCase()]
        );

        if (resultado.rows.length === 0) {
            return res.status(401).json({
                mensagem: "E-mail ou senha incorretos."
            });
        }

        const usuarioEncontrado = resultado.rows[0];

        if (!usuarioEncontrado.ativo) {
            return res.status(403).json({
                mensagem: "Esta conta está desativada."
            });
        }

        let senhaValida = false;

        // Compatibilidade temporária com senhas antigas em texto puro
        if (
            usuarioEncontrado.senha.startsWith("$2a$") ||
            usuarioEncontrado.senha.startsWith("$2b$") ||
            usuarioEncontrado.senha.startsWith("$2y$")
        ) {
            senhaValida = await bcrypt.compare(
                senha,
                usuarioEncontrado.senha
            );
        } else {
            senhaValida = senha === usuarioEncontrado.senha;

            if (senhaValida) {
                const novaSenha = await bcrypt.hash(senha, 10);

                await pool.query(
                    "UPDATE usuarios SET senha = $1 WHERE id = $2",
                    [novaSenha, usuarioEncontrado.id]
                );
            }
        }

        if (!senhaValida) {
            return res.status(401).json({
                mensagem: "E-mail ou senha incorretos."
            });
        }

        const usuario = {
            id: usuarioEncontrado.id,
            nome: usuarioEncontrado.nome,
            email: usuarioEncontrado.email,
            tipo_usuario: usuarioEncontrado.tipo_usuario
        };

        req.session.usuario = usuario;

        return res.json({
            mensagem: "Login realizado com sucesso!",
            usuario
        });

    } catch (erro) {
        console.error("Erro no login:", erro);

        return res.status(500).json({
            mensagem: "Erro ao realizar login."
        });
    }
});

// VERIFICAR USUÁRIO LOGADO
router.get("/me", (req, res) => {
    if (!req.session.usuario) {
        return res.status(401).json({
            mensagem: "Usuário não autenticado."
        });
    }

    return res.json({
        usuario: req.session.usuario
    });
});

// ENCERRAR SESSÃO
router.post("/logout", (req, res) => {
    req.session.destroy((erro) => {
        if (erro) {
            return res.status(500).json({
                mensagem: "Não foi possível sair da conta."
            });
        }

        res.clearCookie("connect.sid");

        return res.json({
            mensagem: "Logout realizado com sucesso!"
        });
    });
});

module.exports = router;