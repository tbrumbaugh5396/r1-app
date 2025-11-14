import { apiClient } from '../../infrastructure/http/apiClient'
import { storage } from '../../infrastructure/ports/storage'

const TOKEN_KEY = 'r1_token'

function setToken(token?: string) {
	if (token) storage.setItem(TOKEN_KEY, token)
	else storage.removeItem(TOKEN_KEY)
}

function getToken() { return storage.getItem(TOKEN_KEY) || '' }

async function login(role: 'athlete' | 'coach' | 'parent') {
	const res = await apiClient.post('/auth/login', { role })
	const data = await res.json()
	if (data?.token) setToken(data.token)
	return data
}

async function me() {
	const token = getToken()
	if (!token) return null
	const res = await apiClient.get('/auth/me', { headers: { Authorization: `Bearer ${token}` } })
	if (res.status !== 200) return null
	return res.json()
}

async function logout() {
	setToken('')
	return { ok: true }
}

export const authService = { login, me, logout, getToken }


