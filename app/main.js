// Estado inicial y objetivo
let INITIAL_STATE = [4, 2, 3, 1];
let GOAL_STATE = [1, 2, 3, 4];

// Función para obtener estado desde el campo de texto
function getStateFromInputs(prefix) {
    const input = document.getElementById(`${prefix}Text`);
    if (!input) {
        return [];
    }
    return parseStateText(input.value);
}

function isValidPermutation(state) {
    const required = [1, 2, 3, 4];
    return state.length === 4 && new Set(state).size === 4 && state.every(n => required.includes(n));
}

function parseStateText(text) {
    const values = text
        .trim()
        .split(/\s+|,\s*/)
        .filter(Boolean)
        .map(Number);
    return values;
}

function applyStateText(prefix, text) {
    const state = parseStateText(text);
    if (!isValidPermutation(state)) {
        throw new Error(`El estado ${prefix === 'initial' ? 'inicial' : 'final'} debe contener una permutación única de 1, 2, 3 y 4.`);
    }

    const input = document.getElementById(`${prefix}Text`);
    if (input) {
        input.value = state.join(' ');
    }

    if (prefix === 'initial') {
        INITIAL_STATE = state;
        renderState(INITIAL_STATE, 'initialState');
    } else {
        GOAL_STATE = state;
        renderState(GOAL_STATE, 'goalState');
    }
}

// Función para renderizar un estado como una serie de cajas
function renderState(state, containerId) {
    const container = document.getElementById(containerId);
    container.innerHTML = '';
    
    state.forEach((num) => {
        const box = document.createElement('div');
        box.className = 'bg-blue-100 text-blue-900 text-lg font-bold w-14 h-14 flex items-center justify-center rounded shadow';
        box.textContent = num;
        container.appendChild(box);
    });
}

// Función para renderizar un paso
function renderStep(step, index) {
    const stepElement = document.createElement('div');
    stepElement.className = 'bg-blue-50 p-4 rounded-lg border-2 border-blue-200 hover:shadow-md transition';
    stepElement.innerHTML = `
        <div class="flex items-center justify-between">
            <div>
                <span class="inline-block bg-blue-500 text-white rounded-full w-7 h-7 flex items-center justify-center font-bold text-sm mr-3">
                    ${index + 1}
                </span>
                <span class="font-semibold text-blue-900">Paso ${index + 1}</span>
            </div>
            <div class="flex gap-2">
                ${step.map((num) => `
                    <div class="bg-blue-400 text-white font-bold w-11 h-11 flex items-center justify-center rounded-lg shadow text-sm">
                        ${num}
                    </div>
                `).join('')}
            </div>
        </div>
    `;
    return stepElement;
}

// Función para mostrar error
function showError(message) {
    const errorContainer = document.getElementById('errorContainer');
    const errorMessage = document.getElementById('errorMessage');
    errorMessage.textContent = message;
    errorContainer.classList.remove('hidden');
    document.getElementById('solutionContainer').classList.add('hidden');
}

// Función para limpiar error
function hideError() {
    document.getElementById('errorContainer').classList.add('hidden');
}

// Manejar el click del botón resolver
document.getElementById('solveBtn').addEventListener('click', async () => {
    hideError();
    document.getElementById('solveBtn').disabled = true;
    document.getElementById('loading').classList.remove('hidden');
    document.getElementById('solutionContainer').classList.add('hidden');
    
    // Obtener los valores de los inputs
    const initialState = getStateFromInputs('initial');
    const goalState = getStateFromInputs('goal');
    
    try {
        if (!isValidPermutation(initialState) || !isValidPermutation(goalState)) {
            throw new Error('Cada estado debe ser una permutación única de 1, 2, 3 y 4.');
        }

        const response = await fetch('http://127.0.0.1:5000/calcular', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                estadoInicial: initialState,
                solucion: goalState
            })
        });
        
        let data = null;
        try {
            data = await response.json();
        } catch (parseError) {
            const text = await response.text();
            throw new Error(`Servidor respondió con contenido no JSON: ${text}`);
        }

        if (!response.ok) {
            const msg = (data && data.error) ? data.error : `Error en la respuesta del servidor (${response.status})`;
            throw new Error(msg);
        }

        if (data?.error) {
            throw new Error(data.error);
        }
        
        // Mostrar los pasos
        const stepsList = document.getElementById('stepsList');
        stepsList.innerHTML = '';
        
        if (!Array.isArray(data.pasos) || data.pasos.length === 0) {
            const noSteps = document.createElement('p');
            noSteps.className = 'text-gray-700';
            noSteps.textContent = 'No hay pasos disponibles para la configuración actual.';
            stepsList.appendChild(noSteps);
            document.getElementById('totalSteps').textContent = '0';
        } else {
            data.pasos.forEach((paso, index) => {
                const step = renderStep(paso, index);
                step.style.animation = `slideIn 0.3s ease-out ${index * 0.1}s both`;
                const li = document.createElement('li');
                li.className = 'mb-2';
                li.appendChild(step);
                stepsList.appendChild(li);
            });
            document.getElementById('totalSteps').textContent = data.total_pasos;
        }

        // Mostrar contenedor de solución
        document.getElementById('solutionContainer').classList.remove('hidden');
        
    } catch (error) {
        console.error('Error:', error);
        showError(error.message || 'No se pudo conectar con el servidor. Asegúrate que la API está ejecutándose en http://localhost:5000');
    } finally {
        document.getElementById('loading').classList.add('hidden');
        document.getElementById('solveBtn').disabled = false;
    }
});

// Inicializar la interfaz
document.addEventListener('DOMContentLoaded', () => {
    const initialText = document.getElementById('initialText');
    const goalText = document.getElementById('goalText');
    const applyInitialBtn = document.getElementById('applyInitialBtn');
    const applyGoalBtn = document.getElementById('applyGoalBtn');

    if (initialText) {
        initialText.value = INITIAL_STATE.join(' ');
        initialText.addEventListener('input', () => {
            const state = getStateFromInputs('initial');
            if (isValidPermutation(state)) {
                INITIAL_STATE = state;
                renderState(INITIAL_STATE, 'initialState');
            }
        });
    }
    if (goalText) {
        goalText.value = GOAL_STATE.join(' ');
        goalText.addEventListener('input', () => {
            const state = getStateFromInputs('goal');
            if (isValidPermutation(state)) {
                GOAL_STATE = state;
                renderState(GOAL_STATE, 'goalState');
            }
        });
    }

    renderState(INITIAL_STATE, 'initialState');
    renderState(GOAL_STATE, 'goalState');

    if (applyInitialBtn) {
        applyInitialBtn.addEventListener('click', () => {
            try {
                applyStateText('initial', initialText.value);
            } catch (err) {
                showError(err.message);
            }
        });
    }

    if (applyGoalBtn) {
        applyGoalBtn.addEventListener('click', () => {
            try {
                applyStateText('goal', goalText.value);
            } catch (err) {
                showError(err.message);
            }
        });
    }

    const clearBtn = document.getElementById('clearBtn');
    if (clearBtn) {
        clearBtn.addEventListener('click', (event) => {
            console.log('Botón Limpiar clicado: recargando página');
            alert('Limpiar: recargando página.');
            window.location.reload(true); // forzar recarga completa
            // fallback en caso de que window.location.reload() no funcione
            setTimeout(() => {
                window.location.href = window.location.pathname;
            }, 50);
        });
    } else {
        console.error('clearBtn no encontrado. No se pudo asignar evento de recarga.');
    }

    // Agregar animación CSS
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from {
                opacity: 0;
                transform: translateY(20px);
            }
            to {
                opacity: 1;
                transform: translateY(0);
            }
        }
    `;
    document.head.appendChild(style);
});
