import { useState } from 'react'
import { createField, createMatch } from '../../services/matchService'

function CreateMatchDialog({ fields, onClose, onCreated, onReloadFields, sports }) {
  const [addingField, setAddingField] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [fieldId, setFieldId] = useState('')
  const [minimumMatchDate] = useState(() => new Date().toLocaleDateString('sv-SE'))

  async function submitMatch(event) {
    event.preventDefault()
    setErrorMessage('')
    setIsSubmitting(true)
    const formData = new FormData(event.currentTarget)

    try {
      await createMatch({
        title: formData.get('title'),
        description: formData.get('description'),
        date: formData.get('date'),
        time: formData.get('time'),
        ageRange: formData.get('ageRange'),
        maxPlayers: formData.get('maxPlayers'),
        fieldId: formData.get('fieldId'),
        sport: formData.get('sport'),
      })
      await onCreated()
      onClose()
    } catch (error) {
      setErrorMessage(error.message || 'Non è stato possibile pubblicare la partita.')
    } finally {
      setIsSubmitting(false)
    }
  }

  async function submitField(event) {
    event.preventDefault()
    setErrorMessage('')
    setIsSubmitting(true)
    const formData = new FormData(event.currentTarget)

    try {
      const newFieldId = await createField({
        name: formData.get('name'),
        street: formData.get('street'),
        image: formData.get('image'),
        hourlyRate: formData.get('hourlyRate'),
        neighborhood: formData.get('neighborhood'),
        postalCode: formData.get('postalCode'),
        city: formData.get('city'),
      })
      await onReloadFields(newFieldId)
      setFieldId(String(newFieldId))
      setAddingField(false)
    } catch (error) {
      setErrorMessage(error.message || 'Non è stato possibile aggiungere il campo.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-40 flex items-end justify-center bg-black/55 p-0 backdrop-blur-sm sm:items-center sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isSubmitting) onClose()
      }}
    >
      <section
        aria-labelledby="create-match-title"
        aria-modal="true"
        className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-t-3xl bg-(--bg) p-5 text-(--text) shadow-2xl sm:rounded-3xl sm:p-7"
        role="dialog"
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold" id="create-match-title">
              {addingField ? 'Aggiungi un campo' : 'Pubblica una partita'}
            </h2>
            <p className="mt-1 text-sm text-(--text)/65">
              {addingField
                ? 'Il campo verrà aggiunto alla zona indicata.'
                : 'La squadra e la disponibilità vengono create insieme alla partita.'}
            </p>
          </div>
          <button
            aria-label="Chiudi"
            className="rounded-full px-3 py-1 text-xl hover:bg-(--text)/5"
            disabled={isSubmitting}
            onClick={onClose}
            type="button"
          >
            ×
          </button>
        </div>

        {errorMessage && <p className="auth-feedback auth-feedback--error mb-4" role="alert">{errorMessage}</p>}

        {addingField ? (
          <form className="grid gap-4 sm:grid-cols-2" onSubmit={submitField}>
            <label className="auth-field sm:col-span-2">
              <span>Nome campo</span>
              <input className="match-form-input" maxLength={100} name="name" required />
            </label>
            <label className="auth-field sm:col-span-2">
              <span>Indirizzo</span>
              <input className="match-form-input" maxLength={180} name="street" required />
            </label>
            <label className="auth-field">
              <span>Quartiere</span>
              <input className="match-form-input" maxLength={100} name="neighborhood" required />
            </label>
            <label className="auth-field">
              <span>CAP</span>
              <input className="match-form-input" maxLength={12} name="postalCode" required />
            </label>
            <label className="auth-field">
              <span>Città</span>
              <input className="match-form-input" maxLength={100} name="city" required />
            </label>
            <label className="auth-field">
              <span>Tariffa oraria (€)</span>
              <input className="match-form-input" min="0" name="hourlyRate" required step="0.01" type="number" />
            </label>
            <label className="auth-field sm:col-span-2">
              <span>Immagine (URL facoltativo)</span>
              <input className="match-form-input" maxLength={1000} name="image" type="url" />
            </label>
            <div className="flex justify-between gap-3 sm:col-span-2">
              <button className="rounded-lg px-4 py-2 text-sm font-medium hover:bg-(--text)/5" onClick={() => setAddingField(false)} type="button">
                Indietro
              </button>
              <button className="auth-submit !mt-0 !h-11 !w-auto px-5 text-sm" disabled={isSubmitting} type="submit">
                {isSubmitting ? 'Salvataggio...' : 'Salva campo'}
              </button>
            </div>
          </form>
        ) : (
          <form className="grid gap-4 sm:grid-cols-2" onSubmit={submitMatch}>
            <label className="auth-field sm:col-span-2">
              <span>Titolo</span>
              <input className="match-form-input" maxLength={120} name="title" required />
            </label>
            <label className="auth-field">
              <span>Sport</span>
              <select className="match-form-input" defaultValue="" name="sport" required>
                <option disabled value="">Seleziona uno sport</option>
                {sports.map((sport) => <option key={sport} value={sport}>{sport}</option>)}
              </select>
            </label>
            <label className="auth-field">
              <span>Campo</span>
              <select
                className="match-form-input"
                name="fieldId"
                onChange={(event) => setFieldId(event.target.value)}
                required
                value={fieldId}
              >
                <option disabled value="">Seleziona un campo</option>
                {fields.map((field) => (
                  <option key={field.id_campo} value={field.id_campo}>
                    {field.nome} · {field.zona?.citta} · €{field.tariffa_oraria}/h
                  </option>
                ))}
              </select>
            </label>
            {!fields.length && (
              <p className="text-sm text-(--text)/65 sm:col-span-2">
                Aggiungi un campo per poter pubblicare una partita.
              </p>
            )}
            <label className="auth-field">
              <span>Data</span>
              <input
                className="match-form-input"
                min={minimumMatchDate}
                name="date"
                required
                type="date"
              />
            </label>
            <label className="auth-field">
              <span>Ora</span>
              <input className="match-form-input" name="time" required type="time" />
            </label>
            <label className="auth-field">
              <span>Numero massimo di giocatori</span>
              <input className="match-form-input" max="200" min="1" name="maxPlayers" required type="number" />
            </label>
            <label className="auth-field">
              <span>Età richiesta (facoltativa)</span>
              <input className="match-form-input" maxLength={50} name="ageRange" placeholder="Es. 18–35 anni" />
            </label>
            <label className="auth-field sm:col-span-2">
              <span>Descrizione</span>
              <textarea className="match-form-input min-h-24 resize-y" maxLength={2000} name="description" required />
            </label>
            <div className="flex flex-wrap items-center justify-between gap-3 sm:col-span-2">
              <button className="rounded-lg px-3 py-2 text-sm font-medium text-(--accent) hover:bg-(--text)/5" onClick={() => setAddingField(true)} type="button">
                + Aggiungi un campo
              </button>
              <button
                className="auth-submit !mt-0 !h-11 !w-auto px-5 text-sm"
                disabled={isSubmitting || !fields.length || !sports.length}
                type="submit"
              >
                {isSubmitting ? 'Pubblicazione...' : 'Pubblica partita'}
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  )
}

export default CreateMatchDialog
