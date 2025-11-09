import React, {useState} from 'react'
import api from '../api'

export default function EquipmentCard({item,user,onAction}){
  const [reqQty,setReqQty] = useState(1);
  const [start,setStart] = useState('');
  const [end,setEnd] = useState('');
  const [msg,setMsg] = useState('');

  async function request(){
    setMsg('');
    const res = await api.createRequest({equipment_id:item.id,quantity:reqQty,start_date:start,end_date:end});
    if (res.error) setMsg(res.error);
    else { setMsg('Requested'); onAction && onAction(); }
  }

  return (
    <div style={{border:'1px solid #ddd',padding:10,borderRadius:6,background:'#fff'}}>
      <h4>{item.name}</h4>
      <div>Category: {item.category}</div>
      <div>Condition: {item.condition}</div>
      <div>Quantity: {item.quantity} | Available: {item.available}</div>
      <div style={{marginTop:8}}>Description: {item.description}</div>

      <div style={{marginTop:8}}>
        <input type='number' value={reqQty} min={1} max={item.quantity} onChange={e=>setReqQty(Number(e.target.value))} style={{width:70}} />
        <input type='date' value={start} onChange={e=>setStart(e.target.value)} />
        <input type='date' value={end} onChange={e=>setEnd(e.target.value)} />
        <button onClick={request}>Request</button>
      </div>
      {msg && <div style={{color:'green'}}>{msg}</div>}
    </div>
  )
}