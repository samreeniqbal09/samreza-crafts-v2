import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react'
import Link from 'next/link'
import type { Gift } from './catalogue'

const paths = {
  menu: 'M3 6h18M3 12h18M3 18h18',
  close: 'M5 5l14 14M5 19L19 5',
  search: 'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0M16 16l6 6',
  heart: 'M12 21S2 15 2 8.5C2 3 8 1 12 6c4-5 10-3 10 2.5C22 15 12 21 12 21Z',
  bag: 'M5 7h14l1.5 14h-17L5 7ZM8 9V6a4 4 0 0 1 8 0v3',
  arrow: 'M3 12h17m-6-6 6 6-6 6',
  down: 'm5 9 7 7 7-7',
  filter: 'M3 6h4m4 0h10M3 18h10m4 0h4M7 4h4v4H7zM13 16h4v4h-4z'
}

export function Icon({ name }: { name: keyof typeof paths }) {
  return <svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><path d={paths[name]} /></svg>
}

export function Logo() {
  return <Link href="/" className="logo"><img src="/samreza.png" alt="Samreza Art & Crafts" /></Link>
}

export function Photo({ gift, option }: { gift: Gift; option?: string }) {
  if (!gift.crop) {
    const src = option === 'Ivory and pink' ? '/pink.jpg' : gift.src
    return <img src={src} alt={gift.name} />
  }
  const [x, y, width] = gift.crop
  const style = {
    '--w': 205600 / width + '%',
    '--x': -100 * x / width + '%',
    '--y': -100 * y / width + 'cqw',
    '--focus-x': (x + width / 2) * 100 / 2056 + '%',
    '--focus-y': (y + width / 2) * 100 / 765 + '%'
  } as CSSProperties
  return <img className="crop" src="/banner.png" alt={gift.name} style={style} />
}

export function Panel({ id, title, close, children }: {
  id: string; title: string; close: () => void; children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return <dialog id={id} ref={ref} aria-label={title} onCancel={close} onClick={event => {
    if (event.target !== event.currentTarget) return
    const rect = event.currentTarget.getBoundingClientRect()
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) close()
  }}>
    <div className="panel-head row">
      {id === 'menu' ? <Logo /> : <h2>{title}</h2>}
      <button className="icon-btn" aria-label="Close" onClick={close}><Icon name="close" /></button>
    </div>
    {children}
  </dialog>
}
