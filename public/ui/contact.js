const form = document.getElementById('contact')
const result = document.getElementById('result')
const local = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)
document.getElementById('online').hidden = !local
form.hidden = local

form.addEventListener('submit', async (event) => {
  event.preventDefault()
  const button = form.querySelector('button')
  if (button.disabled || local) return
  const fields = Object.fromEntries(new FormData(form))
  if (!fields.message.trim()) {
    form.elements.message.focus()
    result.setAttribute('data-error', '')
    result.textContent = 'Please enter a message.'
    return
  }
  button.disabled = true
  result.removeAttribute('data-error')
  result.textContent = 'Sending…'
  try {
    const res = await fetch('/api/contact', {
      method: 'POST',
      credentials: 'omit',
      redirect: 'error',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(fields),
      signal: AbortSignal.timeout(25000),
    })
    if (!res.ok || !(await res.json()).ok) throw Error(String(res.status))
    form.reset()
    form.hidden = true
    result.textContent = 'Thank you for writing. Your message is on its way.'
  } catch (err) {
    result.setAttribute('data-error', '')
    result.textContent =
      !navigator.onLine || err instanceof TypeError
        ? 'We couldn’t reach Library Angel. Check your connection and send your message again.'
        : err.message === '429'
          ? 'We’ve had a lot of messages. Please try again later.'
          : err.message === '400'
            ? 'Check your email and message, then try again.'
            : 'We couldn’t confirm delivery. Please try again later.'
  } finally {
    button.disabled = false
    result.focus()
  }
})
