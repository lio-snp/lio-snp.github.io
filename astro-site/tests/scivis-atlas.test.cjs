const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const crypto = require('node:crypto');

const root = path.join(__dirname, '../public/projects/scivisrecipe');
const read = file => fs.readFileSync(path.join(root, file));
const { catalog, validateSelections, selectionLabel, fortnight } = vm.runInNewContext(
  read('collection.js') + '\n({catalog, validateSelections, selectionLabel, fortnight})'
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
