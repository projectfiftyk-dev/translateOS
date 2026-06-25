import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Sidebar from './components/Sidebar'
import ProjectsList from './views/ProjectsList'
import ProjectDetail from './views/ProjectDetail'
import Editor from './views/Editor'
import SessionView from './views/SessionView'

export default function App() {
  return (
    <BrowserRouter>
      <div className="flex h-screen overflow-hidden bg-gray-50">
        <Sidebar />
        <div className="flex-1 flex flex-col overflow-hidden min-w-0">
          <Routes>
            <Route path="/" element={<ProjectsList />} />
            <Route path="/projects/:projectId" element={<ProjectDetail />} />
            <Route path="/projects/:projectId/files/:fileId" element={<Editor />} />
            <Route path="/session" element={<SessionView />} />
          </Routes>
        </div>
      </div>
    </BrowserRouter>
  )
}
