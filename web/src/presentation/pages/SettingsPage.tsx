import { useState } from 'react'
import { useAuth } from '../context/AuthContext'

export function SettingsPage() {
    const { user } = useAuth()
    const [notifications, setNotifications] = useState(true)
    const [theme, setTheme] = useState<'light' | 'dark'>('light')

    return (
        <div>
            <h2>Profile Settings</h2>
            {!user ? (
                <div>Please login to view settings.</div>
            ) : (
                <div style={{ display: 'grid', gap: 16, maxWidth: 600 }}>
                    <div style={row()}>
                        <label>Name</label>
                        <div>{user.name}</div>
                    </div>
                    <div style={row()}>
                        <label>Role</label>
                        <div>{user.role}</div>
                    </div>
                    <div style={row()}>
                        <label>Notifications</label>
                        <input type="checkbox" checked={notifications} onChange={e => setNotifications(e.target.checked)} />
                    </div>
                    <div style={row()}>
                        <label>Theme</label>
                        <select value={theme} onChange={e => setTheme(e.target.value as any)}>
                            <option value="light">Light</option>
                            <option value="dark">Dark</option>
                        </select>
                    </div>
                </div>
            )}
        </div>
    )
}

function row() {
    return { display: 'grid', gridTemplateColumns: '160px 1fr', alignItems: 'center', gap: 12 } as React.CSSProperties
}
