import React, {useEffect, useState} from 'react'
import api from '../api'

export default function Requests({user}){
  const [requests,setRequests] = useState([]);

  async function load(){
    const data = await api.listRequests();
    setRequests(data);
  }
  useEffect(()=>{load()},[]);

  async function action(id,act){
    if (act === 'approve'){
      const due = prompt('Enter due date (YYYY-MM-DD) or leave blank for default 7 days:');
      await api.requestAction(id,act, due ? new Date(due).toISOString() : undefined);
    } else {
      await api.requestAction(id,act);
    }
    load();
  }

  return (
    <div style={{marginTop:20}}>
      <h3>Requests</h3>
      <table style={{width:'100%',borderCollapse:'collapse'}}>
        <thead><tr><th>Equip</th><th>By</th><th>Qty</th><th>Start</th><th>End</th><th>Due</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>
          {requests.map(r=> (
            <tr key={r.id} style={{borderTop:'1px solid #eee'}}>
              <td>{r.equipment_name}</td>
              <td>{r.borrower_name || ''}</td>
              <td>{r.quantity}</td>
              <td>{r.start_date}</td>
              <td>{r.end_date}</td>
              <td>{r.due_date ? new Date(r.due_date).toLocaleDateString() : '-'}</td>
              <td>{r.status}</td>
              <td>
                {user.role !== 'student' && r.status === 'pending' && (
                  <>
                    <button onClick={()=>action(r.id,'approve')}>Approve</button>
                    <button onClick={()=>action(r.id,'reject')}>Reject</button>
                  </>
                )}
                {user.role !== 'student' && r.status === 'approved' && (
                  <button onClick={()=>action(r.id,'issue')}>Issue</button>
                )}
                {user.role !== 'student' && r.status === 'issued' && (
                  <button onClick={()=>action(r.id,'mark_returned')}>Mark Returned</button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}