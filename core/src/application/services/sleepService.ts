import { storage } from '../../infrastructure/ports/storage'
export type SleepQuality = 'Poor' | 'OK' | 'Good' | 'Great'

export interface SleepLog {
	id: string
	date: string // YYYY-MM-DD (start date)
	start: string // HH:MM (24h)
	end: string // HH:MM (24h)
	durationMin: number
	quality?: SleepQuality
	notes?: string
	createdAt: string
}

const STORAGE_KEY_PREFIX = 'r1-sleep-'

function storageKey(athleteId: string) {
	return `${STORAGE_KEY_PREFIX}${athleteId}`
}

function read(athleteId: string): SleepLog[] {
	try {
		const raw = storage.getItem(storageKey(athleteId)) as string | null
		const items = raw ? JSON.parse(raw) as SleepLog[] : []
		return items.sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start))
	} catch {
		return []
	}
}

function write(athleteId: string, logs: SleepLog[]) {
	storage.setItem(storageKey(athleteId), JSON.stringify(logs))
}

export function listSleep(athleteId: string): SleepLog[] {
	return read(athleteId)
}

export function addSleep(athleteId: string, data: { date: string; start: string; end: string; quality?: SleepQuality; notes?: string }): SleepLog[] {
	const durationMin = calculateDurationMinutes(data.date, data.start, data.end)
	const newItem: SleepLog = {
		id: crypto.randomUUID(),
		date: data.date,
		start: data.start,
		end: data.end,
		durationMin,
		quality: data.quality,
		notes: data.notes,
		createdAt: new Date().toISOString()
	}
	const next = [...read(athleteId), newItem]
	write(athleteId, next)
	return next
}

export function removeSleep(athleteId: string, id: string): SleepLog[] {
	const next = read(athleteId).filter(l => l.id !== id)
	write(athleteId, next)
	return next
}

export function calculateDurationMinutes(date: string, start: string, end: string): number {
	// Interpret start as date at start time, end possibly on next day if earlier than start time
	const [sh, sm] = start.split(':').map(Number)
	const [eh, em] = end.split(':').map(Number)
	const startDt = new Date(`${date}T${pad2(sh)}:${pad2(sm)}:00`)
	let endDt = new Date(`${date}T${pad2(eh)}:${pad2(em)}:00`)
	if (endDt <= startDt) {
		endDt = new Date(endDt.getTime() + 24 * 60 * 60 * 1000)
	}
	const diffMs = endDt.getTime() - startDt.getTime()
	return Math.max(0, Math.round(diffMs / 60000))
}

function pad2(n: number) { return n < 10 ? `0${n}` : String(n) }

export const sleepService = { listSleep, addSleep, removeSleep, calculateDurationMinutes }


