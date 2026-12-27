import {skills,analyze,summary,coverage} from './skills.mjs';
const get = selector => document.querySelector(selector);
function element(tag,text) {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}

get('#catalog').textContent=Object.keys(skills).join(' · ');
get('#example').onclick=()=>{
  get('#job').value='Build React applications with Node.js, PostgreSQL and Docker.';
  get('#resume').value='Built a React ticket dashboard.\nImplemented Node.js endpoints backed by Postgres.';
};

function render(rows,evidence) {
  const result=get('#result');
  result.replaceChildren();
  if (!rows.length) {
    result.textContent='No recognized skills in the description. Check the list above.';
    return;
  }
  result.append(element('strong',coverage(rows)+'%'),
    element('p',rows.filter(r=>r.found).length+' of '+rows.length+' recognized skills mentioned. This measures word coverage only.'));
  for (const {skill,found} of rows) {
    const line=element('article','');
    if (!found) line.className='missing';
    line.append(element('b',skill+(found?' · Mentioned':' · No match')),
      element('div',found ? evidence?.find(r=>r.skill===skill)?.evidence ?? 'Source text was not saved.'
        : 'If you used this skill, describe a specific task and outcome.'));
    result.append(line);
  }
}

async function history(options) {
  const status=get('[role=status]');
  try {
    const response=await fetch('/history',options);
    if (!response.ok) throw new Error();
    const reports=await response.json();
    get('#history').replaceChildren(...reports.map(report=>{
      const button=element('button','#'+report.id+' · '+coverage(report.results)+'% · '+new Date(report.created).toLocaleString());
      button.onclick=()=>render(report.results);
      return button;
    }));
    status.textContent=reports.length?'Select a snapshot to inspect earlier matches.':'No saved checks.';
  } catch {
    status.textContent='History unavailable. Run the local server and try again.';
  }
}

get('form').onsubmit=event=>{
  event.preventDefault();
  const evidence=analyze(get('#job').value,get('#resume').value);
  const rows=summary(evidence);
  render(rows,evidence);
  if (rows.length) history({method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(rows)});
};
get('#clear').onclick=()=>{
  if (window.confirm('Remove all saved checks?')) {
    get('#result').replaceChildren();
    history({method:'DELETE',headers:{'X-Clear':'yes'}});
  }
};
history();
