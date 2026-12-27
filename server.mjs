import {DatabaseSync} from 'node:sqlite';
import {createServer} from 'node:http';
import {readFileSync} from 'node:fs';
import {skills} from './skills.mjs';

const db = new DatabaseSync(process.env.DB || 'history.sqlite');
db.exec('CREATE TABLE IF NOT EXISTS reports(id INTEGER PRIMARY KEY AUTOINCREMENT, created TEXT, results TEXT)');
const assets = new Map(['index.html','skills.mjs','app.mjs'].map(file=>['/'+file,readFileSync(file)]));
const port = Number(process.env.PORT || 3211);
const host = '127.0.0.1:'+port;

function valid(rows) {
  return Array.isArray(rows) && rows.length>0 && rows.length<=Object.keys(skills).length &&
    rows.every(r=>r && Object.keys(r).length===2 && typeof r.skill==='string' &&
      Object.hasOwn(skills,r.skill) && typeof r.found==='boolean') &&
    new Set(rows.map(r=>r.skill)).size===rows.length;
}

createServer(async (req,res)=>{
  const send = (status,data) => res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'}).end(JSON.stringify(data));
  if (req.headers.host!==host || (req.headers.origin && req.headers.origin!=='http://'+host))
    return send(403,'Local requests only');
  const path = req.url==='/'?'/index.html':req.url;
  if (assets.has(path)) return res.writeHead(200,{'Content-Type':path.endsWith('.html')?'text/html; charset=utf-8':'text/javascript; charset=utf-8'}).end(assets.get(path));
  if (path!=='/history') return send(404,'Unknown route');
  try {
    if (req.method==='POST') {
      if (req.headers['content-type']!=='application/json') return send(415,'Expected JSON');
      let body='';
      for await (const chunk of req) {
        body+=chunk;
        if (body.length>4096) return send(413,'Too large');
      }
      const rows=JSON.parse(body);
      if (!valid(rows)) return send(400,'Invalid summary');
      db.prepare('INSERT INTO reports(created,results) VALUES(?,?)').run(new Date().toISOString(),JSON.stringify(rows));
      db.exec('DELETE FROM reports WHERE id NOT IN (SELECT id FROM reports ORDER BY id DESC LIMIT 20)');
    } else if (req.method==='DELETE' && req.headers['x-clear']==='yes') {
      db.exec('DELETE FROM reports');
    } else if (req.method!=='GET') return send(405,'Unsupported request');
    send(200,db.prepare('SELECT * FROM reports ORDER BY id DESC').all().map(r=>({...r,results:JSON.parse(r.results)})));
  } catch (error) {
    send(error instanceof SyntaxError?400:500,'Could not process report');
  }
}).listen(port,'127.0.0.1',()=>console.log('http://'+host));
