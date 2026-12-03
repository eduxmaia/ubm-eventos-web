// src/servicos/conta.js — as conversas do portal com a API sobre a CONTA
// do usuário: login, cadastro e "quem sou eu" (NOVO, Aula 12)
import { api } from "./api";

// POST /auth/login -> { token, usuario }; 401 se e-mail ou senha não conferem
export async function login(email, senha) {
  const resposta = await api.post("/auth/login", { email, senha });
  return resposta.data;
}

// POST /auth/registro -> o usuário criado (sempre ALUNO); 400 ou 409 lançam
export async function registrar(dados) {
  const resposta = await api.post("/auth/registro", dados);
  return resposta.data;
}

// GET /me -> o usuário do token (o interceptor anexa o cabeçalho sozinho)
export async function buscarUsuarioLogado() {
  const resposta = await api.get("/me");
  return resposta.data;
}

// NOVO (Aula 12, Etapa 4): GET /me/inscricoes (o desafio da Aula 11)
// -> [{ id, criadaEm, evento: { id, titulo, data, local } }]
export async function listarMinhasInscricoes() {
  const resposta = await api.get("/me/inscricoes");
  return resposta.data;
}

// DESAFIO (Aula 12): DELETE /me/inscricoes/:id -> 204, sem corpo
export async function cancelarInscricao(id) {
  await api.delete(`/me/inscricoes/${id}`);
}
