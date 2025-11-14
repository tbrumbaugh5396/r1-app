import { apiClient } from '../../infrastructure/http/apiClient'

export interface Message { id: string; from: string; to: string; text: string; timestamp: string }

async function list(athleteId?: string): Promise<Message[]> {
	const qs = athleteId ? `?athleteId=${encodeURIComponent(athleteId)}` : ''
	const res = await apiClient.get(`/messages${qs}`)
	return res.json()
}

async function send(from: string, to: string, text: string): Promise<Message> {
	const res = await apiClient.post('/messages', { from, to, text })
	return res.json()
}

export const messagingService = { list, send }


