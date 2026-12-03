
import { registerMockHandler } from '../../mocks/mockAdapter'

const demoAirports = [
  { code: 'DEL', name: 'Indira Gandhi International Airport', city: 'Delhi' },
  { code: 'BOM', name: 'Chhatrapati Shivaji Maharaj International Airport', city: 'Mumbai' },
  { code: 'BLR', name: 'Kempegowda International Airport', city: 'Bengaluru' },
  { code: 'HYD', name: 'Rajiv Gandhi International Airport', city: 'Hyderabad' },
  { code: 'MAA', name: 'Chennai International Airport', city: 'Chennai' },
  { code: 'CCU', name: 'Netaji Subhas Chandra Bose International Airport', city: 'Kolkata' },
]

const demoAirlines = [
  { code: 'SKA', name: 'SkyAir' },
  { code: 'BLU', name: 'BlueJet' },
  { code: 'CLW', name: 'CloudWings' },
]

// These are demonstration schedules, not live flight availability.
const demoSchedules = [
  {
    id: 412,
    flightNo: 'SK-204',
    airline: demoAirlines[0],
    departure: '02:30:00',
    durationMinutes: 170,
    stops: 0,
    via: null,
    economyFare: 5400,
    seatsAvailable: 41,
    priceTag: 'GOOD_DEAL',
  },
  {
    id: 413,
    flightNo: 'BL-318',
    airline: demoAirlines[1],
    departure: '04:00:00',
    durationMinutes: 190,
    stops: 0,
    via: null,
    economyFare: 6200,
    seatsAvailable: 28,
    priceTag: 'TYPICAL',
  },
  {
    id: 414,
    flightNo: 'CW-512',
    airline: demoAirlines[2],
    departure: '06:30:00',
    durationMinutes: 240,
    stops: 1,
    via: 'HYD',
    economyFare: 4800,
    seatsAvailable: 35,
    priceTag: 'GOOD_DEAL',
  },
  {
    id: 415,
    flightNo: 'SK-226',
    airline: demoAirlines[0],
    departure: '09:00:00',
    durationMinutes: 180,
    stops: 0,
    via: null,
    economyFare: 7100,
    seatsAvailable: 16,
    priceTag: 'PRICEY',
  },
]

function getAirport(code) {
  return demoAirports.find((airport) => airport.code === code)
}

function createFlight(schedule, from, to, date, cabin) {
  const departureTime = new Date(`${date}T${schedule.departure}Z`)
  const arrivalTime = new Date(
    departureTime.getTime() + schedule.durationMinutes * 60 * 1000
  )

  const fare =
    cabin === 'BUSINESS'
      ? schedule.economyFare * 2.7
      : schedule.economyFare

  return {
    id: schedule.id,
    flightNo: schedule.flightNo,
    airline: schedule.airline,
    origin: {
      code: from.code,
      city: from.city,
    },
    destination: {
      code: to.code,
      city: to.city,
    },
    departureTime: departureTime.toISOString(),
    arrivalTime: arrivalTime.toISOString(),
    durationMinutes: schedule.durationMinutes,
    stops: schedule.stops,
    via: schedule.via,
    fare: Math.round(fare),
    priceTag: schedule.priceTag,
    cabin,
    seatsAvailable: schedule.seatsAvailable,
    status: 'ACTIVE',
  }
}

function getDepartureHourInIST(dateString) {
  const date = new Date(dateString)

  return Number(
    new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      hourCycle: 'h23',
    }).format(date)
  )
}

function matchesTimeSlot(flight, selectedSlots) {
  if (selectedSlots.length === 0) return true

  const hour = getDepartureHourInIST(flight.departureTime)

  return selectedSlots.some((slot) => {
    if (slot === 'MORNING') return hour >= 5 && hour < 12
    if (slot === 'AFTERNOON') return hour >= 12 && hour < 17
    if (slot === 'EVENING') return hour >= 17 && hour < 21
    if (slot === 'NIGHT') return hour >= 21 || hour < 5

    return false
  })
}

function handleFlightSearch(config) {
  const params = config.params ?? {}

  const from = getAirport(params.from)
  const to = getAirport(params.to)
  const date = params.date
  const passengers = Number(params.passengers ?? 1)
  const cabin = params.class ?? 'ECONOMY'

  if (!from || !to || !date || from.code === to.code) {
    return {
      count: 0,
      flights: [],
    }
  }

  const selectedAirlines = params.airline
    ? String(params.airline).split(',')
    : []

  const selectedStops = params.stops
    ? String(params.stops).split(',').map(Number)
    : []

  const selectedTimeSlots = params.timeSlot
    ? String(params.timeSlot).split(',')
    : []

  let flights = demoSchedules
    .filter((schedule) => schedule.seatsAvailable >= passengers)
    .map((schedule) => createFlight(schedule, from, to, date, cabin))
    .filter((flight) => {
      if (
        selectedAirlines.length > 0 &&
        !selectedAirlines.includes(flight.airline.code)
      ) {
        return false
      }

      if (
        selectedStops.length > 0 &&
        !selectedStops.includes(flight.stops)
      ) {
        return false
      }

      if (
        params.minPrice !== undefined &&
        params.minPrice !== '' &&
        flight.fare < Number(params.minPrice)
      ) {
        return false
      }

      if (
        params.maxPrice !== undefined &&
        params.maxPrice !== '' &&
        flight.fare > Number(params.maxPrice)
      ) {
        return false
      }

      return matchesTimeSlot(flight, selectedTimeSlots)
    })

  if (params.sort === 'fastest') {
    flights.sort((a, b) => a.durationMinutes - b.durationMinutes)
  } else if (params.sort === 'earliest') {
    flights.sort(
      (a, b) =>
        new Date(a.departureTime) - new Date(b.departureTime)
    )
  } else {
    flights.sort((a, b) => a.fare - b.fare)
  }

  return {
    count: flights.length,
    flights,
  }
}

registerMockHandler({
  method: 'get',
  url: '/airports',
  handler: (config) => {
    const query = (config.params?.q ?? '').trim().toLowerCase()

    const airports = demoAirports
      .filter((airport) =>
        `${airport.code} ${airport.city} ${airport.name}`
          .toLowerCase()
          .includes(query)
      )
      .slice(0, 8)

    return { airports }
  },
})

registerMockHandler({
  method: 'get',
  url: '/flights/search',
  handler: handleFlightSearch,
})
