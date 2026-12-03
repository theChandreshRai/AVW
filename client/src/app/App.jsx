import Navbar from '../components/layout/Navbar'
import AppRoutes from './routes'

function App() {
  return (
    <div className="min-h-screen bg-[#f5f7fb]">
      <Navbar />

      <AppRoutes />
    </div>
  )
}

export default App