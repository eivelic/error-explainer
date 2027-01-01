import { useState } from "react";
import "./App.css";

const API_URL = "http://127.0.0.1:8000/api/explain";

// Jednostavan parser za **podebljano** i `inline kod` bez dodatnih paketa
function renderFormattedText(text) {
  return text.split("\n").map((line, lineIdx) => {
    const parts = line.split(/(\*\*.*?\*\*|`[^`]+`)/g);
    return (
      <p key={lineIdx} className="result-line">
        {parts.map((part, i) => {
          if (part.startsWith("**") && part.endsWith("**")) {
            return <strong key={i}>{part.slice(2, -2)}</strong>;
          }
          if (part.startsWith("`") && part.endsWith("`")) {
            return (
              <code key={i} className="inline-code">
                {part.slice(1, -1)}
              </code>
            );
          }
          return part;
        })}
      </p>
    );
  });
}

export default function App() {
  const [errorText, setErrorText] = useState("");
  const [explanation, setExplanation] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [copied, setCopied] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorMsg("");
    setExplanation("");
    setCopied(false);

    const trimmed = errorText.trim();
    if (!trimmed) {
      setErrorMsg("Zalijepi poruku o grešci prije slanja.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ error_text: trimmed }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorMsg(data.detail || `Greška poslužitelja (${res.status}).`);
        return;
      }

      setExplanation(data.explanation || "");
    } catch {
      setErrorMsg("Nije moguće spojiti se na backend (provjeri radi li uvicorn na 8000).");
    } finally {
      setLoading(false);
    }
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(explanation);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setErrorMsg("Nije uspjelo kopiranje u međuspremnik.");
    }
  }

  return (
    <main className="container">
      <h1>Error Explainer</h1>
      <p className="subtitle">Zalijepi stack trace ili poruku o grešci za kratko objašnjenje.</p>

      <form onSubmit={handleSubmit}>
        <textarea
          rows={7}
          placeholder="npr. TypeError: Cannot read properties of undefined (reading 'map')"
          value={errorText}
          onChange={(e) => setErrorText(e.target.value)}
          disabled={loading}
        />
        <div className="actions">
          <button type="submit" disabled={loading}>
            {loading ? "Objašnjavam..." : "Objasni grešku"}
          </button>
          <button
            type="button"
            onClick={() => {
              setErrorText("");
              setExplanation("");
              setErrorMsg("");
              setCopied(false);
            }}
            disabled={loading}
          >
            Očisti
          </button>
        </div>
      </form>

      {errorMsg && <div className="alert error">{errorMsg}</div>}

      {explanation && (
        <section className="result">
          <div className="result-header">
            <h2>Objašnjenje</h2>
            <button type="button" className="copy-btn" onClick={handleCopy}>
              {copied ? "Kopirano!" : "Kopiraj"}
            </button>
          </div>
          <div className="result-body">{renderFormattedText(explanation)}</div>
        </section>
      )}
    </main>
  );
}