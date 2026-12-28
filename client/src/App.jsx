function App() {
  return (
    <main className="app-shell">
      <nav className="navbar" aria-label="Main navigation">
        <a className="brand" href="/" aria-label="Workledger home">
          <span className="brand-mark">W</span>
          <span>Workledger</span>
        </a>
        <a className="nav-link" href="#overview">Overview</a>
      </nav>

      <section className="hero" id="overview">
        <div>
          <p className="eyebrow">Work management, simplified</p>
          <h1>Keep every project moving.</h1>
          <p className="lead">
            A focused workspace for planning work, tracking progress, and
            keeping your team aligned.
          </p>
          <a className="primary-button" href="http://localhost:5000/api/health">
            Check API status
          </a>
        </div>

        <div className="status-card" aria-label="Application setup status">
          <div className="status-header">
            <span>Today</span>
            <span className="status-dot">Live</span>
          </div>
          <div className="task-row">
            <span className="task-check">✓</span>
            <div>
              <strong>Frontend initialized</strong>
              <p>React with Vite</p>
            </div>
          </div>
          <div className="task-row">
            <span className="task-check">✓</span>
            <div>
              <strong>Backend initialized</strong>
              <p>Node.js and Express</p>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}

export default App
