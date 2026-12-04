# Lancer HUMANITY 2046 sous Windows

Cette procédure utilise Ubuntu sous WSL sur un PC x64 avec Windows 11 ou Windows 10 (version 2004, build 19041 ou plus récent). Le serveur D utilise des fonctions POSIX. La compilation a été testée sous Linux. La procédure WSL reste à vérifier sur un PC Windows.

## 1. Installer Ubuntu

Si Ubuntu est déjà installé sous WSL, passez à l’étape 2. Sinon, ouvrez **PowerShell en tant qu’administrateur** et exécutez :

```powershell
wsl --install -d Ubuntu
```

Redémarrez le PC. Ouvrez **Ubuntu** depuis le menu Démarrer et créez votre compte Linux.

## 2. Préparer les outils dans Ubuntu

Exécutez toutes les commandes suivantes dans le terminal **Ubuntu**.

```sh
sudo apt update
sudo apt install git build-essential ldc dub curl ca-certificates
```

Si Node 24 et npm ne sont pas déjà installés dans Ubuntu, utilisez [nvm](https://github.com/nvm-sh/nvm). Si nvm est déjà installé, seule la dernière commande est nécessaire.

```sh
git clone --depth 1 --branch v0.41.0 https://github.com/nvm-sh/nvm.git "$HOME/.nvm"
. "$HOME/.nvm/nvm.sh"
nvm install 24
```

## 3. Compiler et visiter

```sh
cd ~
git clone https://github.com/aichetouahmedjiyid/humanity-2046.git
cd humanity-2046
sh build.sh --compiler=ldc2 && ./server
```

Si vous avez déjà les sources, ouvrez leur dossier dans Ubuntu et exécutez uniquement la dernière commande. La première compilation nécessite Internet.

Laissez le terminal ouvert et visitez [le musée](http://localhost:8082/) dans votre navigateur Windows. Pour vérifier le serveur D, ouvrez [les parcours NOVA](http://localhost:8082/api/parcours).

Si le port est occupé, lancez `./server --port 8090` et ouvrez http://localhost:8090/. Arrêtez le serveur avec **Ctrl + C**. Pour relancer la copie clonée, utilisez `cd ~/humanity-2046 && ./server`. Pour recompiler dans un nouveau terminal avec nvm, rechargez `. "$HOME/.nvm/nvm.sh"` puis `nvm use 24`.

[Installer WSL](https://learn.microsoft.com/fr-fr/windows/wsl/install) · [Accès réseau depuis Windows](https://learn.microsoft.com/fr-fr/windows/wsl/networking)
