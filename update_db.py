import sqlite3

conn = sqlite3.connect('database.db')
cursor = conn.cursor()

try:
    # On ajoute la colonne 'lien' à la table existante
    cursor.execute("ALTER TABLE jeux ADD COLUMN lien TEXT")
    conn.commit()
    print("Colonne 'lien' ajoutée avec succès !")
    
    # On donne un lien par défaut aux jeux existants pour éviter les cases vides
    cursor.execute("UPDATE jeux SET lien = 'https://archive.org/details/msdos_shareware_space_invaders' WHERE lien IS NULL")
    # Pour TrackMania si tu l'as ajouté :
    cursor.execute("UPDATE jeux SET lien = 'https://archive.org/details/tmnforever_setup' WHERE id = 'trackmania-nations'")
    conn.commit()
    print("Liens par défaut mis à jour.")
except sqlite3.OperationalError:
    print("La colonne existe déjà ou la table a un problème.")

conn.close()