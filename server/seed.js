// seed.js - creates initial users and equipment
const path = require('path');
const Database = require('better-sqlite3');
const fs = require('fs');

const dbPath = path.join(__dirname, 'data.db');
const db = new Database(dbPath);
const schemaPath = path.join(__dirname, 'schema.sql');
if (fs.existsSync(schemaPath)) db.exec(fs.readFileSync(schemaPath, 'utf8'));

db.prepare(`INSERT OR IGNORE INTO users (id,name,email,password,role) VALUES
(1,'Alice Student','alice@example.com','password','student'),
(2,'Bob Staff','bob@example.com','password','staff'),
(3,'Admin User','admin@example.com','password','admin')`).run();

db.prepare(`INSERT OR IGNORE INTO equipment (id,name,category,condition,quantity,description) VALUES
(1,'Football','Sports','Good',5,'Official size football'),
(2,'Microscope','Lab','Good',3,'Compound microscope'),
(3,'DSLR Camera','Media','Good',2,'Canon DSLR for events'),
(4,'Violin','Music','Fair',2,'Student-size violin')`).run();

console.log('Seed data applied (server/data.db)');