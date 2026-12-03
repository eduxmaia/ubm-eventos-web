import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router";
// ALTERADO (Aula 10): as duas funções do serviço no lugar do axios
import { buscarEvento, excluirEvento, listarInscritos } from "../servicos/eventos";
import FormularioInscricao from "../components/FormularioInscricao"; // NOVO (Aula 10)
import { useSessao } from "../contexto/SessaoContext"; // NOVO (Aula 12)
function EventoDetalhe() {
    const { id } = useParams(); // /eventos/3 -> id === "3" (string!)
    // UM objeto, não uma lista: antes de chegar, não existe -> null
    const [evento, setEvento] = useState(null);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState(false);
    const [excluindo, setExcluindo] = useState(false); // trava o botão durante o DELETE
    const [inscritos, setInscritos] = useState([]); // DESAFIO (Aula 10): quem já se inscreveu
    const navigate = useNavigate(); // navegar por código depois de excluir
    const { usuario } = useSessao(); // NOVO (Aula 12): quem está vendo a página?
    useEffect(() => {
        async function carregarEvento() {
            try {
                // ALTERADO (Aula 10): o serviço monta a URL e devolve o evento
                setEvento(await buscarEvento(id));
                setInscritos(await listarInscritos(id));
            } catch {
                // API fora do ar OU id inexistente (404): os dois caem aqui
                setErro(true);
            } finally {
                setCarregando(false);
            }
        }
        carregarEvento();
    }, [id]); // <- mudou o id na URL? busca de novo

    // apaga o evento na API e volta para a lista
    async function excluir() {
        // ação destrutiva: sempre pede confirmação antes
        const confirmou = window.confirm(
            `Excluir o evento "${evento.titulo}"? Esta ação não pode ser desfeita.`
        );
        if (!confirmou) return; // o usuário desistiu: nada acontece

        setExcluindo(true); // desabilita o botão: evita dois DELETE seguidos
        try {
            // 204: o evento foi apagado (a resposta não tem corpo)
            await excluirEvento(id); // ALTERADO (Aula 10): o serviço
            navigate("/"); // volta à lista; o card já não existe
        } catch {
            // 404 (apagado em outra aba) ou API fora do ar
            window.alert("Não foi possível excluir o evento. Tente novamente.");
            setExcluindo(false); // libera o botão para nova tentativa
        }
    }

    // NOVO (Aula 10): o formulário chama esta função quando a API responde 201
    async function registrarInscricao() { // DESAFIO (Aula 10): agora async
        // forma funcional do set: o novo evento é calculado a partir do ANTERIOR
        setEvento((anterior) => ({
            ...anterior,
            inscritos: anterior.inscritos + 1,
            vagasRestantes: anterior.vagasRestantes - 1,
        }));
        // DESAFIO (Aula 10): relê a lista na API — o nome novo aparece sem F5
        try {
            setInscritos(await listarInscritos(id));
        } catch {
            // a inscrição já foi gravada; se a releitura falhar, a lista
            // continua como estava até o próximo F5
        }
    }

    if (carregando) {
        return <p className="aviso">Carregando evento...</p>;
    }
    if (erro) {
        return (
            <section className="aviso">
                <p>Não foi possível carregar o evento. Ele pode não existir, ou a API pode estar
                    fora do ar.</p>
                <Link to="/" className="voltar">Voltar para a lista</Link>
            </section>
        );
    }
    return (
        <article className="detalhe">
            <Link to="/" className="voltar">← Voltar para a lista</Link>
            <span className="detalhe-tipo">{evento.tipo}</span>
            <h2>{evento.titulo}</h2>
            <p className="detalhe-info"><strong>Data:</strong> {evento.data}</p>
            <p className="detalhe-info"><strong>Local:</strong> {evento.local}</p>
            {/* ALTERADO (Aula 10): as vagas que SOBRAM, calculadas pela API */}
            <p className="detalhe-vagas">
                {evento.vagasRestantes} de {evento.vagas} vagas disponíveis
            </p>

            {/* NOVO (Aula 10): a inscrição */}
            <section className="inscricao">
                <h3>Inscreva-se</h3>
                <FormularioInscricao
                    eventoId={evento.id}
                    esgotado={evento.vagasRestantes <= 0}
                    aoInscrever={registrarInscricao}
                />
            </section>

            {/* DESAFIO (Aula 10): quem já se inscreveu — só nomes, sem e-mails */}
            <section className="inscritos">
                <h3>Inscritos ({inscritos.length})</h3>
                {inscritos.length > 0 ? (
                    <ol>
                        {inscritos.map((inscrito) => (
                            <li key={inscrito.id}>{inscrito.nome}</li>
                        ))}
                    </ol>
                ) : (
                    <p>Ninguém se inscreveu ainda.</p>
                )}
            </section>

            {/* NOVO (desafio da Aula 9): exclusão pelo portal
                ALTERADO (Aula 12, Etapa 3): o botão só aparece para o ADMIN.
                Isto é experiência, não segurança: quem proíbe é a API (403) */}
            {usuario?.perfil === "ADMIN" && (
                <button
                    type="button"
                    className="botao botao-perigo"
                    onClick={excluir}
                    disabled={excluindo}
                >
                    {excluindo ? "Excluindo..." : "Excluir evento"}
                </button>
            )}
        </article>
    );
}
export default EventoDetalhe;
