@echo off
echo ========================================
echo   Configuration de distribution Spy
echo ========================================
echo.

echo 📦 Etape 1: Construction du projet...
call npm run build
if %errorlevel% neq 0 (
    echo ❌ Erreur lors de la construction
    pause
    exit /b 1
)
echo ✅ Construction terminée

echo.
echo 📁 Etape 2: Préparation des fichiers pour l'installateur...

REM Créer les dossiers nécessaires
if not exist "build" mkdir build
if not exist "dist" mkdir dist
if not exist "inno-setup\assets" mkdir inno-setup\assets

REM Copier les fichiers vers le dossier build
echo Copie des fichiers serveur...
xcopy /E /Y "server" "build\server\"
xcopy /E /Y "shared" "build\shared\"
xcopy /E /Y "public" "build\public\"
if exist "client\dist" xcopy /E /Y "client\dist" "build\client\"

REM Créer l'exécutable de lancement
echo @echo off > build\spy-launcher.bat
echo title Spy Launcher >> build\spy-launcher.bat
echo echo Démarrage de Spy Launcher... >> build\spy-launcher.bat
echo cd /d "%%~dp0" >> build\spy-launcher.bat
echo node server/index.js >> build\spy-launcher.bat

echo ✅ Fichiers préparés

echo.
echo 📄 Etape 3: Génération de la documentation...
echo # Spy Launcher > README.txt
echo. >> README.txt
echo Bienvenue dans Spy Launcher ! >> README.txt
echo. >> README.txt
echo Le lanceur de jeux ultime pour copier et héberger vos applications. >> README.txt
echo. >> README.txt
echo Installation terminée. Vous pouvez maintenant : >> README.txt
echo 1. Lancer Spy depuis le menu Démarrer >> README.txt
echo 2. Utiliser le protocole spy:// pour lancer des jeux >> README.txt
echo 3. Copier vos applications installées vers le lanceur >> README.txt
echo. >> README.txt
echo Support: https://spy-launcher.app >> README.txt

echo MIT License > LICENSE.txt
echo. >> LICENSE.txt
echo Copyright (c) 2024 Spy Gaming Platform >> LICENSE.txt
echo. >> LICENSE.txt
echo [Licence MIT complète...] >> LICENSE.txt

echo ✅ Documentation créée

echo.
echo 🔧 Etape 4: Instructions pour Inno Setup
echo.
echo Pour créer l'installateur :
echo 1. Installez Inno Setup depuis : https://jrsoftware.org/isinfo.php
echo 2. Ouvrez le fichier : inno-setup\spy-launcher.iss
echo 3. Dans Inno Setup, cliquez sur Build ^> Compile
echo 4. L'installateur sera créé dans le dossier dist\
echo.
echo 📁 Fichiers prêts dans :
echo    - Build: %CD%\build\
echo    - Configuration Inno Setup: %CD%\inno-setup\spy-launcher.iss
echo.
echo ✅ Préparation terminée !
pause