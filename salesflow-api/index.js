const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/db');
const saleRoutes = require('./routes/sale.routes');

// Cargar variables de entorno
dotenv.config();

// Conectar a la base de datos
connectDB();

const app = express();

// Middlewares
app.use(cors()); // Permitir peticiones (para Postman)
app.use(express.json()); // Analizar JSON bodies

// Rutas de la API
app.use('/api/sales', saleRoutes);

// Ruta de bienvenida
app.get('/', (req, res) => {
  res.send('API de SalesFlow está corriendo...');
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});