const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;

app.get('/', (req, res) => res.send('Kaito gestion en ligne'));
app.listen(PORT, () => console.log(`🌐 Serveur web actif sur le port ${PORT}`));
