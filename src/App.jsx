import { Routes, Route, Navigate, useParams } from 'react-router-dom'
import { useAuth } from './auth'
import Navbar from './components/Navbar'
import { Spinner } from './components/ui'
import Login from './pages/Login'
import VerifyEmail from './pages/VerifyEmail'
import VerifyPhone from './pages/VerifyPhone'
import Home from './pages/Home'
import Editor from './pages/Editor'
import Post from './pages/Post'
import MyPosts from './pages/MyPosts'

// The key gives each post its own fresh editor state.
function EditorRoute() {
  const { id } = useParams()
  return <Editor key={id || 'new'} />
}

export default function App() {
  const user = useAuth()
  if (user === undefined) return <Spinner />
  if (!user) return <Login />
  if (user.verified === false) return <VerifyEmail />
  if (user.needsPhone) return <VerifyPhone />
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/write" element={<EditorRoute />} />
        <Route path="/edit/:id" element={<EditorRoute />} />
        <Route path="/post/:id" element={<Post />} />
        <Route path="/my-posts" element={<MyPosts />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}
