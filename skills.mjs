export const skills = {
  Java:['java'], JavaScript:['javascript','js'], TypeScript:['typescript','ts'],
  React:['react','react.js','reactjs'], 'Node.js':['node.js','nodejs','node'],
  'Next.js':['next.js','nextjs'], Python:['python'], Django:['django'],
  'C++':['c++'], 'C#':['c#'], Go:['golang','go'], Rust:['rust'],
  'Spring Boot':['spring boot'], SQL:['sql'], PostgreSQL:['postgres','postgresql'],
  MongoDB:['mongodb','mongo'], MySQL:['mysql'], Redis:['redis'],
  REST:['rest','restful'], GraphQL:['graphql'], Docker:['docker'],
  Kubernetes:['kubernetes','k8s'], AWS:['aws','amazon web services'],
  Azure:['azure'], Kafka:['kafka'], Git:['git'], 'GitHub Actions':['github actions'],
  Linux:['linux'], Terraform:['terraform'], Jest:['jest'], Playwright:['playwright']
};

function matcher(aliases) {
  const escaped = aliases.map(alias=>alias.replace(/[.+]/g,'\\$&'));
  if (aliases.includes('js')) escaped[aliases.indexOf('js')] = '(?<!\\.)js';
  return new RegExp('(?:^|[^a-z0-9_])(?:'+escaped.join('|')+')(?![a-z0-9_])','i');
}

export function analyze(job,resume) {
  const lines = resume.split(/[\r\n]+/).map(line=>line.trim()).filter(Boolean);
  const results = [];
  for (const [skill,aliases] of Object.entries(skills)) {
    const pattern = matcher(aliases);
    if (pattern.test(job)) results.push({skill,evidence:lines.find(line=>pattern.test(line)) || ''});
  }
  return results;
}

export function summary(results) {
  return results.map(({skill,evidence})=>({skill,found:Boolean(evidence)}));
}

export function coverage(rows) {
  return rows.length ? Math.round(100*rows.filter(r=>r.found).length/rows.length) : null;
}
