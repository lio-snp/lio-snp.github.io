const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const crypto = require('node:crypto');

const root = path.join(__dirname, '../public/projects/scivisrecipe');
const read = file => fs.readFileSync(path.join(root, file));
const { catalog, labs, citations, journal, validateSelections, selectionLabel, fortnight } = vm.runInNewContext(
  read('collection.js') + '\n({catalog, labs, citations, journal, validateSelections, selectionLabel, fortnight})'
);

test('Atlas dates use the study calendar even in another time zone', () => {
  assert.equal(selectionLabel(fortnight('2026-12-31')), '16–31 Dec 2026');
  assert.equal(selectionLabel(fortnight('2027-01-15')), '1–15 Jan 2027');
  assert.equal(selectionLabel(fortnight('2028-02-16')), '16–29 Feb 2028');
});

test('curated studies must link to earlier work and carry both views', () => {
  const row = {id:'dot-first', date:'2027-01-02', role:1, logic:0, name:'Operand location',
    title:'Where is the product?', reading:'Follow P.', limit:'Only for pointwise operations.',
    related:['raft'], versions:['In place','In a row']};
  const other = {...row, id:'dot-second'};
  validateSelections([row,other]);
  for(const change of [{id:'../hidden'},{name:'<img>'},{title:'" onload="x'},{date:'2027-02-29'},
    {related:['missing']},{versions:[]},{localPath:'/private'},{role:7},{id:'dot-case-off'}]){
    assert.throws(()=>validateSelections([{...row,...change}]));
  }
  assert.throws(()=>validateSelections([row,row]));
  assert.throws(()=>validateSelections([row,other,{...row,id:'dot-third'}]));
});

test('published pairs are complete, distinct, and present in the manifest', () => {
  const rows = JSON.parse(read('selections.json'));
  validateSelections(rows);
  const files = new Set(), hashes = new Set();
  for(const c of [...catalog,...rows]){
    for(const suffix of c.versions ? ['', '-off'] : ['']){
      const file = c.id + suffix + '.png';
      const image = read('art/'+file);
      assert.equal(image.readUInt32BE(0), 0x89504e47);
      const sha = crypto.createHash('sha256').update(image).digest('hex');
      if(c.id.startsWith('dot-')) assert(!hashes.has(sha), file+' duplicates another image');
      hashes.add(sha);
      files.add(file);
    }
  }
  for(const file of fs.readdirSync(path.join(root,'art'))){
    if(file.startsWith('dot-')) assert(files.has(file), 'Unlisted asset '+file);
  }
});

test('the collection, notes and interactive recipes resolve to real drawings', () => {
  const ids = new Set(catalog.map(c=>c.id));
  assert.equal(ids.size, catalog.length);
  for(const entry of catalog){
    for(const key of entry.related) assert(ids.has(key), key);
    if(entry.ref) assert(citations[entry.ref], entry.ref);
  }
  for(const [id] of journal) assert(ids.has(id), id);
  for(const [id,lab] of Object.entries(labs)){
    assert(ids.has(id), id);
    assert.equal(lab.steps.length, 4);
    assert.equal(lab.refs.length, lab.links.length);
    for(const ref of lab.refs) assert(ids.has(ref), ref);
  }
});

test('the moving markers and the thermometer traces preserve the stated comparisons', () => {
  const {spotX, temperature} = vm.runInNewContext(read('illustrations.js')+'\n({spotX,temperature})');
  const hits = Array.from(spotX, ([orange,blue])=>{
    assert.equal(orange[2],0);
    return blue.indexOf(0);
  });
  assert.deepEqual(hits,[3,2,1]);
  const [target,late,flat,high]=temperature;
  assert.equal(target.length,25);
  for(const trace of [late,flat,high]){
    assert.equal(trace.length,target.length);
    const mse=trace.reduce((sum,v,i)=>sum+(v-target[i])**2,0)/trace.length;
    assert.equal(mse.toFixed(2),'21.28');
  }
  assert.deepEqual(late.slice(2),target.slice(0,-2));
  assert(Math.max(...flat)<32);
  assert(high.every((v,i)=>Math.abs(v-target[i]-4.613025)<1e-6));
});
