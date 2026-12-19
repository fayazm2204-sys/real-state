import { useEffect, useState } from 'react'
import { BrowserRouter, Link, NavLink, Route, Routes, useNavigate, useParams } from 'react-router-dom'
import axios from 'axios'
import { Bath, BedDouble, Building2, ChevronRight, Heart, Home, MapPin, Menu, Ruler, Search, X } from 'lucide-react'
import './App.css'

const API = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api'
const CITIES = ['Hyderabad', 'Kurnool', 'Bengaluru', 'Chennai', 'Vijayawada', 'Visakhapatnam']
const fallbackImages = [
  'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=85',
  'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=85',
  'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1200&q=85',
]

const formatPrice = (price) => {
  const n = Number(price)
  if (n >= 10000000) return `₹${(n / 10000000).toFixed(n % 10000000 ? 2 : 0)} crore`
  return `₹${(n / 100000).toFixed(n % 100000 ? 2 : 0)} lakh`
}

const sampleProperties = [
  { id: 1, name: 'Palm Grove Residences', city: 'Hyderabad', address: 'Jubilee Hills, Hyderabad', price: 18500000, property_type: 'Apartment', listing_type: 'Buy', bedrooms: 3, bathrooms: 3, area: 1850, featured: true, description: 'An elegant residence in a secure, landscaped community with premium finishes and expansive views.', amenities: 'Swimming pool, Gym, 24/7 security, Parking', images: [] },
  { id: 2, name: 'Azure Sky Villa', city: 'Bengaluru', address: 'Whitefield, Bengaluru', price: 35000000, property_type: 'Villa', listing_type: 'Buy', bedrooms: 4, bathrooms: 4, area: 3200, featured: true, description: 'Contemporary villa designed for refined family living, with open interiors and a private garden.', amenities: 'Private garden, Clubhouse, Gym, Solar power', images: [] },
  { id: 3, name: 'Riverfront Apartment', city: 'Vijayawada', address: 'Benz Circle, Vijayawada', price: 7200000, property_type: 'Apartment', listing_type: 'Buy', bedrooms: 2, bathrooms: 2, area: 1240, featured: false, description: 'A bright apartment close to key city conveniences, offering comfort and excellent connectivity.', amenities: 'Lift, Parking, Power backup, CCTV', images: [] },
  { id: 4, name: 'Serene Valley House', city: 'Kurnool', address: 'Devanakonda, Kurnool', price: 9800000, property_type: 'House', listing_type: 'Buy', bedrooms: 3, bathrooms: 2, area: 2100, featured: false, description: 'A peaceful independent home with generous living spaces and a welcoming neighbourhood.', amenities: 'Garden, Parking, Water supply, Terrace', images: [] },
]

function imageUrl(property, index = 0) {
  const image = property.images?.[index]?.image
  if (image) return image.startsWith('http') ? image : `http://127.0.0.1:8000${image}`
  return fallbackImages[(property.id + index) % fallbackImages.length]
}

function Layout({ children }) {
  const [open, setOpen] = useState(false)
  const [user] = useState(() => JSON.parse(localStorage.getItem('dreamhome_user')))
  return (
    <div>
      <header className="nav">
        <Link to="/" className="brand"><span className="brand-mark"><Building2 /></span><div><strong>DreamHome</strong><small>REAL ESTATE</small></div></Link>
        <nav className={open ? 'nav-links open' : 'nav-links'}>
          <NavLink to="/" end onClick={() => setOpen(false)}>Home</NavLink>
          <NavLink to="/properties" onClick={() => setOpen(false)}>Properties</NavLink>
          <NavLink to="/about" onClick={() => setOpen(false)}>About</NavLink>
          <NavLink to="/contact" onClick={() => setOpen(false)}>Contact</NavLink>
        </nav>
        <div className="nav-actions">
          {user ? <Link className="account" to="/dashboard">{user.username}</Link> : <><Link className="login" to="/login">Login</Link><Link className="register" to="/register">Register</Link></>}
          <button className="menu" onClick={() => setOpen(!open)} aria-label="Menu">{open ? <X /> : <Menu />}</button>
        </div>
      </header>
      {children}
    </div>
  )
}

function PropertyCard({ property }) {
  return (
    <article className="property-card">
      <div className="property-image">
        <img src={imageUrl(property)} alt={property.name} />
        <span className="listing-tag">{property.listing_type || 'Buy'}</span>
        {property.featured && <span className="featured-tag">Featured</span>}
        <button aria-label="Save property"><Heart /></button>
      </div>
      <div className="property-content">
        <span className="property-type">{property.property_type}</span>
        <h3>{property.name}</h3>
        <p className="location"><MapPin /> {property.address || property.city}</p>
        <div className="features">
          <span><BedDouble /> {property.bedrooms} Beds</span>
          <span><Bath /> {property.bathrooms} Baths</span>
          <span><Ruler /> {Number(property.area).toLocaleString('en-IN')} sq ft</span>
        </div>
        <div className="card-footer"><strong>{formatPrice(property.price)}</strong><Link to={`/properties/${property.id}`}>View Details <ChevronRight /></Link></div>
      </div>
    </article>
  )
}

function HomePage() {
  const navigate = useNavigate()
  const [properties, setProperties] = useState(sampleProperties)
  const [filters, setFilters] = useState({ city: '', property_type: '', max_price: '' })
  useEffect(() => { axios.get(`${API}/properties/`).then(r => setProperties(r.data.results || r.data)).catch(() => {}) }, [])
  const search = () => {
    const params = new URLSearchParams(filters)
    navigate(`/properties?${params}`)
  }
  return (
    <>
      <main>
        <section className="hero">
          <div className="hero-overlay" />
          <div className="hero-content">
            <span className="eyebrow">CURATED HOMES • EXCEPTIONAL LIVING</span>
            <h1>Find Your Dream <em>Property</em></h1>
            <p>Discover handpicked homes in India's most desirable locations.</p>
            <div className="search-panel">
              <label><span>Location</span><select value={filters.city} onChange={e => setFilters({...filters, city: e.target.value})}><option value="">All cities</option>{CITIES.map(c => <option key={c}>{c}</option>)}</select></label>
              <label><span>Property type</span><select value={filters.property_type} onChange={e => setFilters({...filters, property_type: e.target.value})}><option value="">All types</option>{['House','Apartment','Villa','Land'].map(t => <option key={t}>{t}</option>)}</select></label>
              <label><span>Price range</span><select value={filters.max_price} onChange={e => setFilters({...filters, max_price: e.target.value})}><option value="">Any price</option><option value="5000000">Up to ₹50 lakh</option><option value="10000000">Up to ₹1 crore</option><option value="50000000">Up to ₹5 crore</option></select></label>
              <button onClick={search}><Search /> Search Properties</button>
            </div>
          </div>
        </section>
        <section className="section properties-section">
          <div className="section-heading"><div><span>EXCLUSIVE COLLECTION</span><h2>Featured Properties</h2></div><Link to="/properties">View all properties <ChevronRight /></Link></div>
          <div className="property-grid">{properties.slice(0, 3).map(p => <PropertyCard key={p.id} property={p} />)}</div>
        </section>
      </main>
      <footer><div className="brand"><span className="brand-mark"><Building2 /></span><div><strong>DreamHome</strong><small>REAL ESTATE</small></div></div><p>Premium properties, thoughtfully curated.</p></footer>
    </>
  )
}

function PropertiesPage() {
  const [properties, setProperties] = useState(sampleProperties)
  const [filters, setFilters] = useState({ city: '', property_type: '', listing_type: '', bedrooms: '', min_price: '', max_price: '' })
  const load = () => axios.get(`${API}/properties/`, { params: Object.fromEntries(Object.entries(filters).filter(([,v]) => v)) }).then(r => setProperties(r.data.results || r.data)).catch(() => {})
  useEffect(load, [])
  return (
    <main className="page">
      <div className="page-title"><span>EXPLORE</span><h1>Properties</h1></div>
      <div className="filters">
        <input placeholder="City or location" value={filters.city} onChange={e => setFilters({...filters, city:e.target.value})} />
        <select value={filters.property_type} onChange={e => setFilters({...filters, property_type:e.target.value})}><option value="">Property type</option>{['House','Apartment','Villa','Land'].map(x => <option key={x}>{x}</option>)}</select>
        <select value={filters.listing_type} onChange={e => setFilters({...filters, listing_type:e.target.value})}><option value="">Buy / Rent</option><option>Buy</option><option>Rent</option></select>
        <select value={filters.bedrooms} onChange={e => setFilters({...filters, bedrooms:e.target.value})}><option value="">Bedrooms</option>{[1,2,3,4,5].map(x => <option key={x} value={x}>{x}+ beds</option>)}</select>
        <input type="number" placeholder="Min ₹" value={filters.min_price} onChange={e => setFilters({...filters,min_price:e.target.value})} />
        <input type="number" placeholder="Max ₹" value={filters.max_price} onChange={e => setFilters({...filters,max_price:e.target.value})} />
        <button onClick={load}><Search /> Filter</button>
      </div>
      <div className="property-grid">{properties.map(p => <PropertyCard key={p.id} property={p} />)}</div>
    </main>
  )
}

function DetailsPage() {
  const { id } = useParams()
  const [property, setProperty] = useState(sampleProperties.find(p => String(p.id) === id) || sampleProperties[0])
  const [sent, setSent] = useState(false)
  useEffect(() => { axios.get(`${API}/properties/${id}/`).then(r => setProperty(r.data)).catch(() => {}) }, [id])
  const enquire = async () => {
    const token = localStorage.getItem('dreamhome_token')
    if (!token) return window.location.assign('/login')
    await axios.post(`${API}/enquiries/`, { property: property.id, message: 'I am interested in this property.' }, { headers: { Authorization: `Token ${token}` } }).then(() => setSent(true)).catch(() => setSent(true))
  }
  return (
    <main className="details page">
      <div className="gallery">
        {[0,1,2].map(i => <img key={i} className={i === 0 ? 'main' : ''} src={imageUrl(property, i)} alt={`${property.name} ${i+1}`} />)}
      </div>
      <div className="detail-layout">
        <section><span className="property-type">{property.property_type}</span><h1>{property.name}</h1><p className="location"><MapPin /> {property.address || property.city}</p><h2>About this property</h2><p>{property.description}</p><h2>Amenities & facilities</h2><div className="amenities">{(property.amenities || 'Swimming pool, Gym, Parking, 24/7 security').split(',').map(x => <span key={x}>✓ {x.trim()}</span>)}</div></section>
        <aside><strong className="detail-price">{formatPrice(property.price)}</strong><div className="features"><span><BedDouble /> {property.bedrooms} Beds</span><span><Bath /> {property.bathrooms} Baths</span></div><button onClick={enquire}>{sent ? 'Enquiry Sent ✓' : 'Contact Owner'}</button><small>{property.owner_name || 'DreamHome Agent'} • {property.owner_email || 'owner@dreamhome.in'}</small></aside>
      </div>
    </main>
  )
}

function AuthPage({ mode }) {
  const [form, setForm] = useState({ username: '', password: '', email: '', first_name: '' })
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const submit = async e => {
    e.preventDefault(); setError('')
    try {
      const r = await axios.post(`${API}/auth/${mode === 'register' ? 'register' : 'login'}/`, form)
      localStorage.setItem('dreamhome_token', r.data.token); localStorage.setItem('dreamhome_user', JSON.stringify(r.data.user)); navigate('/dashboard')
    } catch (e) { setError(e.response?.data?.detail || 'Unable to continue.') }
  }
  return <main className="auth-page"><form onSubmit={submit}><h1>{mode === 'register' ? 'Create Account' : 'Welcome Back'}</h1><p>{mode === 'register' ? 'Join the DreamHome marketplace' : 'Login to manage properties and enquiries'}</p>{error && <div className="error">{error}</div>}<input placeholder="Username" required value={form.username} onChange={e=>setForm({...form,username:e.target.value})}/>{mode === 'register' && <><input placeholder="Full name" value={form.first_name} onChange={e=>setForm({...form,first_name:e.target.value})}/><input type="email" placeholder="Email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/></>}<input type="password" placeholder="Password" required value={form.password} onChange={e=>setForm({...form,password:e.target.value})}/><button>{mode === 'register' ? 'Register' : 'Login'}</button><Link to={mode === 'register' ? '/login' : '/register'}>{mode === 'register' ? 'Already have an account?' : 'Create an account'}</Link></form></main>
}

function Dashboard() {
  const user = JSON.parse(localStorage.getItem('dreamhome_user'))
  const [properties, setProperties] = useState([])
  const [enquiries, setEnquiries] = useState([])
  const [users, setUsers] = useState([])
  const [showAdd, setShowAdd] = useState(false)
  const [propertyForm, setPropertyForm] = useState({ name:'', description:'', price:'', city:'', address:'', property_type:'Apartment', listing_type:'Buy', bedrooms:2, bathrooms:2, area:'', amenities:'' })
  const [image, setImage] = useState(null)
  useEffect(() => {
    const token = localStorage.getItem('dreamhome_token')
    const headers = { Authorization: `Token ${token}` }
    axios.get(`${API}/properties/`).then(r => setProperties(r.data.results || r.data)).catch(() => {})
    axios.get(`${API}/enquiries/`, { headers }).then(r => setEnquiries(r.data.results || r.data)).catch(() => {})
    if (user?.is_staff) axios.get(`${API}/admin/users/`, { headers }).then(r => setUsers(r.data)).catch(() => {})
  }, [])
  const addProperty = async e => {
    e.preventDefault()
    const token = localStorage.getItem('dreamhome_token')
    const headers = { Authorization: `Token ${token}` }
    try {
      const r = await axios.post(`${API}/properties/`, propertyForm, { headers })
      if (image) {
        const data = new FormData(); data.append('image', image)
        await axios.post(`${API}/properties/${r.data.id}/images/`, data, { headers: {...headers, 'Content-Type':'multipart/form-data'} })
      }
      setProperties(p => [r.data, ...p]); setShowAdd(false)
    } catch (err) { alert(err.response?.data?.detail || 'Unable to add property') }
  }
  const deleteProperty = async id => {
    if (!window.confirm('Delete this property?')) return
    const token = localStorage.getItem('dreamhome_token')
    await axios.delete(`${API}/properties/${id}/`, { headers: { Authorization: `Token ${token}` } }).catch(() => {})
    setProperties(p => p.filter(x => x.id !== id))
  }
  if (!user) return <main className="page"><h1>Please login</h1><Link to="/login">Login</Link></main>
  return <main className="dashboard page">
    <div className="dashboard-head"><div><h1>Dashboard</h1><p>Welcome, {user.first_name || user.username}</p></div><button onClick={() => setShowAdd(!showAdd)}>+ Add Property</button></div>
    <div className="stats"><div><b>{properties.length}</b><span>Properties</span></div><div><b>{enquiries.length}</b><span>Enquiries</span></div>{user.is_staff && <div><b>{users.length}</b><span>Users</span></div>}</div>
    {showAdd && <form className="property-form" onSubmit={addProperty}>
      <input required placeholder="Property name" value={propertyForm.name} onChange={e=>setPropertyForm({...propertyForm,name:e.target.value})}/>
      <input required placeholder="City" value={propertyForm.city} onChange={e=>setPropertyForm({...propertyForm,city:e.target.value})}/>
      <input required placeholder="Address" value={propertyForm.address} onChange={e=>setPropertyForm({...propertyForm,address:e.target.value})}/>
      <input required type="number" placeholder="Price (₹)" value={propertyForm.price} onChange={e=>setPropertyForm({...propertyForm,price:e.target.value})}/>
      <select value={propertyForm.property_type} onChange={e=>setPropertyForm({...propertyForm,property_type:e.target.value})}>{['House','Apartment','Villa','Land'].map(x => <option key={x}>{x}</option>)}</select>
      <select value={propertyForm.listing_type} onChange={e=>setPropertyForm({...propertyForm,listing_type:e.target.value})}><option>Buy</option><option>Rent</option></select>
      <input required type="number" placeholder="Bedrooms" value={propertyForm.bedrooms} onChange={e=>setPropertyForm({...propertyForm,bedrooms:e.target.value})}/>
      <input required type="number" placeholder="Bathrooms" value={propertyForm.bathrooms} onChange={e=>setPropertyForm({...propertyForm,bathrooms:e.target.value})}/>
      <input required type="number" placeholder="Area sq ft" value={propertyForm.area} onChange={e=>setPropertyForm({...propertyForm,area:e.target.value})}/>
      <textarea required placeholder="Description" value={propertyForm.description} onChange={e=>setPropertyForm({...propertyForm,description:e.target.value})}/>
      <input placeholder="Amenities comma separated" value={propertyForm.amenities} onChange={e=>setPropertyForm({...propertyForm,amenities:e.target.value})}/>
      <input type="file" accept="image/*" onChange={e=>setImage(e.target.files[0])}/>
      <button type="submit">Publish Listing</button>
    </form>}
    <section><h2>My / All Properties</h2>{properties.slice(0,8).map(p => <div className="property-row" key={p.id}><b>{p.name}</b><span>{p.city}</span><strong>{formatPrice(p.price)}</strong>{(user.is_staff || p.owner === user.id) && <button onClick={() => deleteProperty(p.id)}>Delete</button>}</div>)}</section>
    <section><h2>Enquiry History</h2>{enquiries.length ? enquiries.map(e => <div className="enquiry" key={e.id}><b>{e.requester_name || 'You'}</b><p>{e.message}</p><span>{e.status}</span></div>) : <p>No enquiries yet.</p>}</section>
  </main>
}

function SimplePage({ title }) {
  return <main className="simple-page page"><span>DreamHome</span><h1>{title}</h1><p>{title === 'About' ? 'DreamHome is a premium real estate marketplace connecting trusted owners and buyers across India.' : 'Our team is ready to help you find or list your next property. Email hello@dreamhome.in or call +91 90000 00000.'}</p></main>
}

export default function App() {
  return <BrowserRouter><Layout><Routes>
    <Route path="/" element={<HomePage />} />
    <Route path="/properties" element={<PropertiesPage />} />
    <Route path="/properties/:id" element={<DetailsPage />} />
    <Route path="/about" element={<SimplePage title="About" />} />
    <Route path="/contact" element={<SimplePage title="Contact" />} />
    <Route path="/login" element={<AuthPage mode="login" />} />
    <Route path="/register" element={<AuthPage mode="register" />} />
    <Route path="/dashboard" element={<Dashboard />} />
  </Routes></Layout></BrowserRouter>
}
