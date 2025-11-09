const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const DB_PATH = path.join(__dirname, 'data.db');
const db = new Database(DB_PATH);

const schemaPath = path.join(__dirname, 'schema.sql');
if (fs.existsSync(schemaPath)) {
  const schema = fs.readFileSync(schemaPath, 'utf8');
  db.exec(schema);
}

module.exports = {
  raw: db,
  getUserByEmail(email){
    return db.prepare('SELECT id,name,email,password,role FROM users WHERE email = ?').get(email);
  },
  createUser({name,email,password,role}){
    const info = db.prepare('INSERT INTO users (name,email,password,role) VALUES (?,?,?,?)').run(name,email,password,role||'student');
    return info.lastInsertRowid;
  },
  getUserById(id){
    return db.prepare('SELECT id,name,email,role FROM users WHERE id=?').get(id);
  },
  createEquipment({name,category,condition,quantity,description}){
    const info = db.prepare('INSERT INTO equipment (name,category,condition,quantity,description) VALUES (?,?,?,?,?)').run(name,category,condition,quantity||1,description||'');
    return info.lastInsertRowid;
  },
  listEquipment({category,q,available} = {}){
    const sql = `SELECT e.*, (e.quantity - IFNULL(b.booked,0)) as available FROM equipment e LEFT JOIN (SELECT equipment_id, SUM(quantity) as booked FROM requests WHERE status IN ('approved','issued') AND date(end_date) >= date('now') GROUP BY equipment_id) b ON b.equipment_id = e.id`;
    const rows = db.prepare(sql).all();
    return rows.filter(r=>{
      if (category && r.category !== category) return false;
      if (q && !r.name.toLowerCase().includes(q.toLowerCase())) return false;
      if (available === 'true' && r.available <= 0) return false;
      return true;
    });
  },
  updateEquipment(id, fields){
    const keys = Object.keys(fields);
    if (!keys.length) return;
    const sets = keys.map(k=>`${k} = ?`).join(',');
    const vals = keys.map(k=>fields[k]);
    vals.push(id);
    db.prepare(`UPDATE equipment SET ${sets} WHERE id = ?`).run(...vals);
  },
  deleteEquipment(id){
    db.prepare('DELETE FROM equipment WHERE id = ?').run(id);
  },
  createRequest({borrower_id,equipment_id,quantity,start_date,end_date}){
    const item = db.prepare('SELECT * FROM equipment WHERE id = ?').get(equipment_id);
    if (!item) throw new Error('Equipment not found');
    const overlapSql = `SELECT SUM(quantity) as booked FROM requests WHERE equipment_id = ? AND status IN ('approved','issued') AND NOT (date(end_date) < date(?) OR date(start_date) > date(?))`;
    const row = db.prepare(overlapSql).get(equipment_id, start_date, end_date);
    const booked = row?.booked || 0;
    if (booked + quantity > item.quantity) throw new Error('Requested quantity not available for the selected period');
    const info = db.prepare('INSERT INTO requests (borrower_id,equipment_id,quantity,start_date,end_date,status,created_at) VALUES (?,?,?,?,?,?,datetime("now"))').run(borrower_id,equipment_id,quantity,start_date,end_date,'pending');
    return info.lastInsertRowid;
  },
  listRequests(){
    return db.prepare('SELECT r.*, u.name as borrower_name, e.name as equipment_name FROM requests r JOIN users u on u.id = r.borrower_id JOIN equipment e on e.id = r.equipment_id ORDER BY r.created_at DESC').all();
  },
  listRequestsForUser(userId){
    return db.prepare('SELECT r.*, e.name as equipment_name FROM requests r JOIN equipment e on e.id = r.equipment_id WHERE r.borrower_id = ? ORDER BY r.created_at DESC').all(userId);
  },
  getRequest(id){
    return db.prepare('SELECT * FROM requests WHERE id = ?').get(id);
  },
  performRequestAction(id, action, performer){
    const req = this.getRequest(id);
    if (!req) throw new Error('Request not found');
    if (!['admin','staff'].includes(performer.role)) throw new Error('Only staff or admin can perform this action');
    if (action === 'approve'){
      if (req.status !== 'pending') throw new Error('Only pending requests can be approved');
      const item = db.prepare('SELECT * FROM equipment WHERE id = ?').get(req.equipment_id);
      const overlapSql = `SELECT SUM(quantity) as booked FROM requests WHERE equipment_id = ? AND status IN ('approved','issued') AND NOT (date(end_date) < date(?) OR date(start_date) > date(?))`;
      const row = db.prepare(overlapSql).get(req.equipment_id, req.start_date, req.end_date);
      const booked = row?.booked || 0;
      if (booked + req.quantity > item.quantity) throw new Error('Not enough quantity available to approve');
      db.prepare('UPDATE requests SET status = ?, updated_at = datetime("now") WHERE id = ?').run('approved', id);
    } else if (action === 'reject'){
      db.prepare('UPDATE requests SET status = ?, updated_at = datetime("now") WHERE id = ?').run('rejected', id);
    } else if (action === 'issue'){
      if (req.status !== 'approved') throw new Error('Only approved requests can be issued');
      db.prepare('UPDATE requests SET status = ?, issued_by = ?, issued_at = datetime("now") WHERE id = ?').run('issued', performer.id, id);
    } else if (action === 'mark_returned'){
      if (!['issued'].includes(req.status)) throw new Error('Only issued requests can be marked returned');
      db.prepare('UPDATE requests SET status = ?, returned_at = datetime("now"), updated_at = datetime("now") WHERE id = ?').run('returned', id);
    } else {
      throw new Error('Unknown action');
    }
  },
  setDueDateForRequest(id, due_date){
    db.prepare('UPDATE requests SET due_date = ?, updated_at = datetime("now") WHERE id = ?').run(due_date, id);
  },
  markNotificationSent(id){
    db.prepare('UPDATE requests SET notification_sent = 1 WHERE id = ?').run(id);
  }
};
