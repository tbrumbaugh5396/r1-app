import React from 'react'

export interface RadarDimension {
	label: string
	value: number
	max?: number
}

export function Radar({ dimensions, size = 220, levels = 4, stroke = '#3b82f6', fill = 'rgba(59,130,246,0.18)' }: {
	dimensions: RadarDimension[]
	size?: number
	levels?: number
	stroke?: string
	fill?: string
}) {
	const n = Math.max(3, dimensions.length)
	const cx = size / 2
	const cy = size / 2
	const r = size * 0.38
	const angleStep = (Math.PI * 2) / n

	function pointFor(i: number, value: number, max: number) {
		const angle = -Math.PI / 2 + i * angleStep
		const ratio = Math.max(0, Math.min(1, max === 0 ? 0 : value / max))
		const pr = ratio * r
		return [cx + pr * Math.cos(angle), cy + pr * Math.sin(angle)] as const
	}

	const gridPolygons = Array.from({ length: levels }, (_, li) => {
		const ratio = (li + 1) / levels
		const pts = dimensions.map((_, i) => {
			const angle = -Math.PI / 2 + i * angleStep
			const pr = ratio * r
			return [cx + pr * Math.cos(angle), cy + pr * Math.sin(angle)] as const
		})
		return pts
	})

	const valuePoints = dimensions.map((d, i) => pointFor(i, d.value, d.max ?? 100))
	const valuePath = valuePoints.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p[0]} ${p[1]}`).join(' ') + ' Z'

	return (
		<svg width={size} height={size}>
			{/* axes */}
			{dimensions.map((_, i) => {
				const [x, y] = pointFor(i, 1, 1)
				return <line key={`axis-${i}`} x1={cx} y1={cy} x2={x} y2={y} stroke="#e2e8f0" />
			})}
			{/* grid */}
			{gridPolygons.map((pts, gi) => (
				<polygon key={`g-${gi}`} points={pts.map(p => p.join(',')).join(' ')} fill="none" stroke="#e2e8f0" />
			))}
			{/* values */}
			<path d={valuePath} fill={fill} stroke={stroke} strokeWidth={2} />
			{/* labels */}
			{dimensions.map((d, i) => {
				const angle = -Math.PI / 2 + i * angleStep
				const lx = cx + (r + 16) * Math.cos(angle)
				const ly = cy + (r + 16) * Math.sin(angle)
				return (
					<text key={`lab-${i}`} x={lx} y={ly} textAnchor="middle" dominantBaseline="middle" fontSize={12} fill="#64748b">{d.label}</text>
				)
			})}
		</svg>
	)
}


