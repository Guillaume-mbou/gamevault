const API_URL = "https://mbouguillaume.pythonanywhere.com/api/jeux";
const AUTH_URL = "https://mbouguillaume.pythonanywhere.com/api/admin";

let tousLesJeux = [];
let categorieActuelle = "Tous";
let modeEdition = false; 
let idJeuEnCoursDEdition = null;

// Fonction utilitaire pour générer les étoiles (commune aux deux pages)
function genererEtoiles(note) {
    const noteArrondie = Math.round(note);
    let etoiles = "";
    for (let i = 1; i <= 5; i++) {
        if (i <= noteArrondie) etoiles += "★";
        else etoiles += "☆";
    }
    return `${etoiles} <span class="rating-number">(${note}/5)</span>`;
}

function obtenirTokenAdmin() {
    return localStorage.getItem("adminToken");
}

document.addEventListener("DOMContentLoaded", async () => {
    const grid = document.getElementById("gamesGrid");
    const detailsContainer = document.getElementById("detailsContainer");
    
    // 1. CHARGEMENT DES DONNÉES DE L'API (Obligatoire pour les deux pages)
    try {
        const reponse = await fetch(API_URL);
        if (!reponse.ok) throw new Error("Réponse serveur défaillante");
        tousLesJeux = await reponse.json();
    } catch (erreur) {
        console.error("Erreur de connexion à l'API :", erreur);
        if (grid) grid.innerHTML = "<p style='color: #ef4444; text-align: center;'>Impossible de communiquer avec le serveur Backend.</p>";
        if (detailsContainer) detailsContainer.innerHTML = "<p style='color: #ef4444;'>Erreur de chargement des détails.</p>";
        return; // On arrête tout si l'API ne répond pas
    }

    // ==========================================================================
    // LOGIQUE DE LA PAGE DÉTAILS (details.html)
    // ==========================================================================
    if (detailsContainer) {
        const params = new URLSearchParams(window.location.search);
        const gameId = params.get('id');
        const jeuSelectionne = tousLesJeux.find(j => j.id === gameId);

        if (jeuSelectionne) {
            detailsContainer.innerHTML = `
                <a href="index.html" class="btn-back">&larr; Retour à l'accueil</a>
                <div class="game-details-layout">
                    <div class="details-image">
                        <img src="${jeuSelectionne.image}" alt="${jeuSelectionne.titre}">
                    </div>
                    <div class="details-info">
                        <div>
                            <h1 style="color: var(--text-main); font-weight: 800;">
                                ${jeuSelectionne.titre} 
                                <span style="font-size: 14px; color: #ffffff; background: var(--accent); padding: 4px 12px; border-radius: 12px; margin-left: 10px; font-weight: 600;">
                                    ${jeuSelectionne.categorie}
                                </span>
                            </h1>
                            <div class="game-rating" style="font-size: 18px; margin: 15px 0;">${genererEtoiles(jeuSelectionne.note)}</div>
                            <p class="description" style="color: var(--text-muted); margin-bottom: 20px;">${jeuSelectionne.description}</p>
                            <div class="specs-box">
                                <h4>Configuration Requise :</h4>
                                <p>${jeuSelectionne.config}</p>
                                <p style="margin-top: 8px; font-weight: bold; color: var(--text-main);">Espace disque : ${jeuSelectionne.taille}</p>
                            </div>
                        </div>
                        <a href="${jeuSelectionne.lien}" target="_blank" class="btn-big-download">
                            Télécharger (${jeuSelectionne.taille})
                        </a>
                    </div>
                </div>
            `;
        } else {
            detailsContainer.innerHTML = `
                <a href="index.html" class="btn-back">&larr; Retour à l'accueil</a>
                <p style="color: #dc2626; text-align: center; font-weight: 600;">Jeu introuvable ou ID incorrect.</p>
            `;
        }
        return; // On quitte ici pour ne pas exécuter le code de la page d'accueil sur la page détails
    }

    // ==========================================================================
    // LOGIQUE DE LA PAGE D'ACCUEIL (index.html)
    // ==========================================================================
    const searchBar = document.getElementById("searchBar");
    const filterButtons = document.querySelectorAll(".btn-filter");
    const authContainer = document.getElementById("authContainer");
    const adminPasswordInput = document.getElementById("adminPasswordInput");
    const loginBtn = document.getElementById("loginBtn");
    const adminPanelSection = document.getElementById("adminPanelSection");
    const adminPanelTitle = document.querySelector("#adminPanelSection h3");
    const btnSubmitForm = document.querySelector(".btn-submit");
    const gameIdInput = document.getElementById("gameId");

    function ajusterInterfaceAdmin() {
        const token = obtenirTokenAdmin();
        if (token) {
            if (adminPanelSection) adminPanelSection.classList.remove("hidden");
            if (authContainer) {
                authContainer.innerHTML = `<span style="color: var(--accent); font-weight: bold; margin-right: 10px;">Mode Admin Actif</span><button id="logoutBtn" class="btn-connect" style="background: #dc2626;">Quitter</button>`;
                document.getElementById("logoutBtn").addEventListener("click", gererDeconnexion);
            }
        } else {
            if (adminPanelSection) adminPanelSection.classList.add("hidden");
        }
        appliquerFiltresEtRecherche();
    }

    if (loginBtn) {
        loginBtn.addEventListener("click", async () => {
            const password = adminPasswordInput.value;
            try {
                const reponse = await fetch(`${AUTH_URL}/login`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ password: password })
                });
                const resultat = await reponse.json();
                if (resultat.success) {
                    localStorage.setItem("adminToken", resultat.token);
                    alert(resultat.message);
                    adminPasswordInput.value = "";
                    ajusterInterfaceAdmin();
                }
            } catch (erreur) {
                alert("Mot de passe incorrect ou serveur éteint !");
            }
        });
    }

    function gererDeconnexion() {
        localStorage.removeItem("adminToken");
        alert("Déconnexion réussie.");
        location.reload();
    }

    async function chargerJeuALaUne() {
        const heroBanner = document.getElementById("heroBanner");
        const heroTitle = document.getElementById("heroTitle");
        const heroDescription = document.getElementById("heroDescription");
        const heroDownloadBtn = document.getElementById("heroDownloadBtn");
        const heroMoreBtn = document.getElementById("heroMoreBtn");
        const heroBadge = document.getElementById("heroBadge");

        if (!heroBanner) return;

        try {
            const reponse = await fetch(`${API_URL}/alaune`);
            const jeuVedette = await reponse.json();

            if (jeuVedette) {
                heroBanner.style.backgroundImage = `url('${jeuVedette.image}')`;
                heroTitle.innerText = jeuVedette.titre;
                heroDescription.innerText = jeuVedette.description;
                heroBadge.innerText = `À LA UNE : ${jeuVedette.categorie.toUpperCase()}`;
                heroDownloadBtn.href = jeuVedette.lien;
                heroDownloadBtn.target = "_blank";
                heroMoreBtn.href = `details.html?id=${jeuVedette.id}`;
            } else {
                heroTitle.innerText = "Bienvenue sur GameVault";
                heroDescription.innerText = "Aucun jeu disponible.";
            }
        } catch (erreur) {
            console.error("Erreur jeu à la une:", erreur);
        }
    }

    function appliquerFiltresEtRecherche() {
        const motCle = searchBar ? searchBar.value.toLowerCase().trim() : "";
        const jeuxFiltrés = tousLesJeux.filter(jeu => {
            const matchCategorie = (categorieActuelle === "Tous" || jeu.categorie === categorieActuelle);
            const matchMotCle = jeu.titre.toLowerCase().includes(motCle) || jeu.description.toLowerCase().includes(motCle);
            return matchCategorie && matchMotCle;
        });
        afficherAccueil(jeuxFiltrés);
    }

    function afficherAccueil(jeuxAafficher) {
        if (!grid) return;
        grid.innerHTML = "";
        
        if (jeuxAafficher.length === 0) {
            grid.innerHTML = "<p style='color: #9ca3af; grid-column: 1/-1; text-align: center; padding: 20px;'>Aucun jeu ne correspond.</p>";
            return;
        }

        const token = obtenirTokenAdmin();

        jeuxAafficher.forEach(jeu => {
            const boutonsAdminHTML = token 
                ? `<button class="btn-edit-card" data-id="${jeu.id}">✏️</button>
                   <button class="btn-delete-card" data-id="${jeu.id}">✕</button>` 
                : '';

            const cardHTML = `
                <div class="game-card">
                    <div class="card-header">
                        <img src="${jeu.image}" alt="${jeu.titre}">
                        <span class="card-badge ${jeu.classeStatut}">${jeu.statut}</span>
                    </div>
                    <div class="card-body">
                        <div class="game-rating">${genererEtoiles(jeu.note)}</div>
                        <h3>${jeu.titre}</h3>
                        <p>${jeu.description}</p>
                        <div class="card-footer">
                            <span class="game-size">${jeu.taille}</span>
                            <div class="card-actions">
                                <a href="details.html?id=${jeu.id}" class="btn-view-more">Voir plus</a>
                                ${boutonsAdminHTML}
                            </div>
                        </div>
                    </div>
                </div>
            `;
            grid.innerHTML += cardHTML;
        });

        if (token) {
            document.querySelectorAll(".btn-delete-card").forEach(button => {
                button.addEventListener("click", async (e) => {
                    const idJeu = e.currentTarget.getAttribute("data-id");
                    if (confirm("Voulez-vous vraiment supprimer ce jeu ?")) {
                        try {
                            const rep = await fetch(`${API_URL}/${idJeu}`, { 
                                method: "DELETE",
                                headers: { "Authorization": obtenirTokenAdmin() }
                            });
                            const res = await rep.json();
                            alert(res.message);
                            if (res.success) location.reload();
                        } catch (err) {
                            alert("Erreur de suppression.");
                        }
                    }
                });
            });

            document.querySelectorAll(".btn-edit-card").forEach(button => {
                button.addEventListener("click", (e) => {
                    const idJeu = e.currentTarget.getAttribute("data-id");
                    const jeu = tousLesJeux.find(j => j.id === idJeu);
                    if (!jeu) return;

                    modeEdition = true;
                    idJeuEnCoursDEdition = idJeu;

                    gameIdInput.value = jeu.id;
                    gameIdInput.disabled = true;
                    document.getElementById("gameTitle").value = jeu.titre;
                    document.getElementById("gameSize").value = jeu.taille;
                    document.getElementById("gameStatus").value = jeu.statut;
                    document.getElementById("gameCategory").value = jeu.categorie;
                    document.getElementById("gameRating").value = jeu.note;
                    document.getElementById("gameImage").value = jeu.image;
                    document.getElementById("gameConfig").value = jeu.config;
                    document.getElementById("gameLink").value = jeu.lien;
                    document.getElementById("gameDescription").value = jeu.description;

                    adminPanelTitle.innerText = "Panneau d'Administration : Modifier le Jeu";
                    btnSubmitForm.innerText = "Enregistrer les modifications";
                    btnSubmitForm.style.background = "#e5c158";
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                });
            });
        }
    }

    if (filterButtons) {
        filterButtons.forEach(button => {
            button.addEventListener("click", (e) => {
                filterButtons.forEach(btn => btn.classList.remove("active"));
                e.currentTarget.classList.add("active");
                categorieActuelle = e.currentTarget.getAttribute("data-category");
                appliquerFiltresEtRecherche();
            });
        });
    }

    if (searchBar) {
        searchBar.addEventListener("input", appliquerFiltresEtRecherche);
    }

    const addGameForm = document.getElementById("addGameForm");
    if (addGameForm) {
        addGameForm.addEventListener("submit", async (e) => {
            e.preventDefault();
            const donneesJeu = {
                id: gameIdInput.value.trim(),
                titre: document.getElementById("gameTitle").value.trim(),
                taille: document.getElementById("gameSize").value.trim(),
                statut: document.getElementById("gameStatus").value,
                categorie: document.getElementById("gameCategory").value,
                note: parseFloat(document.getElementById("gameRating").value),
                image: document.getElementById("gameImage").value.trim(),
                config: document.getElementById("gameConfig").value.trim(),
                lien: document.getElementById("gameLink").value.trim(),
                description: document.getElementById("gameDescription").value.trim()
            };

            let url = API_URL;
            let method = "POST";

            if (modeEdition) {
                url = `${API_URL}/${idJeuEnCoursDEdition}`;
                method = "PUT";
            }

            try {
                const rep = await fetch(url, {
                    method: method,
                    headers: { 
                        "Content-Type": "application/json",
                        "Authorization": obtenirTokenAdmin()
                    },
                    body: JSON.stringify(donneesJeu)
                });
                const res = await rep.json();
                alert(res.message);

                if (res.success) {
                    location.reload();
                }
            } catch (err) {
                alert("Erreur de sauvegarde.");
            }
        });
    }

    // Initialisation accueil
    ajusterInterfaceAdmin();
    chargerJeuALaUne();
});