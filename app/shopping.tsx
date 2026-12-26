import { useEffect, useRef, useState } from 'react'
import { money, type Gift, type Line } from './catalogue'
import { Icon, Photo } from './ui'
import { useShopping } from './session'

function GiftFields({ gift, option, note, onOptionChange }: {
  gift: Gift; option?: string; note?: string; onOptionChange?: (value: string) => void
}) {
  return <>
    {gift.options && <>
      <label htmlFor="wrap">Wrapping</label>
      <select id="wrap" name="option" defaultValue={option} onChange={event => onOptionChange?.(event.target.value)}>
        {gift.options.map(value => <option key={value}>{value}</option>)}
      </select>
    </>}
    {gift.personal && <>
      <label htmlFor="name">Name or initials</label>
      <input id="name" name="option" required maxLength={12} pattern=".*\S.*" defaultValue={option} placeholder="Up to 12 characters" />
    </>}
    <label htmlFor="note">Gift note (optional)</label>
    <textarea id="note" name="note" rows={2} maxLength={180} defaultValue={note} placeholder="Write a message for the recipient" />
  </>
}

function giftDetails(form: HTMLFormElement) {
  const data = new FormData(form)
  return { option: String(data.get('option') ?? '').trim(), note: String(data.get('note')).trim() }
}

export function Product({ gift, add }: { gift: Gift; add: (gift: Gift, option: string, note: string) => void }) {
  const { saved, setSaved } = useShopping()
  const isSaved = saved.includes(gift.id)
  const [zoomed, setZoomed] = useState(false)
  const [wrap, setWrap] = useState(gift.options?.[0] || '')
  return <div className="product-layout">
    <div className="gallery">
      <div className={zoomed ? 'photo zoomed' : 'photo'}><Photo gift={gift} option={wrap} /></div>
      <button className="save icon-btn" aria-label={`Save ${gift.name} to wishlist`} aria-pressed={isSaved}
        onClick={() => setSaved(ids => ids.includes(gift.id) ? ids.filter(id => id !== gift.id) : [...ids, gift.id])}>
        <Icon name="heart" />
      </button>
      <button className="zoom" aria-pressed={zoomed} onClick={() => setZoomed(!zoomed)}>{zoomed ? 'Zoom out' : 'Zoom in'}</button>
    </div>
    <form className="panel-body" onSubmit={event => {
      event.preventDefault()
      const { option, note } = giftDetails(event.currentTarget)
      add(gift, option, note)
    }}>
      <p className="eyebrow">{gift.group}</p>
      <h1>{gift.name}</h1>
      <p className="price">{money(gift.price)}</p>
      <p className="small">Sample product and price</p>
      <p className="small">{gift.note}</p>
      <GiftFields gift={gift} option={wrap} onOptionChange={setWrap} />
      <button className="btn">Add to cart · {money(gift.price)}</button>
      <details>
        <summary>Delivery &amp; payment <Icon name="down" /></summary>
        <p className="small">Delivery charges depend on your address. Payment options are cash on delivery and bank transfer.</p>
      </details>
    </form>
  </div>
}

function subtotal(lines: Line[]) {
  return money(lines.reduce((sum, line) => sum + line.gift.price * line.quantity, 0))
}

export function Bag({ lines, update, checkout, close }: {
  lines: Line[]; update: (lines: Line[]) => void; checkout: () => void; close: () => void
}) {
  const [editing, setEditing] = useState<Line>()

  function saveDetails(form: HTMLFormElement, target: Line) {
    const details = giftDetails(form)
    const match = lines.find(line => line !== target && line.gift.id === target.gift.id
      && line.option === details.option && line.note === details.note)
    if (match) {
      update(lines.filter(line => line !== target).map(line =>
        line === match ? { ...line, quantity: line.quantity + target.quantity } : line))
    } else {
      update(lines.map(line => line === target ? { ...line, ...details } : line))
    }
    setEditing(undefined)
  }

  if (editing) return <form className="panel-body" onSubmit={event => {
    event.preventDefault()
    saveDetails(event.currentTarget, editing)
  }}>
    <h3>{editing.gift.name}</h3>
    <GiftFields gift={editing.gift} option={editing.option} note={editing.note} />
    <button className="btn">Save changes</button>
    <button type="button" className="link" onClick={() => setEditing(undefined)}>Cancel</button>
  </form>

  function setQuantity(target: Line, quantity: number) {
    update(lines.map(line => line === target ? { ...line, quantity } : line).filter(line => line.quantity > 0))
  }
  return <div className="panel-body">
    {!lines.length ? <p className="empty">Your bag is empty.</p> : <>
      {lines.map(line => <article className="item" key={JSON.stringify([line.gift.id, line.option, line.note])}>
        <div className="photo"><Photo gift={line.gift} option={line.option} /></div>
        <div>
          <h3>{line.gift.name}</h3>
          {line.option && <p className="small">{line.option}</p>}
          {line.note && <p className="small">Gift note: {line.note}</p>}
          <div className="row">
            <div className="stepper">
              <button aria-label="Decrease quantity" onClick={() => setQuantity(line, line.quantity - 1)}>−</button>
              {line.quantity}
              <button aria-label="Increase quantity" onClick={() => setQuantity(line, line.quantity + 1)}>+</button>
            </div>
            <strong>{money(line.quantity * line.gift.price)}</strong>
          </div>
          <div className="row">
            <button className="link" onClick={() => setEditing(line)}>Edit gift</button>
            <button className="link" onClick={() => setQuantity(line, 0)}>Remove</button>
          </div>
        </div>
      </article>)}
      <div className="row total" aria-live="polite">Subtotal <span>{subtotal(lines)}</span></div>
      <p className="small">Sample prices · Delivery excluded</p>
      <button className="btn checkout-btn" onClick={checkout}>Guest checkout</button>
    </>}
    <button className="link" onClick={close}>Continue shopping</button>
  </div>
}

export function Checkout({ lines, back }: { lines: Line[]; back: () => void }) {
  const [review, setReview] = useState<FormData>()
  const heading = useRef<HTMLHeadingElement>(null)
  const customer = useRef<HTMLInputElement>(null)
  useEffect(() => {
    const target = review ? heading.current : customer.current
    target?.closest('dialog')?.scrollTo({ top: 0, behavior: 'instant' })
    target?.focus({ preventScroll: true })
  }, [review])

  return <>
    <form className="panel-body" hidden={!!review} onSubmit={event => {
      event.preventDefault()
      const form = event.currentTarget
      const phone = form.elements.namedItem('phone') as HTMLInputElement
      const digits = phone.value.replace(/[ ()-]/g, '')
      if (!/^\+?\d{7,15}$/.test(digits)) {
        phone.setCustomValidity('Enter a phone number with 7 to 15 digits.')
        phone.reportValidity()
        return
      }
      setReview(new FormData(form))
    }}>
      <p className="small">Use sample details for this preview. No order will be placed.</p>
      <label htmlFor="customer">Full name</label><input ref={customer} name="customer" id="customer" required maxLength={100} pattern=".*\S.*" />
      <label htmlFor="phone">Phone number</label>
      <input name="phone" id="phone" type="tel" required maxLength={24} onInput={event => event.currentTarget.setCustomValidity('')} />
      <label htmlFor="email">Email (optional)</label><input name="email" id="email" type="email" />
      <label htmlFor="city">City</label><input name="city" id="city" required maxLength={80} pattern=".*\S.*" />
      <label htmlFor="address">Delivery address</label>
      <textarea name="address" id="address" rows={2} required maxLength={300} onChange={event => {
        const field = event.currentTarget
        field.setCustomValidity(field.value.trim() ? '' : 'Enter a delivery address.')
      }} />
      <label htmlFor="instructions">Delivery instructions (optional)</label><textarea name="instructions" id="instructions" rows={2} maxLength={180} />
      <label htmlFor="payment">Payment method</label>
      <select id="payment" name="payment"><option>Cash on delivery</option><option>Bank transfer</option></select>
      <div className="row total">Subtotal <span>{subtotal(lines)}</span></div>
      <p className="small">Delivery charges are excluded from this preview.</p>
      <button className="btn">Review order</button>
      <button type="button" className="link" onClick={back}>Back to bag</button>
    </form>
    {review && <div className="panel-body checkout-info">
      <h3 ref={heading} tabIndex={-1}>Order preview</h3>
      <p className="small">Preview only. No order or payment has been sent.</p>
      {lines.map(line => <article className="item" key={JSON.stringify([line.gift.id, line.option, line.note])}>
        <div className="photo"><Photo gift={line.gift} option={line.option} /></div>
        <div>
          <p>{line.quantity} × {line.gift.name}</p>
          {line.option && <p className="small">{line.option}</p>}
          {line.note && <p className="small">Gift note: {line.note}</p>}
          <strong>{money(line.gift.price * line.quantity)}</strong>
        </div>
      </article>)}
      <div className="row total">Subtotal <span>{subtotal(lines)}</span></div>
      <p className="small">Delivery charges excluded</p>
      <h3>Delivery details</h3>
      <p>{String(review.get('customer'))}</p>
      <p>{String(review.get('phone'))}</p>
      <p>{String(review.get('email'))}</p>
      <p>{String(review.get('address'))}, {String(review.get('city'))}</p>
      {Boolean(review.get('instructions')) && <p>Instructions: {String(review.get('instructions'))}</p>}
      <h3>Payment method</h3>
      <p>{String(review.get('payment'))}</p>
      {review.get('payment') === 'Bank transfer' && <p className="small">An authorized admin must verify the transfer.</p>}
      <button className="link" onClick={() => setReview(undefined)}>Edit details</button>
      <button className="btn checkout-btn" onClick={back}>Return to bag</button>
    </div>}
  </>
}

export function GiftRequest() {
  const [preview, setPreview] = useState<FormData>()
  const today = new Date()
  const minimum = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
  return <>
    <form className="panel-body" hidden={!!preview} onSubmit={event => {
      event.preventDefault()
      setPreview(new FormData(event.currentTarget))
    }}>
      <p className="small">Describe your idea to preview a custom gift request. This stays on your device.</p>
      <label htmlFor="idea">What would you like to create?</label>
      <textarea name="idea" id="idea" required rows={4} maxLength={500} placeholder="Describe the gift, colours and details" />
      <label htmlFor="event">Occasion</label><input name="event" id="event" maxLength={60} placeholder="Optional" />
      <label htmlFor="limit">Budget (PKR)</label><input name="limit" id="limit" type="number" min="1" required />
      <label htmlFor="date">Preferred delivery date</label><input name="date" id="date" type="date" min={minimum} required />
      <button className="btn">Preview request</button>
    </form>
    {preview && <div className="panel-body checkout-info">
      <h3>Request preview</h3>
      <p>{String(preview.get('event'))}</p>
      <p className="total">{String(preview.get('idea'))} · {money(Number(preview.get('limit')))} · {String(preview.get('date'))}</p>
      <p>Preview only. Your request has not been sent.</p>
      <button className="link" onClick={() => setPreview(undefined)}>Edit request</button>
    </div>}
  </>
}
