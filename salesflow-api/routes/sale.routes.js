const express = require('express');
const router = express.Router();
const {
  registerSale,
  getSalesByClient,
  generateReport,
  getAllSales,
  getSaleById,
  updateSale,
  deleteSale,
} = require('../controllers/sale.controller');

// --- Rutas Requeridas por el Caso ---

// 1. Registrar ventas
router.post('/', registerSale);

// 2. Consultar ventas por cliente
router.get('/client/:clientName', getSalesByClient);

// 3. Generar reportes filtrados (Aquí se usa el Builder)
router.get('/report', generateReport);


// --- Rutas CRUD (Requeridas por Actividad 3) ---

// Obtener todas
router.get('/', getAllSales);

// Obtener una
router.get('/:id', getSaleById);

// Actualizar una
router.put('/:id', updateSale);

// Eliminar una
router.delete('/:id', deleteSale);

module.exports = router;