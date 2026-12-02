import { Navigate, Route, Routes } from 'react-router-dom'
import AppLayout from './components/layout/AppLayout'
import Dashboard from './pages/Dashboard'
import DigitalField from './pages/DigitalField'
import CropIntelligence from './pages/CropIntelligence'
import IrrigationDecisions from './pages/IrrigationDecisions'
import WaterIntelligence from './pages/WaterIntelligence'
import WhatIfSimulator from './pages/WhatIfSimulator'
import Settings from './pages/Settings'

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/digital-field" element={<DigitalField />} />
        <Route path="/crop-intelligence" element={<CropIntelligence />} />
        <Route path="/irrigation-decisions" element={<IrrigationDecisions />} />
        <Route path="/water-intelligence" element={<WaterIntelligence />} />
        <Route path="/what-if-simulator" element={<WhatIfSimulator />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
