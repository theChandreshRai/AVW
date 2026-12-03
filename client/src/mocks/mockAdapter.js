import AxiosMockAdapter from 'axios-mock-adapter'

const mockHandlers = []

export function registerMockHandler({ method, url, handler }) {
  mockHandlers.push({
    method: method.toLowerCase(),
    url,
    handler,
  })
}

function getPath(url = '') {
  return url.split('?')[0].replace(/\/+$/, '') || '/'
}

function findHandler(config) {
  const method = (config.method || 'get').toLowerCase()
  const path = getPath(config.url)

  return mockHandlers.find((item) => {
    if (item.method !== method) return false

    if (item.url instanceof RegExp) {
      return item.url.test(path)
    }

    return item.url === path
  })
}

export function attachMockAdapter(api) {
  const mock = new AxiosMockAdapter(api, {
    delayResponse: 350,
    onNoMatch: 'throwException',
  })

  mock.onAny().reply(async (config) => {
    const registered = findHandler(config)

    if (!registered) {
      return [
        501,
        {
          error: `Mock endpoint not implemented: ${config.method?.toUpperCase()} ${getPath(config.url)}`,
          code: 'MOCK_ENDPOINT_NOT_IMPLEMENTED',
        },
      ]
    }

    try {
      const result = await registered.handler(config)

      return [
        result?.status ?? 200,
        result?.data ?? result,
      ]
    } catch (error) {
      return [
        error.status ?? 500,
        {
          error: error.message || 'Mock request failed.',
          code: error.code || 'INTERNAL_ERROR',
          ...(error.takenSeats
            ? { takenSeats: error.takenSeats }
            : {}),
        },
      ]
    }
  })

  return mock
}