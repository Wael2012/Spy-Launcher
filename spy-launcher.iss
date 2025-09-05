[Setup]
AppName=Spy Launcher
AppVersion=1.0.0
AppPublisher=Spy Gaming Platform
AppPublisherURL=https://spy-launcher.app
AppSupportURL=https://spy-launcher.app/support
AppUpdatesURL=https://spy-launcher.app/updates
DefaultDirName={autopf}\Spy Launcher
DefaultGroupName=Spy Launcher
AllowNoIcons=yes
LicenseFile=LICENSE.txt
InfoAfterFile=README.txt
OutputDir=dist
OutputBaseFilename=spy-launcher-setup
SetupIconFile=assets\spy-icon.ico
Compression=lzma
SolidCompression=yes
WizardStyle=modern
PrivilegesRequired=lowest
ArchitecturesInstallIn64BitMode=x64

[Languages]
Name: "french"; MessagesFile: "compiler:Languages\French.isl"
Name: "english"; MessagesFile: "compiler:Default.isl"

[Tasks]
Name: "desktopicon"; Description: "{cm:CreateDesktopIcon}"; GroupDescription: "{cm:AdditionalIcons}"; Flags: unchecked
Name: "quicklaunchicon"; Description: "{cm:CreateQuickLaunchIcon}"; GroupDescription: "{cm:AdditionalIcons}"; Flags: unchecked; OnlyBelowVersion: 6.1
Name: "associatefiles"; Description: "Associer les fichiers .spygame avec Spy Launcher"; GroupDescription: "Associations de fichiers:"

[Files]
; Application principale
Source: "build\spy-launcher.exe"; DestDir: "{app}"; Flags: ignoreversion
Source: "build\*"; DestDir: "{app}"; Flags: ignoreversion recursesubdirs createallsubdirs

; Node.js runtime embarqué
Source: "node\*"; DestDir: "{app}\node"; Flags: ignoreversion recursesubdirs createallsubdirs

; Configuration et assets
Source: "config\*"; DestDir: "{app}\config"; Flags: ignoreversion recursesubdirs createallsubdirs
Source: "public\*"; DestDir: "{app}\public"; Flags: ignoreversion recursesubdirs createallsubdirs
Source: "assets\*"; DestDir: "{app}\assets"; Flags: ignoreversion recursesubdirs createallsubdirs

; Documentation
Source: "README.txt"; DestDir: "{app}"; Flags: ignoreversion
Source: "LICENSE.txt"; DestDir: "{app}"; Flags: ignoreversion

[Icons]
Name: "{group}\Spy Launcher"; Filename: "{app}\spy-launcher.exe"
Name: "{group}\{cm:UninstallProgram,Spy Launcher}"; Filename: "{uninstallexe}"
Name: "{autodesktop}\Spy Launcher"; Filename: "{app}\spy-launcher.exe"; Tasks: desktopicon
Name: "{userappdata}\Microsoft\Internet Explorer\Quick Launch\Spy Launcher"; Filename: "{app}\spy-launcher.exe"; Tasks: quicklaunchicon

[Registry]
; Association de fichiers .spygame
Root: HKCR; Subkey: ".spygame"; ValueType: string; ValueName: ""; ValueData: "SpyGameFile"; Flags: uninsdeletevalue; Tasks: associatefiles
Root: HKCR; Subkey: "SpyGameFile"; ValueType: string; ValueName: ""; ValueData: "Fichier de jeu Spy"; Flags: uninsdeletekey; Tasks: associatefiles
Root: HKCR; Subkey: "SpyGameFile\DefaultIcon"; ValueType: string; ValueName: ""; ValueData: "{app}\spy-launcher.exe,0"; Tasks: associatefiles
Root: HKCR; Subkey: "SpyGameFile\shell\open\command"; ValueType: string; ValueName: ""; ValueData: """{app}\spy-launcher.exe"" ""%1"""; Tasks: associatefiles

; URL Protocol pour spy://
Root: HKCR; Subkey: "spy"; ValueType: string; ValueName: ""; ValueData: "URL:Spy Protocol"; Flags: uninsdeletekey
Root: HKCR; Subkey: "spy"; ValueType: string; ValueName: "URL Protocol"; ValueData: ""
Root: HKCR; Subkey: "spy\DefaultIcon"; ValueType: string; ValueName: ""; ValueData: "{app}\spy-launcher.exe,1"
Root: HKCR; Subkey: "spy\shell\open\command"; ValueType: string; ValueName: ""; ValueData: """{app}\spy-launcher.exe"" ""%1"""

[Run]
Filename: "{app}\spy-launcher.exe"; Description: "{cm:LaunchProgram,Spy Launcher}"; Flags: nowait postinstall skipifsilent

[UninstallDelete]
Type: filesandordirs; Name: "{app}\logs"
Type: filesandordirs; Name: "{app}\cache"
Type: filesandordirs; Name: "{app}\temp"

[Code]
function InitializeSetup(): Boolean;
begin
  Result := True;
  // Vérifier si une version est déjà installée
  if RegKeyExists(HKEY_LOCAL_MACHINE, 'SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall\Spy Launcher_is1') then
  begin
    if MsgBox('Une version de Spy Launcher est déjà installée. Voulez-vous continuer avec la mise à jour ?', 
              mbConfirmation, MB_YESNO) = IDNO then
    begin
      Result := False;
    end;
  end;
end;

procedure CurStepChanged(CurStep: TSetupStep);
begin
  if CurStep = ssPostInstall then
  begin
    // Créer les dossiers nécessaires
    CreateDir(ExpandConstant('{app}\games'));
    CreateDir(ExpandConstant('{app}\apps'));
    CreateDir(ExpandConstant('{app}\logs'));
    CreateDir(ExpandConstant('{app}\cache'));
    
    // Définir les permissions pour les dossiers de données
    // (optionnel selon les besoins de sécurité)
  end;
end;