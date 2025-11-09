const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:4000';
function tokenHeader(){
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}
export default {
  signup: (payload) => fetch(API_BASE + '/api/auth/signup',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)}).then(r=>r.json()),
  login: (payload) => fetch(API_BASE + '/api/auth/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)}).then(r=>r.json()),
  getEquipment: (params='') => fetch(API_BASE + '/api/equipment' + params,{headers:tokenHeader()}).then(r=>r.json()),
  createEquipment: (payload) => fetch(API_BASE + '/api/equipment',{method:'POST',headers:{...tokenHeader(),'Content-Type':'application/json'},body:JSON.stringify(payload)}).then(r=>r.json()),
  createRequest: (payload) => fetch(API_BASE + '/api/requests',{method:'POST',headers:{...tokenHeader(),'Content-Type':'application/json'},body:JSON.stringify(payload)}).then(r=>r.json()),
  listRequests: () => fetch(API_BASE + '/api/requests',{headers:tokenHeader()}).then(r=>r.json()),
  requestAction: (id, action, due_date) => fetch(API_BASE + `/api/requests/${id}/action`,{method:'POST',headers:{...tokenHeader(),'Content-Type':'application/json'},body:JSON.stringify({action,due_date})}).then(r=>r.json()),
  profile: () => fetch(API_BASE + '/api/profile',{headers:tokenHeader()}).then(r=>r.json())
};