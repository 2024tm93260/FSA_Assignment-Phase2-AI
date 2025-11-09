import React, {useState} from 'react'
import api from '../api'

export default function EquipmentForm({onCreated}){
  const [name,setName]=useState('');
  const [category,setCategory]=useState('Sports');
  const [condition,setCondition]=useState('Good');
  const [quantity,setQuantity]=useState(1);

  async function submit(e){
    e.preventDefault();
    const res = await api.createEquipment({name,category,condition,quantity});
    onCreated && onCreated();
  }
  return (
    <form onSubmit={submit} style={{marginBottom:10}}>
      <h4>Add equipment (admin)</h4>
      <input placeholder='Name' value={name} onChange={e=>setName(e.target.value)} />
      <select value={category} onChange={e=>setCategory(e.target.value)}>
        <option>Sports</option><option>Lab</option><option>Media</option><option>Music</option>
      </select>
      <input placeholder='Condition' value={condition} onChange={e=>setCondition(e.target.value)} />
      <input type='number' value={quantity} min={1} onChange={e=>setQuantity(Number(e.target.value))} />
      <button type='submit'>Create</button>
    </form>
  )
}