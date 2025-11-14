import React from 'react'

export function DonutGauge({ percent, size = 140, stroke = 12, colorStart = '#22c55e', colorEnd = '#16a34a', track = '#f1f5f9', label }: {
	percent: number
	size?: number
	stroke?: number
	colorStart?: string
	colorEnd?: string
	track?: string
	label?: string
}) {
	const clamped = Math.max(0, Math.min(100, Math.round(percent)))
	const r = (size - stroke) / 2
	const c = 2 * Math.PI * r
	const offset = c - (clamped / 100) * c
	const id = React.useId()
	return (
		<svg width={size} height={size}>
			<defs>
				<linearGradient id={`g-${id}`} x1="0%" y1="0%" x2="0%" y2="100%">
					<stop offset="0%" stopColor={colorStart} />
					<stop offset="100%" stopColor={colorEnd} />
				</linearGradient>
			</defs>
			<circle cx={size / 2} cy={size / 2} r={r} stroke={track} strokeWidth={stroke} fill="none" />
			<circle cx={size / 2} cy={size / 2} r={r} stroke={`url(#g-${id})`} strokeWidth={stroke} strokeLinecap="round" fill="none"
				strokeDasharray={`${c} ${c}`} strokeDashoffset={offset} transform={`rotate(-90 ${size / 2} ${size / 2})`} />
			<text x="50%" y="50%" dominantBaseline="middle" textAnchor="middle" fontWeight={700} fill="#0f172a">{clamped}%</text>
			{label && (
				<text x="50%" y="62%" dominantBaseline="middle" textAnchor="middle" fontSize={12} fill="#64748b">{label}</text>
			)}
		</svg>
	)
}


