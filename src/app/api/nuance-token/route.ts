import { AVATAR_SYSTEM_PROMPT } from '@/lib/avatar-prompt'

export async function POST() {
  const apiKey = process.env.NUANCE_API_KEY
  const personaId = process.env.NUANCE_PERSONA_ID

  if (!apiKey) {
    return Response.json({ error: 'Service unavailable' }, { status: 503 })
  }
  if (!personaId) {
    return Response.json({ error: 'Service unavailable' }, { status: 503 })
  }

  const res = await fetch('https://api.nuancelabs.ai/session-tokens', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      personality: {
        persona_id: personaId,
        system_prompt: AVATAR_SYSTEM_PROMPT,
      },
      interface_setup: {
        runtime_tools: { end_call: true },
        video: {
          input: {
            camera: false,
          },
        },
      },
    }),
  })

  if (!res.ok) {
    const text = await res.text()
    console.error('[nuance-token] upstream error', res.status, text)
    return Response.json({ error: 'Failed to create session' }, { status: 502 })
  }

  const data = await res.json() as { token: string; warnings?: unknown[] }
  return Response.json({ token: data.token })
}
