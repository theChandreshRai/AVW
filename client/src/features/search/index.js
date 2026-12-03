
import FlightResultsPage from './pages/FlightResultsPage'

const searchFeature = {
  id: 'search',

  routes: [
    {
      path: '/results',
      component: FlightResultsPage,
      access: 'public',
    },
  ],

  navItems: [],

  slots: {},
}

export default searchFeature
