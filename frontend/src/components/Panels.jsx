import { useState } from "react";
import { markSharedWords, splitCode } from "../text.js";

// Big two-part headline: heavy capitals, then a serif line
export function Title({ top, end }) {
  return (
    <h1 className="title" data-focus tabIndex={-1}>
      <span className="title-top">{top}</span> <span className="title-end">{end}</span>
    </h1>
  );
}

export function QuestionTitle({ text }) {
  return (
    <h1 className={text.length > 70 ? "question question-long" : "question"}>
      {splitCode(text).map((piece, i) => (piece.code ? <code key={i}>{piece.text}</code> : <span key={i}>{piece.text}</span>))}
    </h1>
  );
}

export function Message({ text, button, onClick }) {
  return (
    <div className="message">
      <p>{text}</p>
      {button && <button type="button" className="button press" onClick={onClick}>{button}</button>}
    </div>
  );
}

function ErrorLine({ children }) {
  return children ? <p className="error" role="alert">{children}</p> : null;
}

export function QuestionPanel({ typed, onType, onShow, onRead, busy, error }) {
  return (
    <form className="panel" onSubmit={(e) => { e.preventDefault(); onShow(); }}>
      <label htmlFor="mine">Tell Jack what you remember</label>
      <textarea
        id="mine"
        rows={3}
        data-focus
        value={typed}
        onChange={(e) => onType(e.target.value)}
        onKeyDown={(e) => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) onShow(); }}
      />
      <ErrorLine>{error}</ErrorLine>
      <div className="row">
        <button type="submit" className="button press" disabled={busy}>Show answer</button>
        {"speechSynthesis" in window && (
          <button type="button" className="text-button" onClick={onRead}>Read the question aloud</button>
        )}
      </div>
    </form>
  );
}

export function AnswerPanel({ typed, answer, onReview, busy, error }) {
  const words = markSharedWords(answer, typed);
  return (
    <div className="panel">
      <div>
        <h2>You said</h2>
        <p className="reply">{typed.trim() || "Nothing this time"}</p>
      </div>
      <div className="saved" data-focus tabIndex={-1}>
        <h2>Saved answer</h2>
        <p className="reply reply-saved">
          {words.map((word, i) => (word.shared ? <mark key={i}>{word.text}</mark> : <span key={i}>{word.text}</span>))}
        </p>
        {words.some((word) => word.shared) && <p className="hint">Yellow marks words you used too.</p>}
      </div>
      <ErrorLine>{error}</ErrorLine>
      <div className="choices">
        <button type="button" className="choice press" disabled={busy} onClick={() => onReview(false)}>
          <strong>I didn't know</strong>
          <span>Ring me tomorrow</span>
        </button>
        <button type="button" className="choice choice-dark press" disabled={busy} onClick={() => onReview(true)}>
          <strong>I knew it</strong>
          <span>Ring me in 7 days</span>
        </button>
      </div>
    </div>
  );
}

export function AddForm({ draft, onChange, onSave, busy, error }) {
  const [tried, setTried] = useState(false);
  const noQuestion = tried && draft.question.trim() === "";
  const noAnswer = tried && draft.answer.trim() === "";

  function submit(e) {
    e.preventDefault();
    const missing = draft.question.trim() === "" ? "new-question" : draft.answer.trim() === "" ? "new-answer" : null;
    setTried(missing !== null);
    if (missing) document.getElementById(missing).focus();
    else onSave();
  }

  return (
    <form className="panel panel-tight" onSubmit={submit} noValidate>
      <label htmlFor="new-question">Question</label>
      <textarea
        id="new-question"
        rows={2}
        value={draft.question}
        placeholder="What does `map` return?"
        aria-describedby="code-hint"
        aria-invalid={noQuestion}
        onChange={(e) => onChange({ question: e.target.value })}
      />
      <ErrorLine>{noQuestion && "Write the question before saving."}</ErrorLine>
      <p className="hint" id="code-hint">Put code between backticks, like `map`.</p>
      <label htmlFor="new-answer">Answer</label>
      <textarea
        id="new-answer"
        rows={2}
        value={draft.answer}
        placeholder="A new array, with each item changed by your function"
        aria-invalid={noAnswer}
        onChange={(e) => onChange({ answer: e.target.value })}
      />
      <ErrorLine>{noAnswer && "Write the answer before saving. You'll check yourself against it."}</ErrorLine>
      <ErrorLine>{error}</ErrorLine>
      <button type="submit" className="button press" disabled={busy}>Save question</button>
    </form>
  );
}
