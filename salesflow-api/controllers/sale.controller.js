const Sale = require('../models/sale.model');
const ReportBuilder = require('../utils/ReportBuilder');

// Middleware simple para manejo de errores (async)
const asyncHandler = fn => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

/**
 * @desc    Registrar una nueva venta
 * @route   POST /api/sales
 */
exports.registerSale = asyncHandler(async (req, res) => {
  const { cliente, producto, total } = req.body;

  // Validación básica
  if (!cliente || !producto || total === undefined) {
    return res.status(400).json({ msg: 'Faltan campos (cliente, producto, total)' });
  }

  const sale = new Sale({
    cliente,
    producto,
    total,
  });

  const newSale = await sale.save();
  res.status(201).json(newSale);
});

/**
 * @desc    Consultar ventas por cliente
 * @route   GET /api/sales/client/:clientName
 */
exports.getSalesByClient = asyncHandler(async (req, res) => {
  const { clientName } = req.params;
  const sales = await Sale.find({ 
    cliente: new RegExp(clientName, 'i') // Búsqueda flexible
  }).sort({ fecha: -1 });

  if (sales.length === 0) {
    return res.status(404).json({ msg: 'No se encontraron ventas para ese cliente' });
  }

  res.status(200).json(sales);
});

/**
 * @desc    Generar reporte filtrado (Uso del Patrón Builder)
 * @route   GET /api/sales/report
 * @ejemplo /api/sales/report?cliente=Pedro&startDate=2025-01-01&minTotal=100
 */
exports.generateReport = asyncHandler(async (req, res) => {
  const { cliente, producto, startDate, endDate, minTotal, maxTotal } = req.query;

  // 1. Instanciar el Builder
  const builder = new ReportBuilder();

  // 2. Encadenar métodos para construir la consulta
  const query = builder
    .byClient(cliente)
    .byProduct(producto)
    .byDateRange(startDate, endDate)
    .byTotalMin(minTotal)
    .byTotalMax(maxTotal)
    .build(); // 3. Obtener el objeto de filtro

  // 4. Usar la consulta generada en Mongoose
  const report = await Sale.find(query).sort({ fecha: -1 });

  res.status(200).json({
    count: report.length,
    filters: req.query, // Muestra los filtros aplicados
    results: report,
  });
});


/*
 * --- RUTAS CRUD ADICIONALES ---
 * (Para cumplir "CRUD completo de ventas")
*/

/**
 * @desc    Obtener todas las ventas
 * @route   GET /api/sales
 */
exports.getAllSales = asyncHandler(async (req, res) => {
  const sales = await Sale.find().sort({ fecha: -1 });
  res.status(200).json(sales);
});

/**
 * @desc    Obtener una venta por ID
 * @route   GET /api/sales/:id
 */
exports.getSaleById = asyncHandler(async (req, res) => {
  const sale = await Sale.findById(req.params.id);
  if (!sale) {
    return res.status(404).json({ msg: 'Venta no encontrada' });
  }
  res.status(200).json(sale);
});

/**
 * @desc    Actualizar una venta
 * @route   PUT /api/sales/:id
 */
exports.updateSale = asyncHandler(async (req, res) => {
  const sale = await Sale.findByIdAndUpdate(req.params.id, req.body, {
    new: true, // Devuelve el documento modificado
    runValidators: true, // Corre las validaciones del modelo
  });

  if (!sale) {
    return res.status(404).json({ msg: 'Venta no encontrada' });
  }
  res.status(200).json(sale);
});

/**
 * @desc    Eliminar una venta
 * @route   DELETE /api/sales/:id
 */
exports.deleteSale = asyncHandler(async (req, res) => {
  const sale = await Sale.findByIdAndDelete(req.params.id);

  if (!sale) {
    return res.status(404).json({ msg: 'Venta no encontrada' });
  }
  res.status(200).json({ msg: 'Venta eliminada correctamente', saleId: req.params.id });
});