# SportCare Pro • Préproduction privée

Édition V3.1 du 1er janvier 2027. La branche de travail conserve le projet Bolt à la racine et le pilote autonome dans le dossier preproduction. Lancer les commandes depuis ce dossier. Le code hébergé utilise ce dossier comme racine. Aucune migration à exécuter sur la base historique.

## Prise en main

Ouvrir la préproduction avec le compte ChatGPT propriétaire. Choisir la langue en haut, puis le rôle dans la barre latérale. L'arabe active la lecture de droite à gauche. Utiliser uniquement des données fictives. Les rôles du propriétaire permettent de vérifier chaque parcours dans le même espace. La sélection du rôle ne limite pas les pouvoirs du propriétaire. Les autres comptes ont un rôle imposé par le serveur.

1. Sportif. Compléter le passeport, ajouter un match, vérifier le calcul des moyennes, puis exporter le bilan via l'impression PDF du navigateur. Les entraînements sont exclus des statistiques des matchs. Le QR contient le nom, le sport, le poste et le club. Aucune page publique n'est créée.
2. Entraîneur. Enregistrer une évaluation, définir sa cible, générer les objectifs, cocher les étapes et suivre une équipe. Le score utilise la moyenne des dimensions renseignées. Les actions suivent des règles explicites.
3. Agent. Suivre les mandats, échéances, documents, commissions, revenus et dépenses du dossier attribué. Les factures sont des entrées de suivi. Aucun prélèvement.
4. Club. L'administrateur crée et vérifie le club. Celui-ci publie des annonces. Un sportif majeur ayant choisi la visibilité et dont le sport et le poste correspondent peut postuler. Le club accepte ou refuse puis propose une séance d'essai. La messagerie échange des notes entre les rôles liés au même dossier. Actualiser pour récupérer les changements.
5. Parent. Consulter le calendrier et la formation puis noter une autorisation ou une demande. Cette saisie ne constitue pas un consentement légal vérifié. Les mineurs ne sont pas publiés.
6. Administration. Choisir le sportif, créer le club, valider son statut, puis attribuer les rôles dans Comptes. Un seul compte par rôle et par dossier, une seule affectation par adresse. L'accès privé Sites reste un deuxième contrôle indépendant. Aucun changement de partage, invitation ni envoi automatique. Suspendre une affectation avant d'archiver son club.

Les documents de 25 Mo maximum sont privés par auteur. Les vidéos acceptent des notes horodatées manuelles. Pour la détection locale d'évaluations, utiliser un PDF avec couche texte ou un TXT comportant par exemple « Technique 78/100 ». Valider chaque valeur. Limites de 15 pages et 6 000 caractères, sans OCR. Exporter le calendrier au format ICS, les données au format JSON et les fichiers séparément.

## Exploitation

- Node 24, npm ci, npm run build, npm run validate, npm test. npm run dev démarre uniquement le serveur de développement à stockage temporaire après compilation. Ne jamais le publier.
- En hébergement, l'identité vient de Sites. Le serveur compare l'adresse de session au propriétaire et contrôle les affectations avant de filtrer les lectures et de valider les modifications. Aucune inscription administrateur. Les identifiants de connexion ne sont jamais dans le navigateur.
- La base Supabase dédiée contient un document JSON versionné avec contrôle de concurrence. Une modification concurrente échoue avec le code 409. Copier les modifications en cours puis actualiser avant de les ressaisir. La limite applicative est de 900 000 caractères par requête. Le journal conserve 500 entrées. Ce modèle est réservé au pilote.
- Les fichiers restent dans le stockage privé BUCKET. L'ancien état de démonstration est relu à défaut de données Supabase, puis enregistré dans la nouvelle base à la première sauvegarde. Aucun retour silencieux vers l'ancien stockage en cas de panne. Le bouton Actualiser relit la base. Le statut Brouillon indique que le premier enregistrement reste à effectuer.
- Configuration serveur secrète : SPORTCARE_URL, SPORTCARE_KEY (clé publiable), SPORTCARE_GATE (valeur aléatoire dédiée) et SPORTCARE_OWNER (adresse du propriétaire). Pour une nouvelle installation uniquement, appliquer database/001_workspace.sql puis installer dans la table gateway l'empreinte SHA-256 hexadécimale de la valeur aléatoire. La valeur initiale dépend de l'environnement et reste absente du dépôt. Ne pas rejouer ce script dans la préproduction active.
- Les tables sont dans un schéma privé avec contrôle des lignes. Seule la procédure de synchronisation est exposée au serveur du pilote. Le contrôle automatique Supabase signale à titre informatif l'absence de politique de lecture directe de gateway. Ce refus est volontaire.
- Sauvegarde du code avant travaux dans le commit 93d63b3. Revenir à la version précédente de Sites ne restaure pas les données. Exporter séparément les données, tester une restauration sur une copie et prévoir une période de maintenance avant tout retour arrière.

## Limites de cette livraison

Un seul propriétaire autorisé sur le site. Les scénarios à plusieurs identités ont été testés sur des doublures locales. Il reste à valider en session privée la chaîne complète Sites, Supabase et fichiers. Le pilote ne remplace ni les contrôles de production ni une gestion multi-organisations. Aucun service d'IA générative, paiement Stripe, signature qualifiée, envoi d'e-mail ou synchronisation Google et Outlook activé. Les analyses de documents et recommandations sont déterministes. Les données médicales réelles et celles de mineurs doivent rester hors du pilote.

Photo de démonstration par [Skiking Photos sur Unsplash](https://unsplash.com/photos/d-f7hjdjNjw). Les informations associées au joueur sont fictives.

## Identité visuelle THALYOS Sport Management
La préproduction privée utilise app/thalyos.jpg. En son absence, le dépôt public génère un lettrage de substitution. Le manifeste privé de déploiement reste hors du dépôt. Le cadre de présentation masque les marges du carré de 1 254 px sans modifier le fichier. Le nom SportCare Pro identifie le produit. Le logo reste dans son sens d’origine en arabe. Les polices Inter et Noto Sans Arabic et leurs licences sont servies par le site. Les composants Signature et Product sont communs aux six espaces, aux vues mobiles et aux bilans. La palette utilise le bleu nuit #01152D et le vert #00D47F avec texte bleu nuit. Les actions textuelles sur blanc utilisent #006B4C. Vérifier les exports dans les deux sens de lecture avant de modifier les proportions du logo.
