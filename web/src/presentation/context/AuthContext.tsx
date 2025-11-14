/**
 * AuthContext
 * - Provides login/logout and current user to the presentation layer
 * - Delegates persistence to authService (token via platform storage)
 * Use `useAuth()` inside components to access { user, loading, login, logout }.
 */
import React, { createContext, useContext, useEffect, useState } from 'react'
import { authService } from '@r1/core'

interface User { id: string; role: 'athlete' | 'coach' | 'parent'; name: string; athleteId?: string; teamId?: string }

interface AuthState { user: User | null; loading: boolean }
interface AuthContextValue extends AuthState { login: (role: User['role']) => Promise<void>; logout: () => Promise<void> }

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
	const [state, setState] = useState<AuthState>({ user: null, loading: true })

	useEffect(() => {
		(async () => {
			const m = await authService.me()
			setState({ user: m?.user || null, loading: false })
		})()
	}, [])

	async function login(role: User['role']) {
		await authService.login(role)
		const m = await authService.me()
		setState({ user: m?.user || null, loading: false })
	}

	async function logout() {
		await authService.logout()
		setState({ user: null, loading: false })
	}

	return (
		<AuthContext.Provider value={{ ...state, login, logout }}>
			{children}
		</AuthContext.Provider>
	)
}

export function useAuth() {
	const ctx = useContext(AuthContext)
	if (!ctx) throw new Error('useAuth must be used within AuthProvider')
	return ctx
}


