import React, { useEffect, useState } from 'react'
import { SafeAreaView, View, Text, Button, StyleSheet, ScrollView } from 'react-native'
import { waterService, type WaterToday, setStorage } from '@r1/core'
// If available in your native project, install: @react-native-async-storage/async-storage
// and uncomment the next line:
// import AsyncStorage from '@react-native-async-storage/async-storage'

// Default to an in-memory store; if AsyncStorage is present, use it.
try {
	// @ts-ignore
	if (typeof AsyncStorage !== 'undefined') {
		// @ts-ignore
		setStorage({
			getItem: (k) => AsyncStorage.getItem(k),
			setItem: (k, v) => AsyncStorage.setItem(k, v),
			removeItem: (k) => AsyncStorage.removeItem(k),
		})
	}
} catch {}

export default function App() {
	const [data, setData] = useState<WaterToday | null>(null)
	const athleteId = 'a1'

	async function refresh() {
		try {
			const s = await waterService.getToday(athleteId)
			setData(s)
		} catch (e) {
			setData({ goalMl: 2000, consumedMl: 0, progress: 0 })
		}
	}

	useEffect(() => { refresh() }, [])

	return (
		<SafeAreaView style={styles.container}>
			<ScrollView contentContainerStyle={styles.content}>
				<Text style={styles.title}>R1 Native — Water</Text>
				<Text style={styles.text}>Today: {data?.consumedMl ?? 0} / {data?.goalMl ?? 2000} ml</Text>
				<View style={styles.row}>
					<Button title="+100 ml" onPress={async () => { await waterService.log(athleteId, 100); refresh() }} />
					<Button title="+250 ml" onPress={async () => { await waterService.log(athleteId, 250); refresh() }} />
					<Button title="+500 ml" onPress={async () => { await waterService.log(athleteId, 500); refresh() }} />
				</View>
				<View style={styles.row}>
					<Button title="Set goal 2000" onPress={async () => { await waterService.setGoal(athleteId, 2000); refresh() }} />
					<Button title="Refresh" onPress={refresh} />
				</View>
			</ScrollView>
		</SafeAreaView>
	)
}

const styles = StyleSheet.create({
	container: { flex: 1, backgroundColor: '#f8fafc' },
	content: { padding: 16 },
	title: { fontSize: 22, fontWeight: '700', marginBottom: 12 },
	text: { fontSize: 16, marginBottom: 12 },
	row: { flexDirection: 'row', gap: 12, marginBottom: 12 }
})


