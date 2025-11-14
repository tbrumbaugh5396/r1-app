import React from 'react'

export function Sparkline({ points, width = 400, height = 80, color = '#2563eb', projectedColor = '#60a5fa', min = 50, max = 95, responsive = false }: {
	points: { score: number, projected?: boolean }[]
	width?: number
	height?: number
	color?: string
	projectedColor?: string
	min?: number
	max?: number
	responsive?: boolean
}) {
	if (!points?.length) return null
	const padding = 8
	const w = width
	const h = height
	const xs = points.map((_, i) => padding + (i * (w - padding * 2)) / Math.max(1, points.length - 1))
	const ys = points.map(p => {
		const v = Math.max(min, Math.min(max, p.score))
		const t = (v - min) / Math.max(1e-6, (max - min))
		return (h - padding) - t * (h - padding * 2)
	})

	// split actual vs projected for styling
	const splitIndex = points.findIndex(p => p.projected)
	const actualEnd = splitIndex === -1 ? points.length - 1 : Math.max(0, splitIndex - 1)

	function pathFromRange(start: number, end: number) {
		const segXs = xs.slice(start, end + 1)
		const segYs = ys.slice(start, end + 1)
		let d = ''
		segXs.forEach((x, i) => {
			const y = segYs[i]
			d += i === 0 ? `M ${x} ${y}` : ` L ${x} ${y}`
		})
		return d
	}

	return (
		<svg width={responsive ? '100%' : w} height={h} viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none">
			<polyline points={`${padding},${h - padding} ${w - padding},${h - padding}`} stroke="#e2e8f0" strokeWidth={1} fill="none" />
			{actualEnd >= 1 && (
				<path d={pathFromRange(0, actualEnd)} stroke={color} strokeWidth={2} fill="none" />
			)}
			{splitIndex !== -1 && splitIndex < points.length && (
				<path d={pathFromRange(actualEnd, points.length - 1)} stroke={projectedColor} strokeWidth={2} fill="none" strokeDasharray="4 4" />
			)}
		</svg>
	)
}

