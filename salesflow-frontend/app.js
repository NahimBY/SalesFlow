document.addEventListener('DOMContentLoaded', () => {

  // --- VARIABLES GLOBALES Y URL DE LA API ---
  const API_URL = 'http://localhost:3000/api/sales'; // ¡Esta es la conexión!

  // --- SELECTORES DEL DOM ---
  // Formulario de registro/edición
  const formVenta = document.getElementById('form-venta');
  const formTitle = document.getElementById('form-title');
  const ventaIdInput = document.getElementById('venta-id');
  const clienteInput = document.getElementById('cliente');
  const productoInput = document.getElementById('producto');
  const totalInput = document.getElementById('total');
  const btnSubmit = document.getElementById('btn-submit');
  const btnCancelar = document.getElementById('btn-cancelar');

  // Formulario de filtros
  const formFiltros = document.getElementById('form-filtros');
  const filtroClienteInput = document.getElementById('filtro-cliente');
  const filtroProductoInput = document.getElementById('filtro-producto');
  const filtroMinTotalInput = document.getElementById('filtro-minTotal');
  const btnLimpiarFiltros = document.getElementById('btn-limpiar-filtros');
  
  // Contenedor de la tabla
  const ventasTbody = document.getElementById('ventas-tbody');
  const cargandoMsg = document.getElementById('cargando');
  const sinVentasMsg = document.getElementById('sin-ventas');


  // --- FUNCIONES DE RENDERIZADO ---

  /**
   * Renderiza las filas de la tabla de ventas
   * @param {Array} ventas - El array de ventas a mostrar
   */
  const renderVentas = (ventas) => {
    ventasTbody.innerHTML = ''; // Limpiar tabla
    sinVentasMsg.classList.add('hidden');

    if (ventas.length === 0) {
      sinVentasMsg.classList.remove('hidden');
      return;
    }

    ventas.forEach(venta => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${venta.cliente}</td>
        <td>${venta.producto}</td>
        <td>$${Number(venta.total).toFixed(2)}</td>
        <td>${new Date(venta.fecha).toLocaleDateString()}</td>
        <td>
          <button class="btn-accion btn-edit" data-id="${venta._id}">Editar</button>
          <button class="btn-accion btn-delete" data-id="${venta._id}">Borrar</button>
        </td>
      `;
      ventasTbody.appendChild(tr);
    });
  };

  /**
   * Pone el formulario en modo de edición
   * @param {Object} venta - La venta a editar
   */
  const modoEditar = (venta) => {
    formTitle.textContent = 'Actualizar Venta';
    btnSubmit.textContent = 'Actualizar';
    btnCancelar.classList.remove('hidden');

    ventaIdInput.value = venta._id;
    clienteInput.value = venta.cliente;
    productoInput.value = venta.producto;
    totalInput.value = venta.total;
  };

  /**
   * Resetea el formulario al modo de registro
   */
  const resetFormulario = () => {
    formTitle.textContent = 'Registrar Nueva Venta';
    btnSubmit.textContent = 'Registrar Venta';
    btnCancelar.classList.add('hidden');
    
    formVenta.reset();
    ventaIdInput.value = ''; // Asegurarse de limpiar el ID
  };


  // --- FUNCIONES DE API (FETCH) ---

  /**
   * Obtiene todas las ventas o un reporte filtrado
   * @param {URLSearchParams} [params] - Parámetros opcionales para el reporte
   */
  const fetchVentas = async (params = null) => {
    cargandoMsg.classList.remove('hidden');
    let url = API_URL;

    if (params) {
      url = `${API_URL}/report?${params.toString()}`;
    }

    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error('Error al cargar datos');
      
      const data = await response.json();

      // El endpoint de reporte devuelve { results: [...] }, el de GET / devuelve [...]
      renderVentas(data.results || data);

    } catch (error) {
      console.error(error);
      sinVentasMsg.textContent = 'Error al cargar datos.';
      sinVentasMsg.classList.remove('hidden');
    } finally {
      cargandoMsg.classList.add('hidden');
    }
  };

  /**
   * Registra una nueva venta
   * @param {Object} data - Datos de la venta
   */
  const registrarVenta = async (data) => {
    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error('Error al registrar');
      
      resetFormulario();
      fetchVentas(); // Recargar la lista
    } catch (error) {
      console.error(error);
      alert('Error al registrar la venta');
    }
  };

  /**
   * Actualiza una venta existente
   * @param {String} id - ID de la venta
   * @param {Object} data - Datos de la venta
   */
  const actualizarVenta = async (id, data) => {
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error('Error al actualizar');
      
      resetFormulario();
      fetchVentas(); // Recargar la lista
    } catch (error) {
      console.error(error);
      alert('Error al actualizar la venta');
    }
  };

  /**
   * Borra una venta
   * @param {String} id - ID de la venta
   */
  const borrarVenta = async (id) => {
    if (!confirm('¿Estás seguro de que deseas eliminar esta venta?')) {
      return;
    }

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('Error al eliminar');
      
      fetchVentas(); // Recargar la lista
    } catch (error) {
      console.error(error);
      alert('Error al eliminar la venta');
    }
  };


  // --- MANEJADORES DE EVENTOS ---

  // Carga inicial de ventas
  fetchVentas();

  // Enviar formulario (Registrar o Actualizar)
  formVenta.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const data = {
      cliente: clienteInput.value,
      producto: productoInput.value,
      total: parseFloat(totalInput.value),
    };

    const id = ventaIdInput.value;

    if (id) {
      // Modo Actualizar
      actualizarVenta(id, data);
    } else {
      // Modo Registrar
      registrarVenta(data);
    }
  });

  // Botón Cancelar Edición
  btnCancelar.addEventListener('click', resetFormulario);

  // Clic en botones de la tabla (Editar o Borrar)
  ventasTbody.addEventListener('click', async (e) => {
    const target = e.target;

    // Botón Borrar
    if (target.classList.contains('btn-delete')) {
      const id = target.dataset.id;
      borrarVenta(id);
    }

    // Botón Editar
    if (target.classList.contains('btn-edit')) {
      const id = target.dataset.id;
      try {
        // Obtenemos los datos frescos de esa venta
        const response = await fetch(`${API_URL}/${id}`);
        if (!response.ok) throw new Error('Venta no encontrada');
        const venta = await response.json();
        
        modoEditar(venta);
        window.scrollTo(0, 0); // Subir al inicio para ver el formulario
      } catch (error) {
        console.error(error);
        alert('No se pudo cargar la venta para editar');
      }
    }
  });

  // Enviar formulario de filtros
  formFiltros.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const params = new URLSearchParams();
    
    if (filtroClienteInput.value) {
      params.append('cliente', filtroClienteInput.value);
    }
    if (filtroProductoInput.value) {
      params.append('producto', filtroProductoInput.value);
    }
    if (filtroMinTotalInput.value) {
      params.append('minTotal', filtroMinTotalInput.value);
    }

    fetchVentas(params);
  });

  // Limpiar filtros
  btnLimpiarFiltros.addEventListener('click', () => {
    formFiltros.reset();
    fetchVentas(); // Cargar todas las ventas
  });

});