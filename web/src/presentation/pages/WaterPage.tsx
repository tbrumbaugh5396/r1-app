import { WaterIntakeVariants } from '../components/WaterIntakeVariants'

export function WaterPage({ athleteId = 'a1' }: { athleteId?: string }) {
	return (
		<div>
			<h2>Water Usage</h2>
			<WaterIntakeVariants athleteId={athleteId} />
		</div>
	)
}


