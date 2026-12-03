// src/servicos/api.js — o ÚNICO arquivo do front que sabe onde a API mora
import axios from "axios";

// uma instância do axios com o endereço-base já configurado:
// api.get("/eventos") vira GET http://localhost:3001/eventos
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL, // vem do .env.development
});

// NOVO (Aula 10, Etapa 4): transforma QUALQUER erro do axios numa lista
// de mensagens prontas para a tela — um tratamento só, para todo o front
export function mensagensDeErro(erro) {
  // sem resposta: a API está fora do ar (ou o endereço está errado)
  if (!erro.response) {
    return ["Não foi possível falar com a API."];
  }
  // 400: a API mandou a lista do que corrigir
  if (erro.response.data?.detalhes) {
    return erro.response.data.detalhes;
  }
  // 404, 409, 500...: a API mandou uma frase em "erro"
  return [erro.response.data?.erro ?? "Erro inesperado."];
}
