import { describe, expect, it, vi } from 'vitest'
import { creaGestoreInstallazione, isIOS } from './installazione'

function finestra({ standalone = false, navigator = {} } = {}) {
  const win = new EventTarget()
  win.matchMedia = () => ({ matches: standalone })
  win.navigator = { userAgent: 'Mozilla/5.0 (Linux; Android 14) Chrome', platform: 'Linux', maxTouchPoints: 5, ...navigator }
  return win
}

function richiestaInstallazione() {
  const e = new Event('beforeinstallprompt', { cancelable: true })
  e.prompt = vi.fn()
  e.userChoice = Promise.resolve({ outcome: 'accepted' })
  return e
}

const IPHONE = { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)', platform: 'iPhone' }

describe('isIOS', () => {
  it('riconosce iPhone e iPad che si presenta come Mac, non un Mac vero', () => {
    expect(isIOS(IPHONE)).toBe(true)
    expect(isIOS({ userAgent: 'Macintosh', platform: 'MacIntel', maxTouchPoints: 5 })).toBe(true)
    expect(isIOS({ userAgent: 'Macintosh', platform: 'MacIntel', maxTouchPoints: 0 })).toBe(false)
  })
})

describe('gestore installazione', () => {
  it('non mostra nulla finche il browser non offre l installazione', () => {
    const g = creaGestoreInstallazione()
    g.ascolta(finestra())
    expect(g.modo()).toBeNull()
  })

  it('mostra il pulsante con beforeinstallprompt e lo toglie dopo l uso', async () => {
    const g = creaGestoreInstallazione()
    const win = finestra()
    const avviso = vi.fn()
    g.ascolta(win)
    g.sottoscrivi(avviso)

    const evento = richiestaInstallazione()
    win.dispatchEvent(evento)
    expect(evento.defaultPrevented).toBe(true)
    expect(g.modo()).toBe('pulsante')

    await g.installa()
    expect(evento.prompt).toHaveBeenCalledTimes(1)
    expect(g.modo()).toBeNull()
    expect(avviso).toHaveBeenCalledTimes(2)

    await g.installa()
    expect(evento.prompt).toHaveBeenCalledTimes(1)
  })

  it('su iPhone mostra le istruzioni', () => {
    const g = creaGestoreInstallazione()
    g.ascolta(finestra({ navigator: IPHONE }))
    expect(g.modo()).toBe('istruzioni-ios')
  })

  it('app gia installata: niente pulsante ne istruzioni', () => {
    const aperta = creaGestoreInstallazione()
    aperta.ascolta(finestra({ standalone: true }))
    expect(aperta.modo()).toBeNull()

    const daIphone = creaGestoreInstallazione()
    daIphone.ascolta(finestra({ navigator: { ...IPHONE, standalone: true } }))
    expect(daIphone.modo()).toBeNull()
  })

  it('appinstalled nasconde il pulsante', () => {
    const g = creaGestoreInstallazione()
    const win = finestra()
    g.ascolta(win)
    win.dispatchEvent(richiestaInstallazione())
    win.dispatchEvent(new Event('appinstalled'))
    expect(g.modo()).toBeNull()
  })
})
