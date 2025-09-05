# Dossier des Applications

Ce dossier contient les fichiers APK des applications extraites.

## Comment ajouter une application :

1. **Extraire l'APK** :
   - Installez "APK Extractor" depuis le Play Store
   - Sélectionnez l'application que vous voulez copier
   - Extrayez l'APK sur votre appareil

2. **Uploader l'APK** :
   - Copiez le fichier APK extrait dans ce dossier `/public/apps/`
   - Nommez-le de façon claire (ex: `whatsapp.apk`, `instagram.apk`)

3. **Configurer dans le launcher** :
   - Utilisez le bouton "Ajouter une app installée" 
   - Renseignez le chemin `/apps/nom-du-fichier.apk`
   - L'application sera alors hébergée et lancée nativement

## Structure recommandée :
```
/public/apps/
├── whatsapp.apk
├── instagram.apk
├── tiktok.apk
└── discord.apk
```

## Notes importantes :
- Seuls les APK que vous possédez légalement peuvent être ajoutés
- Les applications extraites conservent leur fonctionnalité native
- Le launcher peut lancer ces applications comme si elles étaient installées normalement