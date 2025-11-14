import React from 'react'

export interface PieSlice {
	label: string
	value: number
	color: string
}

export function Pie({ slices, size = 160 }: { slices: PieSlice[], size?: number }) {
	const total = Math.max(0.0001, slices.reduce((s, x) => s + Math.max(0, x.value), 0))
	const r = size / 2
	let currentAngle = -Math.PI / 2

	function arcPath(cx: number, cy: number, radius: number, start: number, end: number) {
		const x1 = cx + radius * Math.cos(start)
		const y1 = cy + radius * Math.sin(start)
		const x2 = cx + radius * Math.cos(end)
		const y2 = cy + radius * Math.sin(end)
		const largeArc = end - start > Math.PI ? 1 : 0
		return `M ${cx} ${cy} L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2} Z`
	}

	return (
		<svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
			{total === 0 && (
				<circle cx={r} cy={r} r={r} fill="#f1f5f9" />
			)}
			{total > 0 && slices.map((s, i) => {
				const angle = (Math.max(0, s.value) / total) * Math.PI * 2
				const start = currentAngle
				const end = currentAngle + angle
				currentAngle = end
				return (
					<path key={i} d={arcPath(r, r, r, start, end)} fill={s.color} />
				)
			})}
		</svg>
	)
}


