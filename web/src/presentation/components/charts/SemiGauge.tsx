import React from 'react'

export function SemiGauge({ percent, width = 180, stroke = 14, colorStart = '#9d530a', colorEnd = '#ee9821', track = '#f1f5f9', label, valueText, minLabel, maxLabel, draggable = false, onChangePercent, showPercentText = true, responsive = false }: {
	percent: number
	width?: number
	stroke?: number
	colorStart?: string
	colorEnd?: string
	track?: string
	label?: string
	valueText?: string
	minLabel?: string
	maxLabel?: string
	draggable?: boolean
	onChangePercent?: (p: number) => void
	showPercentText?: boolean
	responsive?: boolean
}) {
	const clamped = Math.max(0, Math.min(100, Math.round(percent)))
	const height = width / 2 + stroke
	const r = (width - stroke) / 2
	const c = Math.PI * r
	const offset = c - (clamped / 100) * c
	const id = React.useId()
	const cx = width / 2
	const cy = width / 2
	// Endpoints for top semicircle: left at 270°, right at 90°
	const left = polarToCartesian(cx, cy, r, 270)
	const right = polarToCartesian(cx, cy, r, 90)
	const knobAngle = 270 + (clamped / 100) * 180
	const knob = polarToCartesian(cx, cy, r, knobAngle >= 360 ? knobAngle - 360 : knobAngle)

	function angleToPercent(angle: number) {
		// rotate by +90° to align pointer orientation with arc visualization
		const a = (angle + 90) % 360
		// map top semicircle (270..360..0..90) to [0,100]
		let t: number
		if (a >= 270) t = (a - 270) / 180
		else if (a <= 90) t = (a + 90) / 180
		else t = a < 180 ? 1 : 0 // clamp if user drags on bottom half
		return Math.max(0, Math.min(100, Math.round(t * 100)))
	}

	function handlePoint(clientX: number, clientY: number, target: SVGSVGElement | null) {
		if (!target || !onChangePercent) return
		const box = target.getBoundingClientRect()
		const sx = width / box.width
		const sy = height / box.height
		const x = (clientX - box.left) * sx
		const y = (clientY - box.top) * sy
		const angle = (Math.atan2(y - cy, x - cx) * 180) / Math.PI
		const deg = angle < 0 ? angle + 360 : angle
		onChangePercent(angleToPercent(deg))
	}

	function onMouseDown(e: React.MouseEvent<SVGSVGElement>) {
		if (!draggable) return
		const svg = e.currentTarget
		handlePoint(e.clientX, e.clientY, svg)
		const move = (ev: MouseEvent) => handlePoint(ev.clientX, ev.clientY, svg)
		const up = () => {
			window.removeEventListener('mousemove', move)
			window.removeEventListener('mouseup', up)
		}
		window.addEventListener('mousemove', move)
		window.addEventListener('mouseup', up)
	}

	function onTouchStart(e: React.TouchEvent<SVGSVGElement>) {
		if (!draggable) return
		const svg = e.currentTarget
		const touch = e.touches[0]
		handlePoint(touch.clientX, touch.clientY, svg)
		const move = (ev: TouchEvent) => {
			const t = ev.touches[0]
			if (t) handlePoint(t.clientX, t.clientY, svg)
		}
		const end = () => {
			window.removeEventListener('touchmove', move)
			window.removeEventListener('touchend', end)
			window.removeEventListener('touchcancel', end)
		}
		window.addEventListener('touchmove', move)
		window.addEventListener('touchend', end)
		window.addEventListener('touchcancel', end)
	}
	return (
		<svg
			width={responsive ? '100%' : width}
			height={responsive ? undefined : height}
			viewBox={`0 0 ${width} ${height}`}
			preserveAspectRatio="xMidYMid meet"
			style={responsive ? { height: 'auto', display: 'block', touchAction: draggable ? 'none' as any : undefined } : (draggable ? { touchAction: 'none' as any } : undefined)}
			onMouseDown={onMouseDown}
			onTouchStart={onTouchStart}
		>
			<defs>
				<linearGradient id={`sg-${id}`} x1="0%" y1="0%" x2="100%" y2="0%">
					<stop offset="0%" stopColor={colorStart} />
					<stop offset="100%" stopColor={colorEnd} />
				</linearGradient>
			</defs>
			<path
				d={describeArc(cx, cy, r, 270, 90)}
				fill="none"
				stroke={track}
				strokeWidth={stroke}
				strokeLinecap="round"
				pathLength={c}
			/>
			<path
				d={describeArc(cx, cy, r, 270, 90)}
				fill="none"
				stroke={`url(#sg-${id})`}
				strokeWidth={stroke}
				strokeLinecap="round"
				pathLength={c}
				strokeDasharray={`${c}`}
				strokeDashoffset={offset}
			/>
			{/* label above arc */}
			{label && <text x="50%" y={Math.max(10, stroke / 2)} textAnchor="middle" fontSize={12} fill="#475569">{label}</text>}
			{valueText && <text x="50%" y={cy - 6} textAnchor="middle" fontWeight={800} fill="#0f172a">{valueText}</text>}
			{showPercentText && <text x="50%" y={height - 4} dominantBaseline="ideographic" textAnchor="middle" fontWeight={700} fill="#0f172a">{clamped}%</text>}
			{minLabel && <text x={left.x} y={left.y + 14} textAnchor="start" fontSize={11} fill="#64748b">{minLabel}</text>}
			{maxLabel && <text x={right.x} y={right.y + 14} textAnchor="end" fontSize={11} fill="#64748b">{maxLabel}</text>}
			{/* knob */}
			<circle cx={knob.x} cy={knob.y} r={stroke / 2} fill="#0f172a" />
		</svg>
	)
}

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
	const angle = (angleDeg - 90) * Math.PI / 180.0
	return { x: cx + (r * Math.cos(angle)), y: cy + (r * Math.sin(angle)) }
}

function describeArc(cx: number, cy: number, r: number, startAngle: number, endAngle: number) {
	// Draw arc from startAngle to endAngle (degrees), using clockwise sweep for top half when start> end
	const start = polarToCartesian(cx, cy, r, startAngle)
	const end = polarToCartesian(cx, cy, r, endAngle)
	const largeArcFlag = Math.abs(endAngle - startAngle) >= 180 ? '1' : '0'
	const sweepFlag = startAngle > endAngle ? 1 : 0
	return ['M', start.x, start.y, 'A', r, r, 0, largeArcFlag, sweepFlag, end.x, end.y].join(' ')
}


