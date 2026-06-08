import sqlite3

conn = sqlite3.connect('database.db')
cursor = conn.cursor()

cursor.execute("DROP TABLE IF EXISTS jeux")

cursor.execute('''
    CREATE TABLE jeux (
        id TEXT PRIMARY KEY,
        titre TEXT NOT NULL,
        description TEXT,
        taille TEXT,
        statut TEXT,
        classeStatut TEXT,
        image TEXT,
        config TEXT,
        lien TEXT
    )
''')

jeux_initiaux = [
    ("shadow-warrior", "Shadow Warrior", "Un jeu d'action intense aux combats rapides et à l'arsenal dévastateur.", "12 Go", "Gratuit", "free", "https://images.unsplash.com/photo-1552820728-8b83bb6b773f?q=80&w=500", "Windows 10/11, Intel Core i5, 8 Go de RAM, GTX 1060", "https://archive.org/details/msdos_shareware_space_invaders"),
    ("apex-racing", "Apex Racing", "Des courses de voitures survitaminées avec des compétences uniques en ligne.", "45 Go", "Premium", "premium", "https://images.unsplash.com/photo-1511512578047-dfb367046420?q=80&w=500", "Windows 10/11, Intel Core i7, 16 Go de RAM, RTX 2060", "https://archive.org/details/msdos_shareware_space_invaders"),
    ("medieval-realms", "Medieval Realms", "Construisez votre empire, recrutez des chevaliers et menez des sièges médiévaux.", "8 Go", "Gratuit", "free", "https://images.unsplash.com/photo-1538481199705-c710c4e965fc?q=80&w=500", "Windows 7/10/11, Intel Core i3, 4 Go de RAM, GTX 750 Ti", "https://archive.org/details/msdos_shareware_space_invaders"),
    ("cyber-chronicles", "Cyber-Chronicles", "Explorez la mégalopole lumineuse et survivez aux complots des corporations.", "30 Go", "Premium", "premium", "https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=500", "Windows 10/11, AMD Ryzen 5, 16 Go de RAM, RTX 3060", "https://archive.org/details/msdos_shareware_space_invaders")
]

cursor.executemany('''
    INSERT INTO jeux (id, titre, description, taille, statut, classeStatut, image, config, lien)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
''', jeux_initiaux)

conn.commit()
conn.close()

print("Base de données 'database.db' réinitialisée avec succès avec le champ 'lien' !")