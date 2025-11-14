export const config = {
	apiBase: (typeof import.meta !== 'undefined' && (import.meta as any).env?.VITE_API_BASE) || 'http://localhost:4000/api'
}


