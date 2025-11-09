import React, {useState, useEffect} from 'react'
import api from './api'
import Nav from './components/Nav'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Requests from './pages/Requests'

export default function App(){
  const [user, setUser] = useState(null);

  useEffect(()=>{
    const tok = localStorage.getItem('token');
    if (tok) api.profile().then(u=>{ if (!u.error) setUser(u); else localStorage.removeItem('token') }).catch(()=>{});
  },[]);

  function handleLogin(user, token){
    localStorage.setItem('token', token);
    setUser(user);
  }
  function logout(){
    localStorage.removeItem('token');
    setUser(null);
  }

  return (
    <div>
      <Nav user={user} onLogout={logout} />
      <main>
        {!user ? <Login onLogin={handleLogin} /> : (
          <>
            <h2>Welcome, {user.name} ({user.role})</h2>
            <Dashboard user={user} />
            <Requests user={user} />
          </>
        )}
      </main>
    </div>
  )
}