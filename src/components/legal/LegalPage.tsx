/**
 * LegalPage — layout partilhado dos documentos legais públicos
 * (Termos de Uso e Política de Privacidade).
 *
 * Um só componente garante que as duas páginas são iguais: barra superior,
 * cabeçalho, resumo, índice, secções numeradas e rodapé com o outro documento.
 * Só usa tokens semânticos (k-*). Alvos de toque ≥ 48 dp, foco visível,
 * medida de leitura limitada a ~68 caracteres.
 */
import { ArrowLeft, ArrowRight, Check, ChevronDown, FileText, Shield } from "lucide-react";
import { Link } from "react-router-dom";
import type { LegalDoc } from "@/data/legal";

type Props = {
  doc: LegalDoc;
  /** Caminho e nome do outro documento legal, para a ligação cruzada. */
  outro: { path: string; rotulo: string };
};

const slug = (i: number) => `seccao-${i + 1}`;

const LegalPage = ({ doc, outro }: Props) => {
  return (
    <main className="k-paper-grain min-h-[100dvh]">
      {/* ---------- Barra superior ---------- */}
      <div className="sticky top-0 z-20 border-b border-k-line bg-k-paper/95 backdrop-blur">
        <div className="mx-auto flex w-full max-w-[var(--kwendi-shell-reading)] items-center justify-between gap-2 px-4 py-2">
          <Link
            to="/"
            className="inline-flex min-h-12 items-center gap-2 rounded-k-md px-2 k-body-sm text-k-ink hover:bg-k-sunken focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-k-paper"
          >
            <ArrowLeft className="h-5 w-5" aria-hidden />
            Kwendi
          </Link>
          <Link
            to={outro.path}
            className="inline-flex min-h-12 items-center gap-2 rounded-k-md px-2 k-body-sm font-extrabold text-k-red-600 hover:bg-k-red-50 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-k-paper"
          >
            {outro.rotulo}
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
      </div>

      <div className="app-shell app-shell--reading px-5 pb-16 pt-8 sm:px-6">
        {/* ---------- Cabeçalho ---------- */}
        <header>
          <p className="k-overline flex items-center gap-2 text-k-ink-muted">
            {doc.titulo === "Termos de Uso" ? (
              <FileText className="h-4 w-4" aria-hidden />
            ) : (
              <Shield className="h-4 w-4" aria-hidden />
            )}
            Kwendi · Documento legal
          </p>
          <h1 className="k-h1 mt-2 text-balance text-k-ink">{doc.titulo}</h1>
          <p className="k-body mt-2 max-w-[68ch] text-k-ink-muted">{doc.descricao}</p>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-k-pill border border-k-line bg-k-surface px-3 py-1 k-caption text-k-ink-muted">
              Versão {doc.versao}
            </span>
            <span className="inline-flex items-center rounded-k-pill border border-k-line bg-k-surface px-3 py-1 k-caption text-k-ink-muted">
              Atualizado em {doc.atualizado}
            </span>
          </div>

          <p className="k-body mt-6 max-w-[68ch] text-k-ink">{doc.intro}</p>
        </header>

        {/* ---------- Resumo ---------- */}
        <section
          aria-labelledby="resumo-titulo"
          className="mt-7 rounded-k-lg border border-k-line bg-k-yellow-50 p-5 shadow-k-rest"
        >
          <h2 id="resumo-titulo" className="k-overline text-k-brown-700">
            Em resumo
          </h2>
          <ul className="mt-3 space-y-2.5">
            {doc.resumo.map((linha) => (
              <li
                key={linha}
                className="flex gap-2.5 k-body-sm text-k-ink"
              >
                <Check
                  className="mt-0.5 h-4 w-4 shrink-0 text-k-green-700"
                  strokeWidth={3}
                  aria-hidden
                />
                <span>{linha}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* ---------- Índice (telemóvel) ---------- */}
        <details className="group mt-7 rounded-k-md border border-k-line bg-k-surface lg:hidden">
          <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between px-4 k-body-sm font-extrabold text-k-ink focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-k-paper">
            Índice
            <ChevronDown
              aria-hidden
              className="h-4 w-4 text-k-ink-muted transition-transform group-open:rotate-180 motion-reduce:transition-none"
            />
          </summary>
          <nav aria-label="Índice do documento" className="border-t border-k-line px-2 py-2">
            <ol className="space-y-1">
              {doc.seccoes.map((s, i) => (
                <li key={s.titulo}>
                  <a
                    href={`#${slug(i)}`}
                    className="flex min-h-12 items-center rounded-k-sm px-2 k-body-sm text-k-ink hover:bg-k-sunken focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700"
                  >
                    {s.titulo}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        </details>

        {/* ---------- Corpo + índice (desktop) ---------- */}
        <div className="mt-8 gap-10 lg:grid lg:grid-cols-[220px_minmax(0,1fr)] lg:items-start">
          <aside className="hidden lg:sticky lg:top-24 lg:block">
            <nav aria-label="Índice do documento">
              <p className="k-overline text-k-ink-muted">Índice</p>
              <ol className="mt-3 space-y-0.5 border-l border-k-line">
                {doc.seccoes.map((s, i) => (
                  <li key={s.titulo}>
                    <a
                      href={`#${slug(i)}`}
                      className="block border-l-2 border-transparent py-2 pl-3 pr-2 k-caption font-semibold text-k-ink-muted transition-colors hover:border-k-line-strong hover:text-k-ink focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700"
                    >
                      {s.titulo}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          </aside>

          <article className="mt-8 space-y-3 lg:mt-0">
            {doc.seccoes.map((s, i) => (
              <section
                key={s.titulo}
                id={slug(i)}
                aria-labelledby={`${slug(i)}-titulo`}
                className="rounded-k-md border border-k-line bg-k-surface p-5"
                style={{ scrollMarginTop: "72px" }}
              >
                <h2 id={`${slug(i)}-titulo`} className="k-h3 text-k-ink">
                  {s.titulo}
                </h2>
                <div className="mt-2 max-w-[68ch] space-y-2.5">
                  {s.paragrafos.map((p, j) => (
                    <p key={j} className="k-body text-k-ink-muted">
                      {p}
                    </p>
                  ))}
                  {s.itens && (
                    <ul className="space-y-2 pt-1">
                      {s.itens.map((item) => (
                        <li
                          key={item}
                          className="flex gap-2.5 k-body-sm text-k-ink-muted"
                        >
                          <span
                            aria-hidden
                            className="mt-2 h-1.5 w-1.5 shrink-0 rounded-k-pill bg-k-red-500"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </section>
            ))}
          </article>
        </div>

        {/* ---------- Contacto ---------- */}
        <section className="mt-6 rounded-k-lg border border-k-line bg-k-brown-50 p-5">
          <h2 className="k-h3 text-k-ink">Falar connosco</h2>
          <p className="mt-1.5 max-w-[68ch] k-body-sm text-k-ink-muted">
            Dúvidas sobre este documento? Abre a app e usa{" "}
            <strong className="text-k-ink">Definições › Sobre › Enviar feedback</strong>.
            Respondemos pelo mesmo canal.
          </p>
          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <Link
              to="/"
              className="inline-flex min-h-12 items-center justify-center rounded-k-md bg-k-red-600 px-5 k-body-sm font-extrabold uppercase tracking-wide text-white shadow-[0_4px_0_hsl(var(--k-red-700))] transition-colors hover:bg-k-red-700 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-k-brown-50 motion-reduce:transition-none"
            >
              Voltar ao início
            </Link>
            <Link
              to={outro.path}
              className="inline-flex min-h-12 items-center justify-center rounded-k-md border-2 border-k-line bg-k-surface px-5 k-body-sm font-extrabold text-k-ink hover:bg-k-paper focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-k-brown-50"
            >
              Ler {outro.rotulo}
            </Link>
          </div>
        </section>

        <footer className="mt-8 border-t border-k-line pt-5">
          <p className="k-caption text-k-ink-subtle">
            Versão {doc.versao} · {doc.atualizado} · © 2026 Kwendi
          </p>
          <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 k-body-sm">
            <Link
              to={outro.path}
              className="min-h-12 inline-flex items-center font-extrabold text-k-red-600 underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-k-paper rounded-k-sm"
            >
              {outro.rotulo}
            </Link>
            <Link
              to="/features"
              className="min-h-12 inline-flex items-center font-extrabold text-k-red-600 underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-k-paper rounded-k-sm"
            >
              Sobre a app
            </Link>
          </p>
        </footer>
      </div>
    </main>
  );
};

export default LegalPage;
