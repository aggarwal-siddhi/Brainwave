import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Home from './pages/Home'
import AvatarPicker from './pages/AvatarPicker'
import Game from './pages/Game'
import Result from './pages/Result'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/avatar" element={<AvatarPicker />} />
        <Route path="/game" element={<Game />} />
        <Route path="/result" element={<Result />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App