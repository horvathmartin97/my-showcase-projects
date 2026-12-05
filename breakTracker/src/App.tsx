import { Route, Routes } from 'react-router'
import { Layout } from './components/Layout'
import { useAppState } from './hooks/useAppState'
import { DocsPage } from './pages/DocsPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { TrackerPage } from './pages/TrackerPage'

export default function App() {
  // State lives here so both pages see the same data and settings.
  const { state, dispatch, status } = useAppState()
  return (
    <Layout>
      <Routes>
        <Route index element={<TrackerPage state={state} dispatch={dispatch} status={status} />} />
        <Route path="docs" element={<DocsPage settings={state.settings} />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Layout>
  )
}
