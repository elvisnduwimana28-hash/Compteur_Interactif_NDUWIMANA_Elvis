
# 📚 TP Réseaux et Sécurité - Exercice 4 : Compteur Interactif

Ce dépôt contient la réalisation de l'**Exercice 4** du cours de Réseaux (L3 STI). L'objectif est de mettre en pratique les architectures Web en créant un compteur partagé stocké sur un serveur, modifiable par plusieurs clients.


## Installation et Lancement

Pour tester le projet:

### 1. Prérequis
Avoir Python installé.

### 2. Installation des dépendances
Le projet nécessite `fastapi` pour le serveur, `uvicorn` pour le lancer, et `websockets` pour gérer le temps réel.

Ouvrez un terminal et exécutez :

```bash
pip install fastapi "uvicorn[standard]" websockets
```

### Demarrage du Serveur:

```bash
python main.py
```
### Le serveur sera accessible à l'adresse:

http://127.0.0.1:8000

### Scénarios de Test

**Côté Serveur**

<img src="gifs/serveur.png" alt="Interface du compteur" width="600">


Pour valider les étapes de l'exercice, j'ai ouvert deux fenêtres de navigateur côte à côte sur l'adresse du serveur

**MODE AJAX**
Observation : Le compteur change dans la fenêtre A, mais pas dans la fenêtre B parce que le serveur met à jour la variable globale **compteur**, mais il ne peut pas mettre à jour l'info vers la fenêtre B. La fenêtre B ne verra le changement que si elle rafraîchit la page.

![Démonstration du Mode Ajax](gifs/ajax.gif)


**MODE POLLING**
Observation: La fenêtre B finit par se mettre à jour toute seule au bout de 3 secondes.Le script utilise **setInterval** pour demander périodiquement la valeur au serveur.

![Démonstration du Mode Pooling](gifs/polling.gif)

**MODE WEBSOCKET**
Observation: Les deux compteurs se mettent à jour instantanément et simultanément.Une connexion permanente est ouverte (visible dans **ws_connections** côté Python). Le serveur diffuse la nouvelle valeur à tous les clients connectés dès qu'une modification survient.

![Démonstration du WebSocket en temps réel](https://github.com/elvis35847/TP_Compteur_Interactif_Elvis/blob/6f549604e4a12b41226a97f0d1cf00202b1d3f19/gifs/websocket.gif)



