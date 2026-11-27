 import { useState } from 'react';

interface PaymentReceipt {
  id: number;
  receiptNumber: string;
  date: string;
  customer: string;
  invoiceNumber: string;
  totalAmount: string;
  paidAmount: string;
  paymentMethod: string;
  notes: string;
}

const STORAGE_KEY = 'quotebill_payment_receipts';

function getSavedReceipts(): PaymentReceipt[] {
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

function printReceipt(receipt: PaymentReceipt) {
  const printWindow = window.open('', '_blank', 'width=900,height=700');

  if (!printWindow) {
    alert('Please allow pop-ups to print the receipt.');
    return;
  }

  const balance =
    Number(receipt.totalAmount) - Number(receipt.paidAmount);

  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>Payment Receipt - ${escapeHTML(receipt.receiptNumber)}</title>
        <style>
          body {
            font-family: Arial, sans-serif;
            padding: 35px;
            color: #222;
          }
          h1 { text-align: center; }
          .details { line-height: 2; margin-top: 30px; }
          .amount {
            border: 1px solid #999;
            padding: 20px;
            margin-top: 25px;
          }
          .footer { text-align: right; margin-top: 70px; }
        </style>
      </head>
      <body>
        <h1>PAYMENT RECEIPT</h1>
        <hr>
        <div class="details">
          <strong>Receipt Number:</strong> ${escapeHTML(receipt.receiptNumber)}<br>
          <strong>Payment Date:</strong> ${escapeHTML(receipt.date)}<br>
          <strong>Customer Name:</strong> ${escapeHTML(receipt.customer)}<br>
          <strong>Invoice Number:</strong> ${escapeHTML(receipt.invoiceNumber || '-')}<br>
          <strong>Payment Method:</strong> ${escapeHTML(receipt.paymentMethod)}
        </div>

        <div class="amount">
          <p><strong>Total Amount:</strong> ₹${escapeHTML(receipt.totalAmount)}</p>
          <p><strong>Paid Amount:</strong> ₹${escapeHTML(receipt.paidAmount)}</p>
          <p><strong>Remaining Balance:</strong> ₹${balance.toFixed(2)}</p>
        </div>

        <p><strong>Notes:</strong> ${escapeHTML(receipt.notes || '-')}</p>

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

export default function PaymentReceiptPage() {
  const [receiptNumber, setReceiptNumber] = useState('');
  const [date, setDate] = useState('');
  const [customer, setCustomer] = useState('');
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [totalAmount, setTotalAmount] = useState('');
  const [paidAmount, setPaidAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [notes, setNotes] = useState('');

  const [savedReceipts, setSavedReceipts] =
    useState<PaymentReceipt[]>(getSavedReceipts);

  const [editingId, setEditingId] = useState<number | null>(null);

  const remainingBalance =
    Math.max(0, Number(totalAmount || 0) - Number(paidAmount || 0));

  const resetForm = () => {
    setReceiptNumber('');
    setDate('');
    setCustomer('');
    setInvoiceNumber('');
    setTotalAmount('');
    setPaidAmount('');
    setPaymentMethod('Cash');
    setNotes('');
    setEditingId(null);
  };

  const saveReceipt = () => {
    if (
      !receiptNumber.trim() ||
      !date ||
      !customer.trim() ||
      !totalAmount ||
      !paidAmount
    ) {
      alert('Please enter Receipt Number, Date, Customer, Total Amount and Paid Amount.');
      return;
    }

    const total = Number(totalAmount);
    const paid = Number(paidAmount);

    if (
      !Number.isFinite(total) ||
      !Number.isFinite(paid) ||
      total <= 0 ||
      paid <= 0
    ) {
      alert('Please enter valid amounts greater than zero.');
      return;
    }

    if (paid > total) {
      alert('Paid Amount cannot be greater than Total Amount.');
      return;
    }

    const receipt: PaymentReceipt = {
      id: editingId ?? Date.now(),
      receiptNumber: receiptNumber.trim(),
      date,
      customer: customer.trim(),
      invoiceNumber,
      totalAmount,
      paidAmount,
      paymentMethod,
      notes
    };

    const updatedReceipts = editingId !== null
      ? savedReceipts.map(oldReceipt =>
          oldReceipt.id === editingId ? receipt : oldReceipt
        )
      : [...savedReceipts, receipt];

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedReceipts));
      setSavedReceipts(updatedReceipts);

      alert(
        editingId !== null
          ? 'Payment Receipt updated successfully!'
          : 'Payment Receipt saved successfully!'
      );

      resetForm();
    } catch {
      alert('Could not save the Payment Receipt. Please try again.');
    }
  };

  const editReceipt = (receipt: PaymentReceipt) => {
    setReceiptNumber(receipt.receiptNumber);
    setDate(receipt.date);
    setCustomer(receipt.customer);
    setInvoiceNumber(receipt.invoiceNumber);
    setTotalAmount(receipt.totalAmount);
    setPaidAmount(receipt.paidAmount);
    setPaymentMethod(receipt.paymentMethod);
    setNotes(receipt.notes);
    setEditingId(receipt.id);

    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const deleteReceipt = (id: number) => {
    if (!window.confirm('Are you sure you want to delete this receipt?')) {
      return;
    }

    const updatedReceipts = savedReceipts.filter(
      receipt => receipt.id !== id
    );

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedReceipts));
      setSavedReceipts(updatedReceipts);
    } catch {
      alert('Could not delete the receipt.');
    }
  };

  return (
    <div style={pageStyle}>
      <h1 style={{ color: '#1e293b' }}>Payment Receipts</h1>
      <p style={{ color: '#64748b' }}>
        Create and manage customer payment receipts
      </p>

      <div style={cardStyle}>
        <h2>Receipt Details</h2>

        <div style={gridStyle}>
          <label>
            Receipt Number
            <input
              value={receiptNumber}
              onChange={e => setReceiptNumber(e.target.value)}
              placeholder="PR-001"
              style={fieldStyle}
            />
          </label>

          <label>
            Payment Date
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
            Invoice Number
            <input
              value={invoiceNumber}
              onChange={e => setInvoiceNumber(e.target.value)}
              placeholder="Enter invoice number"
              style={fieldStyle}
            />
          </label>

          <label>
            Total Amount (₹)
            <input
              type="number"
              min="0"
              value={totalAmount}
              onChange={e => setTotalAmount(e.target.value)}
              placeholder="Enter total amount"
              style={fieldStyle}
            />
          </label>

          <label>
            Paid Amount (₹)
            <input
              type="number"
              min="0"
              value={paidAmount}
              onChange={e => setPaidAmount(e.target.value)}
              placeholder="Enter paid amount"
              style={fieldStyle}
            />
          </label>

          <label>
            Payment Method
            <select
              value={paymentMethod}
              onChange={e => setPaymentMethod(e.target.value)}
              style={fieldStyle}
            >
              <option value="Cash">Cash</option>
              <option value="UPI">UPI</option>
              <option value="Bank Transfer">Bank Transfer</option>
              <option value="Cheque">Cheque</option>
              <option value="Card">Card</option>
            </select>
          </label>
        </div>

        <div style={balanceStyle}>
          <strong>Remaining Balance:</strong>
          <span>₹{remainingBalance.toFixed(2)}</span>
        </div>

        <label style={{ display: 'block', marginTop: '20px' }}>
          Notes
          <textarea
            value={notes}
            onChange={e => setNotes(e.target.value)}
            placeholder="Additional payment notes..."
            style={fieldStyle}
          />
        </label>

        <button
          type="button"
          onClick={saveReceipt}
          style={saveButtonStyle}
        >
          {editingId !== null ? 'Update Receipt' : 'Save Receipt'}
        </button>

        {editingId !== null && (
          <button
            type="button"
            onClick={resetForm}
            style={{ ...deleteButtonStyle, marginLeft: '10px' }}
          >
            Cancel Edit
          </button>
        )}
      </div>

      <div style={{ ...cardStyle, marginTop: '25px' }}>
        <h2>Saved Payment Receipts ({savedReceipts.length})</h2>

        {savedReceipts.length === 0 ? (
          <p style={{ color: '#64748b' }}>
            No Payment Receipts saved yet.
          </p>
        ) : (
          savedReceipts.map(receipt => {
            const balance =
              Number(receipt.totalAmount) - Number(receipt.paidAmount);

            return (
              <div key={receipt.id} style={savedCardStyle}>
                <h3>{receipt.receiptNumber}</h3>
                <p><strong>Customer:</strong> {receipt.customer}</p>
                <p><strong>Date:</strong> {receipt.date}</p>
                <p><strong>Invoice:</strong> {receipt.invoiceNumber || '-'}</p>
                <p><strong>Total Amount:</strong> ₹{receipt.totalAmount}</p>
                <p><strong>Paid Amount:</strong> ₹{receipt.paidAmount}</p>
                <p><strong>Remaining Balance:</strong> ₹{balance.toFixed(2)}</p>
                <p><strong>Payment Method:</strong> {receipt.paymentMethod}</p>

                <button
                  type="button"
                  onClick={() => editReceipt(receipt)}
                  style={editButtonStyle}
                >
                  Edit
                </button>

                <button
                  type="button"
                  onClick={() => printReceipt(receipt)}
                  style={printButtonStyle}
                >
                  Print
                </button>

                <button
                  type="button"
                  onClick={() => deleteReceipt(receipt.id)}
                  style={deleteButtonStyle}
                >
                  Delete
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

const pageStyle = {
  padding: '30px',
  background: '#f8fafc',
  minHeight: '100vh'
};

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

const balanceStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  background: '#eff6ff',
  color: '#1d4ed8',
  padding: '15px',
  borderRadius: '6px',
  marginTop: '20px'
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

const deleteButtonStyle = {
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
