import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { apiClient, profileService, type ProfileData } from '@r1/core'

interface Team { id: string; name: string }
interface Athlete { id: string; name: string; scores: { overall: number; mind: number; body: number; energy: number } }

export function CoachOverviewPage() {
    const [teams, setTeams] = useState<Team[]>([])
    const [teamId, setTeamId] = useState<string>('t1')
    const [athletes, setAthletes] = useState<Athlete[]>([])
    const [profiles, setProfiles] = useState<Record<string, ProfileData>>({})
    const [menuOpen, setMenuOpen] = useState(false)
    const menuWrapRef = useRef<HTMLDivElement | null>(null)

    useEffect(() => {
        apiClient.get('/teams').then(res => res.json()).then(setTeams)
    }, [])

    useEffect(() => {
        if (!teamId) return
        apiClient.get(`/teams/${teamId}/athletes`).then(res => res.json()).then(setAthletes)
    }, [teamId])

    useEffect(() => {
        const onDocClick = (e: MouseEvent) => {
            if (!menuWrapRef.current) return
            if (!menuWrapRef.current.contains(e.target as Node)) setMenuOpen(false)
        }
        document.addEventListener('click', onDocClick)
        return () => document.removeEventListener('click', onDocClick)
    }, [])
    useEffect(() => {
        (async () => {
            const map: Record<string, ProfileData> = {}
            await Promise.all(athletes.map(async a => {
                try { map[a.id] = await profileService.getProfile(a.id) } catch {}
            }))
            setProfiles(map)
        })()
    }, [athletes])

    // Responsive column templates sized to viewport
    const firstColTemplate = 'minmax(28vw, 2fr)'
    const metricColTemplate = 'minmax(18vw, 1fr)'
    // helper to read overrides from localStorage
    function overriddenScore(id: string, cat: 'mind' | 'body' | 'energy' | 'overall', base: number): number {
        try {
            if (cat === 'mind') {
                const v = localStorage.getItem(`r1-mind-score-${id}`)
                if (v) return Math.max(0, Math.min(100, Number(v)))
            } else if (cat === 'body') {
                const v = localStorage.getItem(`r1-body-score-${id}`)
                if (v) return Math.max(0, Math.min(100, Number(v)))
            } else if (cat === 'energy') {
                const v = localStorage.getItem(`r1-energy-score-${id}`)
                if (v) return Math.max(0, Math.min(100, Number(v)))
            } else {
                const m = overriddenScore(id, 'mind', base)
                const b = overriddenScore(id, 'body', base)
                const e = overriddenScore(id, 'energy', base)
                return Math.round((m + b + e) / 3)
            }
        } catch {}
        return base
    }
    const [tick, setTick] = useState(0)
    useEffect(() => {
        const onStorage = (ev: StorageEvent) => {
            if (!ev.key) return
            if (ev.key.includes('r1-mind-score-') || ev.key.includes('r1-body-score-') || ev.key.includes('r1-energy-score-')) {
                setTick(t => t + 1)
            }
        }
        const onFocus = () => setTick(t => t + 1)
        window.addEventListener('storage', onStorage)
        window.addEventListener('focus', onFocus)
        return () => {
            window.removeEventListener('storage', onStorage)
            window.removeEventListener('focus', onFocus)
        }
    }, [])
    return (
        <div style={{ position: 'relative', overflow: 'visible' }}>
            <div style={{ width: 'calc(100% + 32px)', margin: '0 -16px', padding: '8px 0', boxSizing: 'border-box' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', position: 'relative', zIndex: 3, overflow: 'visible' }}>
                <h2 style={{ margin: 0 }}>Roster Dashboard</h2>
                <div ref={menuWrapRef} style={{ display: 'flex', gap: 8, alignItems: 'center', position: 'relative', zIndex: 2000, overflow: 'visible' }}>
                    <label>Team:</label>
                    <button
                        onClick={() => setMenuOpen(o => !o)}
                        style={{
                            border: '1px solid #e2e8f0',
                            background: 'white',
                            borderRadius: 8,
                            padding: '6px 10px',
                            cursor: 'pointer',
                            minWidth: 140,
                            textAlign: 'left'
                        }}
                        aria-haspopup="listbox"
                        aria-expanded={menuOpen}
                    >
                        {teams.find(t => t.id === teamId)?.name || 'Select team'}
                    </button>
                    {menuOpen && (
                        <div role="listbox" style={{
                            position: 'absolute',
                            top: 'calc(100% + 6px)',
                            left: 0,
                            width: 'min(80vw, 240px)',
                            background: 'white',
                            border: '1px solid #e2e8f0',
                            borderRadius: 8,
                            boxShadow: '0 8px 20px rgba(0,0,0,0.12)',
                            zIndex: 2100,
                            overflow: 'hidden'
                        }}>
                            {teams.map(t => (
                                <button
                                    key={t.id}
                                    onClick={() => { setTeamId(t.id); setMenuOpen(false) }}
                                    style={{
                                        display: 'block',
                                        width: '100%',
                                        padding: '8px 10px',
                                        textAlign: 'left',
                                        background: t.id === teamId ? '#f1f5f9' : 'white',
                                        border: 'none',
                                        cursor: 'pointer'
                                    }}
                                >
                                    {t.name}
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Column headers */}
            <div style={{ marginTop: 8, display: 'grid', gridTemplateColumns: `${firstColTemplate} ${metricColTemplate} ${metricColTemplate} ${metricColTemplate}`, alignItems: 'center', gap: 8, position: 'relative', zIndex: 2 }}>
                <div />
                <div style={colHeader()}>MIND</div>
                <div style={colHeader()}>BODY</div>
                <div style={colHeader()}>ENERGY</div>
            </div>

            {/* Roster rows */}
            <div style={{ marginTop: 8, display: 'grid', gap: 10, position: 'relative', zIndex: 1, overflow: 'visible' }}>
                {athletes.map((a, idx) => {
                    const mScore = overriddenScore(a.id, 'mind', a.scores.mind)
                    const bScore = overriddenScore(a.id, 'body', a.scores.body)
                    const eScore = overriddenScore(a.id, 'energy', a.scores.energy)
                    const oScore = overriddenScore(a.id, 'overall', a.scores.overall)
                    const mind = statusFor(mScore)
                    const body = statusFor(bScore)
                    const energy = statusFor(eScore)
                    const overall = statusFor(oScore)
                    const rowBg = rowBackground(overall.label)
                    return (
                        <div key={a.id} style={{ background: rowBg, borderRadius: 18, padding: '6px 8px', display: 'grid', gridTemplateColumns: `${firstColTemplate} ${metricColTemplate} ${metricColTemplate} ${metricColTemplate}`, alignItems: 'center', gap: 8 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                <div style={{ width: 40, height: 40, borderRadius: '50%', overflow: 'hidden', background: '#f1f5f9', border: '1px solid #e2e8f0', flex: '0 0 40px' }}>
                                    <img src={profiles[a.id]?.photoDataUrl || '/profile-presets/r1-front.png'} alt={a.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                </div>
                                <Link to={`/athlete/${a.id}`} style={{ fontWeight: 700, color: '#0f172a', textDecoration: 'none', whiteSpace: 'normal', wordBreak: 'break-word' }}>{a.name}</Link>
                            </div>
                            <div style={{ display: 'grid', placeItems: 'center' }}>
                                <Badge label={mind.label} color={mind.color} />
                            </div>
                            <div style={{ display: 'grid', placeItems: 'center' }}>
                                <Badge label={body.label} color={body.color} />
                            </div>
                            <div style={{ display: 'grid', placeItems: 'center' }}>
                                <Badge label={energy.label} color={energy.color} />
                            </div>
                        </div>
                    )
                })}
            </div>
            </div>
        </div>
    )
}

function Th({ children }: { children: React.ReactNode }) {
    return <th style={{ textAlign: 'left', borderBottom: '1px solid #e2e8f0', padding: '8px' }}>{children}</th>
}
function Td({ children }: { children: React.ReactNode }) {
    return <td style={{ borderBottom: '1px solid #f1f5f9', padding: '8px' }}>{children}</td>
}


function colHeader() {
    return {
        background: 'rgba(0,0,0,0.08)',
        borderRadius: 999,
        padding: 'clamp(6px, 1.2vmin, 10px) clamp(10px, 2vmin, 14px)',
        textAlign: 'center',
        fontWeight: 900,
        letterSpacing: 1.2,
        fontSize: 'clamp(12px, 2.6vmin, 14px)'
    } as React.CSSProperties
}

function statusFor(score: number): { label: 'REBUILD' | 'GROW' | 'FLOW', color: string } {
    if (score >= 85) return { label: 'FLOW', color: '#60a5fa' }
    if (score >= 70) return { label: 'GROW', color: '#22c55e' }
    return { label: 'REBUILD', color: '#f59e0b' }
}

function rowBackground(label: 'REBUILD' | 'GROW' | 'FLOW'): string {
    if (label === 'REBUILD') {
        // brown/orange band
        return 'linear-gradient(180deg, #c97a2a55, #c97a2a33)'
    }
    if (label === 'GROW') {
        // green band
        return 'linear-gradient(180deg, #9fd39f55, #9fd39f33)'
    }
    // FLOW blue band
    return 'linear-gradient(180deg, #9bd8d455, #9bd8d433)'
}

function Badge({ label, color }: { label: string, color: string }) {
    return (
        <div style={{
            width: 'clamp(44px, 6vw, 56px)', height: 'clamp(44px, 6vw, 56px)', borderRadius: 999,
            background: '#ffffff',
            border: `3px solid ${color}`,
            display: 'grid', placeItems: 'center',
            fontSize: 'clamp(10px, 2.4vmin, 12px)', fontWeight: 900, color: '#0f172a'
        }}>
            {label}
        </div>
    )
}

