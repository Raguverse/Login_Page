const demoUser = {
  email: 'demo@gmail.com',
  password: 'demo12345',
  name: 'Southstar Explorer',
}

export default function login(request, response) {
  if (request.method !== 'POST') {
    response.setHeader('Allow', 'POST')
    return response.status(405).json({ message: 'Method not allowed.' })
  }

  const { email, password } = request.body || {}
  if (typeof email !== 'string' || typeof password !== 'string') {
    return response.status(400).json({ message: 'Email and password are required.' })
  }

  if (email.trim().toLowerCase() !== demoUser.email || password !== demoUser.password) {
    return response.status(401).json({ message: 'That email and password do not match. Try the demo credentials below.' })
  }

  return response.status(200).json({
    message: 'Signed in successfully.',
    user: { email: demoUser.email, name: demoUser.name },
  })
}
