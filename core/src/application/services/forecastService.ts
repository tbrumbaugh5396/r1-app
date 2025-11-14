import { apiClient } from '../../infrastructure/http/apiClient'

export interface ForecastPoint { date: string; score: number; projected?: boolean }

async function get(athleteId: string, category?: 'overall' | 'mind' | 'body' | 'energy'): Promise<ForecastPoint[]> {
	const qs = category ? `?category=${encodeURIComponent(category)}` : ''
	const res = await apiClient.get(`/forecast/${athleteId}${qs}`)
	const data = await res.json()
	return data.points as ForecastPoint[]
}

export const forecastService = { get }


