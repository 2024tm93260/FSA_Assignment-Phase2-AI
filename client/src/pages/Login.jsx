import React, {useState} from 'react'
import api from '../api'

export default function Login({onLogin}){
  const [email,setEmail]=useState('');
  const [password,setPassword]=useState('');
  const [name,setName]=useState('');
  const [role,setRole]=useState('student');
  const [mode,setMode]=useState('login');
  const [err,setErr]=useState(null);

  async function submit(e){
    e.preventDefault();
    setErr(null);
    try{
      if (mode === 'login'){
        const res = await api.login({email,password});
        if (res.error) return setErr(res.error);
        onLogin(res.user,res.token);
      } else {
        const res = await api.signup({name,email,password,role});
        if (res.error) return setErr(res.error);
        onLogin(res.user,res.token);
      }
    }catch(e){setErr('Network error')}
  }

  return (
    <div style={{maxWidth:520}}>
      <h3>{mode==='login'?'Login':'Sign up'}</h3>
      <form onSubmit={submit}>
        {mode==='signup' && (
          <div><label>Name</label><input value={name} onChange={e=>setName(e.target.value)} /></div>
        )}
        <div><label>Email</label><input value={email} onChange={e=>setEmail(e.target.value)} /></div>
        <div><label>Password</label><input type='password' value={password} onChange={e=>setPassword(e.target.value)} /></div>
        {mode==='signup' && (
          <div><label>Role</label><select value={role} onChange={e=>setRole(e.target.value)}><option>student</option><option>staff</option></select></div>
        )}
        {err && <div style={{color:'red'}}>{err}</div>}
        <button type='submit'>{mode==='login'?'Login':'Create account'}</button>
      </form>
      <div style={{marginTop:10}}>
        <button onClick={()=>setMode(mode==='login'?'signup':'login')}>Switch to {mode==='login'?'Sign up':'Login'}</button>
      </div>
    </div>
  )
}