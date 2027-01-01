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

## V3.1 • 1er janvier 2027

Les scénarios automatisés utilisent des données fictives. Vérifier les quatre compteurs d’alertes contre les lignes filtrées, les changements de semaine, les étapes, l'encaissement réversible, les exports CSV, JSON, ICS, la liste de suivi et les décisions familiales. Les contrôles serveur couvrent aussi les dates impossibles et la confidentialité des documents d’un autre auteur. Le parent ne reçoit pas les performances, le bilan sportif est donc masqué. La messagerie est accessible à l’entraîneur.

Réception visuelle partielle. Reprendre sur navigateur connecté, à 390 et 1440 px, dans les deux sens de lecture. Examiner également le zoom, le défilement, le focus, les menus natifs, le clavier logiciel, le thème sombre et l’impression réelle. Les rendus statiques ne valident pas ces interactions. Les services externes et la migration proposés dans AUDIT-V3.md restent hors du pilote.

## V3.2 • Pilotage du 1er janvier 2027

| Fonction | Résultat dans le pilote | Contrôle à poursuivre |
| --- | --- | --- |
| Charge et compétition | Minutes × effort, deux périodes de sept jours, couverture des saisies, filtre de compétition | Valider le vocabulaire avec les entraîneurs. Aucune prescription médicale. |
| Comparaison et candidatures | Sélection par Suivre, tri selon quatre notes et historique des nouvelles décisions | Refaire le parcours club et sportif avec deux connexions distinctes. |
| Calendrier | Séries de 1 à 26 semaines, durée et fuseau, chevauchement partiel, import avec aperçu et export ICS | Tester le fichier sur les agendas cibles. Pas de connexion continue à Google ou Microsoft. |
| Suivi financier | Contrat associé, échéances mensuelles, versements datés, solde, annulation du dernier versement, CSV | Rapprocher les mouvements réels hors du pilote. Aucun encaissement bancaire. |
| Organisations | Création réservée au propriétaire, identités par espace, tables liées et clés de fichiers séparées | Tester le changement d’espace en session réelle. L’espace d’origine reste à sa place. |
| Rappels et visa | Rappels sur le profil actif si permission, alarme dans l’export, visa nominatif daté par le serveur et exportable | Notifications hors session et signature certifiée nécessitent une intégration distincte. |

Contrôles de livraison sur données fictives. Les scénarios automatisés comprennent 105 actions de menu, 46 requêtes sur les rôles, 283 clics simulés, 24 formulaires et les cas ciblés de scripts/operations.mjs. Les 32 rendus statiques de travail couvrent huit vues dans les deux sens de lecture, à 390 et 1440 px. Le comparateur a été repris et revérifié. Ces rendus ne reproduisent pas tout le moteur d’un navigateur. La recette interactive demeure ouverte, en particulier le menu arabe, les champs de date, le passage au clavier mobile et les notifications natives.

Sur Supabase de préproduction, la migration 002 est appliquée. Les tests de scripts/check-organizations.sql créent une clé jetable dans une transaction et annulent les données d’essai. Le contrôle final a relevé la révision 3 inchangée dans le pilote initial, sans nouvelle organisation conservée. Aucun accès utilisateur élargi.
