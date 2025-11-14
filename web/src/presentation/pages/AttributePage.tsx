import { useEffect, useState } from 'react'

const colors = {
    border: '#e2e8f0',
    card: '#ffffff',
    bg: '#f8fafc',
    text: '#0f172a',
    sub: '#64748b'
}

interface BodyMetrics {
    heightCm: number
    weightKg: number
    bodyFatPct: number
}

function storageKey(athleteId: string) { return `r1-body-${athleteId}` }

export function MeasurementsPage({ athleteId = 'a1' }: { athleteId?: string }) {
    const [metrics, setMetrics] = useState<BodyMetrics>({ heightCm: 180, weightKg: 75, bodyFatPct: 15 })

    useEffect(() => {
        try {
            const raw = localStorage.getItem(storageKey(athleteId))
            if (raw) setMetrics(JSON.parse(raw))
        } catch {}
    }, [athleteId])

    function save() {
        localStorage.setItem(storageKey(athleteId), JSON.stringify(metrics))
    }

    return (
        <div>
            <h2>Measurements</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 12 }}>
                <div style={card()}>
                    <div style={title()}>Measurements</div>
                    <div style={{ display: 'grid', gap: 8 }}>
                        <Labeled label="Height (cm)"><input type="number" value={metrics.heightCm} onChange={e => setMetrics({ ...metrics, heightCm: Number(e.target.value) })} style={input()} /></Labeled>
                        <Labeled label="Weight (kg)"><input type="number" value={metrics.weightKg} onChange={e => setMetrics({ ...metrics, weightKg: Number(e.target.value) })} style={input()} /></Labeled>
                        <Labeled label="Body Fat (%)"><input type="number" value={metrics.bodyFatPct} onChange={e => setMetrics({ ...metrics, bodyFatPct: Number(e.target.value) })} style={input()} /></Labeled>
                        <div><button onClick={save} style={btn()}>Save</button></div>
                    </div>
                </div>

                <div style={card()}>
                    <div style={title()}>Notes & Injuries</div>
                    <div style={{ color: colors.sub }}>No injuries logged. Add notes here in a future iteration.</div>
                </div>

                <div style={card()}>
                    <div style={title()}>Training Load</div>
                    <div style={{ color: colors.sub }}>Placeholder for acute/chronic load charts and recent sessions.</div>
                </div>
            </div>
        </div>
    )
}

function card() { return { background: colors.card, border: `1px solid ${colors.border}`, borderRadius: 12, padding: 12 } as React.CSSProperties }
function title() { return { fontWeight: 700, marginBottom: 8 } as React.CSSProperties }
function input() { return { padding: '8px 10px', border: `1px solid ${colors.border}`, borderRadius: 8, width: '100%' } as React.CSSProperties }
function btn() { return { background: '#3b82f6', color: 'white', border: 'none', borderRadius: 10, padding: '8px 12px', cursor: 'pointer' } as React.CSSProperties }

function Labeled({ label, children }: { label: string, children: React.ReactNode }) {
    return (
        <label style={{ display: 'grid', gap: 4 }}>
            <span style={{ fontSize: 12, color: colors.sub }}>{label}</span>
            {children}
        </label>
    )
}


