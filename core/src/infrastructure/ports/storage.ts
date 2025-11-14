export interface KeyValueStore {
	getItem(key: string): string | null | Promise<string | null>
	setItem(key: string, value: string): void | Promise<void>
	removeItem(key: string): void | Promise<void>
}

class InMemoryStore implements KeyValueStore {
	private map = new Map<string, string>()
	getItem(key: string): string | null { return this.map.has(key) ? this.map.get(key)! : null }
	setItem(key: string, value: string): void { this.map.set(key, value) }
	removeItem(key: string): void { this.map.delete(key) }
}

let currentStore: KeyValueStore = new InMemoryStore()

export function setStorage(store: KeyValueStore) {
	currentStore = store
}

export const storage: KeyValueStore = {
	getItem: (k) => currentStore.getItem(k),
	setItem: (k, v) => currentStore.setItem(k, v),
	removeItem: (k) => currentStore.removeItem(k),
}


