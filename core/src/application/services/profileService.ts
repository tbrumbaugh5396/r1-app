import { storage } from '../../infrastructure/ports/storage'
export interface ProfileData {
	username: string
	email: string
	photoDataUrl?: string
	mascotUrl?: string
}

const KEY_PREFIX = 'r1-profile-'

function key(athleteId: string) { return `${KEY_PREFIX}${athleteId}` }

import { apiClient } from '../../infrastructure/http/apiClient'

export async function getProfile(athleteId: string): Promise<ProfileData> {
	try {
		const res = await apiClient.get(`/profiles/${athleteId}`)
		if (res.ok) return await res.json()
	} catch {}
	// fallback to local if offline
	try {
		const raw = storage.getItem(key(athleteId)) as string | null
		if (raw) return JSON.parse(raw) as ProfileData
	} catch {}
	return { username: '', email: '' }
}

export async function saveProfile(athleteId: string, data: ProfileData): Promise<ProfileData> {
	try {
		const res = await apiClient.post(`/profiles/${athleteId}`, data)
		if (res.ok) {
			const saved = await res.json()
			storage.setItem(key(athleteId), JSON.stringify(saved))
			return saved
		}
	} catch {}
	storage.setItem(key(athleteId), JSON.stringify(data))
	return data
}

export async function fileToDataUrl(file: File): Promise<string> {
	return new Promise((resolve, reject) => {
		const reader = new FileReader()
		reader.onload = () => resolve(reader.result as string)
		reader.onerror = reject
		reader.readAsDataURL(file)
	})
}

export const profileService = { getProfile, saveProfile, fileToDataUrl }


