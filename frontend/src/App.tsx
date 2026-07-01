import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import './App.css'
import Home from './pages/Home'
import NotFound from './pages/NotFound'
import Blogs from './pages/Blogs'
import Blog from './pages/Blog'
import Navbar from './components/Models/Navbar'
import Register from './pages/Register'
import Login from './pages/Login'
import AuthOnly from './components/Auth/AuthOnly'
import PublicOnly from './components/Auth/PublicOnly'
import MyBlogs from './pages/MyBlogs'
import User from './pages/User'


function App() {
  return (
    <div className="App">
      <Router>
        <div>
          <Routes>
            <Route element={<Navbar />}>
              <Route path="/" element={<Blogs />} />
              <Route path="/blogs/:id" element={<Blog />} />
              <Route path="/users/:id" element={<User />} />
              <Route element={<PublicOnly />}>
                <Route path="/register" element={<Register />}/>
                <Route path="/login" element={<Login />}/>
              </Route>
              <Route element={<AuthOnly />}>
                <Route path="/home" element={<Home />} />
                <Route path="/my-blogs" element={<MyBlogs />} />
              </Route>
            </Route>
            <Route path="*" element={<NotFound />} />
          </Routes>
        </div>
      </Router>
    </div>
  )
}

export default App
