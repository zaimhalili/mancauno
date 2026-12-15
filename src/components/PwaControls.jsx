import { useEffect, useState } from 'react'
import { Download, RefreshCw, X } from 'lucide-react'
import { useRegisterSW } from 'virtual:pwa-register/react'

function PwaControls() {
  const [installPrompt, setInstallPrompt] = useState(null)
  const [installed, setInstalled] = useState(false)
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    offlineReady: [offlineReady, setOfflineReady],
    updateServiceWorker,
  } = useRegisterSW({ immediate: true })

  useEffect(() => {
    function handleInstallPrompt(event) {
      event.preventDefault()
      setInstallPrompt(event)
    }

    function handleAppInstalled() {
      setInstalled(true)
      setInstallPrompt(null)
    }

    window.addEventListener('beforeinstallprompt', handleInstallPrompt)
    window.addEventListener('appinstalled', handleAppInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', handleInstallPrompt)
      window.removeEventListener('appinstalled', handleAppInstalled)
    }
  }, [])

  async function installApp() {
    if (!installPrompt) return
    try {
      await installPrompt.prompt()
      await installPrompt.userChoice
    } finally {
      setInstallPrompt(null)
    }
  }

  if (!needRefresh && !offlineReady && (!installPrompt || installed)) return null

  return (
    <aside aria-label="App installation and updates" className="pwa-controls">
      {needRefresh && (
        <div className="pwa-message" role="status">
          <span>A new version is available.</span>
          <button onClick={() => updateServiceWorker(true)} type="button">
            <RefreshCw aria-hidden="true" size={16} />
            Update
          </button>
          <button aria-label="Chiudi" onClick={() => setNeedRefresh(false)} type="button">
            <X aria-hidden="true" size={17} />
          </button>
        </div>
      )}
      {!needRefresh && offlineReady && (
        <div className="pwa-message" role="status">
          <span>The app shell is available offline; matches and sign-in need an internet connection.</span>
          <button aria-label="Chiudi" onClick={() => setOfflineReady(false)} type="button">
            <X aria-hidden="true" size={17} />
          </button>
        </div>
      )}
      {!installed && installPrompt && (
        <button className="pwa-install" onClick={installApp} type="button">
          <Download aria-hidden="true" size={18} />
          Install Mancauno
        </button>
      )}
    </aside>
  )
}

export default PwaControls
