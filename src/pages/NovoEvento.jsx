// src/pages/NovoEvento.jsx — o formulário de cadastro (/eventos/novo)
import { useState } from "react";
import { useNavigate } from "react-router";
import { criarEvento } from "../servicos/eventos"; // ALTERADO (Aula 10)

// as opções do select: os mesmos tipos que a API aceita
const TIPOS = [
  "Congresso",
  "Workshop",
  "Palestra",
  "Competição",
  "Minicurso",
  "Feira",
];

// o formulário começa vazio: UM objeto, um campo para cada input
const FORM_VAZIO = {
  titulo: "",
  tipo: "",
  data: "",
  local: "",
  vagas: "",
  descricao: "",
};

// o input date entrega "2026-10-22"; o contrato da API pede "22/10/2026"
function paraDataBr(iso) {
  if (!iso) return ""; // campo vazio: a API devolverá o erro de data
  const [ano, mes, dia] = iso.split("-");
  return `${dia}/${mes}/${ano}`;
}

function NovoEvento() {
  const [form, setForm] = useState(FORM_VAZIO);
  const [erros, setErros] = useState([]); // mensagens vindas da API
  const [enviando, setEnviando] = useState(false); // trava o botão
  const navigate = useNavigate(); // navegar por código, sem Link

  // UMA função para todos os campos: o name diz qual campo mudou
  function alterarCampo(e) {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value }); // copia o objeto, troca um campo
  }

  async function salvar(e) {
    e.preventDefault(); // sem isto, o navegador recarrega a página
    setEnviando(true);
    setErros([]);
    try {
      // o corpo do POST: o contrato pede data dd/mm/aaaa e vagas NÚMERO
      // ALTERADO (Aula 10): o serviço faz o POST e devolve o evento criado
      const criado = await criarEvento({
        ...form,
        data: paraDataBr(form.data),
        vagas: Number(form.vagas), // o input devolve texto: "30" -> 30
      });
      // 201: a API devolveu o evento criado, já com o id do banco
      navigate(`/eventos/${criado.id}`);
    } catch (erro) {
      if (erro.response?.status === 400) {
        setErros(erro.response.data.detalhes); // a lista do servidor
      } else {
        setErros(["Não foi possível salvar o evento. Tente novamente."]);
      }
      setEnviando(false); // só destrava se ficar nesta página
    }
  }

  return (
    <section className="pagina">
      <h2>Novo evento</h2>

      {/* os erros do servidor aparecem acima do formulário */}
      {erros.length > 0 && (
        <ul className="form-erros">
          {erros.map((mensagem) => (
            <li key={mensagem}>{mensagem}</li>
          ))}
        </ul>
      )}

      <form className="formulario" onSubmit={salvar}>
        <label>
          Título
          <input
            name="titulo"
            value={form.titulo}
            onChange={alterarCampo}
            required
          />
        </label>

        <label>
          Tipo
          <select
            name="tipo"
            value={form.tipo}
            onChange={alterarCampo}
            required
          >
            <option value="">Selecione...</option>
            {TIPOS.map((tipo) => (
              <option key={tipo} value={tipo}>
                {tipo}
              </option>
            ))}
          </select>
        </label>

        <div className="form-linha">
          <label>
            Data
            <input
              type="date"
              name="data"
              value={form.data}
              onChange={alterarCampo}
              required
            />
          </label>
          <label>
            Vagas
            <input
              type="number"
              name="vagas"
              min="1"
              value={form.vagas}
              onChange={alterarCampo}
              required
            />
          </label>
        </div>

        <label>
          Local
          <input
            name="local"
            value={form.local}
            onChange={alterarCampo}
            required
          />
        </label>

        <label>
          Descrição (opcional)
          <textarea
            name="descricao"
            rows="3"
            value={form.descricao}
            onChange={alterarCampo}
          />
        </label>

        <button type="submit" className="botao" disabled={enviando}>
          {enviando ? "Salvando..." : "Salvar evento"}
        </button>
      </form>
    </section>
  );
}

export default NovoEvento;
