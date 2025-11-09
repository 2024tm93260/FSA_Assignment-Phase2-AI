import React from 'react'
export default function Nav({user,onLogout}){
  return (
    <nav style={{display:'flex',alignItems:'center',justifyContent:'space-between',padding:'10px 20px',borderBottom:'1px solid #ddd',background:'#fff'}}>
      <div><strong>School Equipment Portal</strong></div>
      <div>
        {user ? (
          <>
            <span style={{marginRight:10}}>{user.name} ({user.role})</span>
            <button onClick={onLogout}>Logout</button>
          </>
        ) : <span>Not signed in</span>}
      </div>
    </nav>
  )
}