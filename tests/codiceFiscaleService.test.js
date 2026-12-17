import assert from 'node:assert/strict'
import test from 'node:test'
import { generateCodiceFiscale } from '../src/services/codiceFiscaleService.js'

test('calculates the codice fiscale from profile details', async () => {
  const code = await generateCodiceFiscale({
    nome: 'Mario',
    cognome: 'Rossi',
    dataNascita: '1990-01-01',
    sesso: 'M',
    comuneNascita: 'Roma',
    provinciaNascita: 'RM',
  })

  assert.equal(code, 'RSSMRA90A01H501W')
})

test('rejects a birthplace that is not in the municipality data', async () => {
  await assert.rejects(
    generateCodiceFiscale({
      nome: 'Mario',
      cognome: 'Rossi',
      dataNascita: '1990-01-01',
      sesso: 'M',
      comuneNascita: 'Not a real municipality',
      provinciaNascita: '',
    }),
    /municipality|place/i,
  )
})

test('calculates the codice fiscale for a person born abroad', async () => {
  const code = await generateCodiceFiscale({
    nome: 'Mario',
    cognome: 'Rossi',
    dataNascita: '1990-01-01',
    sesso: 'M',
    paeseNascita: 'US',
    comuneNascita: '',
    provinciaNascita: '',
  })

  assert.equal(code, 'RSSMRA90A01Z404T')
})
