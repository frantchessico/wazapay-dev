import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { Shell } from './Shell'
import { DocsLayout } from './docs/DocsLayout'
import { LangProvider } from './docs/kit'
import { Home } from './Home'

const Reference = lazy(() => import('./Reference'))
const Novidades = lazy(() => import('./Novidades'))

// Cada guia carrega quando se abre (criados uma vez, fora do render).
const GUIDES: Array<[string, React.LazyExoticComponent<React.ComponentType>]> = [
  ['/docs', lazy(() => import('./docs/pages/Visao'))],
  ['/docs/inicio-rapido', lazy(() => import('./docs/pages/InicioRapido'))],
  ['/docs/autenticacao', lazy(() => import('./docs/pages/Autenticacao'))],
  ['/docs/testes', lazy(() => import('./docs/pages/Testes'))],
  ['/docs/checkout', lazy(() => import('./docs/pages/Checkout'))],
  ['/docs/botao', lazy(() => import('./docs/pages/Botao'))],
  ['/docs/webhooks', lazy(() => import('./docs/pages/Webhooks'))],
  ['/docs/reembolsos', lazy(() => import('./docs/pages/Reembolsos'))],
  ['/docs/subscricoes', lazy(() => import('./docs/pages/Subscricoes'))],
  ['/docs/producao', lazy(() => import('./docs/pages/Producao'))],
  ['/docs/erros', lazy(() => import('./docs/pages/Erros'))],
  ['/docs/idempotencia', lazy(() => import('./docs/pages/Idempotencia'))],
  ['/docs/valores', lazy(() => import('./docs/pages/Valores'))],
  ['/docs/ciclo-de-vida', lazy(() => import('./docs/pages/CicloDeVida'))],
  ['/docs/convencoes', lazy(() => import('./docs/pages/Convencoes'))],
  ['/docs/seguranca', lazy(() => import('./docs/pages/Seguranca'))],
  ['/docs/problemas', lazy(() => import('./docs/pages/Problemas'))],
  ['/docs/bibliotecas', lazy(() => import('./docs/pages/Bibliotecas'))],
  ['/docs/links', lazy(() => import('./docs/pages/Links'))],
  ['/docs/qr', lazy(() => import('./docs/pages/QR'))],
  ['/docs/codigos', lazy(() => import('./docs/pages/Codigos'))],
  ['/docs/cobranca-directa', lazy(() => import('./docs/pages/Cobranca'))],
  ['/docs/eventos', lazy(() => import('./docs/pages/Eventos'))],
  ['/docs/entregas', lazy(() => import('./docs/pages/Entregas'))],
  ['/docs/faturas', lazy(() => import('./docs/pages/Faturas'))],
  ['/docs/loja', lazy(() => import('./docs/pages/Loja'))],
  ['/docs/saldo', lazy(() => import('./docs/pages/Saldo'))],
  ['/docs/transferencias', lazy(() => import('./docs/pages/Transferencias'))],
  ['/docs/bibliotecas/go', lazy(() => import('./docs/pages/SdkGo'))],
  ['/docs/bibliotecas/nextjs', lazy(() => import('./docs/pages/SdkNext'))],
  ['/docs/bibliotecas/nestjs', lazy(() => import('./docs/pages/SdkNest'))],
  ['/docs/bibliotecas/react', lazy(() => import('./docs/pages/SdkReact'))],
  ['/docs/bibliotecas/angular', lazy(() => import('./docs/pages/SdkAngular'))],
]

const wait = <div style={{ minHeight: '70vh' }} />

export function App() {
  return (
    <LangProvider>
      <Shell>
        <Suspense fallback={wait}>
          <Routes>
            <Route path="/" element={<Home />} />
            {GUIDES.map(([path, Page]) => (
              <Route key={path} path={path} element={<DocsLayout><Suspense fallback={wait}><Page /></Suspense></DocsLayout>} />
            ))}
            <Route path="/docs/api" element={<Navigate to="/referencia" replace />} />
            <Route path="/docs/*" element={<Navigate to="/docs" replace />} />
            <Route path="/referencia" element={<Reference />} />
            <Route path="/referencia/:id" element={<Reference />} />
            <Route path="/novidades" element={<Novidades />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </Shell>
    </LangProvider>
  )
}
