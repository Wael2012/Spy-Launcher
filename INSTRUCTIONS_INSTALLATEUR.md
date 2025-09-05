# Guide de création de l'installateur Spy Launcher

## 🎯 Vue d'ensemble

Ce guide explique comment créer un installateur Windows professionnel pour le lanceur Spy en utilisant Inno Setup, permettant aux membres de télécharger et installer facilement l'application.

## 📋 Prérequis

1. **Inno Setup Compiler** - Téléchargez depuis : https://jrsoftware.org/isinfo.php
2. **Node.js** installé sur votre système
3. **Projet Spy Launcher** construit et prêt

## 🚀 Étapes de création

### Étape 1: Préparation des fichiers

1. Exécutez le script de préparation :
   ```bash
   # Sur Windows
   setup-distribution.bat
   
   # Ou manuellement
   npm run build
   node build-installer.js
   ```

2. Vérifiez que les dossiers suivants sont créés :
   - `build/` - Contient les fichiers de l'application
   - `dist/` - Contiendra l'installateur final
   - `inno-setup/` - Configuration Inno Setup

### Étape 2: Configuration Inno Setup

Le fichier `inno-setup/spy-launcher.iss` contient la configuration complète :

**Fonctionnalités incluses :**
- Installation dans Program Files
- Création d'icônes bureau et menu démarrer
- Association de fichiers .spygame
- Protocole URL spy:// pour lancer des jeux
- Support multilingue (Français/Anglais)
- Désinstalleur automatique

### Étape 3: Construction de l'installateur

1. **Ouvrez Inno Setup Compiler**
2. **Ouvrez le fichier** `inno-setup/spy-launcher.iss`
3. **Vérifiez les chemins** dans le script (ils doivent pointer vers vos dossiers)
4. **Compilez** : Menu Build → Compile
5. **L'installateur sera créé** dans le dossier `dist/`

### Étape 4: Distribution

L'installateur `spy-launcher-setup.exe` sera créé avec :
- **Nom** : spy-launcher-setup.exe
- **Taille** : ~50-100MB (selon les dépendances)
- **Installation** : Guidée avec assistant
- **Fonctionnalités** : Lancement automatique, associations de fichiers

## 🌐 Serveur de téléchargement intégré

Le lanceur dispose maintenant d'un serveur de téléchargement intégré :

### Endpoints disponibles :

1. **Page de téléchargement web** : `/download`
   - Interface utilisateur pour télécharger
   - Informations sur les prérequis
   - Instructions d'installation

2. **Téléchargement direct** : `/download/spy-launcher`
   - Téléchargement automatique de l'installateur
   - Headers corrects pour le téléchargement

3. **Informations de version** : `/download/info`
   - API JSON avec version, taille, disponibilité
   - Utilisé par le frontend

### Utilisation :

1. **Placez l'installateur** dans le dossier `dist/spy-launcher-setup.exe`
2. **Les membres peuvent télécharger** via l'interface web à `/download`
3. **Le téléchargement est automatique** et sécurisé

## 📁 Structure des fichiers

```
projet-spy/
├── build/                     # Fichiers préparés pour l'installateur
│   ├── server/               # Serveur Node.js
│   ├── client/               # Interface utilisateur
│   ├── public/               # Fichiers statiques
│   └── spy-launcher.bat      # Lanceur Windows
├── dist/                     # Installateur final
│   └── spy-launcher-setup.exe
├── inno-setup/
│   ├── spy-launcher.iss      # Configuration Inno Setup
│   └── assets/
│       └── spy-icon.ico      # Icône de l'application
├── setup-distribution.bat    # Script de préparation automatique
├── README.txt               # Documentation utilisateur
└── LICENSE.txt              # Licence
```

## 🎮 Fonctionnalités de l'installateur

### Installation :
- ✅ Installation guidée avec assistant
- ✅ Choix du répertoire d'installation
- ✅ Création d'icônes (bureau, menu démarrer)
- ✅ Association des fichiers .spygame
- ✅ Protocole spy:// pour lancement direct

### Fonctionnement :
- ✅ Lancement automatique après installation
- ✅ Copie d'applications installées sur le système
- ✅ Hébergement privé des jeux
- ✅ Lancement natif (pas de navigateur)
- ✅ Interface d'administration complète

### Désinstallation :
- ✅ Désinstalleur automatique dans Programmes
- ✅ Nettoyage complet des fichiers
- ✅ Suppression des associations de fichiers

## 🔧 Personnalisation avancée

### Modifier l'icône :
1. Remplacez `assets/spy-icon.ico` par votre icône
2. Recompilez l'installateur

### Modifier les langues :
1. Éditez la section `[Languages]` dans le fichier .iss
2. Ajoutez les langues supplémentaires

### Ajouter des composants :
1. Modifiez la section `[Components]` pour des installations optionnelles
2. Ajustez la section `[Files]` en conséquence

## 🚨 Points importants

1. **Taille de l'installateur** : L'installateur sera volumineux car il contient Node.js et toutes les dépendances
2. **Antivirus** : Certains antivirus peuvent détecter l'installateur comme suspect (faux positif)
3. **Certificat** : Pour une distribution professionnelle, signez l'installateur avec un certificat de code
4. **Tests** : Testez l'installation sur plusieurs versions de Windows

## 📞 Support

- **Distribution** : Les membres téléchargent via `/download`
- **Installation** : Assistant guidé automatique
- **Utilisation** : Connexion avec compte Spy/Spy2012 (admin)
- **Problèmes** : Vérifier les prérequis système

## ✅ Checklist finale

- [ ] Scripts de build fonctionnels
- [ ] Configuration Inno Setup validée
- [ ] Installateur créé et testé
- [ ] Serveur de téléchargement configuré
- [ ] Page de téléchargement accessible
- [ ] Documentation utilisateur prête
- [ ] Compte admin Spy/Spy2012 configuré

Le lanceur Spy est maintenant prêt pour la distribution avec un système d'installation professionnel !