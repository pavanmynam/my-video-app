import { InferenceClient } from '@huggingface/inference'

const MODEL = 'black-forest-labs/FLUX.1-schnell'

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST matrame' })
  const prompt = String(req.body?.prompt || '').trim().slice(0, 600)
  if (!prompt) return res.status(400).json({ error: 'Em bomma kavalo rayandi.' })
  const token = process.env.HF_TOKEN
  if (!token) return res.status(503).json({ error: 'HF_TOKEN inka pettaledu. Vercel > Settings > Environment Variables lo add cheyandi.' })
  try {
    const blob = await new InferenceClient(token).textToImage(
      { model: MODEL, inputs: `${prompt}, realistic, detailed, cinematic light` },
      { outputType: 'blob' },
    )
    const data = Buffer.from(await blob.arrayBuffer()).toString('base64')
    return res.status(200).json({ image: `data:${blob.type || 'image/jpeg'};base64,${data}` })
  } catch (e) {
    console.error('image failed', e)
    const text = String(e?.message || '')
    const why = /credit|402|quota|exceeded/i.test(text) ? 'Hugging Face free limit aipoyindi. Vachhe nela malli vastundi.'
      : /401|403|authoriz|token/i.test(text) ? 'HF_TOKEN pani cheyyatledu. Kotha token pettandi.'
      : 'Bomma tayaru kaaledu. Konchem sepu aagi malli try cheyandi.'
    return res.status(502).json({ error: why })
  }
}
