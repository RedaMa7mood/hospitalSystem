require('dotenv').config();
const app = require('./app');

const PORT = process.env.PORT || 5000;

// SQLite connects synchronously — no async pool check needed
app.listen(PORT, () => {
  console.log(`\n🏥 Hospital MS API running  →  http://localhost:${PORT}`);
  console.log(`🌐 Open frontend            →  http://localhost:${PORT}/login.html\n`);
});
