'use client'

import { useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { categories, gifts, money, occasions, toSlug, type Gift } from './catalogue'
import { useShopping } from './session'
import { Icon, Logo, Panel, Photo } from './ui'
import { Bag, Checkout, GiftRequest, Product } from './shopping'

const titles = {
  menu: 'Menu', occasions: 'Shop by occasion', filters: 'Filter gifts', search: 'Search gifts', saved: 'Wishlist',
  bag: 'Shopping bag', checkout: 'Guest checkout', custom: 'Custom gift request', credits: 'Photo credits'
}
type View = keyof typeof titles
const defaults = { category: 'All gifts', occasion: '', budget: 0, sort: '' }

export default function Store({ selected, collection }: { selected?: Gift; collection?: string }) {
  const router = useRouter()
  const [view, setView] = useState<View>()
  const [filters, setFilters] = useState({ ...defaults, category: collection || 'All gifts' })
  const { saved, setSaved, bag, setBag } = useShopping()
  const [query, setQuery] = useState('')
  const shop = useRef<HTMLElement>(null)
  const nav = useRef<HTMLElement>(null)
  const count = bag.reduce((total, line) => total + line.quantity, 0)
  const visible = gifts.filter(gift =>
    (filters.category === 'All gifts' || filters.category === gift.group)
    && (!filters.occasion || gift.occasions.includes(filters.occasion))
    && (!filters.budget || gift.price <= filters.budget)
  )
  if (filters.sort) visible.sort((a, b) => (a.price - b.price) * (filters.sort === 'asc' ? 1 : -1))

  function closeMenus() {
    nav.current?.querySelectorAll('details[open]').forEach(element => element.removeAttribute('open'))
  }

  // Changes filters but stays in the current collection
  function browse(changes: Partial<typeof defaults>) {
    setView(undefined)
    closeMenus()
    setFilters({ ...defaults, category: filters.category, ...changes })
    requestAnimationFrame(() => shop.current?.scrollIntoView())
  }

  // Goes to a collection's own URL
  function openCollection(category: string) {
    if (category === collection) return browse({})
    setView(undefined)
    closeMenus()
    router.push('/collections/' + toSlug(category))
  }

  function add(gift: Gift, option = '', note = '') {
    setBag(lines => {
      const existing = lines.find(line => line.gift.id === gift.id && line.option === option && line.note === note)
      if (!existing) return [...lines, { gift, option, note, quantity: 1 }]
      return lines.map(line => line === existing ? { ...line, quantity: line.quantity + 1 } : line)
    })
    setView('bag')
  }

  function toggleSaved(id: string) {
    setSaved(current => current.includes(id) ? current.filter(item => item !== id) : [...current, id])
  }

  function navigation(mobile: boolean) {
    return <>
      <details name="navigation" open={mobile || undefined}>
        <summary>Shop <Icon name="down" /></summary>
        <div className="links">{categories.map(category =>
          <button key={category} onClick={() => openCollection(category)}>{category}<Icon name="arrow" /></button>
        )}</div>
      </details>
      <details name="navigation">
        <summary>Shop by occasion <Icon name="down" /></summary>
        <div className="links">{occasions.map(occasion =>
          <button key={occasion} onClick={() => browse({ occasion })}>{occasion}<Icon name="arrow" /></button>
        )}</div>
      </details>
      <button className="direct" onClick={() => setView('custom')}>Custom gifts{mobile && <Icon name="arrow" />}</button>
      <Link className="direct" href="/gifts/bracelet" onClick={() => setView(undefined)}>Personalized bracelets{mobile && <Icon name="arrow" />}</Link>
    </>
  }

  const results = view === 'saved'
    ? gifts.filter(gift => saved.includes(gift.id))
    : gifts.filter(gift => [gift.name, gift.group, gift.note, ...gift.occasions].join(' ').toLowerCase().includes(query.trim().toLowerCase()))

  return <div onClick={event => {
    if (!nav.current?.contains(event.target as Node)) closeMenus()
  }} onKeyDown={event => { if (event.key === 'Escape') closeMenus() }}>
    <div className="notice">
      <button onClick={() => setView('occasions')}>
        Shop gifts by occasion <Icon name="arrow" />
      </button>
    </div>
    <header>
      <div className="bar">
        <button className="icon-btn mobile" onClick={() => setView('menu')} aria-label="Open menu"><Icon name="menu" /></button>
        <Logo />
        <nav ref={nav} aria-label="Main navigation">{navigation(false)}</nav>
        <div className="tools">
          <button className="icon-btn" onClick={() => { setQuery(''); setView('search') }} aria-label="Search gifts"><Icon name="search" /></button>
          <button className="icon-btn" onClick={() => setView('saved')} aria-label="Wishlist">
            <Icon name="heart" /><span className="count">{saved.length || ''}</span>
          </button>
          <button className="icon-btn" onClick={() => setView('bag')} aria-label="Shopping bag">
            <Icon name="bag" /><span className="count">{count || ''}</span>
          </button>
        </div>
      </div>
    </header>
    <main>
      {selected ? <section className="shop product-page">
        <Link className="link" href="/#shop">Back to gifts</Link>
        <Product gift={selected} add={add} />
      </section> : !collection && <section className="hero">
        <div className="intro">
          <p className="eyebrow">Handmade gifts &amp; crafts</p>
          <h1>A little something<br /><em>just for them.</em></h1>
          <p>Find a gift for the occasion, or add a personal touch with a name or a note.</p>
          <div className="actions">
            <button className="btn" onClick={() => browse({})}>Shop gifts <Icon name="arrow" /></button>
            <button className="link" onClick={() => setView('custom')}>Request a custom gift</button>
          </div>
        </div>
        <figure className="hero-image"><img src="/cover.jpg" alt="A blush gift wrapped with a satin ribbon and tiny flowers in the sunlight" /></figure>
      </section>}
      <section className="shop" id="shop" ref={shop}>
        <div className="row">
          <h2>{filters.occasion || (filters.category === 'All gifts' ? 'Explore gifts' : filters.category)}</h2>
          <button className="filter" onClick={() => setView('filters')}>
            <Icon name="filter" />{filters.budget || filters.occasion || filters.sort ? 'Filters on' : 'Filter'}
          </button>
        </div>
        <p className="small catalogue-note">Preview collection · Sample prices in PKR</p>
        <div className="chips" aria-label="Collections">{categories.map(category =>
          <button key={category} aria-pressed={category === filters.category} onClick={() => openCollection(category)}>{category}</button>
        )}</div>
        <div className="grid">
          {visible.map(gift => {
            const href = '/gifts/' + gift.id
            return <article className="card" key={gift.id}>
              <Link href={href} className="photo"><Photo gift={gift} /></Link>
              <button className="save icon-btn" aria-label={'Save ' + gift.name} aria-pressed={saved.includes(gift.id)} onClick={() => toggleSaved(gift.id)}>
                <Icon name="heart" />
              </button>
              <h3><Link href={href}>{gift.name}</Link></h3>
              <p className="price">{money(gift.price)}</p>
              <p className="small">{gift.note}</p>
              {gift.options || gift.personal
                ? <Link className="btn outline" href={href}>{gift.personal ? 'Personalize' : 'Choose options'}</Link>
                : <button className="btn outline" onClick={() => add(gift)}>Add to cart</button>}
            </article>
          })}
          {!visible.length && <div className="empty">
            <p>No gifts match these filters.</p><button className="btn" onClick={() => browse({})}>Clear filters</button>
          </div>}
        </div>
      </section>
    </main>
    <footer>
      <Logo />
      <p className="small">Illustrative catalogue for design review. No orders or payments are sent.</p>
      <button className="link" onClick={() => setView('credits')}>Photo credits</button>
    </footer>
    {view && <Panel key={view} id={view} title={titles[view]} close={() => setView(undefined)}>
      {view === 'menu' && <div className="panel-body">
        {navigation(true)}
        <button className="menu-feature" onClick={() => openCollection('Gift Boxes')}>
          <img src="/cover.jpg" alt="" />
          <span>Gift boxes <Icon name="arrow" /></span>
        </button>
      </div>}
      {view === 'occasions' && <div className="panel-body links">
        {occasions.map(occasion => <button key={occasion} onClick={() => browse({ occasion })}>{occasion}<Icon name="arrow" /></button>)}
      </div>}
      {view === 'filters' && <form className="panel-body" onSubmit={event => {
        event.preventDefault()
        const data = new FormData(event.currentTarget)
        browse({ occasion: String(data.get('occasion')), budget: Number(data.get('budget')), sort: String(data.get('sort')) })
      }}>
        <label htmlFor="occasion">Occasion</label>
        <select name="occasion" id="occasion" defaultValue={filters.occasion}>
          <option value="">Any occasion</option>{occasions.map(occasion => <option key={occasion}>{occasion}</option>)}
        </select>
        <label htmlFor="budget">Maximum price (PKR)</label>
        <input name="budget" id="budget" type="number" min="1" defaultValue={filters.budget || ''} placeholder="Any budget" />
        <label htmlFor="sort">Sort by</label>
        <select name="sort" id="sort" defaultValue={filters.sort}>
          <option value="">Featured</option><option value="asc">Lowest price first</option><option value="desc">Highest price first</option>
        </select>
        <button className="btn">Show gifts</button>
        <button type="button" className="link" onClick={() => browse({})}>Clear filters</button>
      </form>}
      {(view === 'search' || view === 'saved') && <div className="panel-body">
        {view === 'search' && <input type="search" autoFocus aria-label="Search for a gift" placeholder="Search for a gift" value={query} onChange={event => setQuery(event.target.value)} />}
        {results.map(gift => <Link className="item" key={gift.id} href={'/gifts/' + gift.id} onClick={() => setView(undefined)}>
          <span className="photo"><Photo gift={gift} /></span><span>{gift.name}<br />{money(gift.price)}</span>
        </Link>)}
        {!results.length && <p className="empty">{view === 'saved' ? 'Tap a heart to save a gift here.' : 'No matches. Try a different search.'}</p>}
      </div>}
      {view === 'bag' && <Bag lines={bag} update={setBag} checkout={() => setView('checkout')} close={() => setView(undefined)} />}
      {view === 'checkout' && <Checkout lines={bag} back={() => setView('bag')} />}
      {view === 'custom' && <GiftRequest />}
      {view === 'credits' && <div className="panel-body">
        <p>Wordmark and craft details from the supplied Samreza artwork.</p>
        <div className="links">
          <a className="link" href="https://www.pexels.com/photo/32006366/">Sunlit gift · Pexels</a>
          <a className="link" href="https://www.pexels.com/photo/4331696/">Pink roses · Amelia Cui, Pexels</a>
          <a className="link" href="https://www.pexels.com/photo/5486841/">Green gift box · Pexels</a>
          <a className="link" href="https://www.pexels.com/photo/30770345/">Gift basket · Ravi Roshan, Pexels</a>
          <a className="link" href="https://www.pexels.com/photo/23784969/">Pink ribbon box · Pexels</a>
        </div>
      </div>}
    </Panel>}
  </div>
}