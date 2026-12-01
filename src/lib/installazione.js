// Installazione come app (PWA), stessa logica di SemmyTimer:
// - Android/Chrome: il browser offre l'installazione con `beforeinstallprompt` -> pulsante;
// - iPhone/iPad: Apple non permette di installare da un pulsante -> istruzioni;
// - app gia' installata, o browser che non offre l'installazione: non si mostra nulla.

export function isIOS({ userAgent = '', platform = '', maxTouchPoints = 0 } = {}) {
  // iPadOS si presenta come un Mac: lo distingue il touch
  return /iPad|iPhone|iPod/.test(userAgent) || (platform === 'MacIntel' && maxTouchPoints > 1)
}

export function creaGestoreInstallazione() {
  let richiesta = null // evento `beforeinstallprompt` messo da parte
  let installata = false
  let ios = false
  const iscritti = new Set()
  const avvisa = () => iscritti.forEach((f) => f())

  return {
    /** Va chiamata all'avvio, prima di React: l'evento del browser puo' arrivare subito. */
    ascolta(win) {
      installata = Boolean(win.matchMedia?.('(display-mode: standalone)').matches || win.navigator.standalone)
      ios = isIOS(win.navigator)
      win.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault()
        richiesta = e
        avvisa()
      })
      win.addEventListener('appinstalled', () => {
        installata = true
        richiesta = null
        avvisa()
      })
    },
    sottoscrivi(f) {
      iscritti.add(f)
      return () => iscritti.delete(f)
    },
    /** @returns {'pulsante' | 'istruzioni-ios' | null} */
    modo() {
      if (installata) return null
      if (richiesta) return 'pulsante'
      return ios ? 'istruzioni-ios' : null
    },
    async installa() {
      const evento = richiesta
      if (!evento) return
      richiesta = null // l'evento si puo' usare una volta sola
      evento.prompt()
      await evento.userChoice?.catch(() => {})
      avvisa()
    },
  }
}

export const installazione = creaGestoreInstallazione()
