// src/pages/PainelAdmin.jsx — o painel do administrador: atende a /admin (NOVO, Aula 12)
import { useEffect, useState } from "react";
import { Link } from "react-router";
import { listarEventos, excluirEvento } from "../servicos/eventos";
import { mensagensDeErro } from "../servicos/api";

function PainelAdmin() {
  const [eventos, setEventos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(false);
  const [excluindo, setExcluindo] = useState(null); // o id em exclusão (ou null)

  useEffect(() => {
    async function carregarEventos() {
      try {
        setEventos(await listarEventos()); // GET público: o mesmo da Home
      } catch {
        setErro(true);
      } finally {
        setCarregando(false);
      }
    }
    carregarEventos();
  }, []);

  // a mesma exclusão do detalhe (Aula 9), agora numa linha da tabela
  async function excluir(evento) {
    const confirmou = window.confirm(
      `Excluir o evento "${evento.titulo}"? As inscrições dele também serão apagadas.`
    );
    if (!confirmou) return;
    setExcluindo(evento.id);
    try {
      await excluirEvento(evento.id); // 204 — a API confere o perfil ADMIN de novo
      // tira a linha da tabela sem reler a API (forma funcional do set)
      setEventos((anteriores) => anteriores.filter((e) => e.id !== evento.id));
    } catch (erro) {
      window.alert(mensagensDeErro(erro).join("\n")); // 401, 403, 404...
    } finally {
      setExcluindo(null);
    }
  }

  if (carregando) return <p className="aviso">Carregando o painel...</p>;
  if (erro) return <p className="aviso">Não foi possível carregar os eventos.</p>;

  // um número calculado a cada render: não precisa de estado
  const totalVagas = eventos.reduce((soma, evento) => soma + evento.vagas, 0);

  return (
    <section className="pagina painel">
      <div className="painel-topo">
        <h2>Painel do administrador</h2>
        <Link to="/eventos/novo" className="botao">+ Novo evento</Link>
      </div>
      <p className="painel-resumo">
        {eventos.length} eventos cadastrados · {totalVagas} vagas no total
      </p>

      <table className="tabela-admin">
        <thead>
          <tr>
            <th>Evento</th>
            <th>Data</th>
            <th>Local</th>
            <th>Vagas</th>
            <th>Ações</th>
          </tr>
        </thead>
        <tbody>
          {eventos.map((evento) => (
            <tr key={evento.id}>
              <td>{evento.titulo}</td>
              <td>{evento.data}</td>
              <td>{evento.local}</td>
              <td>{evento.vagas}</td>
              <td>
                <div className="tabela-acoes">
                  <Link to={`/eventos/${evento.id}`}>Ver</Link>
                  {/* a função anônima passa O evento desta linha para excluir */}
                  <button
                    type="button"
                    className="botao-link-perigo"
                    onClick={() => excluir(evento)}
                    disabled={excluindo === evento.id}
                  >
                    {excluindo === evento.id ? "Excluindo..." : "Excluir"}
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

export default PainelAdmin;
