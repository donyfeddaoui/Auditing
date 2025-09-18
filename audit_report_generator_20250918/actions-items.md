# Plan de développement de l'application de génération de rapports d'audit

## 1. Initialisation du projet React
- [x] Dézipper le template Mantis
- [x] Installer les dépendances
- [x] Démarrer le serveur de développement et publier le port
- [x] Comprendre la structure du template Mantis (identifier les fichiers clés pour la navigation, le routage et la mise en page)

## 2. Conception de la structure des données
- [x] Définir le schéma JSON pour les rapports d'audit (axes, KPIs, points forts, bugs, améliorations, période)

## 3. Développement du Frontend (React)
- [x] Créer une nouvelle route/page pour "Rapports d'Audit"
- [x] Développer un composant principal pour la gestion des rapports d'audit
- [x] Implémenter des formulaires pour chaque axe d'audit (Technique, Sécurité, Fonctionnel, etc.)
    - [x] Formulaire pour l'Audit Technique (via AuditAxisForm générique)
    - [x] Formulaire pour le Check Sécurité (via AuditAxisForm générique)
    - [x] Formulaire pour l'Audit Fonctionnel (via AuditAxisForm générique)
    - [x] Formulaire pour l'Accessibilité et W3C (via AuditAxisForm générique)
    - [x] Formulaire pour la Performance et le Temps de Réponse (via AuditAxisForm générique)
    - [x] Formulaire pour l'Audit SEO (via AuditAxisForm générique)
    - [x] Formulaire pour l'Audit de Contenu (via AuditAxisForm générique)
    - [x] Formulaire pour l'Audit UX/UI (via AuditAxisForm générique)
    - [x] Formulaire pour l'Eco Index (via AuditAxisForm générique)
    - [x] Formulaire pour les Éléments de Réassurance (via AuditAxisForm générique)
- [x] Implémenter l'ajout dynamique de KPIs, Points forts, Bugs, Améliorations dans les formulaires
- [x] Implémenter la sélection de la période d'audit (automatique/personnalisée)
- [x] Afficher les rapports générés par axe
- [x] Implémenter la liste et la sélection des rapports

## 4. Fonctionnalité d'export PDF
- [x] Rechercher des bibliothèques de génération de PDF (décision: wkhtmltopdf côté serveur)
- [x] Mettre en place un backend simple (Flask/FastAPI) pour la génération de PDF
- [x] Créer un endpoint API pour recevoir les données du rapport et générer le HTML
- [x] Utiliser wkhtmltopdf pour convertir le HTML en PDF
- [x] Envoyer le PDF généré au frontend
- [x] Intégrer un bouton "Exporter en PDF" dans l'interface utilisateur

## 5. Améliorations et Raffinements
- [x] Validation de base pour les formulaires
- [x] Gestion des erreurs et feedback utilisateur
- [x] Ajustements de style pour correspondre au thème Mantis
- [x] Intégration de la navigation dans la barre latérale de Mantis