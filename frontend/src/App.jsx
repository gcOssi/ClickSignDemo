import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'

function useExternalScript(src) {
  const [status, setStatus] = useState('idle')
  useEffect(() => {
    if (!src) return
    const existing = document.querySelector(`script[src="${src}"]`)
    if (existing) { setStatus('ready'); return }
    setStatus('loading')
    const script = document.createElement('script')
    script.src = src
    script.async = true
    script.onload = () => setStatus('ready')
    script.onerror = () => setStatus('error')
    document.body.appendChild(script)
  }, [src])
  return status
}

const WIDGET_CDN = 'https://cdn-public-library.clicksign.com/embedded/embedded.min-2.1.0.js'

export default function App() {
  const status = useExternalScript(WIDGET_CDN)
  const containerRef = useRef(null)
  const widgetRef = useRef(null)

  const [signerId, setSignerId] = useState('')
  const [env, setEnv] = useState('sandbox') // sandbox | production

  const endpoint = useMemo(() => (
    env === 'production' ? 'https://app.clicksign.com' : 'https://sandbox.clicksign.com'
  ), [env])

  useEffect(() => {
    return () => {
      try { widgetRef.current?.unmount?.() } catch {}
      widgetRef.current = null
    }
  }, [])

  const loadWidget = useCallback(() => {
    if (status !== 'ready') { console.warn('Clicksign library not ready'); return }
    if (!signerId) { alert('Informe um ID válido!'); return }

    try {
      const Clicksign = window.Clicksign
      if (!Clicksign) throw new Error('Clicksign global not found')
      if (widgetRef.current?.unmount) widgetRef.current.unmount()

      const widget = new Clicksign(signerId)
      widget.endpoint = endpoint
      widget.origin = window.origin

      widget.on('resized', (event) => {
        if (containerRef.current) {
          containerRef.current.style.height = `${event?.data?.height ?? 600}px`
        }
        console.log('[clicksign] resized', event)
      })
      widget.on('loaded', (event) => console.log('[clicksign] loaded', event))
      widget.on('signed', (event) => console.log('[clicksign] signed', event))

      widget.mount('clicksign-container')
      widgetRef.current = widget
    } catch (err) {
      console.error('Failed to init Clicksign widget', err)
      alert('Falha ao carregar o widget. Verifique o ID e tente novamente.')
    }
  }, [endpoint, signerId, status])

  const unmountWidget = useCallback(() => {
    try { widgetRef.current?.unmount?.(); widgetRef.current = null; console.log('[clicksign] unmounted') } catch {}
  }, [])

  return (
    <div className="min-h-screen w-full bg-gray-50 text-gray-900 p-6">
      <div className="max-w-3xl mx-auto space-y-4">
        <h1 className="text-2xl font-bold">Clicksign Embedded – React Prototype</h1>
        <p className="text-sm opacity-80">
          Informe um <strong>signer/request_signature ID</strong> de um Envelope <strong>running</strong> e carregue o widget abaixo.
        </p>

        <div className="grid gap-3 md:grid-cols-3">
          <input
            className="border rounded-xl p-3 w-full md:col-span-2"
            placeholder="ID do signatário ou request_signature"
            value={signerId}
            onChange={(e) => setSignerId(e.target.value)}
          />
          <select
            className="border rounded-xl p-3"
            value={env}
            onChange={(e) => setEnv(e.target.value)}
          >
            <option value="sandbox">Sandbox</option>
            <option value="production">Produção</option>
          </select>
        </div>

        <div className="flex gap-3">
          <button
            className="px-4 py-2 rounded-xl bg-black text-white disabled:opacity-50"
            onClick={loadWidget}
            disabled={status !== 'ready'}
            title={status !== 'ready' ? 'Carregando script do Clicksign…' : 'Carregar widget'}
          >
            {status === 'ready' ? 'Carregar widget' : 'Carregando biblioteca…'}
          </button>
          <button className="px-4 py-2 rounded-xl border" onClick={unmountWidget}>Desmontar widget</button>
        </div>

        <div
          id="clicksign-container"
          ref={containerRef}
          className="w-full bg-white rounded-2xl shadow p-0 overflow-hidden"
          style={{ height: 600 }}
        />

        <div className="text-xs opacity-70">
          <p>Use webhooks no backend para confirmação oficial da assinatura.</p>
        </div>
      </div>
    </div>
  )
}
