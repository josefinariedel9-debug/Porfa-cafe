

document.addEventListener("DOMContentLoaded", () => {
    
    // ==========================================
    // CÓDIGO DEL SLIDER DE IMÁGENES
    // ==========================================
    const imagenes = document.querySelectorAll('.mi-imagen');
    const botonSiguiente = document.getElementById('btn-siguiente');
    const botonAnterior = document.getElementById('btn-anterior');
    let indiceActual = 0;

    if (imagenes.length > 0) {
        // Función para actualizar la imagen visible
        const mostrarImagen = (indice) => {
            imagenes.forEach((img, i) => {
                if (i === indice) {
                    img.classList.add('activa');
                } else {
                    img.classList.remove('activa');
                }
            });
        };

        // Evento Botón Siguiente
        if (botonSiguiente) {
            botonSiguiente.addEventListener('click', (e) => {
                e.preventDefault();
                indiceActual = (indiceActual + 1) % imagenes.length;
                mostrarImagen(indiceActual);
            });
        }

        // Evento Botón Anterior
        if (botonAnterior) {
            botonAnterior.addEventListener('click', (e) => {
                e.preventDefault();
                indiceActual = (indiceActual - 1 + imagenes.length) % imagenes.length;
                mostrarImagen(indiceActual);
            });
        }
    }

    // ==========================================
    // CÓDIGO DEL MODAL NEWSLETTER
    // ==========================================
    const modal = document.getElementById("newsletter-modal");
    const botonCerrar = document.getElementById("cerrar-modal");

    if (modal && botonCerrar) {
        // Mostrar el modal medio segundo después de cargar la página
        setTimeout(() => {
            modal.classList.add("mostrar");
        }, 500);

        // Cerrar el modal al hacer clic en la "X"
        botonCerrar.addEventListener("click", () => {
            modal.classList.remove("mostrar");
        });

        // Cerrar si hacen clic fuera del cuadro blanco
        modal.addEventListener("click", (e) => {
            if (e.target === modal) {
                modal.classList.remove("mostrar");
            }
        });
    }

    // Inicializar el dibujo del carrito al cargar el DOM de la página principal
    actualizarInterfazCarrito();

    // Asignar el evento al botón de checkout si existe en esta página
    const btnIrCheckout = document.getElementById('btn-ir-checkout');
    if (btnIrCheckout) {
        btnIrCheckout.addEventListener('click', procesarIdYEnviar);
    }
});


// ==========================================
// LÓGICA GENERAL DEL CARRITO DE COMPRAS
// ==========================================

// Inicializar el carrito desde localStorage
let carrito = JSON.parse(localStorage.getItem('carrito_cafeteria')) || [];

// Función que se ejecuta al presionar "Agregar" en un producto
function iniciarCompra(nombre, precio) {
    const productoSeleccionado = {
        id: nombre.toLowerCase().replace(/\s+/g, '-'),
        nombre: nombre,
        precio: precio,
        cantidad: 1
    };

    const existeEnCarrito = carrito.find(item => item.id === productoSeleccionado.id);

    if (existeEnCarrito) {
        existeEnCarrito.cantidad += 1;
    } else {
        carrito.push(productoSeleccionado);
    }

    localStorage.setItem('carrito_cafeteria', JSON.stringify(carrito));
    
    // Actualizar la interfaz inmediatamente
    actualizarInterfazCarrito();
}

// Función para eliminar un producto del carrito
function eliminarDelCarrito(idProducto) {
    carrito = carrito.filter(item => item.id !== idProducto);
    localStorage.setItem('carrito_cafeteria', JSON.stringify(carrito));
    actualizarInterfazCarrito();
}

// FUNCIÓN QUE DIBUJA EL CARRITO EN EL HTML (INDEX)
function actualizarInterfazCarrito() {
    const contenedorItems = document.getElementById('carrito-items');
    const contenedorTotal = document.getElementById('carrito-total-precio');
    
    if (!contenedorItems || !contenedorTotal) return; // Evita errores si no está en la página actual

    // Limpiar el contenedor anterior
    contenedorItems.innerHTML = '';
    let totalAcumulado = 0;

    if (carrito.length === 0) {
        contenedorItems.innerHTML = '<p style="text-align:center; opacity:0.6;">Tu carrito está vacío.</p>';
        contenedorTotal.innerText = '$ 0,00';
        return;
    }

    // Recorrer los productos del carrito y crear su HTML dinámico
    carrito.forEach(producto => {
        const subtotal = producto.precio * producto.cantidad;
        totalAcumulado += subtotal;

        contenedorItems.innerHTML += `
            <div class="carrito-item" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                <div class="carrito-item-info">
                    <h4>${producto.nombre} (x${producto.cantidad})</h4>
                    <span style="opacity: 0.8; font-size: 13px;">$ ${producto.precio.toLocaleString('es-AR')} c/u</span>
                </div>
                <div>
                    <span style="font-weight:bold; margin-right: 15px;">$ ${subtotal.toLocaleString('es-AR')}</span>
                    <button class="btn-eliminar" style="background: none; border: none; cursor: pointer;" onclick="eliminarDelCarrito('${producto.id}')">❌</button>
                </div>
            </div>
        `;
    });

    // Colocar el total acumulado correcto en el carrito
    contenedorTotal.innerText = `$ ${totalAcumulado.toLocaleString('es-AR', { minimumFractionDigits: 2 })}`;
}

// FUNCIÓN PARA GENERAR ID, GUARDAR TODO E IR AL CHECKOUT
function procesarIdYEnviar() {
    if (carrito.length === 0) {
        alert("Tu carrito está vacío.");
        return;
    }

    // 1. Generamos tu ID único combinando tu Nombre y Apellido con un número aleatorio de 4 dígitos
    const tuNombreYApellido = "josefina-riedel"; 
    const numeroAleatorio = Math.floor(1000 + Math.random() * 9000); 
    const idPedidoUnico = `${tuNombreYApellido}-${numeroAleatorio}`;

    // 2. Guardamos de forma estructurada los paquetes en el localStorage para que los lea el otro HTML
    localStorage.setItem('idPedido', idPedidoUnico);
    localStorage.setItem('productosPedido', JSON.stringify(carrito));
    
    // Guardamos el total calculado actual
    const totalActualText = document.getElementById('carrito-total-precio').innerText;
    localStorage.setItem('totalCarrito', totalActualText);

    // 3. Redirigimos a la pantalla del formulario
    window.location.href = "checkout.html";
}