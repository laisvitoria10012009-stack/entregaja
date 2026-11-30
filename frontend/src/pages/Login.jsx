import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";
import "../styles/global.css";

export default function Login() {
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [senha, setSenha] = useState("");
    const [erro, setErro] = useState("");
    const [carregando, setCarregando] = useState(false);

    async function handleLogin(e) {
        e.preventDefault();

        setErro("");
        setCarregando(true);

        try {
            const resposta = await api.post("/auth/login", {
                email,
                senha
            });

            if (resposta.data.usuario) {
                navigate("/dashboard");
            }

        } catch (error) {
            console.error("Erro no login:", error);

            setErro(
                error.response?.data?.mensagem ||
                "Não foi possível entrar. Verifique sua conexão."
            );
        } finally {
            setCarregando(false);
        }
    }

    return (
        <div className="login-page">

            <section className="login-apresentacao">

                <div className="login-logo">
                    <span className="login-logo-icon">✓</span>
                    <span>EntregaJá</span>
                </div>

                <div className="login-chamada">

                    <span className="login-tag">
                        ORGANIZAÇÃO ACADÊMICA
                    </span>

                    <h1>
                        Organize seus estudos.
                        Não esqueça suas entregas!
                    </h1>

                    <p>
                        Tenha suas atividades, compromissos e
                        eventos acadêmicos organizados em um
                        único lugar.
                    </p>

                    <div className="login-destaque">
                        <span>✓</span>

                        <div>
                            <strong>Mais organização, menos preocupação.</strong>

                            <p>
                                Acompanhe seus prazos e organize
                                sua rotina acadêmica.
                            </p>
                        </div>
                    </div>

                </div>

                <p className="login-rodape">
                    EntregaJá © 2026 - Organização Acadêmica
                </p>

            </section>

            <section className="login-lateral">

                <div className="login-card">

                    <div className="login-card-icon">
                        ✦
                    </div>

                    <span className="login-subtitulo">
                        SEJA BEM-VINDO(A)
                    </span>

                    <h2>Faça seu login</h2>

                    <p className="login-descricao">
                        Entre na sua conta para continuar.
                    </p>

                    <form onSubmit={handleLogin}>

                        <label htmlFor="email">
                            E-mail
                        </label>

                        <input
                            id="email"
                            type="email"
                            placeholder="Digite seu e-mail"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />

                        <label htmlFor="senha">
                            Senha
                        </label>

                        <input
                            id="senha"
                            type="password"
                            placeholder="Digite sua senha"
                            value={senha}
                            onChange={(e) => setSenha(e.target.value)}
                            required
                        />

                        {erro && (
                            <div className="login-erro">
                                {erro}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={carregando}
                        >
                            {carregando
                                ? "Entrando..."
                                : "Entrar na plataforma"}
                        </button>

                    </form>

                    <p className="login-cadastro">
                        Ainda não possui uma conta?
                        {" "}
                        <Link to="/register">
                            Criar conta
                        </Link>
                    </p>

                </div>

            </section>

        </div>
    );
}