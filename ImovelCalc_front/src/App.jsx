import { useState } from "react";
import "./App.css";

const API_URL = (
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

const initialForm = {
  LotArea: "8450",
  OverallQual: "7",
  OverallCond: "5",
  YearBuilt: "2003",
  GrLivArea: "1710",
};

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

function App() {
  const [form, setForm] = useState(initialForm);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function updateField(event) {
    const { name, value } = event.target;
    setForm((currentForm) => ({ ...currentForm, [name]: value }));
  }

  async function calculateProperty(event) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await fetch(`${API_URL}/calculateImovel`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          Object.fromEntries(
            Object.entries(form).map(([field, value]) => [field, Number(value)]),
          ),
        ),
      });

      let data;
      try {
        data = await response.json();
      } catch {
        throw new Error("A API retornou uma resposta inválida.");
      }
      if (!response.ok) {
        throw new Error(
          response.status === 422
            ? "Confira os limites e os valores informados."
            : "A API não conseguiu calcular a estimativa.",
        );
      }
      if (typeof data !== "number" || !Number.isFinite(data)) {
        throw new Error("A API retornou um valor inválido.");
      }

      setResult(data);
    } catch (requestError) {
      if (requestError instanceof TypeError) {
        setError("Não foi possível conectar à API. Verifique se o backend está ativo.");
      } else if (requestError instanceof Error) {
        setError(requestError.message);
      } else {
        setError("Ocorreu um erro inesperado ao calcular a estimativa.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="page-shell">
      <section className="intro" aria-labelledby="page-title">
        <h1 id="page-title">Descubra o valor estimado do seu imóvel.</h1>
        <p className="intro-copy">
          Informe as características da propriedade para receber uma estimativa
          gerada por um modelo de aprendizado de máquina.
        </p>
      </section>

      <section className="calculator-layout" aria-label="Calculadora de imóveis">
        <form className="calculator-card" onSubmit={calculateProperty}>
          <div className="card-heading">
            <div>
              <p className="section-kicker">DETALHES DO IMÓVEL</p>
              <h2>Conte um pouco sobre ele</h2>
            </div>
            <span className="step-badge" aria-label="Etapa 1 de 1">01</span>
          </div>

          <div className="field-grid">
            <label className="field">
              <span className="field-label">Área do terreno</span>
              <span className="input-wrap">
                <input
                  type="number"
                  name="LotArea"
                  min="1"
                  max="1000000"
                  step="1"
                  value={form.LotArea}
                  onChange={updateField}
                  required
                />
                <span className="input-unit">pés²</span>
              </span>
              <span className="field-hint">Tamanho total do lote</span>
            </label>

            <label className="field">
              <span className="field-label">Área construída</span>
              <span className="input-wrap">
                <input
                  type="number"
                  name="GrLivArea"
                  min="1"
                  max="100000"
                  step="1"
                  value={form.GrLivArea}
                  onChange={updateField}
                  required
                />
                <span className="input-unit">pés²</span>
              </span>
              <span className="field-hint">Área habitável acima do solo</span>
            </label>

            <label className="field">
              <span className="field-label">Qualidade geral</span>
              <span className="input-wrap select-wrap">
                <select
                  name="OverallQual"
                  value={form.OverallQual}
                  onChange={updateField}
                  required
                >
                  {Array.from({ length: 10 }, (_, index) => index + 1).map(
                    (value) => (
                      <option key={value} value={value}>{value} / 10</option>
                    ),
                  )}
                </select>
                <span className="select-chevron" aria-hidden="true">⌄</span>
              </span>
              <span className="field-hint">Materiais e acabamento</span>
            </label>

            <label className="field">
              <span className="field-label">Estado de conservação</span>
              <span className="input-wrap select-wrap">
                <select
                  name="OverallCond"
                  value={form.OverallCond}
                  onChange={updateField}
                  required
                >
                  {Array.from({ length: 9 }, (_, index) => index + 1).map(
                    (value) => (
                      <option key={value} value={value}>{value} / 9</option>
                    ),
                  )}
                </select>
                <span className="select-chevron" aria-hidden="true">⌄</span>
              </span>
              <span className="field-hint">Condição atual do imóvel</span>
            </label>

            <label className="field field-year">
              <span className="field-label">Ano de construção</span>
              <span className="input-wrap">
                <input
                  type="number"
                  name="YearBuilt"
                  min="1800"
                  max={new Date().getFullYear() + 1}
                  step="1"
                  value={form.YearBuilt}
                  onChange={updateField}
                  required
                />
                <span className="input-unit">ano</span>
              </span>
            </label>
          </div>

          {error && <p className="form-error" role="alert">{error}</p>}

          <button className="submit-button" type="submit" disabled={loading}>
            <span>{loading ? "Calculando estimativa..." : "Calcular estimativa"}</span>
            {!loading && <span className="button-arrow" aria-hidden="true">↗</span>}
          </button>
          <p className="form-footnote">
            Seus dados são usados somente para esta estimativa.
          </p>
        </form>

        <aside className="result-card" aria-live="polite">
          <div className="result-topline">
            <span className="result-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none">
                <path
                  d="M4 19V5m0 14h16M8 15l3-4 3 2 5-7"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.7"
                />
              </svg>
            </span>
            <span className="result-label">SUA ESTIMATIVA</span>
          </div>

          {result !== null ? (
            <>
              <p className="result-value">{currencyFormatter.format(result)}</p>
              <p className="result-caption">Valor estimado pelo modelo</p>
            </>
          ) : (
            <>
              <p className="result-placeholder">— — —</p>
              <p className="result-caption">O resultado aparecerá aqui</p>
            </>
          )}

          <div className="result-divider" />
          <div className="model-note">
            <span className="model-dot" />
            <p>
              <strong>Sobre esta estimativa</strong>
              <span>Modelo educacional treinado com dados históricos de Ames, Iowa.</span>
            </p>
          </div>
          <p className="result-disclaimer">
            Não substitui uma avaliação profissional. Os valores são apresentados
            em dólares americanos e as áreas em pés quadrados.
          </p>
          <div className="result-decoration" aria-hidden="true">⌂</div>
        </aside>
      </section>

      <footer className="page-footer">
        <span>IMOVELCALC <span className="footer-separator">/</span> PROJETO EDUCACIONAL</span>
        <span>Estimativas não representam uma avaliação oficial.</span>
      </footer>
    </main>
  );
}

export default App;
