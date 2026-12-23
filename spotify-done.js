// What spotify-done.html says, by how it went on Spotify. In a file of its own, so that the page runs nothing written into it.
(function () {
  var SAID = {
    en: {
      open: 'Open Kuteos',
      back: ['Spotify', 'Back to Kuteos.'],
      ok: ['Spotify is connected', 'Read → Saved now also shows your audiobooks and podcasts. You can close this tab.'],
      no: ['Nothing was connected', 'You said no on Spotify, so Kuteos has no access. You can connect any time in Read → Saved, under Books.'],
      late: ['That link ran out', 'Sign-in links work once, for 15 minutes. Press Connect Spotify in Read → Saved again.'],
      failed: ['Spotify didn’t connect', 'Something went wrong on the way back. Try Connect Spotify in Read → Saved again.'],
    },
    tr: {
      open: 'Kuteos’u aç',
      back: ['Spotify', 'Kuteos’a dönün.'],
      ok: ['Spotify bağlandı', 'Oku → Kaydedilenler artık sesli kitaplarınızı ve podcast’lerinizi de gösteriyor. Bu sekmeyi kapatabilirsiniz.'],
      no: ['Bağlantı kurulmadı', 'Spotify’da izin vermediniz, bu yüzden Kuteos’un erişimi yok. İstediğiniz zaman Oku → Kaydedilenler’de, Kitaplar altında bağlanabilirsiniz.'],
      late: ['Bağlantının süresi doldu', 'Giriş bağlantıları bir kez ve 15 dakika çalışır. Oku → Kaydedilenler’de Spotify’a bağlan düğmesine yeniden basın.'],
      failed: ['Spotify bağlanamadı', 'Dönüş yolunda bir sorun oldu. Oku → Kaydedilenler’de Spotify’a bağlan düğmesini yeniden deneyin.'],
    },
  }
  var chosen = null
  try {
    chosen = localStorage.getItem('kuteos.language')
  } catch (e) {
    // Storage is blocked: the device's own language then.
  }
  var language = SAID[chosen] ? chosen : /^tr\b/i.test(navigator.language || '') ? 'tr' : 'en'
  var hash = location.hash.slice(1)
  var reason = (hash.match(/^error=([\w-]{1,40})$/) || [])[1]
  var how = hash === 'ok' ? 'ok' : reason === 'access_denied' ? 'no' : reason === 'expired' || reason === 'state' ? 'late' : reason ? 'failed' : 'back'
  document.documentElement.lang = language
  document.getElementById('title').textContent = SAID[language][how][0]
  document.getElementById('text').textContent = SAID[language][how][1]
  document.getElementById('open').textContent = SAID[language].open
})()
