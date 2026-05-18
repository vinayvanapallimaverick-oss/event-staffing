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
  'gemini-3.1-flash-image-preview',
  'gemini-3-pro-image-preview',
  'gemini-2.5-flash-image',
]

const jobs = [
  {
    id: 'hero',
    outputBase: 'src/assets/operations-command-photo',
    prompt:
      'Create an ultra-realistic hero photograph for a premium event staffing agency website. This must look like genuine on-the-ground event staffing photography, not corporate or tech imagery. Scene: the bustling main entrance and registration zone of a large upscale conference or product launch, captured at golden-hour evening light. In the foreground center, a confident female event hostess in a tailored black blazer, white blouse, branded lanyard (no readable text), and pinned earpiece holds a tablet and welcomes arriving guests with a warm professional smile. Beside her, a male usher in matching black suit and earpiece directs guests toward a row of polished registration counters staffed by additional hosts in identical uniform. Behind them, show real event detail: floral entrance arch, soft step-and-repeat backdrop (blank, no logos), velvet rope stanchions, well-dressed guests entering, ambient warm uplighting on the walls, and out-of-focus chandeliers. The atmosphere is elegant, alive, and unmistakably an event in progress. Use realistic skin texture, natural hands and posture, believable wardrobe fabric, and authentic event lighting reflections. Camera: full-frame 35mm reportage-style event photography, eye-level, shallow depth of field with the hostess in sharp focus, cinematic color grading, premium hospitality campaign quality. Composition requirement: keep the main hostess slightly right of center and leave a softly blurred area in the lower-left third for a website information card. No laptops, no offices, no boardrooms, no readable text, no logos, no awkward anatomy, no duplicate faces.'
  },
  {
    id: 'hospitality',
    outputBase: 'src/assets/guest-experience-photo',
    prompt:
      'Create an ultra-realistic event hospitality photograph for a premium event staffing agency website. Scene: a luxury wedding reception or black-tie gala in full swing inside a grand banquet hall with tall floral centerpieces, chandeliers, and amber candlelight. In the foreground, a uniformed event hospitality team is mid-service: a female banquet captain in a crisp white shirt, black vest and bow tie carries a silver tray of champagne flutes; a male waiter in matching attire pours sparkling wine for seated guests; a female hostess at a beautifully styled welcome table guides arriving guests with a polished smile. The waitstaff should clearly look like trained event service professionals, not office workers. Show realistic plated dinner tables, gold-rimmed glassware, linen napkins, floral runners, and softly lit guests dressed in evening wear in the background. Use authentic event lighting: warm tungsten chandelier glow, candle highlights, subtle background bokeh. Realistic skin tones, natural anatomy, and elegant posture are required. Camera: 50mm prime, full-frame, shallow depth of field with the banquet captain in sharp focus, cinematic luxury event photography, brand campaign quality. Composition requirement: keep the staff subjects in the center-right and leave a soft area at the upper-left or lower-left for a website information card. No corporate offices, no laptops, no readable text, no logos, no awkward hands, no duplicated guests.'
  },
  {
    id: 'coverage',
    outputBase: 'src/assets/network-coverage-photo',
    prompt:
      'Create an ultra-realistic event staffing photograph for a premium event agency website, focused on a live brand activation and exhibition floor. Scene: an energetic trade-show or product-launch hall during opening hours with high ceilings, ambient stage lighting, and a steady flow of attendees. In the foreground, show a small team of clearly uniformed brand ambassadors and event promoters: a female brand ambassador in a fitted branded polo (blank, no logos) and clip-on lanyard hands a sample to a guest; a male promoter in matching uniform scans an attendee badge with a small handheld device; a confident female event floor supervisor in an all-black suit with discreet earpiece coordinates the team in the middle distance. In the background, show a real exhibition environment with polished demo booths, product stands, hanging fabric signage (blank), screens with abstract color washes, and visitors walking between zones. Lighting should mix cool overhead lighting with warm booth accents. Use realistic anatomy, natural hands, true-to-life uniforms, and authentic event mood. Camera: 28mm full-frame event reportage photography, mid-shot, sharp focus on the brand ambassador, motion blur on background crowd. Composition requirement: leave a cleaner, slightly brighter zone in the upper-left for a website information card, and avoid placing the main subject under it. No corporate offices, no laptops at desks, no readable text, no logos, no awkward hands, no duplicated faces.'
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