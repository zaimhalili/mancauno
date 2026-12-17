import { useEffect, useRef, useState } from 'react'
import { useAuth } from '../../context/useAuth'
import { uploadVenueImage } from '../../services/avatarService'
import { createField, createMatch } from '../../services/matchService'
import footballPitch from '../../assets/feed/football1.jpg'
import { notify } from '../../lib/notifications'

const sportLabels = {
  Calcio: 'Football',
  Basket: 'Basketball',
  Pallavolo: 'Volleyball',
  Tennis: 'Tennis',
}

function CreateMatchDialog({ fields, onClose, onCreated, onReloadFields, sports }) {
  const { user } = useAuth()
  const [addingField, setAddingField] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [fieldId, setFieldId] = useState('')
  const [fieldImage, setFieldImage] = useState(null)
  const [fieldImagePreview, setFieldImagePreview] = useState('')
  const [fieldImageUrl, setFieldImageUrl] = useState('')
  const [venuePreviewFailed, setVenuePreviewFailed] = useState(false)
  const fieldImageInput = useRef(null)
  const [minimumMatchDate] = useState(() => new Date().toLocaleDateString('sv-SE'))
  const selectedField = fields.find((field) => String(field.id_campo) === fieldId)

  useEffect(() => () => {
    if (fieldImagePreview) URL.revokeObjectURL(fieldImagePreview)
  }, [fieldImagePreview])

  function handleFieldImageChange(event) {
    const file = event.currentTarget.files?.[0] ?? null
    setFieldImage(file)
    setFieldImagePreview(file ? URL.createObjectURL(file) : '')
    if (file) setFieldImageUrl('')
    setVenuePreviewFailed(false)
  }

  function handleFieldImageUrlChange(event) {
    const url = event.currentTarget.value
    setFieldImageUrl(url)
    if (url) {
      setFieldImage(null)
      setFieldImagePreview('')
      if (fieldImageInput.current) fieldImageInput.current.value = ''
    }
    setVenuePreviewFailed(false)
  }

  async function submitMatch(event) {
    event.preventDefault()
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
      notify(error.message || 'Could not publish the match.')
    } finally {
      setIsSubmitting(false)
    }
  }

  async function submitField(event) {
    event.preventDefault()
    setIsSubmitting(true)
    const formData = new FormData(event.currentTarget)

    try {
      const selectedImage = fieldImage?.size
        ? await uploadVenueImage(user.id, fieldImage)
        : fieldImageUrl.trim() || null
      const newFieldId = await createField({
        name: formData.get('name'),
        street: formData.get('street'),
        image: selectedImage,
        hourlyRate: formData.get('hourlyRate'),
        neighborhood: formData.get('neighborhood'),
        postalCode: formData.get('postalCode'),
        city: formData.get('city'),
      })
      await onReloadFields(newFieldId)
      setFieldId(String(newFieldId))
      setAddingField(false)
      notify('Venue added.', 'success')
    } catch (error) {
      notify(error.message || 'Could not add the venue.')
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
        className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-t-3xl bg-(--bg) p-5 text-(--text) sm:rounded-3xl sm:p-7"
        role="dialog"
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold" id="create-match-title">
              {addingField ? 'Add a venue' : 'Create a match'}
            </h2>
            <p className="mt-1 text-sm text-(--text)/65">
              {addingField
                ? 'Add venue details only. Choose a match date and time after returning to the match form.'
                : 'The team and its available places are created with the match.'}
            </p>
          </div>
          <button
            aria-label="Close"
            className="rounded-full px-3 py-1 text-xl hover:bg-(--text)/5"
            disabled={isSubmitting}
            onClick={onClose}
            type="button"
          >
            ×
          </button>
        </div>

        {addingField ? (
          <form className="grid gap-4 sm:grid-cols-2" onSubmit={submitField}>
            <label className="auth-field sm:col-span-2">
              <span>Venue name</span>
              <input className="match-form-input" maxLength={100} name="name" required />
            </label>
            <label className="auth-field sm:col-span-2">
              <span>Street address</span>
              <input className="match-form-input" maxLength={180} name="street" required />
            </label>
            <label className="auth-field">
              <span>Neighborhood</span>
              <input className="match-form-input" maxLength={100} name="neighborhood" required />
            </label>
            <label className="auth-field">
              <span>Postal code</span>
              <input className="match-form-input" maxLength={12} name="postalCode" required />
            </label>
            <label className="auth-field">
              <span>City</span>
              <input className="match-form-input" maxLength={100} name="city" required />
            </label>
            <label className="auth-field">
              <span>Hourly rate (€)</span>
              <input className="match-form-input" max="999999.99" min="0" name="hourlyRate" required step="0.01" type="number" />
            </label>
            <label className="auth-field sm:col-span-2">
              <span>Venue photo (optional, JPG/PNG/WebP under 5 MB)</span>
              <input
                accept="image/jpeg,image/png,image/webp"
                className="match-form-input"
                name="imageFile"
                onChange={handleFieldImageChange}
                ref={fieldImageInput}
                type="file"
              />
            </label>
            {(fieldImagePreview || fieldImageUrl.trim()) && (
              <img
                alt="Venue photo preview"
                className="max-h-40 w-full rounded-xl object-cover sm:col-span-2"
                onError={() => setVenuePreviewFailed(true)}
                src={venuePreviewFailed ? footballPitch : fieldImagePreview || fieldImageUrl.trim()}
              />
            )}
            <label className="auth-field sm:col-span-2">
              <span>Or paste a public image URL (optional)</span>
              <input
                className="match-form-input"
                maxLength={1000}
                name="imageUrl"
                onChange={handleFieldImageUrlChange}
                placeholder="https://example.com/venue.jpg"
                type="url"
                value={fieldImageUrl}
              />
            </label>
            <div className="flex justify-between gap-3 sm:col-span-2">
              <button className="rounded-lg px-4 py-2 text-sm font-medium hover:bg-(--text)/5" onClick={() => setAddingField(false)} type="button">
                Back
              </button>
              <button className="auth-submit !mt-0 !h-11 !w-auto px-5 text-sm" disabled={isSubmitting} type="submit">
                {isSubmitting ? 'Saving…' : 'Save venue'}
              </button>
            </div>
          </form>
        ) : (
          <form className="grid gap-4 sm:grid-cols-2" onSubmit={submitMatch}>
            <label className="auth-field sm:col-span-2">
              <span>Match title</span>
              <input className="match-form-input" maxLength={120} name="title" required />
            </label>
            <label className="auth-field">
              <span>Sport</span>
              <select className="match-form-input" defaultValue="" name="sport" required>
                <option disabled value="">Choose a sport</option>
                {sports.map((sport) => <option key={sport} value={sport}>{sportLabels[sport] || sport}</option>)}
              </select>
              {selectedField?.immagine && (
                <img
                  alt={`${selectedField.nome} venue`}
                  className="mt-2 max-h-32 w-full rounded-xl object-cover"
                  onError={() => setVenuePreviewFailed(true)}
                  src={venuePreviewFailed ? footballPitch : selectedField.immagine}
                />
              )}
            </label>
            <div className="auth-field">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="match-venue">Venue</label>
                <button
                  className="text-xs font-semibold text-(--accent) hover:underline"
                  onClick={() => setAddingField(true)}
                  type="button"
                >
                  + Add venue
                </button>
              </div>
              <select
                className="match-form-input"
                id="match-venue"
                name="fieldId"
                onChange={(event) => {
                  setFieldId(event.target.value)
                  setVenuePreviewFailed(false)
                }}
                required
                value={fieldId}
              >
                <option disabled value="">Choose a venue</option>
                {fields.map((field) => (
                  <option key={field.id_campo} value={field.id_campo}>
                    {field.nome} · {field.zona?.citta} · €{field.tariffa_oraria}/hr
                  </option>
                ))}
              </select>
            </div>
            {!fields.length && (
              <p className="text-sm text-(--text)/65 sm:col-span-2">
                Add a venue before you can publish a match.
              </p>
            )}
            <label className="auth-field">
              <span>Match date</span>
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
              <span>Team capacity (players)</span>
              <input className="match-form-input" max="200" min="1" name="maxPlayers" required type="number" />
            </label>
            <label className="auth-field">
              <span>Age range (optional)</span>
              <input className="match-form-input" maxLength={50} name="ageRange" placeholder="e.g. 18–35 years" />
            </label>
            <label className="auth-field sm:col-span-2">
            <span>Description (optional)</span>
            <textarea
              className="match-form-input min-h-24 resize-y"
              maxLength={2000}
              name="description"
              placeholder="Add any useful details for players"
            />
            </label>
            <div className="flex flex-wrap items-center justify-between gap-3 sm:col-span-2">
              <button
                className="auth-submit !mt-0 !h-11 !w-auto px-5 text-sm"
                disabled={isSubmitting || !fields.length || !sports.length}
                type="submit"
              >
                {isSubmitting ? 'Publishing…' : 'Publish match'}
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  )
}

export default CreateMatchDialog
