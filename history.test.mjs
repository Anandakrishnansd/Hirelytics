import {test} from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {analyze,summary,coverage} from './skills.mjs';

test('example, validation, bounded history and clearing', {timeout:6000}, async t=>{
  const child=spawn(process.execPath,['server.mjs'],{env:{...process.env,DB:':memory:',PORT:'3221'}});
  t.after(()=>child.kill());
  const host=String((await once(child.stdout,'data'))[0]).trim();
  for (const route of ['/','/skills.mjs','/app.mjs']) assert.equal((await fetch(host+route)).status,200);
  const url=host+'/history';
  const evidence=analyze('React Node.js PostgreSQL Docker','React Node.js Postgres');
  const save=rows=>fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(rows)});
  assert.equal((await save(evidence)).status,400);
  assert.equal((await save([{skill:'private text',found:true}])).status,400);
  const rows=summary(evidence);
  assert.equal(coverage(rows),75);
  for (let i=0;i<21;i++) assert.equal((await save(rows)).status,200);
  const saved=await (await fetch(url)).json();
  assert.equal(saved.length,20);
  assert.deepEqual(saved[0].results,rows);
  assert.deepEqual(await (await fetch(url,{method:'DELETE',headers:{'X-Clear':'yes'}})).json(),[]);
});
