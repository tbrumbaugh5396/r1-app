export type NutritionCategory = 'great' | 'good' | 'fun'

export interface FoodItem {
	id: string
	name: string
	category: NutritionCategory
	createdAt: string
}

const STORAGE_KEY_PREFIX = 'r1-nutrition-'
import { storage } from '../../infrastructure/ports/storage'

function storageKey(athleteId: string) {
	return `${STORAGE_KEY_PREFIX}${athleteId}`
}

function read(athleteId: string): FoodItem[] {
	try {
		const raw = storage.getItem(storageKey(athleteId)) as string | null
		return raw ? JSON.parse(raw) as FoodItem[] : []
	} catch {
		return []
	}
}

function write(athleteId: string, items: FoodItem[]) {
	storage.setItem(storageKey(athleteId), JSON.stringify(items))
}

export function listFoods(athleteId: string): FoodItem[] {
	return read(athleteId)
}

export function addFood(athleteId: string, name: string, category: NutritionCategory): FoodItem[] {
	const items = read(athleteId)
	const newItem: FoodItem = { id: crypto.randomUUID(), name: name.trim(), category, createdAt: new Date().toISOString() }
	const next = [newItem, ...items]
	write(athleteId, next)
	return next
}

export function updateFoodCategory(athleteId: string, id: string, category: NutritionCategory): FoodItem[] {
	const items = read(athleteId).map(i => i.id === id ? { ...i, category } : i)
	write(athleteId, items)
	return items
}

export function removeFood(athleteId: string, id: string): FoodItem[] {
	const items = read(athleteId).filter(i => i.id !== id)
	write(athleteId, items)
	return items
}

export const nutritionService = { listFoods, addFood, updateFoodCategory, removeFood }


