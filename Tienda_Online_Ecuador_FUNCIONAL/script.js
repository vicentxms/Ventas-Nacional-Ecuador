
const app = document.getElementById("app");
let productos = JSON.parse(localStorage.getItem("productos")) || [];

function render() {
  app.innerHTML = `
    <h2>Tienda Online (Ecuador)</h2>
    <form id="publicarForm">
      <input type="text" placeholder="Nombre del producto" id="nombre" required>
      <input type="number" placeholder="Precio" id="precio" required>
      <select id="estado">
        <option value="nuevo">Nuevo</option>
        <option value="usado">Usado</option>
        <option value="repuesto">Repuesto</option>
      </select>
      <textarea placeholder="Descripción" id="descripcion" required></textarea>
      <input type="tel" placeholder="Teléfono de contacto" id="telefono" required>
      <input type="file" id="imagen" accept="image/*" required>
      <button type="submit">Publicar producto</button>
    </form>

    <input type="text" id="buscador" placeholder="Buscar productos..." oninput="buscar(this.value)">

    <div id="productos"></div>
  `;

  document.getElementById("publicarForm").onsubmit = publicarProducto;
  mostrarProductos(productos);
}

function publicarProducto(e) {
  e.preventDefault();
  const nombre = document.getElementById("nombre").value;
  const precio = document.getElementById("precio").value;
  const estado = document.getElementById("estado").value;
  const descripcion = document.getElementById("descripcion").value;
  const telefono = document.getElementById("telefono").value;
  const imagenInput = document.getElementById("imagen").files[0];

  const reader = new FileReader();
  reader.onload = function () {
    const producto = {
      id: Date.now(),
      nombre,
      precio,
      estado,
      descripcion,
      telefono,
      imagen: reader.result,
      vendido: false,
      comprado: false,
      comprobante: null
    };
    productos.unshift(producto);
    localStorage.setItem("productos", JSON.stringify(productos));
    render();
  };
  reader.readAsDataURL(imagenInput);
}

function mostrarProductos(lista) {
  const contenedor = document.getElementById("productos");
  contenedor.innerHTML = "";

  if (lista.length === 0) {
    contenedor.innerHTML = "<p>No hay productos publicados.</p>";
    return;
  }

  lista.forEach(p => {
    const div = document.createElement("div");
    div.className = "product";
    div.innerHTML = `
      <h3>${p.nombre}</h3>
      <p><strong>Precio:</strong> $${p.precio}</p>
      <p><strong>Estado:</strong> ${p.estado}</p>
      <p>${p.descripcion}</p>
      <p><strong>Teléfono:</strong> <a href="tel:${p.telefono}" style="color:lightgreen">${p.telefono}</a></p>
      <img src="${p.imagen}" alt="Producto"/>
      ${!p.vendido ? `
        <button onclick="marcarVendido(${p.id})">Marcar como vendido</button>
        <button onclick="eliminarProducto(${p.id})">Eliminar</button>
        <hr>
        ${!p.comprado ? `
          <form onsubmit="marcarComprado(event, ${p.id})">
            <p><strong>¿Compraste este producto?</strong></p>
            <input type="file" id="comp_${p.id}" accept="image/*" required>
            <button type="submit">Marcar como comprado</button>
          </form>
        ` : `<p><strong>Producto marcado como comprado.</strong></p>
             <img src="${p.comprobante}" alt="Comprobante"/>`}
      ` : `<p><strong>Producto vendido</strong></p>`}
    `;
    contenedor.appendChild(div);
  });
}

function marcarVendido(id) {
  productos = productos.map(p => p.id === id ? { ...p, vendido: true } : p);
  localStorage.setItem("productos", JSON.stringify(productos));
  render();
}

function eliminarProducto(id) {
  if (confirm("¿Eliminar este producto?")) {
    productos = productos.filter(p => p.id !== id);
    localStorage.setItem("productos", JSON.stringify(productos));
    render();
  }
}

function marcarComprado(e, id) {
  e.preventDefault();
  const input = document.getElementById("comp_" + id).files[0];
  const reader = new FileReader();
  reader.onload = function () {
    productos = productos.map(p =>
      p.id === id ? { ...p, comprado: true, comprobante: reader.result } : p
    );
    localStorage.setItem("productos", JSON.stringify(productos));
    render();
  };
  reader.readAsDataURL(input);
}

function buscar(texto) {
  const filtrados = productos.filter(p =>
    p.nombre.toLowerCase().includes(texto.toLowerCase())
  );
  mostrarProductos(filtrados);
}

render();
