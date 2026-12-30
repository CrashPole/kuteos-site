// Reminders (W1): added to the generated service worker with workbox importScripts
// (vite.config.ts), so precaching and the offline app shell stay as they are.
//
// `push`: the push-reminders Edge Function sends { title, body, url, tag }, where url is a
// hash inside the app ("#today"). `notificationclick`: focus an open Kuteos window and move
// it to that page, or open a new one.
/* eslint-env serviceworker */

const KUTEOS_OPEN = 'kuteos:open'

/** Whether Kuteos is in Turkish on this device. The page says so in a cache (src/start.tsx): a worker can't read localStorage. */
async function kuteosInTurkish() {
  try {
    const kept = await caches.match('/language', { cacheName: 'kuteos-language' })
    return kept ? (await kept.text()) === 'tr' : false
  } catch {
    return false
  }
}

/** What it says, out of what the server counted: the same as in the iPhone's app (src/lib/phonePlan.ts). */
function kuteosWords({ routine, open, total }, turkish) {
  if (!['morning', 'evening'].includes(routine) || !(open > 0) || !(total > 0)) return turkish ? { body: 'Alışkanlıklarınızın zamanı geldi.' } : {}
  const morning = routine === 'morning'
  if (turkish) {
    return {
      title: morning ? 'Günaydın' : 'İyi akşamlar',
      body:
        open === total
          ? `Bugün ${open} ${morning ? 'sabah' : 'akşam'} alışkanlığı var.`
          : `${morning ? 'Sabahki' : 'Akşamki'} ${total} alışkanlıktan ${open} tanesi kaldı.`,
    }
  }
  return {
    title: morning ? 'Good morning' : 'Good evening',
    body: open === total ? `${open} ${routine} ${open === 1 ? 'practice' : 'practices'} today.` : `${open} of ${total} ${routine} practices still to do.`,
  }
}

/** Only a hash inside the app, so a message can never open another site. */
function kuteosHash(value) {
  return typeof value === 'string' && /^#[A-Za-z0-9/_-]*$/.test(value) ? value : '#today'
}

function kuteosText(value, fallback, max) {
  return typeof value === 'string' && value.trim() ? value.trim().slice(0, max) : fallback
}

self.addEventListener('push', (event) => {
  let data = {}
  try {
    data = event.data ? event.data.json() : {}
  } catch {
    data = {}
  }
  const scope = self.registration.scope
  const show = (turkish) => {
    const { title, body } = { ...data, ...kuteosWords(data, turkish) }
    const picture = ['morning', 'evening'].includes(data.routine) ? `note-${data.routine}.png` : 'icon-192.png'
    return self.registration.showNotification(kuteosText(title, 'Kuteos', 80), {
      body: kuteosText(body, 'Time for your practices.', 200),
      tag: kuteosText(data.tag, 'kuteos-reminder', 40),
      renotify: false,
      icon: new URL(picture, scope).href,
      // Android keeps only its shape, in one colour.
      badge: new URL('badge.png', scope).href,
      data: { hash: kuteosHash(data.url) },
    })
  }
  event.waitUntil(kuteosInTurkish().then(show))
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const hash = kuteosHash(event.notification.data && event.notification.data.hash)
  const scope = self.registration.scope
  const target = new URL(scope).href.replace(/#.*$/, '') + hash
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      const open = list.find((client) => client.url.startsWith(scope))
      if (open) {
        open.postMessage({ type: KUTEOS_OPEN, hash })
        return open.focus()
      }
      return self.clients.openWindow(target)
    }),
  )
})
