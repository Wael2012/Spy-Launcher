const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🚀 Construction de l\'installateur Spy Launcher...');

// Étape 1: Construction du projet
console.log('📦 Construction du projet...');
try {
  execSync('npm run build', { stdio: 'inherit' });
  console.log('✅ Construction terminée');
} catch (error) {
  console.error('❌ Erreur lors de la construction:', error.message);
  process.exit(1);
}

// Étape 2: Préparation des fichiers pour l'installateur
console.log('📁 Préparation des fichiers...');

const buildDir = path.join(__dirname, 'build');
const distDir = path.join(__dirname, 'dist');

// Créer le dossier dist s'il n'existe pas
if (!fs.existsSync(distDir)) {
  fs.mkdirSync(distDir, { recursive: true });
}

// Créer le dossier build s'il n'existe pas
if (!fs.existsSync(buildDir)) {
  fs.mkdirSync(buildDir, { recursive: true });
}

// Copier les fichiers nécessaires
const filesToCopy = [
  { src: 'package.json', dest: 'build/package.json' },
  { src: 'package-lock.json', dest: 'build/package-lock.json' },
  { src: 'server', dest: 'build/server' },
  { src: 'client/dist', dest: 'build/client' },
  { src: 'shared', dest: 'build/shared' },
  { src: 'public', dest: 'build/public' }
];

console.log('📋 Copie des fichiers nécessaires...');

// Fonction pour copier récursivement
function copyRecursive(src, dest) {
  if (fs.existsSync(src)) {
    if (fs.lstatSync(src).isDirectory()) {
      if (!fs.existsSync(dest)) {
        fs.mkdirSync(dest, { recursive: true });
      }
      fs.readdirSync(src).forEach(file => {
        copyRecursive(path.join(src, file), path.join(dest, file));
      });
    } else {
      const destDir = path.dirname(dest);
      if (!fs.existsSync(destDir)) {
        fs.mkdirSync(destDir, { recursive: true });
      }
      fs.copyFileSync(src, dest);
    }
  }
}

filesToCopy.forEach(({ src, dest }) => {
  if (fs.existsSync(src)) {
    copyRecursive(src, dest);
    console.log(`✅ Copié: ${src} → ${dest}`);
  } else {
    console.log(`⚠️  Ignoré (n'existe pas): ${src}`);
  }
});

// Étape 3: Créer un exécutable Node.js portable
console.log('🔧 Création de l\'exécutable...');

// Créer un script de lancement Windows
const launcherScript = `@echo off
title Spy Launcher
echo Démarrage de Spy Launcher...
cd /d "%~dp0"
node server/index.js
pause`;

fs.writeFileSync(path.join(buildDir, 'spy-launcher.bat'), launcherScript);

// Créer un fichier de configuration
const config = {
  name: "Spy Launcher",
  version: "1.0.0",
  port: 5000,
  autoStart: true,
  minimizeToTray: true
};

fs.writeFileSync(path.join(buildDir, 'config.json'), JSON.stringify(config, null, 2));

// Étape 4: Créer les fichiers de documentation
console.log('📄 Création de la documentation...');

const readmeContent = `# Spy Launcher

Bienvenue dans Spy Launcher !

## Installation

L'installation a été complétée avec succès. Vous pouvez maintenant :

1. Lancer Spy Launcher depuis le menu Démarrer
2. Utiliser l'icône sur le bureau si vous l'avez créée
3. Ouvrir des fichiers .spygame directement

## Utilisation

- Connectez-vous avec votre compte
- Parcourez et installez des jeux
- Gérez votre bibliothèque de jeux
- Restez informé des actualités gaming

## Support

Pour toute aide ou question :
- Site web: https://spy-launcher.app
- Support: https://spy-launcher.app/support

Merci d'utiliser Spy Launcher !
`;

const licenseContent = `MIT License

Copyright (c) 2024 Spy Gaming Platform

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
`;

fs.writeFileSync(path.join(__dirname, 'README.txt'), readmeContent);
fs.writeFileSync(path.join(__dirname, 'LICENSE.txt'), licenseContent);

console.log('✅ Préparation terminée!');
console.log('');
console.log('🔧 Instructions pour créer l\'installateur:');
console.log('1. Installez Inno Setup: https://jrsoftware.org/isinfo.php');
console.log('2. Ouvrez le fichier: inno-setup/spy-launcher.iss');
console.log('3. Cliquez sur "Build" → "Compile" dans Inno Setup');
console.log('4. L\'installateur sera créé dans le dossier "dist/"');
console.log('');
console.log('📁 Fichiers prêts dans:');
console.log(`   - Build: ${buildDir}`);
console.log(`   - Dist: ${distDir}`);