import { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

function App() {
  const [interns, setInterns] = useState([]);
  const [form, setForm] = useState({ name: '', email: '', phone: '', startDate: '' });
  const [editingId, setEditingId] = useState(null);
  const [errors, setErrors] = useState({});

  const API = 'http://localhost:5000/api/interns';

  useEffect(() => {
    fetchInterns();
  }, []);

  const fetchInterns = async () => {
    const res = await axios.get(API);
    setInterns(res.data);
  };

  // Validation functions
  const validate = () => {
    const newErrors = {};

    if (!form.name.trim()) newErrors.name = 'Name is required';

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!form.email) {
      newErrors.email = 'Email is required';
    } else if (!emailRegex.test(form.email)) {
      newErrors.email = 'Enter a valid email (e.g., john@example.com)';
    }

    // Phone validation: exactly 10 digits
    const phoneRegex = /^\d{10}$/;
    if (!form.phone) {
      newErrors.phone = 'Phone number is required';
    } else if (!phoneRegex.test(form.phone.replace(/[\s-]/g, ''))) {
      newErrors.phone = 'Enter exactly 10 digits (e.g., 9876543210)';
    }

    if (!form.startDate) newErrors.startDate = 'Start date is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const cleanPhone = form.phone.replace(/[\s-]/g, ''); // remove spaces/dashes

    const payload = {
      ...form,
      phone: cleanPhone,
    };

    try {
      if (editingId) {
        await axios.put(`${API}/${editingId}`, payload);
      } else {
        await axios.post(API, payload);
      }
      resetForm();
      fetchInterns();
    } catch (err) {
      console.error(err);
    }
  };

  const resetForm = () => {
    setForm({ name: '', email: '', phone: '', startDate: '' });
    setEditingId(null);
    setErrors({});
  };

  const handleEdit = (intern) => {
    setForm({
      name: intern.name,
      email: intern.email,
      phone: intern.phone,
      startDate: intern.startDate.split('T')[0],
    });
    setEditingId(intern._id);
    setErrors({});
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this intern?')) {
      await axios.delete(`${API}/${id}`);
      fetchInterns();
    }
  };

  return (
    <div className="container">
      <h1>Intern Management System</h1>

      <div className="form-card">
        <h2>{editingId ? 'Edit Intern' : 'Add New Intern'}</h2>
        <form onSubmit={handleSubmit} noValidate>
          <div className="input-group">
            <input
              type="text"
              placeholder="Full Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            {errors.name && <span className="error">{errors.name}</span>}
          </div>

          <div className="input-group">
            <input
              type="email"
              placeholder="Email Address"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
            {errors.email && <span className="error">{errors.email}</span>}
          </div>

          <div className="input-group">
            <input
              type="tel"
              placeholder="Phone Number (10 digits)"
              value={form.phone}
              onChange={(e) => {
                const value = e.target.value.replace(/\D/g, '').slice(0, 10);
                setForm({ ...form, phone: value });
              }}
              maxLength="10"
            />
            {errors.phone && <span className="error">{errors.phone}</span>}
          </div>

          <div className="input-group">
            <input
              type="date"
              value={form.startDate}
              onChange={(e) => setForm({ ...form, startDate: e.target.value })}
            />
            {errors.startDate && <span className="error">{errors.startDate}</span>}
          </div>

          <div className="form-buttons">
            <button type="submit" className="btn-save">
              {editingId ? 'Update' : 'Add'} Intern
            </button>
            {editingId && (
              <button type="button" className="btn-cancel" onClick={resetForm}>
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="table-card">
        <h2>Intern List ({interns.length})</h2>
        {interns.length === 0 ? (
          <p className="no-data">No interns added yet.</p>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Start Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {interns.map((intern) => (
                  <tr key={intern._id}>
                    <td>{intern.name}</td>
                    <td>{intern.email}</td>
                    <td>{intern.phone}</td>
                    <td>{new Date(intern.startDate).toLocaleDateString('en-IN')}</td>
                    <td>
                      <button onClick={() => handleEdit(intern)} className="btn-edit">
                        Edit
                      </button>
                      <button onClick={() => handleDelete(intern._id)} className="btn-delete">
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;