import { Navigate, Route, Routes } from 'react-router-dom'
import AppLayout from './components/layout/AppLayout'
import LandingPage from './pages/LandingPage'
import LoginPage from './pages/LoginPage'
import Dashboard from './pages/Dashboard'
import DigitalField from './pages/DigitalField'
import SoilMonitoring from './pages/SoilMonitoring'
import CropIntelligence from './pages/CropIntelligence'
import DiseaseDetection from './pages/DiseaseDetection'
import EnvironmentAnalytics from './pages/EnvironmentAnalytics'
import IrrigationDecisions from './pages/IrrigationDecisions'
import WaterIntelligence from './pages/WaterIntelligence'
import WhatIfSimulator from './pages/WhatIfSimulator'
import CropRecommendations from './pages/CropRecommendations'
import FarmerAdvisory from './pages/FarmerAdvisory'
import DeviceMonitoring from './pages/DeviceMonitoring'
import ReportsAnalytics from './pages/ReportsAnalytics'
import Notifications from './pages/Notifications'
import Settings from './pages/Settings'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />

      <Route path="/dashboard" element={<AppLayout />}>
        <Route index element={<Dashboard />} />
        <Route path="digital-field" element={<DigitalField />} />
        <Route path="soil-monitoring" element={<SoilMonitoring />} />
        <Route path="crop-intelligence" element={<CropIntelligence />} />
        <Route path="disease-detection" element={<DiseaseDetection />} />
        <Route path="environment" element={<EnvironmentAnalytics />} />
        <Route path="irrigation-decisions" element={<IrrigationDecisions />} />
        <Route path="water-intelligence" element={<WaterIntelligence />} />
        <Route path="what-if-simulator" element={<WhatIfSimulator />} />
        <Route path="crop-recommendations" element={<CropRecommendations />} />
        <Route path="farmer-advisory" element={<FarmerAdvisory />} />
        <Route path="devices" element={<DeviceMonitoring />} />
        <Route path="reports" element={<ReportsAnalytics />} />
        <Route path="notifications" element={<Notifications />} />
        <Route path="settings" element={<Settings />} />
      </Route>

      {/* Legacy route redirects for seamless compatibility */}
      <Route path="/digital-field" element={<Navigate to="/dashboard/digital-field" replace />} />
      <Route path="/crop-intelligence" element={<Navigate to="/dashboard/crop-intelligence" replace />} />
      <Route path="/irrigation-decisions" element={<Navigate to="/dashboard/irrigation-decisions" replace />} />
      <Route path="/water-intelligence" element={<Navigate to="/dashboard/water-intelligence" replace />} />
      <Route path="/what-if-simulator" element={<Navigate to="/dashboard/what-if-simulator" replace />} />
      <Route path="/settings" element={<Navigate to="/dashboard/settings" replace />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
