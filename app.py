import os
import secrets
import sqlite3
from flask import Flask, jsonify, request
from flask_cors import CORS
from dotenv import load_dotenv

# Charger les variables du fichier .env
load_dotenv()

app = Flask(__name__)

# Récupération sécurisée des clés (avec une valeur de secours au cas où)
ADMIN_PASSWORD = os.getenv("ADMIN_PASSWORD", "MotDePasseParDefaut")
SECRET_TOKEN = os.getenv("SECRET_TOKEN", secrets.token_hex(16))

# Configuration CORS standard
CORS(app, resources={r"/api/*": {"origins": "*"}})
# ... (le reste de ton code app.py reste identique)

# Configuration CORS standard
CORS(app, resources={r"/api/*": {"origins": "*"}})

def obtenir_connexion_db():
    conn = sqlite3.connect('database.db')
    conn.row_factory = sqlite3.Row
    return conn

# ROUTE DE CONNEXION ADMIN
@app.route('/api/admin/login', methods=['POST'])
def admin_login():
    donnees = request.get_json()
    password = donnees.get('password')
    
    if password == ADMIN_PASSWORD:
        return jsonify({
            "success": True, 
            "message": "Connexion réussie, bienvenue Boss !",
            "token": SECRET_TOKEN
        })
    return jsonify({"success": False, "message": "Mot de passe incorrect !"}), 401

@app.route('/api/jeux', methods=['GET'])
def obtenir_jeux():
    conn = obtenir_connexion_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM jeux")
    lignes = cursor.fetchall()
    conn.close()
    
    liste_jeux = []
    for ligne in lignes:
        cat = ligne["categorie"] if "categorie" in ligne.keys() and ligne["categorie"] else "Action"
        note_jeu = ligne["note"] if "note" in ligne.keys() and ligne["note"] is not None else 4.5
        
        liste_jeux.append({
            "id": ligne["id"],
            "titre": ligne["titre"],
            "description": ligne["description"],
            "taille": ligne["taille"],
            "statut": ligne["statut"],
            "classeStatut": ligne["classeStatut"],
            "image": ligne["image"],
            "config": ligne["config"],
            "lien": ligne["lien"],
            "categorie": cat,
            "note": note_jeu
        })
    return jsonify(liste_jeux)

@app.route('/api/jeux', methods=['POST'])
def ajouter_jeu():
    token_recu = request.headers.get('Authorization')
    if token_recu != SECRET_TOKEN:
        return jsonify({"success": False, "message": "Action interdite : Jeton invalide ou expiré."}), 403

    donnees = request.get_json()
    id_jeu = donnees.get('id')
    titre = donnees.get('titre')
    description = donnees.get('description')
    taille = donnees.get('taille')
    statut = donnees.get('statut')
    classeStatut = "free" if statut.lower() == "gratuit" else "premium"
    image = donnees.get('image')
    config = donnees.get('config')
    lien = donnees.get('lien')
    categorie = donnees.get('categorie', 'Action')
    note = donnees.get('note', 4.5)
    
    conn = obtenir_connexion_db()
    cursor = conn.cursor()
    try:
        cursor.execute('''
            INSERT INTO jeux (id, titre, description, taille, statut, classeStatut, image, config, lien, categorie, note)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ''', (id_jeu, titre, description, taille, statut, classeStatut, image, config, lien, categorie, note))
        conn.commit()
        statut_requete = {"success": True, "message": "Jeu ajouté avec succès !"}
    except sqlite3.IntegrityError:
        statut_requete = {"success": False, "message": "Erreur : Cet ID de jeu existe déjà."}
    except Exception as e:
        statut_requete = {"success": False, "message": f"Erreur : {str(e)}"}
    finally:
        conn.close()
    return jsonify(statut_requete)

# NOUVELLE ROUTE : MODIFIER UN JEU EXISTANT (PUT)
@app.route('/api/jeux/<id_jeu>', methods=['PUT'])
def modifier_jeu(id_jeu):
    token_recu = request.headers.get('Authorization')
    if token_recu != SECRET_TOKEN:
        return jsonify({"success": False, "message": "Action interdite : Seul l'admin peut modifier un jeu."}), 403

    donnees = request.get_json()
    titre = donnees.get('titre')
    description = donnees.get('description')
    taille = donnees.get('taille')
    statut = donnees.get('statut')
    classeStatut = "free" if statut.lower() == "gratuit" else "premium"
    image = donnees.get('image')
    config = donnees.get('config')
    lien = donnees.get('lien')
    categorie = donnees.get('categorie')
    note = donnees.get('note')

    conn = obtenir_connexion_db()
    cursor = conn.cursor()
    try:
        cursor.execute('''
            UPDATE jeux 
            SET titre = ?, description = ?, taille = ?, statut = ?, classeStatut = ?, image = ?, config = ?, lien = ?, categorie = ?, note = ?
            WHERE id = ?
        ''', (titre, description, taille, statut, classeStatut, image, config, lien, categorie, note, id_jeu))
        conn.commit()
        
        if cursor.rowcount > 0:
            reponse = {"success": True, "message": "Jeu mis à jour avec succès !"}
        else:
            reponse = {"success": False, "message": "Jeu introuvable pour la modification."}
    except Exception as e:
        reponse = {"success": False, "message": f"Erreur : {str(e)}"}
    finally:
        conn.close()
    return jsonify(reponse)

@app.route('/api/jeux/<id_jeu>', methods=['DELETE'])
@app.route('/api/jeux/alaune', methods=['GET'])
def obtenir_jeu_a_la_une():
    conn = obtenir_connexion_db()
    cursor = conn.cursor()
    # On récupère le jeu qui a la note la plus haute pour le mettre à la une
    cursor.execute("SELECT * FROM jeux ORDER BY note DESC LIMIT 1")
    ligne = cursor.fetchone()
    conn.close()
    
    if ligne:
        cat = ligne["categorie"] if "categorie" in ligne.keys() and ligne["categorie"] else "Action"
        note_jeu = ligne["note"] if "note" in ligne.keys() and ligne["note"] is not None else 4.5
        
        return jsonify({
            "id": ligne["id"],
            "titre": ligne["titre"],
            "description": ligne["description"],
            "taille": ligne["taille"],
            "statut": ligne["statut"],
            "classeStatut": ligne["classeStatut"],
            "image": ligne["image"],
            "config": ligne["config"],
            "lien": ligne["lien"],
            "categorie": cat,
            "note": note_jeu
        })
    return jsonify(None)
def supprimer_jeu(id_jeu):
    token_recu = request.headers.get('Authorization')
    if token_recu != SECRET_TOKEN:
        return jsonify({"success": False, "message": "Action interdite : Seul l'admin peut effectuer cette opération."}), 403

    conn = obtenir_connexion_db()
    cursor = conn.cursor()
    try:
        cursor.execute("DELETE FROM jeux WHERE id = ?", (id_jeu,))
        conn.commit()
        if cursor.rowcount > 0:
            reponse = {"success": True, "message": "Jeu supprimé du catalogue !"}
        else:
            reponse = {"success": False, "message": "Jeu introuvable."}
    except Exception as e:
        reponse = {"success": False, "message": f"Erreur : {str(e)}"}
    finally:
        conn.close()
    return jsonify(reponse)

if __name__ == '__main__':
    # Render attribue un port dynamique via la variable d'environnement PORT
    port = int(os.getenv("PORT", 5000))
    app.run(host='0.0.0.0', port=port)