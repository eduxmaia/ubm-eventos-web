// src/servicos/api.js — o ÚNICO arquivo do front que sabe onde a API mora
import axios from "axios";

// uma instância do axios com o endereço-base já configurado:
// api.get("/eventos") vira GET http://localhost:3001/eventos
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL, // vem do .env.development
});
