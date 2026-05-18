import { access, mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const repoRoot = path.resolve(__dirname, '..')

const apiKey = process.env.GEMINI_API_KEY

if (!apiKey) {
  console.error('Missing GEMINI_API_KEY environment variable.')
  process.exit(1)
}

const modelCandidates = [
  'gemini-3-pro-image-preview',
  'gemini-3.1-flash-image-preview',
  'gemini-2.5-flash-image',
]

const jobs = [
  {
    id: 'hero',
    outputBase: 'src/assets/operations-command-photo',
    prompt:
      'Create an ultra-realistic editorial photograph for a premium temporary event staffing website homepage. Scene: a polished event operations command desk inside a modern convention venue. In the foreground, two sharply dressed event operations managers wearing elegant navy business attire with subtle gold accents review staffing schedules on a laptop and tablet. In the background, a live conference venue is softly visible with stage lighting, registration counters, headset staff, and guests arriving. Cinematic natural lighting, premium hospitality mood, realistic skin tones, shallow depth of field, 35mm lens, clean composition, commercial advertising quality, horizontal format with generous negative space for website text, no logos, no readable signage, no UI overlays.'
  },
  {
    id: 'hospitality',
    outputBase: 'src/assets/guest-experience-photo',
    prompt:
      'Create an ultra-realistic hospitality photograph for a premium event staffing homepage. Scene: professional guest-experience staff welcoming attendees at the entrance of a luxury corporate event. The team includes a poised hostess with a tablet, a concierge-style staff member guiding guests, and warm ambient venue lighting reflected in polished interiors. Elegant navy and champagne styling, authentic expressions, upscale conference or gala environment, soft bokeh, crisp wardrobe details, premium brand-ad quality, cinematic but believable, horizontal composition, no logos, no readable text, no signage, no watermark beyond standard model watermarking.'
  },
  {
    id: 'coverage',
    outputBase: 'src/assets/network-coverage-photo',
    prompt:
      'Create an ultra-realistic commercial photograph for a temporary staffing website. Scene: an event floor supervisor coordinating a large expo and brand activation space using a tablet and earpiece while multiple staffing teams work across different zones in the background. Show visible depth, layered venue activity, polished booths, directional lighting, and premium corporate atmosphere. Make it feel high-end, operational, and trustworthy rather than chaotic. Realistic photography, 28mm lens, subtle motion in the background, horizontal composition for a website feature panel, no logos, no readable text, no visible brand names.'
  },
]

const requestedJobs = process.argv.slice(2)
const selectedJobs = requestedJobs.length === 0 ? jobs : jobs.filter((job) => requestedJobs.includes(job.id))

if (selectedJobs.length === 0) {
  console.error(`No matching jobs found. Available ids: ${jobs.map((job) => job.id).join(', ')}`)
  process.exit(1)
}

function buildGenerationConfig(model) {
  const generationConfig = {
    responseModalities: ['IMAGE'],
    imageConfig: {
      aspectRatio: '16:9',
      imageSize: '2K',
    },
  }

  if (model.startsWith('gemini-3')) {
    generationConfig.thinkingConfig = {
      thinkingLevel: 'HIGH',
    }
  }

  return generationConfig
}

async function callGemini(model, prompt) {
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        contents: [
          {
            role: 'user',
            parts: [{ text: prompt }],
          },
        ],
        generationConfig: buildGenerationConfig(model),
        store: false,
      }),
    },
  )

  const text = await response.text()
  const data = text ? JSON.parse(text) : {}

  if (!response.ok) {
    const message = data.error?.message ?? `HTTP ${response.status}`
    throw new Error(message)
  }

  if (data.promptFeedback?.blockReason) {
    throw new Error(`Prompt blocked: ${data.promptFeedback.blockReason}`)
  }

  const parts = data.candidates?.flatMap((candidate) => candidate.content?.parts ?? []) ?? []
  const imagePart = [...parts].reverse().find((part) => (part.inlineData ?? part.inline_data) && !part.thought)

  if (!imagePart) {
    const finishReason = data.candidates?.[0]?.finishReason ?? 'NO_IMAGE'
    throw new Error(`No image returned (${finishReason}).`)
  }

  const inlineData = imagePart.inlineData ?? imagePart.inline_data

  return {
    bytes: Buffer.from(inlineData.data, 'base64'),
    mimeType: inlineData.mimeType ?? inlineData.mime_type ?? 'image/png',
  }
}

function extensionForMimeType(mimeType) {
  switch (mimeType) {
    case 'image/png':
      return 'png'
    case 'image/jpeg':
      return 'jpg'
    case 'image/jpg':
      return 'jpg'
    default:
      throw new Error(`Unsupported image mime type: ${mimeType}`)
  }
}

async function resolveExistingAsset(job) {
  for (const extension of ['png', 'jpg', 'jpeg']) {
    const relativePath = `${job.outputBase}.${extension}`

    try {
      await access(path.resolve(repoRoot, relativePath))
      return relativePath
    } catch {
      continue
    }
  }

  return null
}

async function writeGeneratedModule() {
  const discovered = []

  for (const job of jobs) {
    const assetPath = await resolveExistingAsset(job)

    if (assetPath) {
      discovered.push({ id: job.id, assetPath: `./${path.basename(assetPath)}` })
    }
  }

  const imports = discovered.map(({ id, assetPath }) => `import ${id}Image from '${assetPath}'`).join('\n')
  const entries = discovered.map(({ id }) => `  ${id}: ${id}Image,`).join('\n')
  const moduleContents = `${imports}\n\nexport const generatedHomeImages = {\n${entries}\n} as const\n`

  await writeFile(path.resolve(repoRoot, 'src/assets/generated-home-images.ts'), moduleContents)
}

async function generateJob(job) {
  let lastError = null

  for (const model of modelCandidates) {
    try {
      const { bytes, mimeType } = await callGemini(model, job.prompt)

      const extension = extensionForMimeType(mimeType)
      const relativePath = `${job.outputBase}.${extension}`
      const outputPath = path.resolve(repoRoot, relativePath)
      await mkdir(path.dirname(outputPath), { recursive: true })
      await writeFile(outputPath, bytes)

      console.log(`Generated ${job.id} with ${model} -> ${relativePath}`)
      return
    } catch (error) {
      lastError = error
      console.warn(`Model ${model} failed for ${job.id}: ${error.message}`)
    }
  }

  throw new Error(`Unable to generate ${job.id}: ${lastError?.message ?? 'Unknown error'}`)
}

for (const job of selectedJobs) {
  await generateJob(job)
}

await writeGeneratedModule()