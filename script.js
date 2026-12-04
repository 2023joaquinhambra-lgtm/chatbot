
// ========================================
// FUTBOT - MOTOR DE CONVERSACIÓN
// ========================================

// Árbol de conversación cargado desde JSON.
let arbol = {};

// Nombre de la persona durante la sesión.
let nombreUsuario = "";

// Nodo que se está mostrando.
let nodoActual = null;

// Elementos principales de la interfaz.
const chat = document.getElementById("chat-content");
const zonaChat = document.getElementById("zona de chat");
const zonaEscritura = document.getElementById("zona de escritura");
const inputContainer = document.getElementById("input-container");

// ========================================
// CARGA DEL ÁRBOL DE DECISIÓN
// ========================================

async function cargarArbol() {
    try {
        const respuesta = await fetch("arbol_decision.json");

        if (!respuesta.ok) {
            throw new Error("No se pudo cargar el archivo.");
        }

        arbol = await respuesta.json();

        // Comprobar que exista el nodo inicial.
        if (!arbol.nodos || !arbol.nodos[arbol.inicio]) {
            throw new Error("El árbol no contiene un nodo inicial válido.");
        }

        mostrarNodo(arbol.inicio);

    } catch (error) {
        chat.innerHTML = "";

        const mensaje = document.createElement("div");
        mensaje.className = "message bot";
        mensaje.textContent =
            "Abrí el proyecto con Live Server o un servidor local para que pueda leer arbol_decision.json";

        chat.appendChild(mensaje);
        inputContainer.innerHTML = "";
    }
}

// ========================================
// REEMPLAZAR VARIABLES DEL TEXTO
// ========================================

function personalizarTexto(texto) {
    return texto.replace(/\{\{nombre\}\}/g, nombreUsuario);
}

// ========================================
// MOSTRAR MENSAJE
// ========================================

function mostrarMensaje(texto, tipo = "bot") {
    const mensaje = document.createElement("div");

    mensaje.className = `message ${tipo}`;

    // Permite saltos de línea sin interpretar HTML.
    mensaje.textContent = personalizarTexto(texto);

    chat.appendChild(mensaje);

    zonaChat.scrollTop = zonaChat.scrollHeight;
}

// ========================================
// MOSTRAR NODO DEL ÁRBOL
// ========================================

function mostrarNodo(id) {
    const nodo = arbol.nodos[id];

    if (!nodo) {
        return;
    }

    nodoActual = id;

    // Limpiar las opciones y el campo anterior.
    inputContainer.innerHTML = "";

    // Mostrar el mensaje del bot.
    mostrarMensaje(nodo.texto);

    // Si el nodo necesita un dato específico.
    if (nodo.tipo === "nombre") {
        mostrarCampoNombre(nodo);
    }

    // Crear las opciones de navegación.
    mostrarOpciones(nodo.opciones);

    zonaChat.scrollTop = zonaChat.scrollHeight;
}

// ========================================
// MOSTRAR OPCIONES COMO BOTONES
// ========================================

function mostrarOpciones(opciones) {
    const contenedor = document.createElement("div");

    contenedor.className = "options-container";

    opciones.forEach((opcion, indice) => {
        const boton = document.createElement("button");

        boton.type = "button";
        boton.className = "option-button";

        // Diferenciar visualmente las acciones.
        if (opcion.estilo === "primary") {
            boton.classList.add("primary");
        }

        if (opcion.estilo === "danger") {
            boton.classList.add("danger");
        }

        boton.textContent = opcion.texto;

        boton.addEventListener("click", () => {

            // Evitar múltiples clics consecutivos.
            if (contenedor.dataset.usado === "true") {
                return;
            }

            // El nombre es obligatorio antes de continuar.
            if (nodoActual === "bienvenida" &&
                !validarNombre()) {
                return;
            }

            contenedor.dataset.usado = "true";

            // Mostrar la selección de la persona.
            mostrarMensaje(opcion.texto, "user");

            // Reiniciar la conversación.
            if (opcion.accion === "reiniciar") {
                nombreUsuario = "";
                chat.innerHTML = "";
                inputContainer.innerHTML = "";
                mostrarNodo(opcion.siguiente);
                return;
            }

            // Navegar al nodo indicado.
            mostrarNodo(opcion.siguiente);
        });

        contenedor.appendChild(boton);
    });

    chat.appendChild(contenedor);

    zonaChat.scrollTop = zonaChat.scrollHeight;
}

// ========================================
// CAMPO PARA INGRESAR EL NOMBRE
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
    input.placeholder = nodo.campo.placeholder;
    input.maxLength = 30;
    input.autocomplete = "given-name";
    input.id = "nombre-usuario";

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

    boton.addEventListener("click", () => {
        validarNombre();
    });

    input.addEventListener("keydown", (evento) => {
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
}

// ========================================
// VALIDACIÓN DEL NOMBRE
// ========================================

function validarNombre() {

    const input = document.getElementById("nombre-usuario");
    const error = document.getElementById("error-nombre");

    if (!input || !error) {
        return false;
    }

    const nombre = input.value.trim();

    // Solo letras, espacios, apóstrofes y guiones.
    const formatoValido =
        /^[\p{L}]+(?:[ '-][\p{L}]+)*$/u.test(nombre);

    if (!formatoValido || nombre.length < 2) {

        error.textContent =
            arbol.nodos.bienvenida.campo.error;

        input.focus();

        return false;
    }

    // Guardar el nombre solamente en memoria.
    nombreUsuario = nombre;

    // Mostrar el nombre ingresado.
    mostrarMensaje(nombreUsuario, "user");

    // Avanzar al menú principal.
    mostrarNodo(
        arbol.nodos.bienvenida.opciones[0].siguiente
    );

    return true;
}

// ========================================
// INICIO DEL PROGRAMA
// ========================================

cargarArbol();
