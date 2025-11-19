
document.addEventListener("DOMContentLoaded", () => {
    // Références aux éléments
    const affichageCompteur = document.getElementById("counter-display");
    const bouton_incr = document.getElementById("btn-inc");
    const bouton_decr = document.getElementById("btn-dec");
    const modeRadios = document.querySelectorAll('input[name="mode"]');
    const indicateur_status = document.getElementById("ws-status-indicator");
    const wsStatusText = document.getElementById("ws-status-text");

    // Variables d'état
    let mode_actuel = "ajax"; // Le mode par défaut
    let pollingInterval = null;
    let ws = null;

    // --- Fonctions Utilitaires ---

    /** Met à jour l'affichage du compteur */
    const updateAffichage = (value) => {
        affichageCompteur.textContent = value;
    };

    /** Met à jour le statut visuel du WebSocket */
    const updateIndicateur = (status, color) => {
        wsStatusText.textContent = `WebSocket: ${status}`;
        indicateur_status.className = `h-3 w-3 rounded-full mr-2 ${color}`;
    };

    /** Récuperer la valeur initiale du compteur au chargement */
    const compteurInitial = async () => {
        try {
            const response = await fetch("/counter"); // Utiliser l'endpoint GET
            const data = await response.json();
            updateAffichage(data.counterValue);
        } catch (error) {
            console.error("Erreur de fetch initial:", error);
            updateAffichage("Erreur");
        }
    };

    // --- Logique des Modes de Communication ---

    //Démarrer le mode Polling
    const demarragePolling = () => {
        if (pollingInterval) return; 
        
        const demandeCompteur = async () => {
            try {
                const response = await fetch("/counter");
                const data = await response.json();
                updateAffichage(data.counterValue);
            } catch (error) {
                console.error("Erreur de Polling:", error);
                
            }
        };
        
        demandeCompteur(); 
        pollingInterval = setInterval(demandeCompteur, 3000); // Répéter toutes les 3 sec
    };

    // Arreter le mode Polling
    const arretePolling = () => {
        if (pollingInterval) {
            clearInterval(pollingInterval);
            pollingInterval = null;
        }
    };

    // Démarrer le mode WebSocket
    const connectionWebSocket = () => {
        if (ws && (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING)) {
            return; // Déjà connecté ou en cours de connexion
        }

        // Déterminer le protocole (ws:// ou wss://)
        const wsProtocol = window.location.protocol === "https:" ? "wss://" : "ws://";
        ws = new WebSocket(`${wsProtocol}${window.location.host}/ws`);

        ws.onopen = () => {
            console.log("WebSocket connecté");
            updateIndicateur("Connecté", "bg-green-500");
        };

        ws.onmessage = (event) => {
            const data = JSON.parse(event.data);
            if (data.counterValue !== undefined) {
                updateAffichage(data.counterValue);
            }
        };

        ws.onclose = () => {
            console.log("WebSocket déconnecté");
            updateIndicateur("Déconnecté", "bg-red-500");
            ws = null;
        };

        ws.onerror = (error) => {
            console.error("Erreur WebSocket:", error);
            updateIndicateur("Erreur", "bg-red-500");
        };
    };

    // Arreter le mode WebSocket 
    const deconnexionWebSocket = () => {
        if (ws) {
            ws.close();
            ws = null;
        }
        updateIndicateur("Inactif", "bg-gray-400");
    };

    // --- Gestion des Événements ---

    // Gerer le changement de mode
    modeRadios.forEach(radio => {
        radio.addEventListener("change", (e) => {
            mode_actuel = e.target.value;
            console.log("Mode changé en:", mode_actuel);

            // Arreter les modes précédents
            arretePolling();
            deconnexionWebSocket();

            // Démarrer le nouveau mode si nécessaire
            if (mode_actuel === "polling") {
                demarragePolling();
            } else if (mode_actuel === "websocket") {
                connectionWebSocket();
            }
        });
    });

    // Gestion des clics sur les boutons + ou -
    const cliquerAugmenter = async () => {
        switch (mode_actuel) {
            case "ajax":
            case "polling":
                try {
                    const response = await fetch("/counter/increment", { method: "POST" });
                    const data = await response.json();
                    if (mode_actuel === "ajax") {
                        updateAffichage(data.counterValue); // Pour le mode AJAX on met à jour manuellement
                    }
                    // En mode Polling, la mise à jour se fera au prochain intervalle
                } catch (error) {
                    console.error("Erreur AJAX:", error);
                }
                break;
            case "websocket":
                if (ws && ws.readyState === WebSocket.OPEN) {
                    ws.send("inc"); // Envoie l'action au serveur WS
                }
                break;
        }
    };

    const cliquerDiminuer = async () => {
        switch (mode_actuel) {
            case "ajax":
            case "polling":
                try {
                    const response = await fetch("/counter/decrement", { method: "POST" });
                    const data = await response.json();
                    if (mode_actuel === "ajax") {
                        updateAffichage(data.counterValue);
                    }
                } catch (error) {
                    console.error("Erreur AJAX:", error);
                }
                break;
            case "websocket":
                if (ws && ws.readyState === WebSocket.OPEN) {
                    ws.send("dec");
                }
                break;
        }
    };

    bouton_incr.addEventListener("click", cliquerAugmenter);
    bouton_decr.addEventListener("click", cliquerDiminuer);

    // --- Initialisation ---
    compteurInitial();
    updateIndicateur("Inactif", "bg-gray-400"); // État initial
});