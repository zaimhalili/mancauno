import { calculateFiscalCode, getForeignCountries } from 'codice-fiscale-ts'

export async function getCodiceFiscaleCountries() {
  const countries = await getForeignCountries()
  const displayNames = new Intl.DisplayNames(['en'], { type: 'region' })

  return countries
    .map(([, code]) => ({ code, name: displayNames.of(code) ?? code }))
    .sort((first, second) => first.name.localeCompare(second.name))
}

export async function generateCodiceFiscale({
  nome,
  cognome,
  dataNascita,
  sesso,
  paeseNascita = 'IT',
  comuneNascita,
  provinciaNascita = '',
}) {
  const firstName = nome?.trim() ?? ''
  const lastName = cognome?.trim() ?? ''
  const birthPlace = comuneNascita?.trim() ?? ''
  const birthCountry = (paeseNascita?.trim() || 'IT').toUpperCase()

  if (!firstName || !lastName || !dataNascita || !sesso || !birthCountry) {
    throw new Error('Enter your name, birth date, sex, and country of birth.')
  }

  if (birthCountry !== 'IT') {
    try {
      return await calculateFiscalCode({
        firstName,
        lastName,
        birthDate: dataNascita,
        gender: sesso,
        foreignCountry: birthCountry,
      })
    } catch {
      throw new Error('We could not calculate the tax code for that country. Check the selected country and your details.')
    }
  }

  if (!birthPlace) {
    throw new Error('Enter your Italian municipality of birth.')
  }

  try {
    return await calculateFiscalCode({
      firstName,
      lastName,
      birthDate: dataNascita,
      gender: sesso,
      birthPlace,
      ...(provinciaNascita?.trim()
        ? { birthProvince: provinciaNascita.trim().toUpperCase() }
        : {}),
    })
  } catch {
    throw new Error('We could not find that municipality. Check its spelling and province code.')
  }
}
