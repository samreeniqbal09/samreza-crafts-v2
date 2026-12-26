import { useEffect, useState } from 'react'
import { categories, money } from './catalogue'
import styles from './gift-request.module.css'

function ReferencePhoto({ file }: { file: File }) {
  const [url, setUrl] = useState('')
  useEffect(() => {
    const source = URL.createObjectURL(file)
    setUrl(source)
    return () => URL.revokeObjectURL(source)
  }, [file])
  return <figure className={styles.photo}>
    {url && <img src={url} alt={file.name} />}
    <figcaption>{file.name}</figcaption>
  </figure>
}

export function GiftRequest() {
  const [preview, setPreview] = useState<FormData>()
  const [photos, setPhotos] = useState<File[]>([])
  const today = new Date()
  const minimum = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10)

  function selectPhotos(field: HTMLInputElement) {
    const files = Array.from(field.files ?? [])
    const valid = files.length <= 3 && files.every(file =>
      ['image/jpeg', 'image/png', 'image/webp'].includes(file.type) && file.size > 0 && file.size <= 5 * 1024 * 1024)
    field.setCustomValidity(valid ? '' : 'Choose up to three JPEG, PNG or WebP photos of up to 5 MB each.')
    setPhotos(valid ? files : [])
    if (!valid) field.reportValidity()
  }

  const references = photos.length > 0 && <div className={styles.photos}>
    {photos.map((file, index) => <ReferencePhoto key={index} file={file} />)}
  </div>

  return <>
    <form className="panel-body" hidden={!!preview} onSubmit={event => {
      event.preventDefault()
      const form = event.currentTarget
      const idea = form.elements.namedItem('idea') as HTMLTextAreaElement
      if (!idea.value.trim()) {
        idea.setCustomValidity('Describe the gift you would like to create.')
        idea.reportValidity()
        return
      }
      setPreview(new FormData(form))
      form.closest('dialog')?.scrollTo({ top: 0, behavior: 'instant' })
    }}>
      <p className="small">Preview your request locally. Photos and details stay on this device.</p>
      <label htmlFor="kind">Gift type</label>
      <select name="kind" id="kind" required defaultValue="">
        <option value="" disabled>Choose a gift type</option>
        {categories.slice(1).map(category => <option key={category}>{category}</option>)}
        <option>Other</option>
      </select>
      <label htmlFor="idea">What would you like to create?</label>
      <textarea name="idea" id="idea" required rows={4} maxLength={500}
        onInput={event => event.currentTarget.setCustomValidity('')} placeholder="Describe the gift, colours and details" />
      <label htmlFor="event">Occasion</label><input name="event" id="event" maxLength={60} placeholder="Optional" />
      <label htmlFor="limit">Budget (PKR)</label><input name="limit" id="limit" type="number" min="1" required />
      <label htmlFor="date">Preferred delivery date</label><input name="date" id="date" type="date" min={minimum} required />
      <label htmlFor="photos">Reference photos (optional)</label>
      <p id="photo-help" className="small">Up to three JPEG, PNG or WebP files, 5 MB each.</p>
      <input id="photos" type="file" multiple accept="image/jpeg,image/png,image/webp"
        aria-describedby="photo-help" onChange={event => selectPhotos(event.currentTarget)} />
      {references}
      {photos.length > 0 && <button type="button" className="link" onClick={event => {
        const field = event.currentTarget.form?.querySelector<HTMLInputElement>('#photos')
        if (field) field.value = ''
        setPhotos([])
      }}>Remove photos</button>}
      <button className="btn">Preview request</button>
    </form>
    {preview && <div className="panel-body checkout-info">
      <h3>Request preview</h3>
      <p className="small">Your request has not been sent.</p>
      <h3>{String(preview.get('kind'))}</h3>
      <p>{String(preview.get('idea'))}</p>
      <p className="total">Budget {money(Number(preview.get('limit')))}</p>
      <p>Preferred date {String(preview.get('date'))}</p>
      {Boolean(preview.get('event')) && <p>Occasion: {String(preview.get('event'))}</p>}
      {references}
      <button className="link" onClick={() => setPreview(undefined)}>Edit request</button>
    </div>}
  </>
}
