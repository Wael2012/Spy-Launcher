// Protocol handler pour les liens gamelauncher://
// Ce script permet de gérer les protocoles personnalisés

(function() {
  'use strict';
  
  // Enregistrer le protocol handler si supporté
  if ('registerProtocolHandler' in navigator) {
    try {
      navigator.registerProtocolHandler(
        'gamelauncher',
        window.location.origin + '/launch?game=%s',
        'Game Launcher'
      );
      console.log('Protocol handler enregistré pour gamelauncher://');
    } catch (e) {
      console.log('Impossible d\'enregistrer le protocol handler:', e);
    }
  }
  
  // Fonction pour détecter si une app native est installée
  window.checkIfAppInstalled = function(packageName) {
    return new Promise((resolve) => {
      // Créer un iframe caché pour tester le protocol
      const iframe = document.createElement('iframe');
      iframe.style.display = 'none';
      iframe.src = `gamelauncher://check/${packageName}`;
      
      let timeout = setTimeout(() => {
        resolve(false);
        document.body.removeChild(iframe);
      }, 2000);
      
      iframe.onload = () => {
        clearTimeout(timeout);
        resolve(true);
        document.body.removeChild(iframe);
      };
      
      document.body.appendChild(iframe);
    });
  };
  
  // Fonction pour lancer une app native
  window.launchNativeApp = function(packageName, gameTitle) {
    // Essayer différentes méthodes de lancement
    const methods = [
      // Protocole personnalisé
      () => {
        window.location.href = `gamelauncher://launch/${packageName}`;
      },
      
      // Intent Android
      () => {
        window.location.href = `intent://launch/${packageName}#Intent;scheme=gamelauncher;package=com.launcher.games;end`;
      },
      
      // Deep link direct
      () => {
        window.location.href = `${packageName}://launch`;
      }
    ];
    
    let methodIndex = 0;
    
    function tryNextMethod() {
      if (methodIndex < methods.length) {
        try {
          methods[methodIndex]();
          methodIndex++;
          
          // Si l'app ne s'ouvre pas dans les 3 secondes, essayer la méthode suivante
          setTimeout(() => {
            if (methodIndex < methods.length) {
              tryNextMethod();
            } else {
              // Toutes les méthodes ont échoué, proposer l'installation
              if (confirm(`${gameTitle} n'est pas installé. Voulez-vous l'installer ?`)) {
                window.location.href = `/api/games/${packageName}/install`;
              }
            }
          }, 3000);
          
        } catch (error) {
          tryNextMethod();
        }
      }
    }
    
    tryNextMethod();
  };
  
})();