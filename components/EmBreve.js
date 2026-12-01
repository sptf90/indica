import Link from "next/link";

export default function EmBreve({ title, blurb }) {
  return (
    <main className="page">
      <section className="placeholder-panel reveal" aria-labelledby="em-breve-title">
        <div>
          <p className="eyebrow">Em breve</p>
          <h1 id="em-breve-title">{title}</h1>
          <p className="lead">{blurb}</p>
        </div>
        <Link className="pill-cta" href="/">
          Voltar ao início
        </Link>
      </section>
    </main>
  );
}
