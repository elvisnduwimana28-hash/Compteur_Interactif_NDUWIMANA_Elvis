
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

<img width="761" height="235" alt="Image" src="https://github.com/user-attachments/assets/69350d52-e3d3-4a10-a1d6-2abc6c0427a2" />


Pour valider les étapes de l'exercice, j'ai ouvert deux fenêtres de navigateur côte à côte sur l'adresse du serveur

## MODE AJAX

Observation : Le compteur change dans la fenêtre A, mais pas dans la fenêtre B parce que le serveur met à jour la variable globale **compteur**, mais il ne peut pas mettre à jour l'info vers la fenêtre B. La fenêtre B ne verra le changement que si elle rafraîchit la page.

![Image](https://github.com/user-attachments/assets/1f4ac66d-5e9d-4e27-80b0-b20474b79f38)




## MODE POLLING

Observation: La fenêtre B finit par se mettre à jour toute seule au bout de 3 secondes.Le script utilise **setInterval** pour demander périodiquement la valeur au serveur.

![Image](https://github.com/user-attachments/assets/fce69a56-ea0c-4342-b1ff-5a55b9ff03a7)



## MODE WEBSOCKET

Observation: Les deux compteurs se mettent à jour instantanément et simultanément.Une connexion permanente est ouverte (visible dans **ws_connections** côté Python). Le serveur diffuse la nouvelle valeur à tous les clients connectés dès qu'une modification survient.

![Image](https://github.com/user-attachments/assets/b4c421d3-2c99-44ed-8880-866efaf1acb5)



