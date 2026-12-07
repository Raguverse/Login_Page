const express = require('express')
const path = require('path')

const app = express()
const PORT = process.env.PORT || 3000

app.use(express.json())

const demoUser = {
  email: 'demo@gmail.com',
  password: 'demo12345',
  name: 'Southstar Explorer',
}

app.get('/api/health', (_request, response) => {
  response.json({ status: 'ok', service: 'southstar-api' })
})

app.post('/api/login', (request, response) => {
  const { email, password } = request.body || {}
  if (typeof email !== 'string' || typeof password !== 'string') {
    return response.status(400).json({ message: 'Email and password are required.' })
  }

  if (email.trim().toLowerCase() !== demoUser.email || password !== demoUser.password) {
    return response.status(401).json({ message: 'That email and password do not match. Try the demo credentials below.' })
  }

  return response.json({
    message: 'Signed in successfully.',
    user: { email: demoUser.email, name: demoUser.name },
  })
})

app.use('/api', (request, response) => {
  response.status(404).json({ message: 'API route not found.' })
})

const frontendBuild = path.join(__dirname, '../Frontend/vite-project/dist')
app.use(express.static(frontendBuild))
app.get(/.*/, (_request, response) => {
  response.sendFile(path.join(frontendBuild, 'index.html'))
})

app.use((error, _request, response, _next) => {
  console.error('Request error:', error.message)
  response.status(400).json({ message: 'The server could not read that request. Please try again.' })
})

app.listen(PORT, () => {
  console.log(`Southstar API listening on http://localhost:${PORT}`)
})
