
// ========================================
// FUTBOT - MOTOR DE CONVERSACIÓN
// ========================================

let arbol = {};
let nombreUsuario = "";
let nodoActual = null;

const chat = document.getElementById("chat-content");
const zonaChat = document.getElementById("zona de chat");
const inputContainer = document.getElementById("input-container");

// ========================================
// CARGAR ÁRBOL JSON
// ========================================

async function cargarArbol() {
    try {
        const respuesta = await fetch("./arbol_decision.json");

        if (!respuesta.ok) {
            throw new Error("Error al cargar JSON");
        }

        arbol = await respuesta.json();

        if (!arbol.nodos || !arbol.nodos[arbol.inicio]) {
            throw new Error("Árbol inválido");
        }

        mostrarNodo(arbol.inicio);

    } catch (error) {
        chat.innerHTML = "";
        inputContainer.innerHTML = "";

        const mensaje = document.createElement("div");
        mensaje.className = "message bot";
        mensaje.textContent =
            "Abrí el proyecto con Live Server o un servidor local para que pueda leer arbol_decision.json";

        chat.appendChild(mensaje);
    }
}

// ========================================
// PERSONALIZAR TEXTOS
// ========================================

function personalizarTexto(texto) {
    return texto.replace(/\{\{nombre\}\}/g, nombreUsuario);
}

// ========================================
// AGREGAR MENSAJES AL CHAT
// ========================================

function mostrarMensaje(texto, tipo = "bot") {
    const mensaje = document.createElement("div");

    mensaje.className = `message ${tipo}`;
    mensaje.textContent = personalizarTexto(texto);

    chat.appendChild(mensaje);

    zonaChat.scrollTop = zonaChat.scrollHeight;
}

// ========================================
// MOSTRAR NODO
// ========================================

function mostrarNodo(id) {
    const nodo = arbol.nodos[id];

    if (!nodo) return;

    nodoActual = id;

    // Limpiar los controles anteriores.
    inputContainer.innerHTML = "";

    // Mostrar mensaje del bot.
    mostrarMensaje(nodo.texto);

    // Si necesita el nombre, mostrar el campo.
    if (nodo.tipo === "nombre") {
        mostrarCampoNombre(nodo);
        return;
    }

    // Mostrar las opciones abajo del chat.
    mostrarOpciones(nodo.opciones);
}

// ========================================
// MOSTRAR OPCIONES EN ZONA DE ESCRITURA
// ========================================

function mostrarOpciones(opciones) {
    const contenedor = document.createElement("div");

    contenedor.className = "options-container";

    opciones.forEach(opcion => {
        const boton = document.createElement("button");

        boton.type = "button";
        boton.className = "option-button";
        boton.textContent = opcion.texto;

        if (opcion.estilo === "primary") {
            boton.classList.add("primary");
        }

        if (opcion.estilo === "danger") {
            boton.classList.add("danger");
        }

        boton.addEventListener("click", () => {

            // Evitar clics repetidos.
            if (contenedor.dataset.usado === "true") {
                return;
            }

            contenedor.dataset.usado = "true";

            contenedor.querySelectorAll("button").forEach(b => {
                b.disabled = true;
            });

            // Mostrar selección del usuario.
            mostrarMensaje(opcion.texto, "user");

            // Reiniciar conversación.
            if (opcion.accion === "reiniciar") {
                nombreUsuario = "";
                chat.innerHTML = "";
                inputContainer.innerHTML = "";

                mostrarNodo(opcion.siguiente);
                return;
            }

            // Continuar al siguiente nodo.
            mostrarNodo(opcion.siguiente);
        });

        contenedor.appendChild(boton);
    });

    inputContainer.appendChild(contenedor);
}

// ========================================
// MOSTRAR CAMPO DE NOMBRE
// ========================================

function mostrarCampoNombre(nodo) {
    const etiqueta = document.createElement("label");

    etiqueta.className = "input-label";
    etiqueta.textContent = nodo.campo.etiqueta;

    const fila = document.createElement("div");
    fila.className = "input-row";

    const input = document.createElement("input");

    input.type = "text";
    input.className = "name-input";
    input.id = "nombre-usuario";
    input.placeholder = nodo.campo.placeholder;
    input.maxLength = 30;
    input.autocomplete = "given-name";

    const boton = document.createElement("button");

    boton.type = "button";
    boton.className = "option-button primary";
    boton.textContent = nodo.campo.boton;

    const error = document.createElement("p");

    error.className = "input-error";
    error.id = "error-nombre";
    error.setAttribute("aria-live", "polite");

    const ayuda = document.createElement("p");

    ayuda.className = "input-hint";
    ayuda.textContent = nodo.campo.ayuda;

    boton.addEventListener("click", validarNombre);

    input.addEventListener("keydown", evento => {
        if (evento.key === "Enter") {
            validarNombre();
        }
    });

    fila.append(input, boton);

    inputContainer.append(
        etiqueta,
        fila,
        error,
        ayuda
    );

    input.focus();
}

// ========================================
// VALIDAR NOMBRE
// ========================================

function validarNombre() {
    const input = document.getElementById("nombre-usuario");
    const error = document.getElementById("error-nombre");

    if (!input || !error) return;

    const nombre = input.value.trim();

    const formatoValido =
        /^[\p{L}]+(?:[ '-][\p{L}]+)*$/u.test(nombre);

    if (!formatoValido || nombre.length < 2) {
        error.textContent =
            arbol.nodos[nodoActual].campo.error;

        input.focus();
        return;
    }

    nombreUsuario = nombre;

    mostrarMensaje(nombreUsuario, "user");

    // Avanzar al primer nodo indicado en el JSON.
    const siguiente =
        arbol.nodos[nodoActual].opciones[0].siguiente;

    mostrarNodo(siguiente);
}

// ========================================
// INICIAR FUTBOT
// ========================================

cargarArbol();
