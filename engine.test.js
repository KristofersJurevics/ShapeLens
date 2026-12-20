const test = require('node:test')
const assert = require('node:assert/strict')
const compare = require('./engine')
const {spawnSync} = require('node:child_process')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
for (const [name,a,b,expected] of [
  ['ignore values',{x:2},{x:4},[]],
  ['nested removal',{x:[{id:1}]},{x:[{}]},['Breaking']],
  ['nullable',1,null,['Breaking']],
  ['empty array',[],[1],['Review']],
  ['reordering',[1,'a'],['b',2],[]],
  ['union narrowing',[1,false],[1],['Review']],
  ['union widening',[1],[1,false],['Breaking']],
  ['new field',{}, {x:1},['Added']],
  ['prototype key', JSON.parse('{"__proto__":1}'),{},['Breaking']]
]) test(name,()=>assert.deepEqual(compare(a,b).map(c=>c.risk),expected))
test('quoted paths',()=>assert.equal(compare({}, {'a.b':1})[0].path,'$["a.b"]'))
test('depth limit',()=>assert.throws(()=>compare(JSON.parse('['.repeat(151)+'0'+']'.repeat(151)),[])))
test('CLI exit codes',()=>{
  const run = file=>spawnSync(process.execPath,['cli.js','examples/v1.json',file]).status
  assert.equal(run('examples/v1.json'),0)
  assert.equal(run('examples/v2.json'),1)
  assert.equal(run('cli.js'),2)
})
test('CLI identifies the file with invalid JSON',()=>{
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'shapelens-'))
  const candidate = path.join(directory, 'candidate.json')
  try {
    fs.writeFileSync(candidate, '{"x":1,}')
    const result = spawnSync(process.execPath, ['cli.js', 'examples/v1.json', candidate], {encoding: 'utf8'})
    assert.equal(result.status, 2)
    assert.equal(result.stdout, '')
    assert.match(result.stderr, /Invalid JSON input/)
    assert.ok(result.stderr.includes(candidate))
  } finally {
    fs.rmSync(directory, {recursive: true, force: true})
  }
})
test('CLI accepts UTF-8 BOMs on either JSON input',()=>{
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'shapelens-'))
  const baseline = path.join(directory, 'baseline.json')
  const candidate = path.join(directory, 'candidate.json')
  const run = (before, after) => spawnSync(process.execPath, ['cli.js', before, after], {encoding: 'utf8'})
  try {
    fs.writeFileSync(baseline, '\uFEFF' + fs.readFileSync('examples/v1.json', 'utf8'))
    fs.writeFileSync(candidate, '\uFEFF' + fs.readFileSync('examples/v2.json', 'utf8'))
    const expected = run('examples/v1.json', 'examples/v2.json')
    for (const [before, after] of [[baseline, 'examples/v2.json'], ['examples/v1.json', candidate], [baseline, candidate]]) {
      const result = run(before, after)
      assert.equal(result.status, 1)
      assert.equal(result.stdout, expected.stdout)
      assert.equal(result.stderr, '')
    }
  } finally {
    fs.rmSync(directory, {recursive: true, force: true})
  }
})
