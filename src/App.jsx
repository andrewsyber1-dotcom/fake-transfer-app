import { useEffect, useState } from 'react'
import './App.css'

const initialContacts = [
  { id: 1, name: 'Maya Chen', handle: '@mayachen', phone: '', initials: 'MC', color: '#ee8fa2' },
  { id: 2, name: 'Leo Martin', handle: '@leomartin', phone: '', initials: 'LM', color: '#82aef8' },
  { id: 3, name: 'Amara Okafor', handle: '@amara', phone: '', initials: 'AO', color: '#82cfaa' },
  { id: 4, name: 'Theo Park', handle: '@theopark', phone: '', initials: 'TP', color: '#efb866' },
]

const initialTransactions = [
  { id: 1, name: 'Maya Chen', detail: 'Dinner', amount: -28.40, date: 'Today', initials: 'MC', color: '#ee8fa2', status: 'Pending' },
  { id: 2, name: 'Coffee House', detail: 'Payment', amount: -6.85, date: 'Yesterday', initials: 'CH', color: '#7b6b61', status: 'Completed' },
  { id: 3, name: 'Leo Martin', detail: 'Rent split', amount: 145.00, date: 'Dec 8', initials: 'LM', color: '#82aef8', status: 'Completed' },
  { id: 4, name: 'Market Street', detail: 'Groceries', amount: -54.20, date: 'Dec 7', initials: 'MS', color: '#82cfaa', status: 'Completed' },
]

function formatMoney(amount) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount)
}

function Icon({ name, size = 20 }) {
  const paths = {
    home: <><path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v10h13V10"/><path d="M9.5 20v-6h5v6"/></>,
    card: <><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 10h18"/><path d="M7 15h4"/></>,
    activity: <><path d="M3 12h4l2.2-5 4.1 10 2.2-5H21"/></>,
    profile: <><circle cx="12" cy="8" r="4"/><path d="M4 21c.8-4.3 3.5-6.5 8-6.5s7.2 2.2 8 6.5"/></>,
    send: <><path d="m21 3-7.5 18-3.2-7.3L3 10.5 21 3Z"/><path d="m10.3 13.7 4.2-4.2"/></>,
    receive: <><path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/></>,
    add: <><circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/></>,
    search: <><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></>,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9Z"/><path d="M10 21h4"/></>,
  }
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
}

function App() {
  const [balance, setBalance] = useState(() => Number(localStorage.getItem('fake-balance') ?? 2845.60))
  const [transactions, setTransactions] = useState(() => JSON.parse(localStorage.getItem('fake-transfers') ?? 'null') || initialTransactions)
  const [contacts, setContacts] = useState(() => JSON.parse(localStorage.getItem('fake-contacts') ?? 'null') || initialContacts)
  const [activeView, setActiveView] = useState('Home')
  const [selected, setSelected] = useState(null)
  const [amount, setAmount] = useState('')
  const [note, setNote] = useState('')
  const [sent, setSent] = useState(false)
  const [contactModalOpen, setContactModalOpen] = useState(false)
  const [contactName, setContactName] = useState('')
  const [contactHandle, setContactHandle] = useState('')
  const [contactPhone, setContactPhone] = useState('')
  const [contactError, setContactError] = useState('')
  const [editingContactId, setEditingContactId] = useState(null)
  const [transferError, setTransferError] = useState('')
  const [smsSending, setSmsSending] = useState(false)

  useEffect(() => localStorage.setItem('fake-balance', String(balance)), [balance])
  useEffect(() => localStorage.setItem('fake-transfers', JSON.stringify(transactions)), [transactions])
  useEffect(() => localStorage.setItem('fake-contacts', JSON.stringify(contacts)), [contacts])

  function openTransfer(contact) {
    setSelected(contact)
    setAmount('')
    setNote('')
    setSent(false)
    setTransferError('')
  }

  function openContactForm(contact = null) {
    setEditingContactId(contact?.id ?? null)
    setContactName(contact?.name ?? '')
    setContactHandle(contact?.handle ?? '')
    setContactPhone(contact?.phone ?? '')
    setContactError('')
    setContactModalOpen(true)
  }

  function addContact(event) {
    event.preventDefault()
    const name = contactName.trim()
    const handle = contactHandle.trim().replace(/^@*/, '@')
    const phone = contactPhone.trim()
    if (!name || handle.length < 2 || !phone) {
      setContactError('Enter a name, username, and phone number.')
      return
    }
    if (!/^\+[1-9]\d{7,14}$/.test(phone)) {
      setContactError('Enter the phone number in international format, for example +14155550123.')
      return
    }
    if (contacts.some((contact) => contact.id !== editingContactId && contact.handle.toLowerCase() === handle.toLowerCase())) {
      setContactError('That username is already in your contacts.')
      return
    }

    const colorPalette = ['#a28be0', '#65aaa1', '#dc8d68', '#718fca']
    let contact
    if (editingContactId) {
      contact = {
        ...contacts.find((item) => item.id === editingContactId),
        name,
        handle,
        phone,
        initials: name.split(/\s+/).map((part) => part[0]).slice(0, 2).join('').toUpperCase(),
      }
      setContacts((current) => current.map((item) => item.id === editingContactId ? contact : item))
    } else {
      contact = {
        id: Date.now(),
        name,
        handle,
        phone,
        initials: name.split(/\s+/).map((part) => part[0]).slice(0, 2).join('').toUpperCase(),
        color: colorPalette[contacts.length % colorPalette.length],
      }
      setContacts((current) => [...current, contact])
    }
    setContactModalOpen(false)
    openTransfer(contact)
  }

  async function submitTransfer(event) {
    event.preventDefault()
    const value = Number(amount)
    if (!selected || !value || value <= 0 || value > balance) return
    setTransferError('')

    if (!selected.phone) {
      setTransferError('This contact has no phone number. Edit the contact or add it first.')
      return
    }

    setSmsSending(true)
    try {
      const response = await fetch('/api/send-sms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: selected.phone,
          name: selected.name,
          amount: formatMoney(value),
          note: note.trim(),
        }),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'The SMS could not be sent.')
    } catch (error) {
      setTransferError(error.message)
      setSmsSending(false)
      return
    }

    setBalance((current) => current - value)
    setTransactions((current) => [{
      id: Date.now(),
      name: selected.name,
      detail: note.trim() || 'Payment',
      amount: -value,
      date: 'Just now',
      initials: selected.initials,
      color: selected.color,
      status: 'Pending',
    }, ...current])
    setSmsSending(false)
    setSent(true)
  }

  const navItems = [
    ['Home', 'home'], ['Payments', 'send'], ['Cards', 'card'], ['Activity', 'activity'], ['Profile', 'profile'],
  ]

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand"><span className="brand-mark">F</span><span>Flow</span></div>
        <nav>
          {navItems.map(([label, icon]) => (
            <button key={label} className={activeView === label ? 'nav-item active' : 'nav-item'} onClick={() => setActiveView(label)}>
              <Icon name={icon} /><span>{label}</span>
            </button>
          ))}
        </nav>
        <div className="demo-tag"><span></span> SIMULATION MODE</div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <button className="mobile-brand"><span className="brand-mark">F</span></button>
          <div className="welcome"><span>Welcome back</span><strong>Alex Morgan</strong></div>
          <div className="top-actions">
            <button className="icon-button" aria-label="Search"><Icon name="search" /></button>
            <button className="icon-button notification" aria-label="Notifications"><Icon name="bell" /><span></span></button>
            <div className="avatar">AM</div>
          </div>
        </header>

        <div className="dashboard">
          <section className="balance-card">
            <div className="balance-header">
              <div><span className="eyebrow">Available balance</span><h1>{formatMoney(balance)}</h1></div>
              <button className="more-button" aria-label="More balance options">•••</button>
            </div>
            <div className="balance-actions">
              <button onClick={() => openTransfer(contacts[0])}><span><Icon name="send" /></span>Send</button>
              <button onClick={() => openTransfer(contacts[1])}><span><Icon name="receive" /></span>Request</button>
              <button onClick={() => openTransfer(contacts[2])}><span><Icon name="add" /></span>Add funds</button>
            </div>
          </section>

          <section className="quick-section">
            <div className="section-heading"><h2>Quick send</h2><button onClick={openContactForm}>Add contact</button></div>
            <div className="contacts">
              {contacts.map((contact) => (
                <button className="contact" key={contact.id} onClick={() => openTransfer(contact)}>
                  <span className="contact-avatar" style={{ '--avatar': contact.color }}>{contact.initials}</span>
                  <span className="contact-name">{contact.name.split(' ')[0]}</span>
                </button>
              ))}
              <button className="contact" onClick={openContactForm}>
                <span className="contact-avatar add-contact">+</span>
                <span className="contact-name">New</span>
              </button>
            </div>
          </section>

          <section className="activity-section">
            <div className="section-heading"><h2>Recent activity</h2><button onClick={() => setActiveView('Activity')}>View all</button></div>
            <div className="transaction-list">
              {transactions.map((transaction) => (
                <div className="transaction" key={transaction.id}>
                  <span className="transaction-avatar" style={{ '--avatar': transaction.color }}>{transaction.initials}</span>
                  <div className="transaction-main">
                    <strong>{transaction.name}</strong>
                    <span>{transaction.detail}</span>
                    {transaction.status && <span className={`status-badge ${transaction.status.toLowerCase()}`}>{transaction.status}</span>}
                  </div>
                  <div className="transaction-side"><strong className={transaction.amount > 0 ? 'positive' : ''}>{transaction.amount > 0 ? '+' : ''}{formatMoney(transaction.amount)}</strong><span>{transaction.date}</span></div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>

      {selected && (
        <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && setSelected(null)}>
          <div className="modal" role="dialog" aria-modal="true">
            {sent ? (
              <div className="success-state">
                <div className="success-icon">✓</div>
                <h2>Payment pending</h2>
                <p>{formatMoney(Number(amount))} is pending for {selected.name}. An SMS notification was sent.</p>
                <button className="primary-button" onClick={() => setSelected(null)}>Done</button>
              </div>
            ) : (
              <form onSubmit={submitTransfer}>
                <div className="modal-heading">
                  <div><span className="modal-kicker">Send fake money</span><h2>Transfer</h2></div>
                  <button type="button" className="close-button" onClick={() => setSelected(null)}>×</button>
                </div>
                <div className="recipient">
                  <span className="contact-avatar" style={{ '--avatar': selected.color }}>{selected.initials}</span>
                  <div><strong>{selected.name}</strong><span>{selected.handle}</span><span>{selected.phone || 'No phone number'}</span></div>
                  <button type="button" className="edit-contact-button" onClick={() => openContactForm(selected)}>Edit</button>
                </div>
                <label className="amount-field">
                  <span>Amount</span>
                  <div><b>$</b><input aria-label="Amount" inputMode="decimal" type="number" min="0.01" step="0.01" max={balance} placeholder="0.00" value={amount} onChange={(event) => setAmount(event.target.value)} autoFocus /></div>
                </label>
                <label className="note-field"><span>Note <small>optional</small></span><input value={note} onChange={(event) => setNote(event.target.value)} placeholder="What’s it for?" /></label>
                {amount && Number(amount) > balance && <p className="error">Amount exceeds your simulated balance.</p>}
                {transferError && <p className="error" role="alert">{transferError}</p>}
                <button className="primary-button" type="submit" disabled={smsSending || !amount || Number(amount) <= 0 || Number(amount) > balance}>
                  {smsSending ? 'Sending SMS...' : `Send ${amount ? formatMoney(Number(amount)) : ''}`}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {contactModalOpen && (
        <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && setContactModalOpen(false)}>
          <div className="modal contact-modal" role="dialog" aria-modal="true" aria-labelledby="contact-modal-title">
            <form onSubmit={addContact}>
              <div className="modal-heading">
              <div><span className="modal-kicker">Saved in this browser</span><h2 id="contact-modal-title">{editingContactId ? 'Edit contact' : 'Add a contact'}</h2></div>
                <button type="button" className="close-button" aria-label="Close" onClick={() => setContactModalOpen(false)}>×</button>
              </div>
              <p className="contact-disclaimer">Contact details stay in this browser. Sending a transfer sends a real SMS through Twilio, but no real money moves.</p>
              <label className="note-field"><span>Name</span><input autoFocus value={contactName} onChange={(event) => setContactName(event.target.value)} placeholder="e.g. Jamie Rivera" maxLength={60} required /></label>
              <label className="note-field"><span>Username</span><input value={contactHandle} onChange={(event) => setContactHandle(event.target.value)} placeholder="e.g. jamierivera" maxLength={30} required /></label>
              <label className="note-field"><span>Mobile number</span><input value={contactPhone} onChange={(event) => setContactPhone(event.target.value)} placeholder="+14155550123" maxLength={16} required /></label>
              {contactError && <p className="error" role="alert">{contactError}</p>}
              <button className="primary-button" type="submit">{editingContactId ? 'Save changes' : 'Save and continue'}</button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default App
