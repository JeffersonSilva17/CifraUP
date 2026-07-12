import type { GenerationJobStatusResponse } from '@cifraup/contracts';

import { UrlIntakeCard } from '../../../features/url-intake/url-intake-card';
import { persistEditorSession } from '../../../features/chord-editor/editor-session';
import { useRouter } from '../../providers/router-provider';

const TOP_CHORDS = [
  {
    title: 'Ninguém Explica Deus',
    subtitle: 'Preto no Branco - revisada por Ana Martins',
  },
  {
    title: 'Bondade de Deus',
    subtitle: 'Isaas Saad - editada por Lucas Freitas',
  },
  {
    title: 'Me Atraiu',
    subtitle: 'Gabriela Rocha - revisada por Carla Souza',
  },
  {
    title: 'A Casa e Sua',
    subtitle: 'Casa Worship - editada por Pedro Lima',
  },
];

export function HomeRoute() {
  const { navigate } = useRouter();

  const handleEditorRequested = (job: GenerationJobStatusResponse) => {
    persistEditorSession(job);
    navigate(`/editor?jobId=${encodeURIComponent(job.jobId)}`);
  };

  return (
    <div className="portal-shell">
      <header className="portal-header">
        <div className="portal-brand-block">
          <p className="portal-kicker">Portal colaborativo</p>
          <a className="portal-brand" href="/" onClick={(event) => event.preventDefault()}>
            CifraUP
          </a>
        </div>
        <nav className="portal-nav" aria-label="Menu principal">
          <a href="/" onClick={(event) => event.preventDefault()}>
            Início
          </a>
          <a href="/" onClick={(event) => event.preventDefault()}>
            Artistas
          </a>
          <a href="/" onClick={(event) => event.preventDefault()}>
            Gêneros
          </a>
          <a href="/" onClick={(event) => event.preventDefault()}>
            Playlists
          </a>
          <a href="/" onClick={(event) => event.preventDefault()}>
            Comunidade
          </a>
        </nav>
        <div className="portal-actions">
          <button className="portal-action portal-action-secondary" type="button">
            Entrar
          </button>
          <button className="portal-action portal-action-primary" type="button">
            Criar conta
          </button>
        </div>
      </header>

      <main className="portal-main">
        <section className="portal-hero">
          <div className="portal-hero-copy">
            <p className="portal-section-kicker">Portal de cifras com IA</p>
            <h1>Encontre, gere e refine cifras em um único fluxo</h1>
            <p className="hero-copy">
              A home funciona como portal estilo Cifra Club, enquanto o gerador
              de IA entra como um módulo importante sem monopolizar a tela.
            </p>
            <form
              className="portal-search"
              role="search"
              aria-label="Buscar cifras, artistas e playlists"
            >
              <label className="portal-search-label" htmlFor="portal-search-input">
                Buscar no portal
              </label>
              <div className="portal-search-controls">
                <input
                  id="portal-search-input"
                  className="portal-search-input"
                  type="search"
                  placeholder="Busque por música, artista ou repertório"
                />
                <button className="portal-search-button" type="submit">
                  Explorar
                </button>
              </div>
            </form>
            <div className="portal-hero-pills" aria-label="Atalhos de descoberta">
              <span>Top cifras da semana</span>
              <span>Mais editadas pela comunidade</span>
              <span>Playlists por nível</span>
            </div>
          </div>

          <div className="portal-hero-rail">
            <section className="portal-rail-card portal-rail-card-featured">
              <p className="portal-rail-label">Destaque comunitário</p>
              <h2>As cifras mais retrabalhadas ficam mais fortes</h2>
              <p>
                Mostre quem revisou, quem refinou e quais músicas estão
                subindo mais rápido no portal.
              </p>
            </section>
            <section className="portal-rail-card">
              <p className="portal-rail-label">Leitura rápida</p>
              <ul className="portal-bullet-list">
                <li>Listas públicas para engajamento e descoberta.</li>
                <li>O editor entra só quando a cifra estiver pronta.</li>
                <li>A confiança da IA segue visível durante a revisão.</li>
              </ul>
            </section>
          </div>
        </section>

        <section className="portal-content">
          <div className="portal-feature-column">
            <section className="portal-surface portal-generator-panel">
              <div className="portal-section-header">
                <p className="portal-section-kicker">Ferramenta principal</p>
                <h2>Transforme um vídeo do YouTube em cifra editável</h2>
                <p>
                  Cole a URL da música e gere uma cifra inicial para revisar
                  e salvar, sem ocupar toda a home.
                </p>
              </div>
              <UrlIntakeCard onEditorRequested={handleEditorRequested} />
            </section>

            <section className="portal-surface portal-ranking-panel">
              <div className="portal-section-header">
                <p className="portal-section-kicker">Engajamento público</p>
                <h2>Quem a comunidade mais procura</h2>
                <p>
                  Ranking inicial para top músicas, revisões e
                  edições mais recentes, com crédito para quem ajudou a
                  melhorar a cifra.
                </p>
              </div>
              <div className="portal-ranking-grid">
                <section className="portal-ranking-card">
                  <div className="portal-ranking-head">
                    <h3>Top cifras da semana</h3>
                  </div>
                  <ol className="portal-top-list">
                    {TOP_CHORDS.map((item, index) => (
                      <li key={item.title} className="portal-top-item">
                        <span className="portal-top-rank">
                          {(index + 1).toString().padStart(2, '0')}
                        </span>
                        <div>
                          <strong>{item.title}</strong>
                          <p>{item.subtitle}</p>
                        </div>
                      </li>
                    ))}
                  </ol>
                </section>

                <section className="portal-ranking-card">
                  <div className="portal-ranking-head">
                    <h3>Mais editadas no portal</h3>
                  </div>
                  <ol className="portal-top-list">
                    <li className="portal-top-item">
                      <span className="portal-top-rank">01</span>
                      <div>
                        <strong>Bondade de Deus</strong>
                        <p>14 ajustes colaborativos nas últimas 48 horas.</p>
                      </div>
                    </li>
                    <li className="portal-top-item">
                      <span className="portal-top-rank">02</span>
                      <div>
                        <strong>Yeshua</strong>
                        <p>11 revisões públicas lideradas por Marina Alves.</p>
                      </div>
                    </li>
                    <li className="portal-top-item">
                      <span className="portal-top-rank">03</span>
                      <div>
                        <strong>A Ele a Gloria</strong>
                        <p>9 refinamentos com ajustes de tonalidade e capo.</p>
                      </div>
                    </li>
                  </ol>
                </section>
              </div>
            </section>
          </div>

          <aside className="portal-sidebar">
            <section className="portal-surface portal-sidebar-panel">
              <div className="portal-section-header">
                <p className="portal-section-kicker">Menu rápido</p>
                <h2>Navegação estilo portal</h2>
              </div>
              <ul className="portal-link-list">
                <li>
                  <a href="/" onClick={(event) => event.preventDefault()}>
                    Cifras por artista
                  </a>
                </li>
                <li>
                  <a href="/" onClick={(event) => event.preventDefault()}>
                    Cifras por gênero
                  </a>
                </li>
                <li>
                  <a href="/" onClick={(event) => event.preventDefault()}>
                    Aulas e estudos
                  </a>
                </li>
                <li>
                  <a href="/" onClick={(event) => event.preventDefault()}>
                    Repertório para culto
                  </a>
                </li>
                <li>
                  <a href="/" onClick={(event) => event.preventDefault()}>
                    Favoritas da comunidade
                  </a>
                </li>
              </ul>
            </section>

            <section className="portal-surface portal-sidebar-panel">
              <div className="portal-section-header">
                <p className="portal-section-kicker">Onde o editor entra</p>
                <h2>Leitura de produto</h2>
                <p className="portal-sidebar-copy">
                  A home segue como área de descoberta. Quando o job
                  terminar, o usuário vai para um editor focado na cifra, com
                  metadados, estado de confiança e conteúdo imediatamente
                  editável.
                </p>
              </div>
              <div className="portal-editor-stack">
                <div className="portal-editor-card">
                  <strong>1. Entrada e validação</strong>
                  <p>Uma URL válida inicia o job e ativa a faixa de progresso.</p>
                </div>
                <div className="portal-editor-card">
                  <strong>2. Processamento</strong>
                  <p>O andamento fica perceptível sem bloquear a navegação.</p>
                </div>
                <div className="portal-editor-card">
                  <strong>3. Editor inicial</strong>
                  <p>
                    A cifra pronta abre em um editor central, já preparada
                    para revisão manual.
                  </p>
                </div>
              </div>
            </section>
          </aside>
        </section>
      </main>
    </div>
  );
}
