
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'

const authFeature = {
  id: 'auth',

  routes: [
    {
      path: '/login',
      component: LoginPage,
      access: 'public',
    },
    {
      path: '/register',
      component: RegisterPage,
      access: 'public',
    },
  ],

  navItems: [],

  slots: {},
}

export default authFeature
