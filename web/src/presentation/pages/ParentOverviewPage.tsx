import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { athleteService, type Athlete, profileService, type ProfileData } from '@r1/core'

export function ParentOverviewPage() {
    const navigate = useNavigate()
    const [children, setChildren] = useState<Athlete[]>([])
    const [profiles, setProfiles] = useState<Record<string, ProfileData>>({})
    const [addOpen, setAddOpen] = useState(false)
    const [newName, setNewName] = useState('')
    const [newAge, setNewAge] = useState<number | ''>('')

    useEffect(() => {
        athleteService.list().then(remote => {
            const local = loadLocalAdds()
            setChildren([...local, ...remote])
        })
    }, [])

    useEffect(() => {
        (async () => {
            const map: Record<string, ProfileData> = {}
            await Promise.all(children.map(async c => {
                try { map[c.id] = await profileService.getProfile(c.id) } catch {}
            }))
            setProfiles(map)
        })()
    }, [children])

    function loadLocalAdds(): Athlete[] {
        try {
            const raw = localStorage.getItem('r1-parent-added-athletes')
            if (!raw) return []
            const arr = JSON.parse(raw) as Athlete[]
            return Array.isArray(arr) ? arr : []
        } catch { return [] }
    }
    function saveLocalAdds(list: Athlete[]) {
        localStorage.setItem('r1-parent-added-athletes', JSON.stringify(list))
    }
    function onAddAthlete() {
        if (!newName.trim()) return
        const id = crypto.randomUUID()
        const a: Athlete = {
            id,
            name: newName.trim(),
            scores: { overall: 0, mind: 0, body: 0, energy: 0 }
        }
        const local = [a, ...loadLocalAdds()]
        saveLocalAdds(local)
        setChildren(prev => [a, ...prev])
        setNewName('')
        setNewAge('')
        setAddOpen(false)
    }

    return (
        <div>
            <h2>Parent</h2>
            <section style={{ marginBottom: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                    <div style={{ fontWeight: 800, fontSize: 'clamp(20px, 5.8vw, 32px)', color: '#b5fdf6' }}>My Athletes</div>
                </div>
                <div style={{ display: 'flex', gap: 10, overflowX: 'auto', paddingBottom: 6 }}>
                    {children.map(c => (
                        <button key={c.id} onClick={() => navigate(`/athlete/${c.id}`)} style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'white', border: '1px solid #e2e8f0', borderRadius: 999, padding: '6px 10px', cursor: 'pointer' }}>
                            <span style={{ width: 28, height: 28, borderRadius: '50%', overflow: 'hidden', background: '#f1f5f9', display: 'inline-block' }}>
                                <img src={profiles[c.id]?.photoDataUrl || '/profile-presets/r1-front.png'} alt={c.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            </span>
                            <span>{c.name}</span>
                        </button>
                    ))}
                </div>
            </section>

            <section style={{ marginTop: 12 }}>
                <div style={{ display: 'grid', gap: 14 }}>
                    {children.map(c => (
                        <div key={c.id} style={{ borderRadius: 16, overflow: 'hidden', boxShadow: '0 10px 30px rgba(0,0,0,0.18)', background: 'linear-gradient(180deg, #0b524c 0%, #1aa59a 100%)', color: 'white' }}>
                            {/* Header bar */}
                            <div style={{ background: 'rgba(0,0,0,0.35)', padding: 12, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                <div style={{ fontWeight: 900, fontSize: 'clamp(16px,4.4vw,20px)' }}>{c.name}</div>
                                <button onClick={() => navigate(`/athlete/${c.id}`)} title="Edit" style={{ border: '1px solid rgba(255,255,255,0.4)', background: 'transparent', color: 'white', borderRadius: 10, padding: '6px 10px', cursor: 'pointer' }}>✎</button>
                            </div>
                            {/* Body copy */}
                            <div style={{ padding: 12, background: 'linear-gradient(180deg, rgba(255,255,255,0.12), rgba(255,255,255,0.06))' }}>
                                <div style={{ opacity: 0.95, marginBottom: 6, fontSize: 'clamp(13px,3.4vw,15px)' }}>
                                    {c.scores.overall + c.scores.mind + c.scores.body + c.scores.energy === 0 ? 'No progress yet' : `Progress: Overall ${c.scores.overall} — Mind ${c.scores.mind}, Body ${c.scores.body}, Energy ${c.scores.energy}`}
                                </div>
                                <div style={{ opacity: 0.95, display: 'flex', gap: 8, alignItems: 'baseline', marginBottom: 6 }}>
                                    <span style={{ fontWeight: 900, letterSpacing: 0.4 }}>COACH</span>
                                    <span>No coaches added</span>
                                </div>
                                {/* Bottom row actions */}
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
                                    <button style={{
                                        background: 'rgba(0,0,0,0.25)',
                                        color: 'white',
                                        padding: '10px 12px',
                                        border: '1px solid rgba(255,255,255,0.2)',
                                        borderRight: 'none',
                                        borderBottomLeftRadius: 12,
                                        cursor: 'pointer',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10
                                    }}>
                                        <span>👤➕</span>
                                        <span style={{ fontWeight: 700 }}>ADD COACH</span>
                                    </button>
                                    <button style={{
                                        background: 'rgba(0,0,0,0.25)',
                                        color: 'white',
                                        padding: '10px 12px',
                                        border: '1px solid rgba(255,255,255,0.2)',
                                        borderBottomRightRadius: 12,
                                        cursor: 'pointer',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10
                                    }}>
                                        <span>🔗</span>
                                        <span style={{ fontWeight: 700 }}>{true ? 'LINK ACCOUNTS' : 'ACCOUNT LINKED'}</span>
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </section>
            <section style={{ marginTop: 16 }}>
                <div style={{ display: 'grid', placeItems: 'center' }}>
                    <button
                        onClick={() => setAddOpen(true)}
                        style={{
                            border: 'none',
                            background: '#fbb328',
                            color: '#111827',
                            borderRadius: 999,
                            padding: '14px 18px',
                            cursor: 'pointer',
                            fontWeight: 800,
                            minWidth: 240
                        }}
                    >
                        ADD AN ATHLETE
                    </button>
                </div>
            </section>
            {addOpen && (
                <div style={backdrop()} onClick={() => setAddOpen(false)}>
                    <div style={modal()} onClick={e => e.stopPropagation()}>
                        <div style={{ fontWeight: 800, fontSize: 18, color: '#0f172a' }}>Add Athlete</div>
                        <label style={{ display: 'grid', gap: 6 }}>
                            <span style={{ fontSize: 12, color: '#64748b' }}>Name</span>
                            <input value={newName} onChange={e => setNewName(e.target.value)} placeholder="Athlete name" style={{ border: '1px solid #e2e8f0', borderRadius: 8, padding: '8px 10px' }} />
                        </label>
                        <label style={{ display: 'grid', gap: 6 }}>
                            <span style={{ fontSize: 12, color: '#64748b' }}>Age</span>
                            <input type="number" min={1} max={100} value={newAge} onChange={e => setNewAge(Number(e.target.value || 0) || '')} placeholder="Age" style={{ border: '1px solid #e2e8f0', borderRadius: 8, padding: '8px 10px' }} />
                        </label>
                        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 4 }}>
                            <button onClick={() => setAddOpen(false)} style={{ border: '1px solid #e2e8f0', background: 'white', borderRadius: 8, padding: '8px 12px', cursor: 'pointer' }}>Cancel</button>
                            <button onClick={onAddAthlete} disabled={!newName} style={{ background: '#22c55e', color: 'white', border: 'none', borderRadius: 8, padding: '8px 12px', cursor: newName ? 'pointer' : 'not-allowed' }}>Add</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

function backdrop() {
    return {
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.6)',
        display: 'grid',
        placeItems: 'center',
        zIndex: 1000
    } as React.CSSProperties
}
function modal() {
    return {
        background: 'white',
        borderRadius: 12,
        padding: 16,
        width: 'min(92vw, 520px)',
        display: 'grid',
        gap: 10
    } as React.CSSProperties
}


