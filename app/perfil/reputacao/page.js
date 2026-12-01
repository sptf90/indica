"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import ReputationBadge from "@/components/ReputationBadge";
import { api } from "@/lib/client-api";

function formatDelta(delta) {
  const n = Number(delta) || 0;
  if (n > 0) return `+${n}`;
  return String(n);
}

export default function ReputacaoHistoryPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [history, setHistory] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([
      api("/api/auth/me"),
      api("/api/profile/reputation-history?limit=100"),
    ])
      .then(([me, hist]) => {
        setUser(me.user);
        setHistory(hist.items || []);
      })
      .catch((err) => {
        if (err.status === 401) router.replace("/login");
        else setError(err.message);
      });
  }, [router]);

  if (!user && !error) {
    return (
      <main className="page">
        <p className="muted">Carregando…</p>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="page">
        <p className="error-box">{error}</p>
      </main>
    );
  }

  return (
    <main className="page page-reputation-history">
      <nav className="pedido-crumb" aria-label="Navegação">
        <Link href="/perfil">Meu perfil</Link>
        <span aria-hidden>›</span>
        <span>Reputação</span>
      </nav>
      <section className="pedir-card" aria-labelledby="reputacao-title">
        <header className="pedir-card-head">
          <h1 id="reputacao-title" className="pedido-title">Histórico de reputação</h1>
        </header>
        <div className="reputation-history-summary">
          <ReputationBadge
            reputation={user.reputation}
            hasEvaluations={user.hasEvaluations}
            selectedAndEvaluatedCount={user.selectedAndEvaluatedCount}
            reputationLabel={user.reputationLabel}
            size="profile"
            showLabel
          />
          <dl className="reputation-history-totals">
            <div><dt>Indicações realizadas</dt><dd>{user.totalIndicationCount ?? 0}</dd></div>
            <div><dt>Indicações válidas</dt><dd>{user.validIndicationCount ?? 0}</dd></div>
            <div><dt>Válidas escolhidas</dt><dd>{user.chosenValidCount ?? 0}</dd></div>
            <div><dt>Válidas por equivalência</dt><dd>{user.equivalentValidCount ?? 0}</dd></div>
            <div><dt>Pontuação acumulada</dt><dd>{user.accumulatedPoints ?? 0}</dd></div>
          </dl>
        </div>
      </section>

      <section className="pedir-card" aria-labelledby="reputacao-avaliacoes">
        <header className="pedir-card-head">
          <h2 id="reputacao-avaliacoes">Avaliações recebidas</h2>
        </header>
        {history.length === 0 ? (
          <p className="muted">Sem avaliações ainda.</p>
        ) : (
          <ul className="activity-list reputation-history-list">
            {history.map((item) => (
              <li key={item.id}>
                <div className="activity-row">
                  <span className="activity-body">
                    <span className="activity-title">{item.requestTitle}</span>
                    <span className="activity-meta">
                      {item.createdAt
                        ? new Date(item.createdAt).toLocaleString("pt-BR")
                        : ""}
                      {" · "}
                      {item.outcome === "valid" ? (item.validationType === "equivalent" ? "Válida — Por equivalência" : "Válida — Escolhida") : "Não válida"}
                      {" · "}
                      {item.reputationBefore} → {formatDelta(item.delta)} →{" "}
                      {item.reputationAfter}
                      {item.points != null ? ` · ${formatDelta(item.points)} pontos` : ""}
                      {item.sourceIndicationId ? ` · Origem: indicação #${item.sourceIndicationId}` : ""}
                    </span>
                    {item.indicationId ? (
                      <Link className="reputation-history-link" href={`/minhas-indicacoes/${item.indicationId}`}>Ver indicação</Link>
                    ) : null}
                  </span>
                  <span
                    className={`status-badge ${
                      item.outcome === "valid" ? "ok" : "muted"
                    }`}
                  >
                    {formatDelta(item.delta)}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
