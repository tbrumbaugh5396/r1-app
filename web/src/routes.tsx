import { Routes, Route } from 'react-router-dom'
import { HomePage } from './presentation/pages/HomePage'
import { AthletePage } from './presentation/pages/AthletePage'
import { AthleteOverviewPage } from './presentation/pages/AthleteOverviewPage'
import { CoachPage } from './presentation/pages/CoachPage'
import { ParentPage } from './presentation/pages/ParentPage'
import { SettingsPage } from './presentation/pages/SettingsPage'
import { NutritionPage } from './presentation/pages/NutritionPage'
import { MeasurementsPage } from './presentation/pages/AttributePage'
import { SleepPage } from './presentation/pages/SleepPage'
import { WaterPage } from './presentation/pages/WaterPage'
import { ProfilePage } from './presentation/pages/ProfilePage'
import { OverallDetailPage, MindDetailPage, BodyDetailPage, EnergyDetailPage } from './presentation/pages/SectionDetailPage'
import { EnergyPage } from './presentation/pages/EnergyPage'
import { BodyReadinessPage } from './presentation/pages/BodyReadinessPage'
import { MindReadinessPage } from './presentation/pages/MindReadinessPage'
import { ParentOverviewPage } from './presentation/pages/ParentOverviewPage'
import { CoachOverviewPage } from './presentation/pages/CoachOverviewPage'

export function AppRoutes() {
	return (
		<Routes>
			<Route path="/" element={<HomePage />} />
			<Route path="/athlete" element={<AthleteOverviewPage />} />
			<Route path="/athlete/:id" element={<AthleteOverviewPage />} />
			<Route path="/coach" element={<CoachPage />} />
			<Route path="/parent" element={<ParentPage />} />
			<Route path="/parent-new" element={<ParentOverviewPage />} />
			<Route path="/coach-new" element={<CoachOverviewPage />} />
			<Route path="/nutrition" element={<NutritionPage />} />
			<Route path="/measurements" element={<MeasurementsPage />} />
			<Route path="/water" element={<WaterPage />} />
			<Route path="/sleep" element={<SleepPage />} />
			<Route path="/profile" element={<ProfilePage />} />
			<Route path="/athlete/:id/overall" element={<OverallDetailPage />} />
			<Route path="/athlete/:id/mind" element={<MindDetailPage />} />
			<Route path="/athlete/:id/body" element={<BodyDetailPage />} />
			<Route path="/athlete/:id/energy" element={<EnergyDetailPage />} />
			<Route path="/energy" element={<EnergyPage />} />
			<Route path="/body-readiness" element={<BodyReadinessPage />} />
			<Route path="/mind-readiness" element={<MindReadinessPage />} />
			<Route path="/settings" element={<SettingsPage />} />
		</Routes>
	)
}

