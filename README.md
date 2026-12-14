# Calculatrice RMI

Projet TP SID - L3 ISIL.

Ce projet est une calculatrice client-serveur réalisée en Java RMI. Le client permet de saisir les nombres et d'afficher les résultats. Les calculs sont effectués par le serveur.

## Technologies

- Java et RMI
- Swing et AWT pour l'interface graphique
- Figma pour la maquette
- Eclipse et VS Code

## Aperçu de l'application

| Interface | Exemple de calcul | Serveur déconnecté |
| :---: | :---: | :---: |
| <img src="screenshots/interface.png" width="220" alt="Interface"> | <img src="screenshots/calcul.png" width="220" alt="Calcul"> | <img src="screenshots/deconnexion.png" width="220" alt="Déconnexion"> |

La calculatrice permet de faire les quatre opérations (+, -, *, /), de saisir des nombres décimaux et négatifs, d'effacer un chiffre et de réinitialiser l'écran avec AC. Elle affiche aussi l'état de la connexion au serveur.

## Design

[Maquette Figma](https://www.figma.com/design/KNYECHNizT2ZDHtXS3KeDU/Calculatrice-RMI?node-id=0-1)

La maquette a été réalisée sur Figma avant de créer l'interface avec Java Swing.

## Structure du projet

```text
Calculatrice-RMI/
├── Calculatrice_Client/
│   └── src/Calculatrice/
│       ├── CalculatriceInf.java
│       ├── Client.java
│       └── InterfaceGraphique.java
├── Calculatrice_Serveur/
│   └── src/Calculatrice/
│       ├── CalculatriceInf.java
│       ├── CalculatriceImpl.java
│       └── Serveur.java
├── screenshots/
│   ├── interface.png
│   ├── calcul.png
│   └── deconnexion.png
└── README.md
```

## Architecture client-serveur

```mermaid
flowchart LR
    subgraph C[Client]
        U[Utilisateur] --> G[InterfaceGraphique]
        CL[Client.java] -->|Transmet calc| G
        G --> ST[Stub RMI]
    end
    subgraph S[Serveur]
        SV[Serveur.java] --> R[Registry 1099]
        SV --> I[CalculatriceImpl]
    end
    CL -->|lookup| R
    R -->|Stub| CL
    ST -->|Appel distant| I
    I -->|Résultat| ST
```

Le Registry est un annuaire qui permet au client de retrouver l'objet distant. Dans ce projet, le nom de l'objet enregistré est `ref` et le port du Registry est `1099`.

## Étapes de réalisation

### 1. CalculatriceInf.java

L'interface distante définit les méthodes utilisées par le client et le serveur. Elle est présente dans les deux projets.

```java
public interface CalculatriceInf extends Remote {
    public double add(double a, double b) throws RemoteException;
    public double sub(double a, double b) throws RemoteException;
    public double mul(double a, double b) throws RemoteException;
    public double div(double a, double b) throws RemoteException;
}
```

### 2. CalculatriceImpl.java

Cette classe implémente les méthodes de l'interface et hérite de `UnicastRemoteObject`. Les opérations sont effectuées dans cette classe.

Par exemple, pour l'addition :

```java
public double add(double a, double b) throws RemoteException {
    return a + b;
}
```

Pour la division, le serveur vérifie que le deuxième nombre est différent de zéro.

### 3. Serveur.java

Le serveur crée le Registry, instancie l'objet distant et l'enregistre sous le nom `ref`.

```java
LocateRegistry.createRegistry(1099);
CalculatriceImpl calc = new CalculatriceImpl();
Naming.rebind("rmi://localhost:1099/ref", calc);
```

### 4. Client.java

Le client récupère la référence distante (Stub) avec `Naming.lookup()` puis la transmet à l'interface graphique.

```java
CalculatriceInf calc = (CalculatriceInf)
        Naming.lookup("rmi://localhost:1099/ref");
new InterfaceGraphique(calc);
```

### 5. InterfaceGraphique.java

L'interface graphique hérite de `JFrame`. Les boutons sont créés avec un tableau à deux dimensions et deux boucles `for`.

Le `ActionListener` permet de gérer les clics. La variable `premierNombre` conserve le premier nombre et `operateur` conserve l'opération choisie. Quand l'utilisateur clique sur `=`, le client appelle la méthode distante correspondante.

## Exemple de communication RMI

```mermaid
sequenceDiagram
    participant U as Utilisateur
    participant C as Client
    participant R as RMI Registry
    participant S as Serveur

    S->>R: Naming.rebind(ref, calc)
    C->>R: Naming.lookup(ref)
    R-->>C: Stub
    U->>C: 12 + 8 =
    C->>S: calc.add(12, 8)
    S->>S: return a + b
    S-->>C: 20.0
    C-->>U: Affichage de 20
```

Le Registry est utilisé pour récupérer la référence distante. Après cela, les appels des méthodes se font avec le Stub.

## Exécution du projet

Il faut avoir un JDK installé et ouvrir les deux projets Java dans Eclipse ou VS Code.

1. Exécuter `Serveur.java`.
2. Vérifier que le message `Serveur en attente` s'affiche.
3. Laisser le serveur en cours d'exécution.
4. Exécuter `Client.java`.
5. Saisir une opération dans la calculatrice.

Le client et le serveur sont lancés sur la même machine (`localhost`).

## Gestion des erreurs

- En cas de division par zéro, un message d'erreur s'affiche.
- En cas d'échec d'un appel RMI, le voyant devient rouge.
- Le voyant est mis à jour lors des calculs. Il ne vérifie pas la connexion en permanence.

La calculatrice traite une opération à la fois. Ce TP permet de comprendre le fonctionnement de RMI et la communication entre un client et un serveur.
