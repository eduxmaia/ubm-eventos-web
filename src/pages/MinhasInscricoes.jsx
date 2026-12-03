// src/pages/MinhasInscricoes.jsx — o painel do aluno: atende a /minhas-inscricoes (NOVO, Aula 12)
import { useEffect, useState } from "react";
import { Link } from "react-router";
import { listarMinhasInscricoes } from "../servicos/conta";
import { useSessao } from "../contexto/SessaoContext";

// "2026-11-19T21:40:12.345Z" -> "19/11/2026"
function formatarData(iso) {
  return new Date(iso).toLocaleDateString("pt-BR");
}

function MinhasInscricoes() {
  // a RotaProtegida garante: quando esta página aparece, usuario NÃO é null
  const { usuario } = useSessao();
  const [inscricoes, setInscricoes] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(false);

  // os três estados de sempre (Aula 5): carregando, erro, sucesso
  useEffect(() => {
    async function carregarInscricoes() {
      try {
        // GET /me/inscricoes: a API sabe QUEM pede pelo token (interceptor)
        setInscricoes(await listarMinhasInscricoes());
      } catch {
        setErro(true);
      } finally {
        setCarregando(false);
      }
    }
    carregarInscricoes();
  }, []);

  if (carregando) {
    return <p className="aviso">Carregando as suas inscrições...</p>;
  }
  if (erro) {
    return <p className="aviso">Não foi possível carregar as suas inscrições.</p>;
  }

  return (
    <section className="pagina painel">
      <h2>Minhas inscrições</h2>
      <p className="painel-resumo">
        {usuario.nome} · {inscricoes.length}{" "}
        {inscricoes.length === 1 ? "inscrição" : "inscrições"}
      </p>

      {inscricoes.length > 0 ? (
        <ul className="minhas-inscricoes">
          {inscricoes.map((inscricao) => (
            <li key={inscricao.id}>
              <div>
                {/* o evento vem DENTRO da inscrição: o select atravessou a relação */}
                <Link to={`/eventos/${inscricao.evento.id}`}>{inscricao.evento.titulo}</Link>
                <span>{inscricao.evento.data} — {inscricao.evento.local}</span>
              </div>
              <small>Inscrição feita em {formatarData(inscricao.criadaEm)}</small>
            </li>
          ))}
        </ul>
      ) : (
        <p className="lista-vazia">
          Você ainda não se inscreveu em nenhum evento.{" "}
          <Link to="/">Ver os eventos</Link>
        </p>
      )}
    </section>
  );
}

export default MinhasInscricoes;
