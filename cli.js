#!/usr/bin/env node
const compare = require('./engine')
const fs = require('node:fs')
const args = process.argv.slice(2)
const parse = file => {
  const input = fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '')
  try {
    return JSON.parse(input)
  } catch (error) {
    if (error instanceof SyntaxError) throw Error(`Invalid JSON input: ${file}`)
    throw error
  }
}
try {
  if (args.length !== 2) throw Error('Usage: node cli.js baseline.json candidate.json')
  const changes = compare(...args.map(parse))
  console.log(JSON.stringify(changes, null, 2))
  if (changes.some(c => c.risk === 'Breaking')) process.exitCode = 1
} catch (error) {
  console.error(error.message)
  process.exitCode = 2
}
