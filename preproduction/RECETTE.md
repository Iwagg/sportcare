# SportCare Pro | Suivi des neuf lots

| Lot | Livraison | Validation restant à faire |
| --- | --- | --- |
| 1 | Branche isolée, copie de la version initiale et sources du pilote | Aucun changement de main |
| 2 | Projet Supabase dédié en région Paris, schéma privé, contrôle des versions | Lecture et écriture depuis une session hébergée |
| 3 | Contrôles serveur, profil privé, vérification club et restrictions mineurs | Revue humaine avant données personnelles |
| 4 | Six parcours et affectations par dossier | Pas d'ouverture à d'autres utilisateurs sans accord |
| 5 | Offres, filtrage sport et poste, candidatures, essais et messages internes | Recette croisée avec deux sessions réelles |
| 6 | Plan de progression, points de contrôle, recommandations, PDF, documents, vidéo et ICS | Services tiers non activés |
| 7 | Tests automatisés des composants, formulaires, autorisations et erreurs | Rendu mobile, navigateur et fichiers réels |
| 8 | Correctifs et publication privée | Vérifier le statut côté hébergeur |
| 9 | Documentation, scripts et sauvegarde des sources | Préparer une restauration de données avant extension |

## Contrôles reproductibles

- scripts/test.mjs parcourt les menus dans les cinq langues et vérifie le sens de lecture, les dates, les sessions et les conflits de version.
- scripts/roles.mjs teste les droits de lecture et les opérations avec des identités distinctes, y compris les refus attendus, la suspension et l'échange de messages.
- scripts/buttons.mjs utilise le code compilé dans un DOM simulé. Il active les menus, les raccourcis, les fenêtres, les fiches, les boutons d'ajout, de modification, d'archivage, de restauration, les contrôles de progression, d'annotation vidéo, de candidature, de gestion des comptes et d'export. Le compteur de clics inclut les répétitions. Les impressions, la vidéo, le QR, le stockage et les téléchargements sont simulés. Le test ne mesure pas la couverture visuelle.
- La base dédiée a fait l'objet d'un test SQL transactionnel avec annulation. Aucun enregistrement de test conservé.

## Recette de réception sur le site privé

1. Vérifier la connexion du propriétaire et l'affichage du tableau de bord. Créer un objectif fictif, actualiser la page et confirmer sa présence. Archiver puis restaurer.
2. Passer à l'arabe sur téléphone, contrôler le menu, les champs de date et l'impression PDF. Revenir au français.
3. Enregistrer un rapport PDF texte fictif, une vidéo courte et une note. Contrôler leur lecture après reconnexion et vérifier le QR sur un second appareil.
4. Avant toute extension d'audience, tester les droits entre utilisateurs réels sur données fictives. Vérifier que la suspension bloque les requêtes suivantes et que les dossiers privés ne sont pas partagés.
5. Conserver l'accès privé jusqu'à validation des sauvegardes, règles de conservation et autorisations parentales.
