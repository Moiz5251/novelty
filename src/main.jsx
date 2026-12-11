import React, { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { ArrowDown, ArrowRight, ArrowUpRight, CookingPot, Flame, Headset, MessageCircle, Minus, Plus, Search, ShoppingBag, SlidersHorizontal, X, Zap } from 'lucide-react'
import products from './catalog.json'
import './style.css'

const categories = [
  { name: 'Cooking', icon: Flame, description: 'Hot plates, fryers & ranges' },
  { name: 'Food Prep', icon: Zap, description: 'Grinders & choppers' },
  { name: 'Accessories', icon: CookingPot, description: 'The everyday essentials' },
]
const money = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })
const format = amount => money.format(amount)
const image = product => `${import.meta.env.BASE_URL}images/${product.id}.webp`
const whatsapp = 'https://wa.me/917869795251'
const storageKey = 'novelty-cart'

function readCart() {
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey))
    return Object.fromEntries(products.flatMap(({ id }) => {
      const quantity = stored?.[id]
      return Number.isInteger(quantity) && quantity > 0 ? [[id, Math.min(quantity, 99)]] : []
    }))
  } catch {
    return {}
  }
}

function Brand() {
  return <a className="brand" href="#" aria-label="Novelty Kitchen Appliances home">
    <span className="mark" aria-hidden="true">N</span>
    <span>novelty<span className="brand-sub">KITCHEN APPLIANCES</span></span>
  </a>
}

function App() {
  const [category, setCategory] = useState('All')
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState('featured')
  const [showAll, setShowAll] = useState(false)
  const [cart, setCart] = useState(readCart)
  const [panel, setPanel] = useState(null)
  const dialog = useRef(null)
  const search = useRef(null)

  const items = products.filter(product => cart[product.id])
  const count = items.reduce((sum, product) => sum + cart[product.id], 0)
  const subtotal = items.reduce((sum, product) => sum + product.price * cart[product.id], 0)
  const matches = products.filter(product =>
    (category === 'All' || product.category === category) &&
    `${product.name} ${product.category} ${product.summary}`.toLowerCase().includes(query.trim().toLowerCase())
  )
  if (sort !== 'featured') matches.sort((a, b) => sort === 'low' ? a.price - b.price : b.price - a.price)
  const expanded = showAll || category !== 'All' || Boolean(query.trim())
  const visible = expanded ? matches : matches.slice(0, 4)
  const order = [
    'Hi Novelty Kitchen Appliances! I’d like to order:',
    ...items.map(product => `${cart[product.id]} × ${product.name} — ${format(product.price * cart[product.id])}`),
    `Subtotal: ${format(subtotal)}`,
    'Please confirm availability, shipping and payment options.',
  ].join('\n')

  useEffect(() => {
    try { localStorage.setItem(storageKey, JSON.stringify(cart)) } catch { /* Cart stays available for this session. */ }
  }, [cart])

  useEffect(() => {
    if (panel && !dialog.current.open) dialog.current.showModal()
    if (!panel && dialog.current.open) dialog.current.close()
    if (panel === 'search') search.current?.focus()
  }, [panel])

  function changeQuantity(id, amount) {
    setCart(current => {
      const next = { ...current }
      const quantity = Math.min(99, (current[id] || 0) + amount)
      if (quantity > 0) next[id] = quantity
      else delete next[id]
      return next
    })
  }

  function browse(next = 'All') {
    setCategory(next)
    setQuery('')
    setShowAll(true)
  }

  return <>
    <div className="topline">Kitchen essentials for home & business <span>·</span> <a href={whatsapp} target="_blank" rel="noreferrer">Contact us <ArrowUpRight size={12} /></a></div>
    <header className="site-header">
      <div className="shell header-inner">
        <Brand />
        <nav aria-label="Main navigation">
          <a href="#shop" onClick={() => browse()}>Shop</a>
          <a href="#collections">Collections</a>
          <a href="#support">Support</a>
        </nav>
        <div className="header-actions">
          <button className="icon-button" aria-label="Search products" onClick={() => setPanel('search')}><Search size={21} /></button>
          <button className="icon-button cart-trigger" aria-label={`Cart, ${count} items`} onClick={() => setPanel('cart')}><ShoppingBag size={21} /><span>{count}</span></button>
        </div>
      </div>
    </header>
    <main>
      <section className="shell hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <p className="eyebrow"><span /> THE NOVELTY KITCHEN</p>
          <h1 id="hero-title">Cook with<br />confidence.</h1>
          <p className="hero-description">Kitchen appliances for everyday cooks and busy commercial kitchens.</p>
          <a className="button button-light" href="#shop" onClick={() => browse()}>Shop appliances <ArrowRight size={18} /></a>
        </div>
        <a className="hero-down" href="#collections" aria-label="Browse collections"><ArrowDown size={19} /></a>
      </section>
      <section className="shell collections" id="collections" aria-label="Collections">
        {categories.map(({ name, icon: Icon, description }) =>
          <a className="collection" key={name} href="#shop" onClick={() => browse(name)}>
            <span className="collection-icon"><Icon size={22} strokeWidth={1.75} /></span>
            <span><strong>{name}</strong><small>{description}</small></span>
            <ArrowUpRight className="collection-arrow" size={17} />
          </a>
        )}
      </section>
      <section className="shell shop" id="shop">
        <div className="shop-heading">
          <div><p className="eyebrow"><span /> SHOP NOVELTY</p><h2>{query ? 'Search results' : category !== 'All' ? category : showAll ? 'Shop all' : 'Featured essentials'}</h2></div>
          {!showAll && !query && category === 'All' && <button className="text-button" onClick={() => browse()}>View all products <ArrowRight size={16} /></button>}
        </div>
        <div className="shop-toolbar">
          <div className="filters" aria-label="Filter by category">
            {['All', ...categories.map(item => item.name)].map(name =>
              <button key={name} aria-pressed={category === name} onClick={() => { setCategory(name); setShowAll(true) }}>{name}</button>
            )}
          </div>
          <label className="sort"><SlidersHorizontal size={16} /><select aria-label="Sort products" value={sort} onChange={event => { setSort(event.target.value); setShowAll(true) }}>
            <option value="featured">Featured</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option>
          </select></label>
        </div>
        {query && <button className="query" onClick={() => setQuery('')}>{query} <X size={15} aria-label="Clear search" /></button>}
        {visible.length ? <div className="product-grid">
          {visible.map(product => <article className="product" key={product.id}>
            <button className="product-image" aria-label={`View ${product.name}`} onClick={() => setPanel(product)}>
              <img src={image(product)} alt={product.name} loading="lazy" width="700" height="700" />
            </button>
            <div className="product-info">
              <p className="product-category">{product.category}</p>
              <h3><button onClick={() => setPanel(product)}>{product.name}</button></h3>
              <p className="price">{format(product.price)} {product.regular > product.price && <del>{format(product.regular)}</del>}</p>
              <button className="add" aria-label={`Add ${product.name} to cart`} onClick={() => { changeQuantity(product.id, 1); setPanel('cart') }}><Plus size={19} /></button>
            </div>
          </article>)}
        </div> : <p className="empty">No products match your search.</p>}
      </section>
      <section className="shell support" id="support">
        <div className="support-copy"><Headset size={27} /><div><h2>Need a hand?</h2><p>Ask us about products, stock or delivery.</p></div></div>
        <a className="button button-light" href={whatsapp} target="_blank" rel="noreferrer"><MessageCircle size={18} /> Chat on WhatsApp</a>
      </section>
    </main>
    <footer className="site-footer"><div className="shell footer-inner"><Brand /><small>© {new Date().getFullYear()} Novelty Kitchen Appliances</small><a href="#shop" onClick={() => browse()}>Shop appliances <ArrowUpRight size={15} /></a></div></footer>

    <dialog ref={dialog} className="drawer" aria-labelledby="panel-title" onClose={() => setPanel(null)} onClick={event => { if (event.target === dialog.current) setPanel(null) }}>
      {panel && <div className="drawer-content">
        <div className="drawer-header"><h2 id="panel-title">{panel === 'cart' ? 'Your cart' : panel === 'search' ? 'Search' : panel.name}</h2><button className="icon-button" aria-label="Close" onClick={() => setPanel(null)}><X size={23} /></button></div>
        {panel === 'search' && <form className="search-form" onSubmit={event => {
          event.preventDefault()
          const value = new FormData(event.currentTarget).get('query').trim()
          browse()
          setQuery(value)
          setPanel(null)
          requestAnimationFrame(() => document.querySelector('#shop').scrollIntoView())
        }}>
          <input ref={search} name="query" type="search" aria-label="Search appliances" placeholder="Try hot plate or grinder" defaultValue={query} />
          <button className="button button-dark" type="submit"><Search size={19} /> Search</button>
        </form>}
        {panel === 'cart' && (items.length ? <>
          <ul className="cart-items">{items.map(product => <li key={product.id}>
            <img src={image(product)} alt="" />
            <div><strong>{product.name}</strong><p>{format(product.price * cart[product.id])}</p>
              <div className="stepper">
                <button aria-label={`Remove one ${product.name}`} onClick={() => changeQuantity(product.id, -1)}><Minus size={16} /></button>
                <span>{cart[product.id]}</span>
                <button aria-label={`Add one ${product.name}`} disabled={cart[product.id] >= 99} onClick={() => changeQuantity(product.id, 1)}><Plus size={16} /></button>
              </div>
            </div>
          </li>)}</ul>
          <div className="cart-total"><strong>Subtotal</strong><strong>{format(subtotal)}</strong></div>
          <a className="button button-dark order" href={`${whatsapp}?text=${encodeURIComponent(order)}`} target="_blank" rel="noreferrer"><MessageCircle size={18} /> Order enquiry on WhatsApp</a>
          <p className="cart-note">Confirm stock, shipping and payment with our team.</p>
        </> : <div className="empty"><ShoppingBag size={29} /><p>Your cart is empty.</p><button className="button button-dark" onClick={() => setPanel(null)}>Continue shopping</button></div>)}
        {typeof panel === 'object' && <div className="detail">
          <img src={image(panel)} alt={panel.name} />
          <p className="product-category">{panel.category}</p>
          <p>{panel.summary}</p>
          <p className="price">{format(panel.price)} {panel.regular > panel.price && <del>{format(panel.regular)}</del>}</p>
          <button className="button button-dark" onClick={() => { changeQuantity(panel.id, 1); setPanel('cart') }}><ShoppingBag size={18} /> Add to cart</button>
          <a className="text-button" href={panel.url} target="_blank" rel="noreferrer">Full specifications <ArrowUpRight size={16} /></a>
        </div>}
      </div>}
    </dialog>
  </>
}

createRoot(document.getElementById('root')).render(<App />)
