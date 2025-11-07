const mongoose = require('mongoose');

// Campos mínimos requeridos por el caso
const SaleSchema = new mongoose.Schema({
  cliente: {
    type: String,
    required: [true, 'El nombre del cliente es obligatorio'],
    trim: true,
  },
  producto: {
    type: String,
    required: [true, 'El nombre del producto es obligatorio'],
    trim: true,
  },
  total: {
    type: Number,
    required: [true, 'El total es obligatorio'],
    min: [0, 'El total no puede ser negativo'],
  },
  fecha: {
    type: Date,
    default: Date.now,
  },
}, {
  timestamps: true, // Agrega createdAt y updatedAt
  versionKey: false // Quita el __v de Mongoose
});

module.exports = mongoose.model('Sale', SaleSchema);