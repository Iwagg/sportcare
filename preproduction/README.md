# SportCare Pro | Préproduction privée
Pilote autonome inspiré de Iwagg/sportcare, main b2a60e8. Interface et couche de stockage distinctes. Ne pas pointer ce projet vers les données Bolt ou Supabase.

## Essai
Choisir la langue en haut, puis un parcours dans Simulation. Le propriétaire est le seul utilisateur. Les changements de rôle servent à tester les vues dans son propre espace. Le premier enregistrement conserve le jeu de démonstration. Ne saisir que des données fictives. Les messages sont des notes internes sans livraison. Les candidatures se traitent dans la simulation Club. La fiche du sportif doit être majeure et visible et le club vérifié dans la simulation Administrateur. Le QR encode le résumé du profil, sans lien public.

Créer un bilan via Progression, puis Générer le plan. Cocher les actions dans Objectifs. Le score est la moyenne des axes saisis. Dans Documents, un rapport PDF texte ou TXT peut proposer des évaluations à valider via des libellés comme Technique 80/100. Extraction locale limitée aux 15 premières pages et 6 000 caractères, sans OCR. Annotation vidéo manuelle. Téléchargement individuel des fichiers et export JSON séparé. Impression PDF depuis le navigateur.

## Technique
Node 22 ou 24. npm ci puis npm run build, npm run validate et node scripts/test.mjs. Le serveur de développement utilise des données temporaires. Ne pas exposer scripts/dev.mjs au public. Le Worker hébergé attend l’identité de Sites et le stockage R2 BUCKET. Les fichiers de 25 Mo maximum restent privés. Les conflits de révision bloquent la sauvegarde. L’archivage conserve les données. Le journal est un outil de suivi et ne constitue pas un registre réglementaire. Les tests de composants utilisent un stockage simulé.

## Avant toute ouverture
Isoler les organisations et les délégations parentales, valider les droits sur la base de production, la conservation et l’effacement, tester sur appareils et restaurer une sauvegarde. Prévoir des intégrations distinctes pour paiements, notifications, signature, IA et synchronisation. Aucune transaction ni installation de service externe activée.
Photo de démonstration par Skiking Photos sur Unsplash. Les données associées sont fictives.
