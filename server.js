const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
app.use(cors());
app.use(express.json());

const SECRET = 'sahiwal-city-guide-secret-key-2024';
let users = [];
let places = [
  { id: 1, name: "Sahiwal Clock Tower", category: "landmark", description: "Historic clock tower in the heart of Sahiwal", latitude: 30.6682, longitude: 73.1114, image: "https://via.placeholder.com/400x300?text=Clock+Tower", rating: 4.5 },
  { id: 2, name: "Farid Gate", category: "landmark", description: "Famous gate of Sahiwal city", latitude: 30.6612, longitude: 73.1064, image: "https://via.placeholder.com/400x300?text=Farid+Gate", rating: 4.2 },
  { id: 3, name: "City Park Sahiwal", category: "park", description: "Beautiful park for families", latitude: 30.6652, longitude: 73.1134, image: "https://via.placeholder.com/400x300?text=City+Park", rating: 4.0 },
  { id: 4, name: "Sahiwal General Hospital", category: "hospital", description: "Main government hospital", latitude: 30.6702, longitude: 73.1084, image: "https://via.placeholder.com/400x300?text=Hospital", rating: 3.8 },
  { id: 5, name: "COMSATS University Sahiwal", category: "education", description: "Leading university in Sahiwal", latitude: 30.6752, longitude: 73.1154, image: "https://via.placeholder.com/400x300?text=COMSATS", rating: 4.7 }
];

// Auth Routes
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) return res.status(400).json({ message: 'All fields required' });
    if (users.find(u => u.email === email)) return res.status(400).json({ message: 'Email already exists' });
    const hash = await bcrypt.hash(password, 10);
    const user = { id: users.length + 1, name, email, password: hash };
    users.push(user);
    const token = jwt.sign({ id: user.id.toString(), email }, SECRET, { expiresIn: '30d' });
    res.json({ token, user: { id: user.id.toString(), name, email } });
  } catch (e) { res.status(500).json({ message: e.message }); }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = users.find(u => u.email === email);
    if (!user) return res.status(400).json({ message: 'User not found' });
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(400).json({ message: 'Wrong password' });
    const token = jwt.sign({ id: user.id.toString(), email }, SECRET, { expiresIn: '30d' });
    res.json({ token, user: { id: user.id.toString(), name: user.name, email } });
  } catch (e) { res.status(500).json({ message: e.message }); }
});

// Places Routes
app.get('/api/places', (req, res) => res.json(places));
app.get('/api/places/:id', (req, res) => {
  const place = places.find(p => p.id == req.params.id);
  place ? res.json(place) : res.status(404).json({ message: 'Not found' });
});
app.get('/api/categories', (req, res) => {
  const cats = [...new Set(places.map(p => p.category))];
  res.json(cats.map((c, i) => ({ id: i+1, name: c })));
});

// Favorites
let favorites = {};
app.get('/api/favorites', (req, res) => {
  const token = req.headers.authorization?.split(' ')[1];
  try { const d = jwt.verify(token, SECRET); res.json(favorites[d.id] || []); }
  catch(e) { res.status(401).json({ message: 'Unauthorized' }); }
});
app.post('/api/favorites', (req, res) => {
  const token = req.headers.authorization?.split(' ')[1];
  try {
    const d = jwt.verify(token, SECRET);
    if (!favorites[d.id]) favorites[d.id] = [];
    favorites[d.id].push(req.body);
    res.json({ message: 'Added' });
  } catch(e) { res.status(401).json({ message: 'Unauthorized' }); }
});

// Chat
app.post('/api/chat', (req, res) => {
  res.json({ reply: 'Welcome to Sahiwal City Guide! How can I help you?' });
});

// Weather (Mock)
app.get('/api/weather', (req, res) => {
  res.json({ temp: 35, description: 'Sunny', humidity: 45, city: 'Sahiwal' });
});

// History
app.get('/api/history', (req, res) => res.json([]));

// Health Check
app.get('/', (req, res) => res.json({ status: 'Sahiwal City Guide API Running!' }));
app.get('/api', (req, res) => res.json({ status: 'API Working!' }));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log('Server running on port ' + PORT));