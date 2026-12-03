import { Component, Suspense, useEffect, useState } from 'react'
import { Box, Layers } from 'lucide-react'
import { useAppContext } from '../../context/AppContext'

interface ErrorBoundaryState {
  hasError: boolean
}

class ThreeErrorBoundary extends Component<{ fallback: React.ReactNode; children: React.ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false }
  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true }
  }
  render() {
    if (this.state.hasError) return this.props.fallback
    return this.props.children
  }
}

function detectWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas')
    return Boolean(window.WebGLRenderingContext && (canvas.getContext('webgl2') || canvas.getContext('webgl')))
  } catch {
    return false
  }
}

interface Props {
  title: string
  subtitle?: string
  heightClass?: string
  fallback: React.ReactNode
  children: React.ReactNode
  allowToggle?: boolean
}

export default function SceneWrapper({
  title,
  subtitle,
  heightClass = 'h-[360px] sm:h-[420px]',
  fallback,
  children,
  allowToggle = true,
}: Props) {
  const { settings } = useAppContext()
  const [webglOk, setWebglOk] = useState(true)
  const [prefer2D, setPrefer2D] = useState(false)

  useEffect(() => {
    setWebglOk(detectWebGL())
  }, [])

  const show3D = settings.enable3D && webglOk && !prefer2D

  return (
    <div className="relative overflow-hidden rounded-2xl border border-ink/10 bg-[#123C2D]/[0.03]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink/10 bg-white/90 px-4 py-2.5 backdrop-blur-sm">
        <div>
          <p className="text-xs font-semibold text-forest">{title}</p>
          {subtitle && <p className="text-[11px] text-ink/55">{subtitle}</p>}
        </div>
        {allowToggle && (
          <div className="flex items-center gap-2">
            {!webglOk && <span className="text-[11px] text-amberish">2D fallback active</span>}
            {webglOk && settings.enable3D && (
              <button
                type="button"
                onClick={() => setPrefer2D((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-ink/15 bg-white px-2.5 py-1 text-xs font-medium text-ink transition hover:bg-sage-light"
              >
                {show3D ? <><Layers size={13} /> 2D View</> : <><Box size={13} /> 3D View</>}
              </button>
            )}
          </div>
        )}
      </div>

      {show3D ? (
        <div className={`relative w-full ${heightClass}`}>
          <ThreeErrorBoundary fallback={<div className="p-4">{fallback}</div>}>
            <Suspense
              fallback={
                <div className="flex h-full items-center justify-center bg-sage-light/60 text-xs text-ink/60">
                  Loading interactive 3D environment…
                </div>
              }
            >
              {children}
            </Suspense>
          </ThreeErrorBoundary>
        </div>
      ) : (
        <div className="p-4">{fallback}</div>
      )}
    </div>
  )
}
