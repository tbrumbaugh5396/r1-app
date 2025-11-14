import { apiClient } from '../../infrastructure/http/apiClient'

export interface Athlete { id: string; name: string; teamId?: string; scores: { overall: number; mind: number; body: number; energy: number } }

async function list(): Promise<Athlete[]> {
	const res = await apiClient.get('/athletes')
	return res.json()
}

async function listByTeam(teamId: string): Promise<Athlete[]> {
	const res = await apiClient.get(`/teams/${teamId}/athletes`)
	return res.json()
}

async function get(id: string): Promise<Athlete> {
	const res = await apiClient.get(`/athletes/${id}`)
	return res.json()
}

export const athleteService = { list, listByTeam, get }


