import { useEffect, useMemo, useState } from 'react'
import { nutritionService, type FoodItem, type NutritionCategory } from '@r1/core'

const colors = {
	border: '#e2e8f0',
	card: '#ffffff',
	bg: '#f8fafc',
	text: '#0f172a',
	sub: '#64748b',
	green: '#16a34a',
	emerald: '#22c55e',
	amber: '#f59e0b'
}

export function NutritionPage({ athleteId = 'a1' }: { athleteId?: string }) {
	const [items, setItems] = useState<FoodItem[]>([])
	const [newName, setNewName] = useState('')
	const [newCat, setNewCat] = useState<NutritionCategory>('great')

	useEffect(() => {
		setItems(nutritionService.listFoods(athleteId))
	}, [athleteId])

	function add() {
		const name = newName.trim()
		if (!name) return
		setItems(nutritionService.addFood(athleteId, name, newCat))
		setNewName('')
	}

	function move(id: string, cat: NutritionCategory) {
		setItems(nutritionService.updateFoodCategory(athleteId, id, cat))
	}

	function remove(id: string) {
		setItems(nutritionService.removeFood(athleteId, id))
	}

	const byCat = useMemo(() => ({
		great: items.filter(i => i.category === 'great'),
		good: items.filter(i => i.category === 'good'),
		fun: items.filter(i => i.category === 'fun')
	}), [items])

	const suggestions = [
		{ name: 'Salmon', cat: 'great' as NutritionCategory },
		{ name: 'Spinach', cat: 'great' as NutritionCategory },
		{ name: 'Greek Yogurt', cat: 'good' as NutritionCategory },
		{ name: 'Brown Rice', cat: 'good' as NutritionCategory },
		{ name: 'Ice Cream', cat: 'fun' as NutritionCategory },
		{ name: 'Fries', cat: 'fun' as NutritionCategory }
	]

	return (
		<div>
			<h2>Nutrition</h2>
			<div style={{ background: colors.card, border: `1px solid ${colors.border}`, borderRadius: 12, padding: 12, marginBottom: 16 }}>
				<div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
					<input value={newName} onChange={e => setNewName(e.target.value)} placeholder="Add a food"
						style={{ padding: '8px 10px', border: `1px solid ${colors.border}`, borderRadius: 8, minWidth: 220 }} />
					<select value={newCat} onChange={e => setNewCat(e.target.value as NutritionCategory)}
						style={{ padding: '8px 10px', border: `1px solid ${colors.border}`, borderRadius: 8 }}>
						<option value="great">Great for you</option>
						<option value="good">Good for you</option>
						<option value="fun">Fun for you</option>
					</select>
					<button onClick={add} style={btn(colors.emerald)}>Add</button>
				</div>
				<div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10 }}>
					{suggestions.map(s => (
						<button key={s.name} onClick={() => setItems(nutritionService.addFood(athleteId, s.name, s.cat))} style={chip()}>{s.name}</button>
					))}
				</div>
			</div>

			<div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 12 }}>
				<CategoryCard title="Great for you" color={colors.green} items={byCat.great} onMove={move} onRemove={remove} />
				<CategoryCard title="Good for you" color={colors.emerald} items={byCat.good} onMove={move} onRemove={remove} />
				<CategoryCard title="Fun for you" color={colors.amber} items={byCat.fun} onMove={move} onRemove={remove} />
			</div>
		</div>
	)
}

function CategoryCard({ title, color, items, onMove, onRemove }: {
	title: string, color: string, items: FoodItem[], onMove: (id: string, cat: NutritionCategory) => void, onRemove: (id: string) => void
}) {
	return (
		<div style={{ background: colors.card, border: `1px solid ${colors.border}`, borderRadius: 12, padding: 12 }}>
			<div style={{ fontWeight: 700, marginBottom: 8 }}>{title}</div>
			<div style={{ display: 'grid', gap: 8 }}>
				{items.length === 0 && <div style={{ color: colors.sub }}>No items yet.</div>}
				{items.map(i => (
					<div key={i.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space_between', padding: '8px 10px', background: colors.bg, border: `1px solid ${colors.border}`, borderRadius: 10 }}>
						<div>{i.name}</div>
						<div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
							<select value={i.category} onChange={e => onMove(i.id, e.target.value as NutritionCategory)}
								style={{ padding: '6px 8px', border: `1px solid ${colors.border}`, borderRadius: 8 }}>
								<option value="great">Great</option>
								<option value="good">Good</option>
								<option value="fun">Fun</option>
							</select>
							<button onClick={() => onRemove(i.id)} title="Remove" style={iconBtn()}>✕</button>
						</div>
					</div>
				))}
			</div>
		</div>
	)
}

function btn(bg: string) {
	return { background: bg, color: 'white', border: 'none', borderRadius: 10, padding: '8px 12px', cursor: 'pointer' } as React.CSSProperties
}

function chip() {
	return { background: colors.bg, border: `1px solid ${colors.border}`, borderRadius: 999, padding: '6px 10px', cursor: 'pointer' } as React.CSSProperties
}

function iconBtn() {
	return { background: 'white', border: `1px solid ${colors.border}`, borderRadius: 8, padding: '6px 8px', cursor: 'pointer' } as React.CSSProperties
}


