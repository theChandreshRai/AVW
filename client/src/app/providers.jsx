import { BrowserRouter } from 'react-router-dom'
import { AuthProvider } from '../context/AuthContext'

function AppProviders({ children }) {
  return (
    <BrowserRouter>
      <AuthProvider>
        {children}
      </AuthProvider>
    </BrowserRouter>
  )
}

export default AppProviders