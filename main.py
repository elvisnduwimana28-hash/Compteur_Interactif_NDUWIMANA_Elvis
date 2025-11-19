# main.py
import uvicorn
import json
from fastapi import FastAPI, WebSocket, WebSocketDisconnect, Request
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from typing import List

# Initialisation de l'application FastAPI
app = FastAPI()

# Variable globale pour stocker la valeur du compteur
compteur: int = 0

# Liste globale pour stocker toutes les connexions WebSocket actives
ws_connections: List[WebSocket] = []

# --- Fonctions Utilitaires ---

async def notification():
    """Cette fonction permet d'envoyer la valeur actuelle du compteur à tous les clients WebSocket connectés."""
    message = json.dumps({"counterValue": compteur})
    for ws in ws_connections:
        try:
            await ws.send_text(message)
        except Exception as e:
            print(f"Erreur lors de l'envoi au websocket: {e}")

# --- Endpoints HTTP (pour AJAX et Polling) ---

@app.get("/counter")
async def lire_compteur():
    """Endpoint pour récupérer la valeur actuelle du compteur."""
    return {"counterValue": compteur}

@app.post("/counter/increment")
async def augmentation():
    """Endpoint pour incrémenter le compteur. """
    global compteur
    compteur += 1
    await notification()  # Notifier les clients
    return {"counterValue": compteur}

@app.post("/counter/decrement")
async def diminution():
    """Endpoint pour décrémenter le compteur."""
    global compteur
    compteur -= 1
    await notification()  # Notifier les clients
    return {"counterValue": compteur}

# --- Endpoint WebSocket ---

@app.websocket("/ws")
async def gestion_websocket(client: WebSocket):
    """Gère les connexions WebSocket bi-directionnelles."""
    global compteur
    global ws_connections
    
    await client.accept()
    ws_connections.append(client)
    
    # Envoyer la valeur actuelle dès la connexion
    await client.send_text(json.dumps({"counterValue": compteur}))
    
    try:
        while True:
            # Attendre un message du client
            action = await client.receive_text()
            
            # Traitement de l'action sur la variable compteur
            if action == "inc":
                compteur += 1
            elif action == "dec":
                compteur -= 1
            
            # Transmettre ce message à tous les WebSockets connectés
            print("Nouvelle valeur " + str(compteur))
            await notification()

    except WebSocketDisconnect as e:
        # Ce qui se passe lorsque un client se déconnecte
        print(f"Client déconnecté: {e}")
    except Exception as e:
        print(f"Une erreur est survenue: {e}")
    finally:
        # Retirer le client de la liste lors de la déconnexion
        if client in ws_connections:
            ws_connections.remove(client)

# --- Section qui sert les fichiers HTML et JAVASCRIPT ---

# Monter le dossier 'static'
app.mount("/static", StaticFiles(directory="static"), name="static")

@app.get("/")
async def html_fichier():
    """Sert le fichier HTML principal."""
    return FileResponse('static/index.html')

# --- Lancement du serveur (pour le développement) ---
if __name__ == "__main__":
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)