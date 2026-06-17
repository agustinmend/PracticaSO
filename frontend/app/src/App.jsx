import { useState, useEffect } from 'react'

const styles = {
  reset: {
    margin: 0,
    padding: 0,
    boxSizing: 'border-box',
  },
  root: {
    fontFamily: "'Segoe UI', system-ui, sans-serif",
    background: '#0f1117',
    minHeight: '100vh',
    color: '#e2e8f0',
    padding: '2rem',
    margin: 0,
  },
  header: {
    textAlign: 'center',
    marginBottom: '2rem',
  },
  title: {
    fontSize: '1.8rem',
    fontWeight: 700,
    color: '#f8fafc',
    margin: '0 0 0.4rem 0',
    letterSpacing: '-0.5px',
  },
  subtitle: {
    color: '#64748b',
    margin: '0 0 1rem 0',
    fontSize: '0.9rem',
  },
  statusRow: {
    display: 'flex',
    justifyContent: 'center',
    gap: '1rem',
  },
  statusBadge: (healthy) => ({
    fontSize: '0.75rem',
    padding: '3px 10px',
    borderRadius: '999px',
    background: healthy === null ? '#1e2130' : healthy ? '#1a3a2a' : '#3a1a1a',
    color: healthy === null ? '#64748b' : healthy ? '#4ade80' : '#f87171',
    fontWeight: 600,
    border: `1px solid ${healthy === null ? '#2d3148' : healthy ? '#166534' : '#7f1d1d'}`,
  }),
  grid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '1.5rem',
    maxWidth: '1200px',
    margin: '0 auto',
  },
  panel: {
    background: '#1e2130',
    borderRadius: '12px',
    padding: '1.5rem',
    border: '1px solid #2d3148',
  },
  panelHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '1rem',
  },
  panelTitle: {
    fontSize: '1rem',
    fontWeight: 600,
    margin: 0,
  },
  badge: (color) => ({
    fontSize: '0.7rem',
    padding: '2px 8px',
    borderRadius: '999px',
    background: color === 'blue' ? '#1e3a5f' : '#1a3a2a',
    color: color === 'blue' ? '#60a5fa' : '#4ade80',
    fontWeight: 600,
  }),
  inputRow: {
    display: 'flex',
    gap: '0.5rem',
    marginBottom: '1rem',
  },
  input: {
    flex: 1,
    background: '#0f1117',
    border: '1px solid #2d3148',
    borderRadius: '8px',
    padding: '0.5rem 0.75rem',
    color: '#e2e8f0',
    fontSize: '0.9rem',
    outline: 'none',
  },
  btn: (color) => ({
    background: color === 'blue' ? '#2563eb' : '#16a34a',
    color: '#fff',
    border: 'none',
    borderRadius: '8px',
    padding: '0.5rem 1rem',
    cursor: 'pointer',
    fontWeight: 600,
    fontSize: '0.85rem',
    whiteSpace: 'nowrap',
  }),
  cacheBadge: (hit) => ({
    display: 'inline-block',
    fontSize: '0.7rem',
    padding: '2px 8px',
    borderRadius: '999px',
    background: hit ? '#1a3a2a' : '#3a2a1a',
    color: hit ? '#4ade80' : '#fb923c',
    fontWeight: 700,
    marginBottom: '0.75rem',
  }),
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    fontSize: '0.82rem',
  },
  th: {
    textAlign: 'left',
    padding: '0.4rem 0.5rem',
    color: '#64748b',
    borderBottom: '1px solid #2d3148',
    fontWeight: 600,
    textTransform: 'uppercase',
    fontSize: '0.7rem',
    letterSpacing: '0.5px',
  },
  td: {
    padding: '0.45rem 0.5rem',
    borderBottom: '1px solid #1a1f2e',
    color: '#cbd5e1',
  },
  error: {
    color: '#f87171',
    fontSize: '0.85rem',
    padding: '0.75rem',
    background: '#2a1a1a',
    borderRadius: '8px',
  },
  empty: {
    color: '#475569',
    fontSize: '0.85rem',
    textAlign: 'center',
    padding: '2rem 0',
  },
  loading: {
    color: '#64748b',
    fontSize: '0.85rem',
    textAlign: 'center',
    padding: '2rem 0',
  },
}

// ── Inyectar reset global ─────────────────────────────────────────────────────
const globalStyle = document.createElement('style')
globalStyle.textContent = `*, *::before, *::after { margin: 0; padding: 0; box-sizing: border-box; } body { background: #0f1117; }`
document.head.appendChild(globalStyle)

// ── Componente Panel ──────────────────────────────────────────────────────────
function Panel({ title, color, onFetchAll, onFetchById, loading, data, error }) {
  const [id, setId] = useState('')

  const rows = data?.data
    ? Array.isArray(data.data) ? data.data : [data.data]
    : []

  const columns = rows.length > 0 ? Object.keys(rows[0]) : []
  const cacheHit = data?.cache === 'HIT'

  return (
    <div style={styles.panel}>
      <div style={styles.panelHeader}>
        <h2 style={{ ...styles.panelTitle, color: color === 'blue' ? '#60a5fa' : '#4ade80' }}>
          {title}
        </h2>
        <span style={styles.badge(color)}>
          {color === 'blue' ? 'MySQL · C#' : 'PostgreSQL · Python'}
        </span>
      </div>

      <div style={styles.inputRow}>
        <button style={styles.btn(color)} onClick={onFetchAll} disabled={loading}>
          {loading ? 'Consultando...' : 'Ver todos'}
        </button>
        <input
          style={styles.input}
          type="number"
          placeholder="ID"
          value={id}
          onChange={e => setId(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && id && onFetchById(id)}
        />
        <button
          style={styles.btn(color)}
          onClick={() => id && onFetchById(id)}
          disabled={loading || !id}
        >
          Buscar
        </button>
      </div>

      {error && <div style={styles.error}>{error}</div>}

      {data && !error && (
        <>
          <div style={styles.cacheBadge(cacheHit)}>
            {cacheHit ? '⚡ CACHE HIT' : '🔍 CACHE MISS'}
          </div>
          {rows.length === 0 ? (
            <div style={styles.empty}>Sin resultados</div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={styles.table}>
                <thead>
                  <tr>{columns.map(col => <th key={col} style={styles.th}>{col}</th>)}</tr>
                </thead>
                <tbody>
                  {rows.map((row, i) => (
                    <tr key={i}>
                      {columns.map(col => (
                        <td key={col} style={styles.td}>{String(row[col] ?? '')}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      {!data && !error && !loading && (
        <div style={styles.empty}>Presiona "Ver todos" o busca por ID</div>
      )}
      {loading && <div style={styles.loading}>Consultando...</div>}
    </div>
  )
}

// ── App principal ─────────────────────────────────────────────────────────────
export default function App() {
  const [clientes, setClientes] = useState(null)
  const [clientesError, setClientesError] = useState(null)
  const [clientesLoading, setClientesLoading] = useState(false)

  const [productos, setProductos] = useState(null)
  const [productosError, setProductosError] = useState(null)
  const [productosLoading, setProductosLoading] = useState(false)

  const [healthCsharp, setHealthCsharp] = useState(null)
  const [healthPython, setHealthPython] = useState(null)

  // ── Polling de health cada 10s ──────────────────────────────────────────
  useEffect(() => {
    async function checkHealth() {
      try {
        const r = await fetch('/api/clientes/health')
        setHealthCsharp(r.ok)
      } catch { setHealthCsharp(false) }

      try {
        const r = await fetch('/api/productos/health')
        setHealthPython(r.ok)
      } catch { setHealthPython(false) }
    }

    checkHealth()
    const interval = setInterval(checkHealth, 10000)
    return () => clearInterval(interval)
  }, [])

  async function fetchClientes() {
    setClientesLoading(true); setClientesError(null)
    try {
      const res = await fetch('/api/clientes')
      if (!res.ok) throw new Error(`Error ${res.status}`)
      setClientes(await res.json())
    } catch (e) { setClientesError(e.message) }
    finally { setClientesLoading(false) }
  }

  async function fetchClienteById(id) {
    setClientesLoading(true); setClientesError(null)
    try {
      const res = await fetch(`/api/clientes/${id}`)
      if (!res.ok) throw new Error(`Cliente ${id} no encontrado`)
      setClientes(await res.json())
    } catch (e) { setClientesError(e.message); setClientes(null) }
    finally { setClientesLoading(false) }
  }

  async function fetchProductos() {
    setProductosLoading(true); setProductosError(null)
    try {
      const res = await fetch('/api/productos')
      if (!res.ok) throw new Error(`Error ${res.status}`)
      setProductos(await res.json())
    } catch (e) { setProductosError(e.message) }
    finally { setProductosLoading(false) }
  }

  async function fetchProductoById(id) {
    setProductosLoading(true); setProductosError(null)
    try {
      const res = await fetch(`/api/productos/${id}`)
      if (!res.ok) throw new Error(`Producto ${id} no encontrado`)
      setProductos(await res.json())
    } catch (e) { setProductosError(e.message); setProductos(null) }
    finally { setProductosLoading(false) }
  }

  return (
    <div style={styles.root}>
      <div style={styles.header}>
        <h1 style={styles.title}>Panel de Consultas</h1>
        <p style={styles.subtitle}>Clientes · MySQL · C# &nbsp;|&nbsp; Productos · PostgreSQL · Python</p>
        <div style={styles.statusRow}>
          <span style={styles.statusBadge(healthCsharp)}>
            {healthCsharp === null ? '⏳ C# verificando...' : healthCsharp ? '✓ C# healthy' : '✗ C# unhealthy'}
          </span>
          <span style={styles.statusBadge(healthPython)}>
            {healthPython === null ? '⏳ Python verificando...' : healthPython ? '✓ Python healthy' : '✗ Python unhealthy'}
          </span>
        </div>
      </div>
      <div style={styles.grid}>
        <Panel
          title="Clientes"
          color="blue"
          onFetchAll={fetchClientes}
          onFetchById={fetchClienteById}
          loading={clientesLoading}
          data={clientes}
          error={clientesError}
        />
        <Panel
          title="Productos"
          color="green"
          onFetchAll={fetchProductos}
          onFetchById={fetchProductoById}
          loading={productosLoading}
          data={productos}
          error={productosError}
        />
      </div>
    </div>
  )
}