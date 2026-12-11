const registros = [];
const form = document.querySelector('#producto');
const estado = document.querySelector('#estado');
const lista = document.querySelector('#lista');
const dialogo = document.querySelector('#confirmacion');

let seleccionado = null;
let accion = '';

function mensaje(texto) {
  estado.textContent = texto;
}

function tieneDatos() {
  return [...form.elements].some(c =>
    c.type === 'checkbox' || c.type === 'radio'
      ? c.checked && c.type === 'radio'
      : c.value.trim() !== ''
  );
}

function confirmar(texto, tarea) {
  document.querySelector('#mensaje').textContent = texto;
  accion = tarea;
  dialogo.showModal();
}

function actualizarTabla() {
  lista.replaceChildren();

  registros.forEach((p, i) => {
    const fila = document.createElement('tr');

    [p.codigo, p.nombre, p.precio, p.cantidad,
     p.categoria, p.tipo, p.activo ? 'Activo' : 'Inactivo']
      .forEach(dato => {
        const celda = document.createElement('td');
        celda.textContent = dato;
        fila.appendChild(celda);
      });

    if (i === seleccionado) fila.classList.add('seleccionado');

    fila.onclick = () => {
      seleccionado = i;
      actualizarTabla();
      mensaje('Producto seleccionado: ' + p.nombre);
    };

    lista.appendChild(fila);
  });
}

function limpiar() {
  form.reset();
  seleccionado = null;
  actualizarTabla();
}

form.onsubmit = e => {
  e.preventDefault();

  const p = Object.fromEntries(new FormData(form));
  p.codigo = p.codigo.trim();
  p.nombre = p.nombre.trim();
  p.precio = Number(p.precio);
  p.cantidad = Number(p.cantidad);
  p.descripcion = p.descripcion.trim();
  p.activo = form.elements.activo.checked;

  if (!p.codigo || !p.nombre || !p.categoria || !p.tipo ||
      p.precio <= 0 || !Number.isFinite(p.precio) ||
      !Number.isInteger(p.cantidad) || p.cantidad < 0) {
    mensaje('Revise los campos obligatorios y sus valores.');
    return;
  }

  const repetido = registros.findIndex(
    (r, i) => r.codigo.toLowerCase() === p.codigo.toLowerCase()
      && i !== seleccionado
  );

  if (repetido !== -1) {
    mensaje('El código ya está registrado.');
    return;
  }

  if (seleccionado === null) {
    registros.push(p);
    mensaje('Producto guardado correctamente.');
  } else {
    registros[seleccionado] = p;
    mensaje('Producto actualizado correctamente.');
  }

  limpiar();
};

document.querySelectorAll('[data-accion]').forEach(boton => {
  boton.onclick = () => {
    switch (boton.dataset.accion) {
      case 'nuevo':
        if (tieneDatos() || seleccionado !== null)
          confirmar('¿Desea descartar los datos actuales?', 'nuevo');
        else limpiar();
        break;

      case 'guardar':
        form.requestSubmit();
        break;

      case 'limpiar':
        confirmar('¿Desea limpiar el formulario?', 'limpiar');
        break;

      case 'editar':
        if (seleccionado === null) {
          mensaje('Seleccione un producto de la tabla.');
          return;
        }
        const p = registros[seleccionado];
        Object.keys(p).forEach(c => {
          if (c === 'activo') form.elements[c].checked = p[c];
          else if (c === 'tipo')
            form.querySelector(`[name="tipo"][value="${p[c]}"]`).checked = true;
          else form.elements[c].value = p[c];
        });
        mensaje('Modifique los datos y pulse Guardar.');
        break;

      case 'eliminar':
        if (seleccionado === null) {
          mensaje('Seleccione un producto para eliminar.');
          return;
        }
        confirmar('¿Desea eliminar este producto?', 'eliminar');
        break;

      case 'ayuda':
        alert('Complete los campos y utilice los botones para gestionar productos.');
        break;
    }
  };
});

document.querySelector('#cancelar').onclick = () => dialogo.close();

document.querySelector('#confirmar').onclick = () => {
  if (accion === 'nuevo' || accion === 'limpiar') {
    limpiar();
    mensaje('Formulario limpiado.');
  }

  if (accion === 'eliminar') {
    registros.splice(seleccionado, 1);
    limpiar();
    mensaje('Producto eliminado.');
  }

  dialogo.close();
};

actualizarTabla();