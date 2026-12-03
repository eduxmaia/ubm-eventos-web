// src/components/FormularioInscricao.jsx — a ficha de inscrição de UM evento
import { useState } from "react";
import { inscrever } from "../servicos/eventos";
import { mensagensDeErro } from "../servicos/api";

// a ficha começa vazia: UM objeto, um campo para cada input (como na Aula 9)
const INSCRICAO_VAZIA = { nome: "", email: "" };

// props que vêm do pai (EventoDetalhe):
//   eventoId    -> em qual evento inscrever
//   esgotado    -> true quando não sobra vaga
//   aoInscrever -> função do pai, chamada quando a API responde 201
function FormularioInscricao({ eventoId, esgotado, aoInscrever }) {
  const [form, setForm] = useState(INSCRICAO_VAZIA);
  const [erros, setErros] = useState([]); // mensagens vindas da API
  const [confirmacao, setConfirmacao] = useState(""); // aviso de sucesso
  const [enviando, setEnviando] = useState(false); // trava o botão

  // a mesma função genérica da Aula 9: o name diz qual campo mudou
  function alterarCampo(e) {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  }

  async function enviar(e) {
    e.preventDefault(); // sem isto, o navegador recarrega a página
    setEnviando(true);
    setErros([]); // cada envio começa sem os avisos do envio anterior
    setConfirmacao("");
    try {
      const inscricao = await inscrever(eventoId, form); // 201
      setConfirmacao(`Inscrição confirmada: ${inscricao.nome} (${inscricao.email}).`);
      setForm(INSCRICAO_VAZIA); // limpa a ficha para a próxima pessoa
      aoInscrever(); // avisa o pai: é ele quem guarda as vagas do evento
    } catch (erro) {
      setErros(mensagensDeErro(erro)); // 400, 404, 409 ou API fora do ar
    } finally {
      setEnviando(false); // a página continua a mesma: sempre destrava
    }
  }

  return (
    <>
      {/* sucesso e erros: só um dos dois aparece por vez */}
      {confirmacao && <p className="confirmacao">{confirmacao}</p>}
      {erros.length > 0 && (
        <ul className="form-erros">
          {erros.map((mensagem) => (
            <li key={mensagem}>{mensagem}</li>
          ))}
        </ul>
      )}

      {/* ternário: sem vagas, o aviso; com vagas, a ficha */}
      {esgotado ? (
        <p className="esgotado">
          Vagas esgotadas: as inscrições para este evento estão encerradas.
        </p>
      ) : (
        <form className="formulario formulario-inscricao" onSubmit={enviar}>
          <label>
            Nome
            <input
              name="nome"
              value={form.nome}
              onChange={alterarCampo}
              required
            />
          </label>
          <label>
            E-mail
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={alterarCampo}
              required
            />
          </label>
          <button type="submit" className="botao" disabled={enviando}>
            {enviando ? "Enviando..." : "Confirmar inscrição"}
          </button>
        </form>
      )}
    </>
  );
}

export default FormularioInscricao;
