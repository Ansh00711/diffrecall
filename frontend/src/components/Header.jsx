export default function Header({ onAdd }) {
  return (
    <header className="header">
      <div className="brand">
        <svg width="26" height="26" viewBox="0 0 64 64" aria-hidden="true">
          <rect width="64" height="32" fill="#000" />
          <rect y="32" width="64" height="32" fill="#fe7141" />
        </svg>
        <span className="wordmark">DIFFRECALL</span>
        <a className="by" href="https://sovekt.com">by Sovekt</a>
      </div>
      <nav className="nav" aria-label="Main">
        <a href="#" className="nav-link" aria-current={onAdd ? undefined : "page"}>Today</a>
        <a href="#add" className="nav-add press" aria-current={onAdd ? "page" : undefined}>
          Add<span className="wide-only">&nbsp;a question</span>
        </a>
      </nav>
    </header>
  );
}
