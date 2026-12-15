# Calculatrice RMI

Projet TP SID — L3 ISIL

Calculatrice client-serveur en Java : l'utilisateur saisit une opération dans une interface Swing et le serveur effectue le calcul grâce à RMI (Remote Method Invocation).

### Documentation interactive

- [Accéder au Learning Lab](https://yasser645.github.io/Calculatrice-RMI/) — cours et simulations du projet.
- [Lancer la simulation RMI](https://yasser645.github.io/Calculatrice-RMI/#rmi) — communication entre le client et le serveur.

Ces simulations pédagogiques fonctionnent dans le navigateur, sans exécuter le serveur Java.

## 1. Création du projet

**Outils :** Java, Swing, AWT, Eclipse, VS Code, Figma et Git/GitHub.

Le projet est divisé en deux applications Java indépendantes, avec le même package `Calculatrice`.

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
├── docs/                  # Learning Lab
└── README.md
```

## 2. Interface distante

[`CalculatriceInf.java`](Calculatrice_Serveur/src/Calculatrice/CalculatriceInf.java) définit les méthodes accessibles à distance. La même interface est présente dans les deux projets.

```java
public interface CalculatriceInf extends Remote {
    public double add(double a, double b) throws RemoteException;
    public double sub(double a, double b) throws RemoteException;
    public double mul(double a, double b) throws RemoteException;
    public double div(double a, double b) throws RemoteException;
}
```

- `Remote` : indique que l'interface est distante.
- `RemoteException` : exception liée aux appels RMI.
- `double` : permet de manipuler des nombres décimaux.

## 3. Implémentation des opérations

[`CalculatriceImpl.java`](Calculatrice_Serveur/src/Calculatrice/CalculatriceImpl.java) implémente l'interface distante et hérite de `UnicastRemoteObject` pour rendre l'objet accessible à distance.

```java
public double add(double a, double b) throws RemoteException {
    return a+b;
}
```

Les méthodes `sub`, `mul` et `div` suivent le même principe. La division vérifie également que le deuxième nombre est différent de zéro.

## 4. Serveur et client RMI

### Serveur

[`Serveur.java`](Calculatrice_Serveur/src/Calculatrice/Serveur.java) crée le Registry et enregistre l'objet distant.

```java
LocateRegistry.createRegistry(1099);
CalculatriceImpl calc = new CalculatriceImpl();
Naming.rebind("rmi://localhost:1099/ref", calc);
```

### Client

[`Client.java`](Calculatrice_Client/src/Calculatrice/Client.java) récupère le Stub et le transmet à l'interface graphique.

```java
CalculatriceInf calc = (CalculatriceInf)
        Naming.lookup("rmi://localhost:1099/ref");
new InterfaceGraphique(calc);
```

| Élément | Rôle |
|---|---|
| Registry | Annuaire des objets distants |
| `rebind()` | Enregistrer la référence distante |
| `lookup()` | Rechercher le service et récupérer sa référence |
| Stub | Objet local utilisé pour appeler les méthodes distantes |
| `localhost:1099/ref` | Machine locale, port du Registry et nom du service |

```mermaid
flowchart TD
    R[Registry · 1099 · ref]
    C[Client · Stub] -.->|lookup| R
    S[Serveur · CalculatriceImpl] -.->|rebind| R
    C -->|Appel distant| S
    S -->|Résultat| C
    classDef registry fill:#ede9fe,stroke:#8b5cf6,color:#4c1d95
    classDef client fill:#dbeafe,stroke:#3b82f6,color:#1e3a8a
    classDef server fill:#dcfce7,stroke:#22c55e,color:#14532d
    class R registry
    class C client
    class S server
```

Le Registry intervient au démarrage. Après le `lookup`, les calculs passent par le Stub et non par le Registry.

## 5. Création de l'interface graphique

La conception commence par une [maquette Figma](https://www.figma.com/design/KNYECHNizT2ZDHtXS3KeDU/Calculatrice-RMI?node-id=0-1), puis sa réalisation dans [`InterfaceGraphique.java`](Calculatrice_Client/src/Calculatrice/InterfaceGraphique.java).

| Composant | Utilisation |
|---|---|
| `JFrame` | Fenêtre principale |
| `JPanel` | Conteneur des composants |
| `JLabel` | Affichage de l'opération, du résultat et de l'état du serveur |
| `JButton` | Touches de la calculatrice |

Les 19 boutons sont créés à partir d'un tableau à deux dimensions et de deux boucles `for`.

```java
String[][] touches = {
    {"AC", "Effacer", "±", "/"},
    {"7", "8", "9", "*"},
    {"4", "5", "6", "-"},
    {"1", "2", "3", "+"},
    {"0", "", ".", "="}
};
```

Chaque bouton possède un `ActionListener`. La condition `texte.matches("[0-9]")` reconnaît les chiffres. Les commandes AC, Effacer, ± et le point décimal sont traitées côté client.

## 6. Exécution d'un calcul

`premierNombre` conserve le premier nombre, `operateur` conserve l'opération et `nouveauNombre` indique si la prochaine saisie doit remplacer le résultat.

Au clic sur `=`, un `switch` sélectionne la méthode distante à appeler. Exemple pour `12 + 8` :

```mermaid
sequenceDiagram
    participant U as Utilisateur
    participant C as Client
    participant R as Registry
    participant S as Serveur
    S->>R: rebind ref
    C->>R: lookup ref
    R-->>C: Stub
    U->>C: 12 + 8 =
    C->>S: calc.add(12, 8)
    S->>S: return a+b
    S-->>C: 20.0
    C-->>U: Affichage de 20
```

La méthode `formaterNombre()` supprime le suffixe `.0` lorsqu'il est présent.

## Test sur deux ordinateurs

Il est possible de tester l'application sur deux ordinateurs
connectés au même réseau local.

### PC 1 — Serveur

- Récupérer l'adresse IP du PC.
- Lancer `Serveur.java`.

### PC 2 — Client

Dans `Client.java`, remplacer `localhost` par l'adresse IP
du serveur.

```java
CalculatriceInf calc = (CalculatriceInf)
    Naming.lookup("rmi://192.168.1.10:1099/ref");
```

Lancer ensuite `Client.java`.

Les opérations sont envoyées au serveur, qui effectue
les calculs et renvoie les résultats au client.

## 7. Gestion des erreurs et de la connexion

Le bloc `try/catch` permet de gérer les erreurs lors des appels distants.

- Voyant vert : appel RMI réussi.
- Voyant rouge : `RemoteException` lors du calcul.

Le voyant est mis à jour lors des appels, et non en permanence. Dans la version actuelle, la division par zéro lance également une `RemoteException`, ce qui peut afficher une erreur de connexion même si le serveur fonctionne. Une amélioration serait de distinguer ces deux erreurs avec `ArithmeticException`.

## 8. Ajout de la saisie au clavier

Les Key Bindings de Swing permettent de réutiliser la logique des boutons sans la réécrire.

```java
InputMap clavier = panel.getInputMap(JComponent.WHEN_IN_FOCUSED_WINDOW);
clavier.put(KeyStroke.getKeyStroke(texte.charAt(0)), texte);
```

Cette association concerne les chiffres, les opérateurs ordinaires et le point. `charAt(0)` récupère le premier caractère du texte du bouton. Les touches spéciales sont associées séparément.

```mermaid
flowchart LR
    K[Touche 7] --> I[InputMap]
    I --> A[ActionMap]
    A --> D[bouton.doClick]
    D --> L[ActionListener]
    M[Clic souris] --> L
    L --> E[Affichage]
```

| Clavier | Action |
|---|---|
| `0` à `9`, `.` | Saisie d'un nombre |
| `+`, `-`, `*`, `/` | Choix de l'opération |
| Entrée ou `=` | Calculer |
| Échap | AC |
| Backspace | Effacer |
| B | Changer le signe |

Les lettres non associées sont ignorées. Seules les opérations de calcul nécessitent un appel RMI.

## 9. Résultat final

| Interface | Exemple de calcul | Erreur de connexion |
| :---: | :---: | :---: |
| <img src="screenshots/interface.png" width="220" alt="Interface"> | <img src="screenshots/calcul.png" width="220" alt="Calcul"> | <img src="screenshots/deconnexion.png" width="220" alt="Déconnexion"> |

### Comment lancer le projet ?

1. Installer un JDK et ouvrir les deux projets Java dans Eclipse ou VS Code.
2. Exécuter `Serveur.java` et laisser le serveur actif.
3. Exécuter `Client.java`.
4. Saisir une opération avec la souris ou le clavier.

Le client et le serveur utilisent `localhost`. Le port 1099 doit être disponible.

## 10. Ce que ce TP permet d'apprendre

- Comprendre l'architecture client-serveur, les interfaces distantes, le Registry et le Stub.
- Construire une interface Swing à l'aide de tableaux, de boucles et d'événements.
- Gérer les saisies, les exceptions et les appels de méthodes distantes.
- Passer d'une maquette Figma à une interface Java et suivre les étapes du développement avec Git.

[Historique des commits](https://github.com/Yasser645/Calculatrice-RMI/commits/main/) · [Documentation Swing Key Bindings](https://docs.oracle.com/javase/tutorial/uiswing/misc/keybinding.html)
