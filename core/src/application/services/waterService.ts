import { apiClient } from '../../infrastructure/http/apiClient'

export interface WaterLog { id: string; amountMl: number; timestamp: string }
export interface WaterToday { goalMl: number; consumedMl: number; progress: number; logs?: WaterLog[] }

async function getToday(athleteId: string): Promise<WaterToday> {
	const res = await apiClient.get(`/water/${athleteId}`)
	return res.json()
}

async function log(athleteId: string, amountMl: number) {
	const res = await apiClient.post(`/water/${athleteId}/log`, { amountMl })
	return res.json()
}

async function setGoal(athleteId: string, goalMl: number) {
	const res = await apiClient.post(`/athletes/${athleteId}/water-goal`, { goalMl })
	return res.json()
}

async function getGoal(athleteId: string): Promise<{ athleteId: string; goalMl: number }> {
	const res = await apiClient.get(`/athletes/${athleteId}/water-goal`)
	return res.json()
}

export const waterService = { getToday, log, setGoal, getGoal }


