
import HomePage from '../pages/HomePage'
import authFeature from '../features/auth'

const homeFeature = {
  id: 'home',

  routes: [
    {
      path: '/',
      component: HomePage,
      access: 'public',
    },
  ],

  navItems: [
    {
      to: '/',
      label: 'Home',
      access: 'public',
      order: 1,
    },
  ],

  slots: {},
}

const featureRegistry = [
  homeFeature,
  authFeature,
]

export default featureRegistry
