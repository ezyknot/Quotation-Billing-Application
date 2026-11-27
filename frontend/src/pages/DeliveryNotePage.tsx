 import { useState } from 'react';

interface Item {
  id: number;
  name: string;
  description: string;
  quantity: string;
}

interface DeliveryNote {
  id: number;
  number: string;
  date: string;
  customer: string;
  reference: string;
  address: string;
  contact: string;
  items: Item[];
  notes: string;
}

const STORAGE_KEY = 'quotebill_delivery_notes';

function getSavedNotes(): DeliveryNote[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

function escapeHTML(value: string): string {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    };
    return entities[character];
  });
}

function printDeliveryNote(note: DeliveryNote) {
  const printWindow = window.open('', '_blank', 'width=900,height=700');

  if (!printWindow) {
    alert('Please allow pop-ups to print the Delivery Note.');
    return;
  }

  const itemsHTML = note.items.map((item, index) => `
    <tr>
      <td>${index + 1}</td>
      <td>${escapeHTML(item.name)}</td>
      <td>${escapeHTML(item.description || '-')}</td>
      <td>${escapeHTML(item.quantity)}</td>
    </tr>
  `).join('');

  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>Delivery Note - ${escapeHTML(note.number)}</title>
        <style>
          body {
            font-family: Arial, sans-serif;
            padding: 35px;
            color: #222;
          }
          h1 { text-align: center; }
          .details { margin: 25px 0; line-height: 1.8; }
          table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 20px;
          }
          th, td {
            border: 1px solid #999;
            padding: 12px;
            text-align: left;
          }
          th { background: #eee; }
          .footer { margin-top: 50px; text-align: right; }
          @media print {
            body { padding: 10px; }
          }
        </style>
      </head>
      <body>
        <h1>DELIVERY NOTE</h1>
        <div class="details">
          <strong>Delivery Note No:</strong> ${escapeHTML(note.number)}<br>
          <strong>Date:</strong> ${escapeHTML(note.date)}<br>
          <strong>Customer Name:</strong> ${escapeHTML(note.customer)}<br>
          <strong>Reference / Order No:</strong> ${escapeHTML(note.reference || '-')}<br>
          <strong>Delivery Address:</strong> ${escapeHTML(note.address || '-')}<br>
          <strong>Contact Number:</strong> ${escapeHTML(note.contact || '-')}
        </div>

        <h3>Item Details</h3>
        <table>
          <thead>
            <tr>
              <th>Sr. No.</th>
              <th>Item</th>
              <th>Description</th>
              <th>Quantity</th>
            </tr>
          </thead>
          <tbody>${itemsHTML}</tbody>
        </table>

        <p><strong>Notes:</strong> ${escapeHTML(note.notes || '-')}</p>

        <div class="footer">
          <p>Authorized Signature</p>
          <br><br>
          ______________________
        </div>

        <script>
          window.onload = function() {
            window.print();
          };
        <\/script>
      </body>
    </html>
  `);

  printWindow.document.close();
}

export default function DeliveryNotePage() {
  const [deliveryNumber, setDeliveryNumber] = useState('');
  const [date, setDate] = useState('');
  const [customer, setCustomer] = useState('');
  const [reference, setReference] = useState('');
  const [address, setAddress] = useState('');
  const [contact, setContact] = useState('');
  const [notes, setNotes] = useState('');

  const [items, setItems] = useState<Item[]>([
    { id: 1, name: '', description: '', quantity: '' }
  ]);

  const [savedNotes, setSavedNotes] = useState<DeliveryNote[]>(getSavedNotes);
  const [editingId, setEditingId] = useState<number | null>(null);

  const addItem = () => {
    setItems([
      ...items,
      { id: Date.now(), name: '', description: '', quantity: '' }
    ]);
  };

  const removeItem = (id: number) => {
    if (items.length === 1) {
      alert('At least one item is required.');
      return;
    }

    setItems(items.filter(item => item.id !== id));
  };

  const updateItem = (id: number, field: keyof Item, value: string) => {
    setItems(items.map(item =>
      item.id === id ? { ...item, [field]: value } : item
    ));
  };

  const resetForm = () => {
    setDeliveryNumber('');
    setDate('');
    setCustomer('');
    setReference('');
    setAddress('');
    setContact('');
    setNotes('');
    setItems([
      { id: Date.now(), name: '', description: '', quantity: '' }
    ]);
    setEditingId(null);
  };

  const editDeliveryNote = (note: DeliveryNote) => {
    setDeliveryNumber(note.number);
    setDate(note.date);
    setCustomer(note.customer);
    setReference(note.reference);
    setAddress(note.address);
    setContact(note.contact);
    setNotes(note.notes);
    setItems(note.items);
    setEditingId(note.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const saveDeliveryNote = () => {
    if (!deliveryNumber.trim() || !date || !customer.trim()) {
      alert('Please enter Delivery Note Number, Date and Customer Name.');
      return;
    }

    if (items.some(item => !item.name.trim() || !item.quantity.trim())) {
      alert('Please enter Item Name and Quantity for every item.');
      return;
    }

    const note: DeliveryNote = {
      id: editingId ?? Date.now(),
      number: deliveryNumber.trim(),
      date,
      customer: customer.trim(),
      reference,
      address,
      contact,
      items,
      notes
    };

    const updatedNotes = editingId !== null
      ? savedNotes.map(oldNote =>
          oldNote.id === editingId ? note : oldNote
        )
      : [...savedNotes, note];

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedNotes));
      setSavedNotes(updatedNotes);

      alert(
        editingId !== null
          ? 'Delivery Note updated successfully!'
          : 'Delivery Note saved successfully!'
      );

      resetForm();
    } catch {
      alert('Could not save the Delivery Note. Please try again.');
    }
  };

  const deleteDeliveryNote = (id: number) => {
    if (!window.confirm('Are you sure you want to delete this Delivery Note?')) {
      return;
    }

    const updatedNotes = savedNotes.filter(note => note.id !== id);

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedNotes));
      setSavedNotes(updatedNotes);
    } catch {
      alert('Could not delete the Delivery Note.');
    }
  };

  return (
    <div style={{ padding: '30px', background: '#f8fafc', minHeight: '100vh' }}>
      <h1 style={{ color: '#1e293b' }}>Delivery Notes</h1>
      <p style={{ color: '#64748b' }}>Create and manage delivery notes</p>

      <div style={cardStyle}>
        <h2>Delivery Details</h2>

        <div style={gridStyle}>
          <label>
            Delivery Note Number
            <input
              value={deliveryNumber}
              onChange={e => setDeliveryNumber(e.target.value)}
              placeholder="DN-001"
              style={fieldStyle}
            />
          </label>

          <label>
            Delivery Date
            <input
              type="date"
              value={date}
              onChange={e => setDate(e.target.value)}
              style={fieldStyle}
            />
          </label>

          <label>
            Customer Name
            <input
              value={customer}
              onChange={e => setCustomer(e.target.value)}
              placeholder="Enter customer name"
              style={fieldStyle}
            />
          </label>

          <label>
            Reference / Order Number
            <input
              value={reference}
              onChange={e => setReference(e.target.value)}
              placeholder="Enter reference number"
              style={fieldStyle}
            />
          </label>

          <label>
            Delivery Address
            <textarea
              value={address}
              onChange={e => setAddress(e.target.value)}
              placeholder="Enter delivery address"
              style={fieldStyle}
            />
          </label>

          <label>
            Contact Number
            <input
              value={contact}
              onChange={e => setContact(e.target.value)}
              placeholder="Enter contact number"
              style={fieldStyle}
            />
          </label>
        </div>

        <h2 style={{ marginTop: '30px' }}>Item Details</h2>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f1f5f9' }}>
                <th style={cellStyle}>Item</th>
                <th style={cellStyle}>Description</th>
                <th style={cellStyle}>Quantity</th>
                <th style={cellStyle}>Action</th>
              </tr>
            </thead>

            <tbody>
              {items.map(item => (
                <tr key={item.id}>
                  <td style={cellStyle}>
                    <input
                      value={item.name}
                      onChange={e => updateItem(item.id, 'name', e.target.value)}
                      placeholder="Item name"
                      style={fieldStyle}
                    />
                  </td>

                  <td style={cellStyle}>
                    <input
                      value={item.description}
                      onChange={e => updateItem(item.id, 'description', e.target.value)}
                      placeholder="Description"
                      style={fieldStyle}
                    />
                  </td>

                  <td style={cellStyle}>
                    <input
                      type="number"
                      min="1"
                      value={item.quantity}
                      onChange={e => updateItem(item.id, 'quantity', e.target.value)}
                      placeholder="0"
                      style={fieldStyle}
                    />
                  </td>

                  <td style={cellStyle}>
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      style={removeButtonStyle}
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <button type="button" onClick={addItem} style={addButtonStyle}>
          + Add Item
        </button>

        <label style={{ display: 'block', marginTop: '20px' }}>
          Notes
          <textarea
            value={notes}
            onChange={e => setNotes(e.target.value)}
            placeholder="Additional notes..."
            style={fieldStyle}
          />
        </label>

        <button type="button" onClick={saveDeliveryNote} style={saveButtonStyle}>
          {editingId !== null ? 'Update Delivery Note' : 'Save Delivery Note'}
        </button>

        {editingId !== null && (
          <button
            type="button"
            onClick={resetForm}
            style={{ ...removeButtonStyle, marginLeft: '10px' }}
          >
            Cancel Edit
          </button>
        )}
      </div>

      <div style={{ ...cardStyle, marginTop: '25px' }}>
        <h2>Saved Delivery Notes ({savedNotes.length})</h2>

        {savedNotes.length === 0 ? (
          <p style={{ color: '#64748b' }}>No Delivery Notes saved yet.</p>
        ) : (
          savedNotes.map(note => (
            <div key={note.id} style={savedCardStyle}>
              <h3>{note.number}</h3>
              <p><strong>Customer:</strong> {note.customer}</p>
              <p><strong>Date:</strong> {note.date}</p>
              <p><strong>Items:</strong> {note.items.length}</p>

              <ul>
                {note.items.map(item => (
                  <li key={item.id}>
                    {item.name} — Quantity: {item.quantity}
                    {item.description ? ` — ${item.description}` : ''}
                  </li>
                ))}
              </ul>

              <button
                type="button"
                onClick={() => editDeliveryNote(note)}
                style={editButtonStyle}
              >
                Edit
              </button>

              <button
                type="button"
                onClick={() => printDeliveryNote(note)}
                style={printButtonStyle}
              >
                Print
              </button>

              <button
                type="button"
                onClick={() => deleteDeliveryNote(note.id)}
                style={removeButtonStyle}
              >
                Delete Note
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

const cardStyle = {
  background: 'white',
  padding: '25px',
  borderRadius: '10px',
  maxWidth: '900px',
  boxShadow: '0 2px 8px #00000010'
};

const gridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
  gap: '18px'
};

const fieldStyle = {
  display: 'block',
  width: '100%',
  boxSizing: 'border-box' as const,
  padding: '10px',
  marginTop: '7px',
  border: '1px solid #cbd5e1',
  borderRadius: '6px',
  fontSize: '14px'
};

const cellStyle = {
  border: '1px solid #e2e8f0',
  padding: '10px',
  textAlign: 'left' as const
};

const addButtonStyle = {
  marginTop: '15px',
  background: '#16a34a',
  color: 'white',
  border: 'none',
  padding: '10px 18px',
  borderRadius: '6px',
  cursor: 'pointer'
};

const saveButtonStyle = {
  marginTop: '20px',
  background: '#2563eb',
  color: 'white',
  border: 'none',
  padding: '12px 25px',
  borderRadius: '6px',
  cursor: 'pointer'
};

const editButtonStyle = {
  background: '#2563eb',
  color: 'white',
  border: 'none',
  padding: '9px 12px',
  borderRadius: '5px',
  cursor: 'pointer',
  marginRight: '8px'
};

const printButtonStyle = {
  background: '#16a34a',
  color: 'white',
  border: 'none',
  padding: '9px 12px',
  borderRadius: '5px',
  cursor: 'pointer',
  marginRight: '8px'
};

const removeButtonStyle = {
  background: '#dc2626',
  color: 'white',
  border: 'none',
  padding: '9px 12px',
  borderRadius: '5px',
  cursor: 'pointer'
};

const savedCardStyle = {
  border: '1px solid #e2e8f0',
  borderRadius: '8px',
  padding: '15px',
  marginTop: '12px'
};
