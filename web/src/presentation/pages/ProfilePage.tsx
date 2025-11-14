import { useEffect, useRef, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { profileService, type ProfileData, fileToDataUrl } from '@r1/core'

const colors = { border: '#e2e8f0', card: '#ffffff', sub: '#64748b', text: '#0f172a' }

export function ProfilePage() {
    const { user } = useAuth()
    const athleteId = user?.athleteId || user?.id || 'a1'
    const [data, setData] = useState<ProfileData>({ username: '', email: '' })
    const fileRef = useRef<HTMLInputElement | null>(null)
    const presets = [
        '/profile-presets/r1-front.png',
        '/profile-presets/r1-illustration.png',
        '/profile-presets/hp-leads.png',
        '/profile-presets/rc-logos.png',
        '/profile-presets/rc-logos-1.png',
        '/profile-presets/rc-logos-2.png',
        '/profile-presets/rc-logos-3.png',
        '/profile-presets/rc-logos-4.png'
    ]
    const mascots = [
        '/r1-logo-transparent.png'
    ]

    useEffect(() => {
        profileService.getProfile(athleteId).then(setData)
    }, [athleteId])

    async function onPickFile(e: React.ChangeEvent<HTMLInputElement>) {
        const f = e.target.files?.[0]
        if (!f) return
        const url = await fileToDataUrl(f)
        setData(d => ({ ...d, photoDataUrl: url }))
    }

    async function onSave() {
        const saved = await profileService.saveProfile(athleteId, data)
        setData(saved)
    }

    return (
        <div style={{ maxWidth: 900, margin: '0 auto', padding: 12, boxSizing: 'border-box' }}>
            <h2 style={{ textAlign: 'center', marginBottom: 12 }}>Profile</h2>
            <div style={{ background: colors.card, border: `1px solid ${colors.border}`, borderRadius: 12, padding: 16, display: 'grid', gap: 16, maxWidth: 640, margin: '0 auto' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                    <div style={{ width: 96, height: 96, borderRadius: '50%', overflow: 'hidden', background: '#f1f5f9', border: `1px solid ${colors.border}`, display: 'grid', placeItems: 'center' }}>
                        {data.photoDataUrl ? (
                            <img src={data.photoDataUrl} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        ) : (
                            <span style={{ color: colors.sub }}>No Photo</span>
                        )}
                    </div>
                    <div>
                        <input ref={fileRef} type="file" accept="image/*" onChange={onPickFile} style={{ display: 'none' }} />
                        <button onClick={() => fileRef.current?.click()} style={btn('#3b82f6')}>Upload Photo</button>
                    </div>
                </div>

                <div>
                    <div style={{ fontWeight: 700, marginBottom: 8 }}>Or choose a preset</div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(90px, 1fr))', gap: 10 }}>
                        {presets.map(src => (
                            <button key={src} onClick={() => setData(d => ({ ...d, photoDataUrl: src }))} style={{
                                padding: 0,
                                border: data.photoDataUrl === src ? '2px solid #22c55e' : `1px solid ${colors.border}`,
                                borderRadius: 10,
                                background: 'white',
                                overflow: 'hidden',
                                cursor: 'pointer',
                                height: 90,
                                display: 'grid', placeItems: 'center'
                            }}>
                                <img src={src} alt="preset" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            </button>
                        ))}
                    </div>
                </div>

                <div>
                    <div style={{ fontWeight: 700, margin: '8px 0' }}>Mascot</div>
                    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                        {mascots.map(src => (
                            <button key={src} onClick={() => setData(d => ({ ...d, mascotUrl: src }))} style={{
                                width: 80, height: 80,
                                borderRadius: '50%',
                                overflow: 'hidden',
                                border: data.mascotUrl === src ? '2px solid #22c55e' : `1px solid ${colors.border}`,
                                background: 'white',
                                padding: 0,
                                display: 'grid', placeItems: 'center',
                                cursor: 'pointer'
                            }}>
                                <img src={src} alt="mascot" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            </button>
                        ))}
                    </div>
                </div>

                <Labeled label="Username">
                    <input value={data.username} onChange={e => setData({ ...data, username: e.target.value })} style={input()} placeholder="Your username" />
                </Labeled>
                <Labeled label="Email">
                    <input type="email" value={data.email} onChange={e => setData({ ...data, email: e.target.value })} style={input()} placeholder="you@example.com" />
                </Labeled>

                <div>
                    <button onClick={onSave} style={btn('#22c55e')}>Save</button>
                </div>
            </div>
        </div>
    )
}

function Labeled({ label, children }: { label: string, children: React.ReactNode }) {
    return (
        <label style={{ display: 'grid', gap: 6 }}>
            <span style={{ fontSize: 12, color: colors.sub }}>{label}</span>
            {children}
        </label>
    )
}

function input() { return { padding: '10px 12px', border: `1px solid ${colors.border}`, borderRadius: 8, width: '100%', maxWidth: '100%', boxSizing: 'border-box', display: 'block' } as React.CSSProperties }
function btn(bg: string) { return { background: bg, color: 'white', border: 'none', borderRadius: 10, padding: '10px 14px', cursor: 'pointer', fontWeight: 600 } as React.CSSProperties }


