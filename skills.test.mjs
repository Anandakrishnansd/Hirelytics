import {test} from 'node:test';
import assert from 'node:assert/strict';
import {analyze,summary,coverage} from './skills.mjs';

test('distinct words and punctuation',()=>{
  const rows=summary(analyze('Java, SQL, C++, C#, React','JavaScript MySQL C++ C# reactive'));
  assert.deepEqual(rows.filter(row=>row.found).map(row=>row.skill),['C++','C#']);
});
test('aliases count once and preserve the first evidence line',()=>{
  const rows=analyze('Postgres, PostgreSQL, k8s','Project\nBuilt on POSTGRESQL.\nUsed postgres');
  assert.equal(rows.length,2);
  assert.equal(rows[0].evidence,'Built on POSTGRESQL.');
  assert.equal(coverage(summary(rows)),50);
});
test('no recognized terms produces no score',()=>{
  assert.equal(coverage(summary(analyze('clear communication','Java'))),null);
});
test('summary excludes source text',()=>{
  assert.deepEqual(summary(analyze('React','private name React')),[{skill:'React',found:true}]);
});
