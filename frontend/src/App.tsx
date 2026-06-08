import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import KnowledgeListPage from './pages/KnowledgeListPage'
import NewAssetPage from './pages/NewAssetPage'
import SearchPage from './pages/SearchPage'

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<KnowledgeListPage />} />
          <Route path="/assets" element={<KnowledgeListPage />} />
          <Route path="/assets/new" element={<NewAssetPage />} />
          <Route path="/search" element={<SearchPage />} />
        </Routes>
      </Layout>
    </Router>
  )
}

export default App