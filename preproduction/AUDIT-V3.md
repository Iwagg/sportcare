# SportCare Pro V3 • Audit du 1er janvier 2027

Référence privée 612c126, version 3. La branche GitHub de travail présente la version antérieure f953c6c. Le dossier preproduction est autonome. La racine liée à Bolt est hors périmètre.

## Écarts et critères de réception

| Zone | Constat sur la V3 | Évolution à vérifier |
|---|---|---|
| Droits | Le rôle Club a des liens vers la formation et des statistiques non fournies. Le choix de rôle du propriétaire sert à la démonstration. | Restreindre les rubriques et indiquer les données indisponibles. Fermer la vue après révocation constatée. |
| Documents | Le propriétaire reçoit des métadonnées de pièces dont les fichiers sont privés par auteur. | Isoler également le contenu texte par auteur. Distinguer la nouvelle pièce et le remplacement. |
| Échéances | Les contrats échus et les objectifs en retard disparaissent des alertes. | Regrouper retards, sept prochains jours, mois et messages à lire. |
| Calendrier | Liste sans vue par semaine, conflit ou lieu exporté. | Navigation de semaine, conflits horaires et calendrier ICS enrichi. |
| Performances | Les notes ne distinguent pas le temps de jeu. Le filtre annuel ne couvre pas toutes les sections. | Uniformiser les filtres et calculer temps de jeu et évolution sur matchs. |
| Objectifs | Un plan affichant des étapes peut avoir un pourcentage incohérent. | Recalculer depuis les étapes, garder les cibles et proposer une planification. |
| Agent | Une facture est automatiquement additionnée aux recettes, même non encaissée. | Distinguer les factures à encaisser, proposer une validation et un export filtré. |
| Recrutement | Pas de regroupement des dossiers par décision et pas de liste courte exploitable. | Filtres de statut, suivi des observations et compteurs. |
| Messagerie | Les messages non lus ne remontent pas dans les alertes. | Signalement des non-lus et réponse depuis les alertes. |
| Entraîneur et parent | La présence scolaire et les autorisations sont de simples lignes. | Synthèses de présence et d’autorisations, filtre et décision du parent. |
| Administration | Historique difficile à exploiter. | Filtrer les actions et conserver les limites du journal. |
| Mobile, arabe | Barre supérieure chargée, mélanges des sens de lecture, tableaux et modales étroits. | Vérifier les libellés, commandes, clavier, filtres et documents en français et arabe. |
| Exploitation | Un seul document partagé versionné par espace, limite imposée de 900 000 caractères. | Préparer une migration relationnelle et des tests de restauration avant ouverture commerciale. |

## Décisions structurantes

Préserver les écritures existantes et le stockage du pilote. Ne pas changer le partage, les secrets ou les politiques de production. Les services de paiement, la signature réglementée, les envois externes et les traitements IA de documents personnels nécessitent des choix de fournisseur, de coût et de confidentialité distincts. Aucune activation dans ce lot. Les autorisations familiales restent des notes de suivi. Les scores ne conditionnent aucune décision automatique de recrutement.
