import { config } from '../config'

function withBase(path: string) {
	return `${config.apiBase}${path}`
}

export const apiClient = {
	get: (path: string, init?: RequestInit) => fetch(withBase(path), { ...init, method: 'GET' }),
	post: (path: string, body?: unknown, init?: RequestInit) => fetch(withBase(path), {
		...init,
		method: 'POST',
		headers: { 'Content-Type': 'application/json', ...(init?.headers || {}) },
		body: body !== undefined ? JSON.stringify(body) : undefined
	}),
}


