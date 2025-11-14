import React, { useMemo } from 'react'

export function Histogram({ values, bins = 8, width = 400, height = 120, color = '#94a3b8', responsive = false }: {
	values: number[]
	bins?: number
	width?: number
	height?: number
	color?: string
	responsive?: boolean
}) {
	const padding = 8
	const min = 50
	const max = 100

	const counts = useMemo(() => {
		const arr = Array(bins).fill(0)
		values.forEach(v => {
			const t = Math.max(0, Math.min(0.999, (v - min) / (max - min)))
			const idx = Math.floor(t * bins)
			arr[idx]++
		})
		return arr
	}, [values, bins])

	const maxCount = Math.max(1, ...counts)
	const bw = (width - padding * 2) / bins

	return (
		<svg width={responsive ? '100%' : width} height={height} viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
			{counts.map((c, i) => {
				const h = ((height - padding * 2) * c) / maxCount
				const x = padding + i * bw
				const y = height - padding - h
				return <rect key={i} x={x} y={y} width={bw - 4} height={h} rx={4} fill={color} />
			})}
		</svg>
	)
}


