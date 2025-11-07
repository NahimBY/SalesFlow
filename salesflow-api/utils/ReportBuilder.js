/**
 * Implementación del Patrón Builder para construir consultas
 * de reportes de ventas de forma dinámica.
 */
class ReportBuilder {
  constructor() {
    // El objeto 'query' será el filtro de Mongoose
    this.query = {};
  }

  /**
   * Agrega filtro por nombre de cliente (búsqueda parcial, insensible)
   */
  byClient(clientName) {
    if (clientName) {
      this.query.cliente = new RegExp(clientName, 'i');
    }
    return this; // Permite encadenar métodos
  }

  /**
   * Agrega filtro por nombre de producto (búsqueda parcial, insensible)
   */
  byProduct(productName) {
    if (productName) {
      this.query.producto = new RegExp(productName, 'i');
    }
    return this;
  }

  /**
   * Agrega filtro por rango de fechas
   */
  byDateRange(startDate, endDate) {
    if (startDate || endDate) {
      this.query.fecha = {};
      if (startDate) {
        this.query.fecha.$gte = new Date(startDate);
      }
      if (endDate) {
        // Agregamos un día para incluir el día final completo
        let end = new Date(endDate);
        end.setDate(end.getDate() + 1);
        this.query.fecha.$lte = end;
      }
    }
    return this;
  }

  /**
   * Agrega filtro por total mínimo
   */
  byTotalMin(min) {
    if (min) {
      // Si ya existe 'total', lo mantiene
      this.query.total = { ...this.query.total, $gte: Number(min) };
    }
    return this;
  }

  /**
   * Agrega filtro por total máximo
   */
  byTotalMax(max) {
    if (max) {
      this.query.total = { ...this.query.total, $lte: Number(max) };
    }
    return this;
  }

  /**
   * Devuelve el objeto de consulta final
   */
  build() {
    return this.query;
  }
}

module.exports = ReportBuilder;