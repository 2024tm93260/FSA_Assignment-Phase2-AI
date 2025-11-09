import React, {useEffect, useState} from 'react'
import api from '../api'
import EquipmentCard from '../components/EquipmentCard'
import EquipmentForm from './EquipmentForm'

export default function Dashboard({user}){
  const [items,setItems] = useState([]);
  const [q,setQ] = useState('');
  const [category,setCategory] = useState('');

  async function load(){
    const params = `?q=${encodeURIComponent(q)}${category?`&category=${category}`:''}`;
    const data = await api.getEquipment(params);
    setItems(data);
  }

  useEffect(()=>{load()},[]);

  return (
    <div>
      <div style={{display:'flex',gap:10,marginBottom:10}}>
        <input placeholder='Search' value={q} onChange={e=>setQ(e.target.value)} />
        <select value={category} onChange={e=>setCategory(e.target.value)}>
          <option value=''>All</option>
          <option>Sports</option>
          <option>Lab</option>
          <option>Media</option>
          <option>Music</option>
        </select>
        <button onClick={load}>Refresh</button>
      </div>

      {user.role === 'admin' && <EquipmentForm onCreated={load} />}

      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(220px,1fr))',gap:12}}>
        {items.map(it=> <EquipmentCard key={it.id} item={it} onAction={load} user={user} />)}
      </div>
    </div>
  )
}