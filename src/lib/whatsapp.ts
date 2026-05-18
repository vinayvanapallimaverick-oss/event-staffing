const FALLBACK_MESSAGE = 'I need temporary event staffing support.'

function sanitizePhoneNumber(value: string) {
  return value.replace(/[^\d]/g, '')
}

function formatPhoneNumber(value: string) {
  if (value.length === 10) {
    return `+91 ${value.slice(0, 5)} ${value.slice(5)}`
  }

  if (value.length === 12 && value.startsWith('91')) {
    return `+${value.slice(0, 2)} ${value.slice(2, 7)} ${value.slice(7)}`
  }

  return `+${value}`
}

export const WHATSAPP_NUMBER = sanitizePhoneNumber(import.meta.env.VITE_WHATSAPP_NUMBER?.trim() ?? '')
export const WHATSAPP_ENABLED = WHATSAPP_NUMBER.length > 0
export const WHATSAPP_DISPLAY_NUMBER = import.meta.env.VITE_WHATSAPP_DISPLAY_NUMBER?.trim() || (WHATSAPP_ENABLED ? formatPhoneNumber(WHATSAPP_NUMBER) : 'WhatsApp Support')
export const WHATSAPP_DEFAULT_MESSAGE = import.meta.env.VITE_WHATSAPP_DEFAULT_MESSAGE?.trim() || FALLBACK_MESSAGE

export function buildWhatsAppUrl(message = WHATSAPP_DEFAULT_MESSAGE) {
  const text = encodeURIComponent(message.trim() || WHATSAPP_DEFAULT_MESSAGE)

  if (!WHATSAPP_ENABLED) {
    return `https://api.whatsapp.com/send?text=${text}`
  }

  return `https://wa.me/${WHATSAPP_NUMBER}?text=${text}`
}
