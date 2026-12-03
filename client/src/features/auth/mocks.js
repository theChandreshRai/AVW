import { registerMockHandler } from '../../mocks/mockAdapter'

const demoUsers = [
  {
    id: 1,
    name: 'Demo Passenger',
    email: 'demo@skybook.test',
    password: 'Demo@123',
    role: 'PASSENGER',
  },
  {
    id: 2,
    name: 'SkyBook Admin',
    email: 'admin@skybook.test',
    password: 'Admin@123',
    role: 'ADMIN',
  },
]

let nextUserId = 3

function publicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  }
}

function createToken(user) {
  return `skybook-demo-token-${user.id}`
}

function findUserByToken(config) {
  const authorization = config.headers?.Authorization
    || config.headers?.authorization
    || ''

  const token = authorization.replace(/^Bearer\s+/i, '')

  if (!token.startsWith('skybook-demo-token-')) {
    return null
  }

  const userId = Number(
    token.replace('skybook-demo-token-', '')
  )

  return demoUsers.find((user) => user.id === userId) || null
}

function readBody(config) {
  if (!config.data) return {}

  return typeof config.data === 'string'
    ? JSON.parse(config.data)
    : config.data
}

function mockError(status, code, message) {
  const error = new Error(message)
  error.status = status
  error.code = code
  return error
}

// POST /auth/register
registerMockHandler({
  method: 'post',
  url: '/auth/register',

  handler: (config) => {
    const { name, email, password } = readBody(config)

    if (
      !name?.trim()
      || !email?.trim()
      || !password
    ) {
      throw mockError(
        400,
        'VALIDATION_ERROR',
        'Name, email and password are required.'
      )
    }

    const normalizedEmail = email.trim().toLowerCase()

    const existingUser = demoUsers.find(
      (user) => user.email.toLowerCase() === normalizedEmail
    )

    if (existingUser) {
      throw mockError(
        409,
        'EMAIL_EXISTS',
        'An account with this email already exists.'
      )
    }

    const user = {
      id: nextUserId++,
      name: name.trim(),
      email: normalizedEmail,
      password,
      role: 'PASSENGER',
    }

    demoUsers.push(user)

    return {
      token: createToken(user),
      user: publicUser(user),
    }
  },
})

// POST /auth/login
registerMockHandler({
  method: 'post',
  url: '/auth/login',

  handler: (config) => {
    const { email, password } = readBody(config)

    const user = demoUsers.find(
      (item) =>
        item.email.toLowerCase() === email?.trim().toLowerCase()
        && item.password === password
    )

    if (!user) {
      throw mockError(
        401,
        'UNAUTHENTICATED',
        'Invalid email or password.'
      )
    }

    return {
      token: createToken(user),
      user: publicUser(user),
    }
  },
})

// GET /auth/me
registerMockHandler({
  method: 'get',
  url: '/auth/me',

  handler: (config) => {
    const user = findUserByToken(config)

    if (!user) {
      throw mockError(
        401,
        'UNAUTHENTICATED',
        'Your session is invalid or has expired.'
      )
    }

    return {
      user: publicUser(user),
    }
  },
})