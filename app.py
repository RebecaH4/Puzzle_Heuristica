# Puzzle Lineal con Heurística 
from arbol import Nodo
from flask import Flask, request, send_from_directory
from flask_cors import CORS
import os

app = Flask(__name__, static_folder='app', static_url_path='')
CORS(app)

@app.route('/')
def index():
    return send_from_directory(app.static_folder, 'index.html')

@app.route('/<path:filename>')
def serve_static(filename):
    return send_from_directory(app.static_folder, filename)


def buscar_solucion_heuristica(nodo_inicial, solucion, visitados):
    visitados.append(nodo_inicial.get_datos())
    if nodo_inicial.get_datos() == solucion:
        return nodo_inicial
    else:
        # Expandir nodos sucesores (hijos)
        dato_nodo = nodo_inicial.get_datos()
        
        hijo = [dato_nodo[1], dato_nodo[0], dato_nodo[2], dato_nodo[3]]
        hijo_izquierdo = Nodo(hijo)
        
        hijo = [dato_nodo[0], dato_nodo[2], dato_nodo[1], dato_nodo[3]]
        hijo_central = Nodo(hijo)
        
        hijo = [dato_nodo[0], dato_nodo[1], dato_nodo[3], dato_nodo[2]]
        hijo_derecha = Nodo(hijo)
        
        nodo_inicial.set_hijos([hijo_izquierdo, hijo_central, hijo_derecha])
        
        for nodo_hijo in nodo_inicial.get_hijos():
            if nodo_hijo.get_datos() not in visitados and mejora(nodo_inicial, nodo_hijo):
                # llamada recursiva
                sol = buscar_solucion_heuristica(nodo_hijo, solucion, visitados)
                if sol != None:
                    return sol
    return None


def mejora(nodo_padre, nodo_hijo):
    calidad_padre = 0
    calidad_hijo = 0
    
    dato_padre = nodo_padre.get_datos()
    dato_hijo = nodo_hijo.get_datos()
    
    for n in range(1, len(dato_padre)):
        if dato_padre[n] > dato_padre[n-1]:
            calidad_padre += 1
        if dato_hijo[n] > dato_hijo[n-1]:
            calidad_hijo += 1
            
    return calidad_hijo >= calidad_padre

@app.route('/calcular', methods=['POST'])

def calcular ():
    data = request.get_json()
    estado_inicial = data.get('estadoInicial')
    solucion = data.get('solucion')
    
    nodo_inicial = Nodo(estado_inicial)
    nodo_solucion = buscar_solucion_heuristica(nodo_inicial, solucion, [])
    if nodo_solucion is None:
        return {
            'estado_inicial': estado_inicial,
            'solucion': solucion,
            'pasos': [],
            'total_pasos': 0,
            'error': 'No se encontró solución para el estado inicial y objetivo dados.'
        }, 404
    
    # mostrar resultado
    resultado = []
    nodo = nodo_solucion
    while nodo.get_padre() != None:
        resultado.append(nodo.get_datos())
        nodo = nodo.get_padre()
        
    resultado.append(estado_inicial)
    resultado.reverse()
    print(resultado)
    
    return {
        'estado_inicial': estado_inicial,
        'estado_objetivo': solucion,
        'pasos': resultado,
        'total_pasos': len(resultado)
    }, 200
    

if __name__ == "__main__":
    app.run(debug=True, host='0.0.0.0')