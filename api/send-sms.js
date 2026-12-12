import twilio from 'twilio'

export default async function handler(request, response) {
  if (request.method !== 'POST') {
    response.setHeader('Allow', 'POST')
    return response.status(405).json({ error: 'Method not allowed.' })
  }

  const { accountSid, authToken, fromNumber } = {
    accountSid: process.env.TWILIO_ACCOUNT_SID,
    authToken: process.env.TWILIO_AUTH_TOKEN,
    fromNumber: process.env.TWILIO_FROM_NUMBER,
  }

  if (!accountSid || !authToken || !fromNumber) {
    return response.status(500).json({
      error: 'SMS is not configured. Add the Twilio environment variables and redeploy.',
    })
  }

  const { to, name, amount, note } = request.body || {}
  if (!to || !/^\+[1-9]\d{7,14}$/.test(to)) {
    return response.status(400).json({ error: 'A valid international phone number is required.' })
  }

  const safeName = String(name || 'Someone').slice(0, 80)
  const safeAmount = String(amount || '$0.00').slice(0, 30)
  const safeNote = String(note || '').trim().slice(0, 160)
  const message = `Flow demo: ${safeName} has a simulated payment of ${safeAmount} marked pending.${safeNote ? ` Note: ${safeNote}` : ''} No real money was transferred.`

  try {
    const client = twilio(accountSid, authToken)
    await client.messages.create({ to, from: fromNumber, body: message })
    return response.status(200).json({ ok: true })
  } catch (error) {
    console.error('Twilio SMS failed:', error.message)
    return response.status(502).json({ error: 'Twilio could not deliver the SMS.' })
  }
}
