const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

// Connect to MongoDB (no legacy options needed!)
mongoose.connect('mongodb://127.0.0.1:27017/internsdb')
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.log(err));

// Rest of your code stays the same...
const internSchema = new mongoose.Schema({
  name: String,
  email: String,
  phone: String,
  startDate: String,
});

const Intern = mongoose.model('Intern', internSchema);

// Routes (unchanged)
app.get('/api/interns', async (req, res) => {
  const interns = await Intern.find();
  res.json(interns);
});

app.post('/api/interns', async (req, res) => {
  const intern = new Intern(req.body);
  await intern.save();
  res.json(intern);
});

app.put('/api/interns/:id', async (req, res) => {
  const intern = await Intern.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(intern);
});

app.delete('/api/interns/:id', async (req, res) => {
  await Intern.findByIdAndDelete(req.params.id);
  res.json({ message: 'Deleted' });
});

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});