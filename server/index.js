const express = require('express');
const bodyParser = require('body-parser');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const db = require('./db');
const cron = require('node-cron');
const path = require('path');

const app = express();
app.use(cors());
app.use(bodyParser.json());

const SECRET = process.env.SECRET || 'dev_secret';

// Auth middleware
function auth(required=true) {
  return (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) return required ? res.status(401).json({error:'Missing token'}) : next();
    const token = authHeader.replace(/^Bearer /, '');
    try {
      const payload = jwt.verify(token, SECRET);
      req.user = payload;
      next();
    } catch (e) {
      return res.status(401).json({error:'Invalid token'});
    }
  };
}
function requireRole(role) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({error:'Not authenticated'});
    if (req.user.role !== role && req.user.role !== 'admin') return res.status(403).json({error:'Forbidden'});
    next();
  };
}

// Auth routes
app.post('/api/auth/signup', (req, res) => {
  const {name, email, password, role='student'} = req.body;
  if (!name || !email || !password) return res.status(400).json({error:'Missing fields'});
  const exists = db.getUserByEmail(email);
  if (exists) return res.status(400).json({error:'Email exists'});
  const id = db.createUser({name,email,password,role});
  const token = jwt.sign({id, role}, SECRET, {expiresIn: '8h'});
  res.json({token, user:{id, name, email, role}});
});

app.post('/api/auth/login', (req,res)=>{
  const {email,password} = req.body;
  const user = db.getUserByEmail(email);
  if (!user || user.password !== password) return res.status(401).json({error:'Invalid credentials'});
  const token = jwt.sign({id:user.id, role:user.role, name:user.name}, SECRET, {expiresIn:'8h'});
  res.json({token, user:{id:user.id,name:user.name,email:user.email,role:user.role}});
});

// Equipment endpoints
app.get('/api/equipment', auth(false), (req,res)=>{
  const {category, q, available} = req.query;
  const rows = db.listEquipment({category, q, available});
  res.json(rows);
});

app.post('/api/equipment', auth(), requireRole('admin'), (req,res)=>{
  const item = req.body;
  const id = db.createEquipment(item);
  res.json({id});
});

app.put('/api/equipment/:id', auth(), requireRole('admin'), (req,res)=>{
  db.updateEquipment(Number(req.params.id), req.body);
  res.json({ok:true});
});

app.delete('/api/equipment/:id', auth(), requireRole('admin'), (req,res)=>{
  db.deleteEquipment(Number(req.params.id));
  res.json({ok:true});
});

// Requests
app.post('/api/requests', auth(), (req,res)=>{
  const userId = req.user.id;
  const {equipment_id, quantity, start_date, end_date} = req.body;
  if (!equipment_id || !quantity || !start_date || !end_date) return res.status(400).json({error:'Missing fields'});
  try {
    const id = db.createRequest({borrower_id:userId,equipment_id,quantity,start_date,end_date});
    res.json({id});
  } catch (e) {
    res.status(400).json({error:e.message});
  }
});

app.get('/api/requests', auth(), (req,res)=>{
  const role = req.user?.role;
  const userId = req.user?.id;
  if (role === 'admin' || role === 'staff') {
    return res.json(db.listRequests());
  }
  res.json(db.listRequestsForUser(userId));
});

app.post('/api/requests/:id/action', auth(), (req,res)=>{
  const id = Number(req.params.id);
  const {action, due_date} = req.body; // action: approve | reject | issue | mark_returned
  const performer = req.user;
  try {
    if (action === 'approve' && due_date) {
      db.setDueDateForRequest(id, due_date);
    }
    db.performRequestAction(id, action, performer);
    // If approved without custom due_date, set default 7 days
    if (action === 'approve') {
      const reqRow = db.getRequest(id);
      if (!reqRow.due_date) {
        const defaultDue = new Date(Date.now() + 7*24*60*60*1000).toISOString();
        db.setDueDateForRequest(id, defaultDue);
      }
    }
    res.json({ok:true});
  } catch (e) {
    res.status(400).json({error:e.message});
  }
});

// Profile
app.get('/api/profile', auth(), (req,res)=>{
  const user = db.getUserById(req.user.id);
  res.json(user);
});

// Overdue checker - cron job (runs daily at 00:00). For testing you can change schedule.
cron.schedule('0 0 * * *', () => {
  try {
    const now = new Date().toISOString();
    const rows = db.raw.prepare("SELECT r.id, r.borrower_id, r.due_date, r.notification_sent, u.email, u.name, e.name as equipment_name FROM requests r JOIN users u ON u.id = r.borrower_id JOIN equipment e ON e.id = r.equipment_id WHERE r.status IN ('approved','issued') AND r.due_date IS NOT NULL AND datetime(r.due_date) < datetime('now') AND r.notification_sent = 0").all();
    rows.forEach(r => {
      // For this package we simulate notification by logging to console.
      console.log(`OVERDUE NOTICE -> Request ${r.id} (item: ${r.equipment_name}) for ${r.name} <${r.email}> was due on ${r.due_date}`);
      db.markNotificationSent(r.id);
    });
  } catch (err) {
    console.error('Overdue check failed', err);
  }
});

// Start server
const PORT = process.env.PORT || 4000;
app.listen(PORT, ()=>console.log('Server running on', PORT));