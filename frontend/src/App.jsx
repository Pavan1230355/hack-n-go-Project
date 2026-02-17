import { useState, useEffect } from "react";
import { createDocument, generateEmbeddings, searchDocuments, uploadFile, seedDatabase, getAnalyticsDaily, getAnalyticsSummary } from "./api";
import Dashboard from "./Dashboard";
import Login from "./Login";
import Register from "./Register";

const initialDoc = { title: "", content: "" };

const App = () => {
  const [user, setUser] = useState(null);
  const [isLogin, setIsLogin] = useState(true);
  const [doc, setDoc] = useState(initialDoc);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [status, setStatus] = useState("");
  const [showDashboard, setShowDashboard] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const savedUser = localStorage.getItem("user");
    if (token && savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  const handleLogin = (userData) => {
    setUser(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    setShowDashboard(false);
  };

  const handleDocChange = (event) => {
    const { name, value } = event.target;
    setDoc((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setStatus("Uploading and embedding file...");
    try {
      const response = await uploadFile(file);
      setStatus(response.message || "File uploaded and embedded successfully.");
      event.target.value = "";
    } catch (error) {
      setStatus(error?.response?.data?.message || "File upload failed.");
    }
  };

  const handleCreateDoc = async () => {
    setStatus("Uploading document...");
    try {
      await createDocument(doc);
      setDoc(initialDoc);
      setStatus("Document saved.");
    } catch (error) {
      setStatus(error?.response?.data?.message || "Upload failed.");
    }
  };

  const handleGenerateEmbeddings = async () => {
    setStatus("Generating embeddings...");
    try {
      const response = await generateEmbeddings();
      setStatus(`${response.message} (${response.count || 0})`);
    } catch (error) {
      setStatus(error?.response?.data?.message || "Embedding failed.");
    }
  };

  const handleSeed = async () => {
    setStatus("Seeding database with sample documents...");
    try {
      const response = await seedDatabase();
      setStatus(`${response.message} - ${response.count} documents added and embedded`);
    } catch (error) {
      setStatus(error?.response?.data?.message || "Seed failed.");
    }
  };

  const handleSearch = async () => {
    setStatus("Searching...");
    try {
      const response = await searchDocuments(query, 5);
      setResults(response.results || []);
      setStatus("Done.");
    } catch (error) {
      setStatus(error?.response?.data?.message || "Search failed.");
    }
  };

  return (
    <>
      {!user ? (
        isLogin ? (
          <Login onLogin={handleLogin} onSwitchToRegister={() => setIsLogin(false)} />
        ) : (
          <Register onSwitchToLogin={() => setIsLogin(true)} />
        )
      ) : (
        <div className="container">
          <header>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <h1>Semantic Search</h1>
                <p>Welcome, {user.name} | AI-powered search over MongoDB documents.</p>
              </div>
              <button className="logout-btn" onClick={handleLogout}>
                Logout
              </button>
            </div>
            <button className="toggle-btn" onClick={() => setShowDashboard(!showDashboard)}>
              {showDashboard ? "← Back to Search" : "📊 Analytics"}
            </button>
          </header>

          {showDashboard ? (
            <Dashboard />
          ) : (
            <>
          <section className="card">
            <h2>Add Document</h2>
            <div className="upload-section">
              <div className="field">
                <label htmlFor="fileUpload">Upload File</label>
                <input
                  id="fileUpload"
                  type="file"
                  accept=".txt,.md,.json,.csv,.pdf,.doc,.docx,.html,.htm"
                  onChange={handleFileUpload}
                />
                <small>Supported: PDF, DOCX, HTML, TXT, MD, JSON, CSV (auto-embedded)</small>
              </div>
              <div className="divider">OR</div>
            </div>
            <div className="field">
              <label htmlFor="title">Title</label>
              <input
                id="title"
                name="title"
                value={doc.title}
                onChange={handleDocChange}
                placeholder="Document title"
              />
            </div>
            <div className="field">
              <label htmlFor="content">Content</label>
              <textarea
                id="content"
                name="content"
                rows="4"
                value={doc.content}
                onChange={handleDocChange}
                placeholder="Document content"
              />
            </div>
            <button onClick={handleCreateDoc}>Save Document</button>
            <button className="secondary" onClick={handleGenerateEmbeddings}>
              Generate Embeddings
            </button>
            <button className="accent" onClick={handleSeed}>
              Load Sample Data
            </button>
          </section>

          <section className="card">
            <h2>Search</h2>
            <div className="field">
              <label htmlFor="query">Query</label>
              <input
                id="query"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Ask a question"
              />
            </div>
            <button onClick={handleSearch}>Search</button>
            <div className="results">
              {results.map((item) => {
                const preview = item.document.content?.substring(0, 300) || "No content";
                return (
                  <div key={item.document._id} className="result">
                    <h3>{item.document.title}</h3>
                    <p>{preview}{item.document.content?.length > 300 ? "..." : ""}</p>
                    <small>Score: {item.score.toFixed(4)} | Length: {item.document.content?.length || 0} chars</small>
                  </div>
                );
              })}
            </div>
          </section>

          {status && <div className="status">{status}</div>}
            </>
          )}
        </div>
      )}
    </>
  );
};

export default App;
