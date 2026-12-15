# Calculatrice RMI

Projet TP SID — L3 ISIL

[![Learning Lab](https://img.shields.io/badge/Documentation-Learning_Lab-2563EB?style=for-the-badge)](https://yasser645.github.io/Calculatrice-RMI/)
[![Simulation RMI](https://img.shields.io/badge/Simulation-Comprendre_RMI-8B5CF6?style=for-the-badge)](https://yasser645.github.io/Calculatrice-RMI/#rmi)

Ce projet est une calculatrice client-serveur en Java. L'utilisateur saisit une opération dans une interface graphique Swing, mais le calcul est réalisé par un objet distant sur le serveur grâce à RMI (Remote Method Invocation).

L'objectif du TP est de comprendre comment deux programmes Java communiquent, depuis la création de l'interface distante jusqu'à l'affichage du résultat.

## 1. Préparation du projet

Outils utilisés : Java (JDK), Eclipse, VS Code, Figma et Git/GitHub.

Nous avons commencé par créer deux projets Java indépendants, chacun avec le package `Calculatrice`. Le client et le serveur partagent la même interface distante, mais ils n'ont pas les mêmes responsabilités.

```mermaid
flowchart TD
    R[Calculatrice-RMI] --> C[Calculatrice_Client]
    R --> S[Calculatrice_Serveur]
    R --> P[screenshots]
    R --> D[docs]
    R --> M[README.md]
    C --> CI[CalculatriceInf.java]
    C --> CL[Client.java]
    C --> G[InterfaceGraphique.java]
    S --> SI[CalculatriceInf.java]
    S --> IM[CalculatriceImpl.java]
    S --> SV[Serveur.java]
    D --> H[index.html]
```

Les fichiers Java sont dans `src/Calculatrice/` de chaque projet. Les fichiers `.project`, `.classpath` et `.settings` servent à la configuration Eclipse. Le fichier `.gitignore` permet d'exclure les fichiers compilés et temporaires.

[Premier commit : création du projet](https://github.com/Yasser645/Calculatrice-RMI/commit/27989b881a9c5fea63d2d29c9421a0c5c0550d39)

## 2. Principe de Java RMI

RMI permet d'appeler une méthode d'un objet situé dans une autre JVM, éventuellement sur une autre machine. Dans ce TP, les deux JVM utilisent la même machine (`localhost`).

```mermaid
flowchart LR
    subgraph C[Client JVM]
        U[Utilisateur] --> G[Interface Swing]
        G --> ST[Stub RMI]
        CL[Client.java] --> G
    end
    subgraph S[Serveur JVM]
        R[Registry port 1099]
        I[CalculatriceImpl]
    end
    ST -->|Appel distant| I
    I -->|Résultat| ST
    CL -.->|lookup au démarrage| R
```

- **Registry** : annuaire des objets distants.
- **Stub** : référence utilisée par le client pour appeler le service distant.
- **Interface distante** : contrat commun entre le client et le serveur.
- **Implémentation** : classe contenant les véritables opérations.

Le Registry est utilisé pour retrouver le service. Après le `lookup`, les appels se font via le Stub, sans rechercher de nouveau l'objet dans le Registry à chaque calcul.

## 3. Création de l'interface distante

Fichier : [CalculatriceInf.java](Calculatrice_Serveur/src/Calculatrice/CalculatriceInf.java)

```java
public interface CalculatriceInf extends Remote {
    public double add(double a, double b) throws RemoteException;
    public double sub(double a, double b) throws RemoteException;
    public double mul(double a, double b) throws RemoteException;
    public double div(double a, double b) throws RemoteException;
}
```

`extends Remote` indique que cette interface peut définir des méthodes distantes. `RemoteException` permet de signaler les erreurs liées aux appels RMI. Le type `double` permet de travailler avec des nombres décimaux.

La même interface (même nom, package et signatures) existe dans les deux projets. Le client connaît ainsi les méthodes disponibles sans avoir besoin du code de leur implémentation.

[Commit : interface distante](https://github.com/Yasser645/Calculatrice-RMI/commit/0559ec02c56789111ef32942196d675daabd918d)

## 4. Implémentation des opérations sur le serveur

Fichier : [CalculatriceImpl.java](Calculatrice_Serveur/src/Calculatrice/CalculatriceImpl.java)

```java
public class CalculatriceImpl extends UnicastRemoteObject
        implements CalculatriceInf {
    public CalculatriceImpl() throws RemoteException {
        super();
    }

    public double add(double a, double b) throws RemoteException {
        return a+b;
    }
    // Les méthodes sub, mul et div suivent le même principe.
}
```

`implements` oblige la classe à fournir les méthodes du contrat. `UnicastRemoteObject` permet d'exporter l'objet pour qu'il soit accessible à distance. Le constructeur appelle `super()` pour initialiser cet objet distant.

| Méthode | Calcul |
|---|---|
| `add(a,b)` | a + b |
| `sub(a,b)` | a - b |
| `mul(a,b)` | a × b |
| `div(a,b)` | a ÷ b, avec vérification de b |

Dans la version actuelle, une division par zéro lance `new RemoteException("ERREUR")`. Cette décision a un effet sur l'affichage des erreurs, expliqué plus loin.

[Commit : implémentation des opérations](https://github.com/Yasser645/Calculatrice-RMI/commit/eedf9e759e6b49332d20dd95bd31debfe2ffa7b3)

## 5. Démarrage du serveur et enregistrement du service

Fichier : [Serveur.java](Calculatrice_Serveur/src/Calculatrice/Serveur.java)

```java
LocateRegistry.createRegistry(1099);
CalculatriceImpl calc = new CalculatriceImpl();
Naming.rebind("rmi://localhost:1099/ref", calc);
System.out.println("Serveur en attente");
```

| Instruction | Rôle |
|---|---|
| `createRegistry(1099)` | Créer l'annuaire RMI sur le port 1099. |
| `new CalculatriceImpl()` | Créer l'objet distant. |
| `Naming.rebind(...)` | Enregistrer ou remplacer la référence associée à `ref`. |

```mermaid
flowchart LR
    A[Serveur.java] --> B[Créer Registry]
    B --> C[Instancier CalculatriceImpl]
    C --> D[rebind ref]
    D --> E[Serveur en attente]
```

Décomposition de l'adresse :

| Partie | Signification |
|---|---|
| `rmi://` | Protocole utilisé |
| `localhost` | Machine locale |
| `1099` | Port du Registry |
| `ref` | Nom du service enregistré, pas le nom du Registry |

[Commit : serveur RMI](https://github.com/Yasser645/Calculatrice-RMI/commit/2375fb5860f64ba8e14899d5b5aa480a346272c6)

## 6. Création du client

Fichier : [Client.java](Calculatrice_Client/src/Calculatrice/Client.java)

```java
CalculatriceInf calc = (CalculatriceInf)
        Naming.lookup("rmi://localhost:1099/ref");
new InterfaceGraphique(calc);
```

`lookup` récupère la référence distante. Le cast `(CalculatriceInf)` permet de la manipuler avec les méthodes de notre interface. La variable `calc` représente le Stub côté client, pas une nouvelle instance locale de `CalculatriceImpl`.

Nous transmettons cette référence à la fenêtre pour qu'elle puisse appeler les opérations du serveur.

[Commit : création et test du client](https://github.com/Yasser645/Calculatrice-RMI/commit/8efb401da803993dabe06b2d385ab14f59f18354)

## 7. Conception et création de l'interface graphique

[Maquette Figma](https://www.figma.com/design/KNYECHNizT2ZDHtXS3KeDU/Calculatrice-RMI?node-id=0-1)

La maquette a été réalisée avant la création de la fenêtre Swing. Elle contient un écran, une grille de touches et un indicateur de connexion.

<img src="screenshots/interface.png" width="260" alt="Interface finale de la calculatrice">

Fichier : [InterfaceGraphique.java](Calculatrice_Client/src/Calculatrice/InterfaceGraphique.java)

| Composant | Utilisation |
|---|---|
| `JFrame` | Fenêtre principale |
| `JPanel` | Conteneur des composants |
| `JLabel` | Titre, opération, résultat et état du serveur |
| `JButton` | Touches de la calculatrice |
| `setBounds` | Position et dimensions des composants |

La zone de contenu mesure 360 × 590 pixels. Les positions sont définies manuellement avec `setLayout(null)`.

[Commit : fenêtre et écran](https://github.com/Yasser645/Calculatrice-RMI/commit/a0972c82dc20531dc264cbb27dcb2c00b0dc988f)

## 8. Création des boutons et gestion des clics

Pour éviter de répéter le code de chaque bouton, les touches sont stockées dans un tableau à deux dimensions :

```java
String[][] touches = {
    {"AC", "Effacer", "±", "/"},
    {"7", "8", "9", "*"},
    {"4", "5", "6", "-"},
    {"1", "2", "3", "+"},
    {"0", "", ".", "="}
};
```

Deux boucles `for` parcourent les lignes et les colonnes. `touches[i][j]` donne le texte du bouton. La case vide est ignorée avec `continue`, car le bouton 0 occupe deux colonnes.

Les positions sont calculées avec `20 + j * 82` et `209 + i * 66`. Cela permet de construire les 19 boutons avec le même bloc de code.

`bouton.addActionListener(...)` définit ce qui se passe après un clic. Par exemple :

```java
if (texte.matches("[0-9]")) {
    // Gestion de la saisie d'un chiffre.
}
```

L'expression régulière `[0-9]` reconnaît un seul chiffre. Le programme ajoute ce chiffre au texte de l'écran ou remplace le zéro initial.

[Commit : création des boutons](https://github.com/Yasser645/Calculatrice-RMI/commit/a777c11680b8fdde86a90e7788c94f8578718d22)

## 9. Gestion de la saisie et des commandes

| Variable | Rôle |
|---|---|
| `premierNombre` | Mémoriser le premier opérande |
| `operateur` | Mémoriser l'opération sélectionnée |
| `nouveauNombre` | Indiquer que la prochaine saisie doit remplacer le résultat |
| `resultat` | Afficher le nombre saisi ou calculé |
| `operation` | Afficher l'expression et les messages |

Les commandes `AC`, `Effacer`, `±` et `.` sont gérées côté client. La méthode `substring` retire un caractère, `startsWith("-")` vérifie le signe et `contains(".")` évite une deuxième virgule décimale (représentée par un point).

Quand un opérateur est sélectionné, `Double.parseDouble()` transforme le texte de l'écran en nombre. Au clic sur `=`, le client récupère le deuxième nombre et utilise un `switch` pour appeler la méthode distante.

```mermaid
flowchart TD
    A[Saisir un nombre] --> B[Choisir un opérateur]
    B --> C[Mémoriser premierNombre et operateur]
    C --> D[Saisir le deuxième nombre]
    D --> E[Appuyer sur =]
    E --> F{Opérateur}
    F -->|+| G[calc.add]
    F -->|-| H[calc.sub]
    F -->|*| I[calc.mul]
    F -->|/| J[calc.div]
    G --> K[Afficher résultat]
    H --> K
    I --> K
    J --> K
```

[Commit : saisie et commandes](https://github.com/Yasser645/Calculatrice-RMI/commit/a412f682b5b33494364abda9c6e3fc0b6814780c)

## 10. Communication RMI : exemple 12 + 8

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
    C->>S: calc.add(12, 8) via Stub
    S->>S: return a+b
    S-->>C: 20.0
    C-->>U: Affichage de 20
```

L'utilisateur travaille dans le client, mais l'opération `add` est exécutée dans `CalculatriceImpl` sur le serveur. RMI transporte les paramètres et le résultat entre les deux JVM.

<img src="screenshots/calcul.png" width="260" alt="Exemple de calcul dans l'application">

[Commit : intégration RMI](https://github.com/Yasser645/Calculatrice-RMI/commit/d143ede466762c0251815ab69ea1f69021d40558)

## 11. Gestion des erreurs et indicateur de connexion

Un bloc `try/catch` entoure l'appel distant. `majConnexion(true)` passe le voyant au vert lorsque le calcul réussit. Le `catch (RemoteException ex)` affiche `Erreur de connexion`, remet le résultat à zéro et appelle `majConnexion(false)`.

```mermaid
flowchart TD
    A[Appel RMI] --> B{Résultat de l'appel}
    B -->|Succès| C[Afficher le résultat]
    C --> D[Voyant vert]
    B -->|RemoteException| E[Erreur de connexion]
    E --> F[Voyant rouge]
```

<img src="screenshots/deconnexion.png" width="260" alt="Voyant rouge lors d'une erreur de connexion">

**Limite actuelle :** le serveur lance également une `RemoteException` pour une division par zéro. Le client peut donc signaler une erreur de connexion alors que le serveur est disponible. Pour distinguer correctement les deux cas, une amélioration possible serait de lancer une `ArithmeticException` côté serveur, puisque le client prévoit déjà un `catch` pour cette exception.

Le voyant n'est pas un contrôle permanent : il se met à jour à l'occasion des appels RMI. Si le serveur ne démarre pas, le `lookup` initial échoue avant la création de la fenêtre.

[Commit : indicateur de connexion](https://github.com/Yasser645/Calculatrice-RMI/commit/1a8f9b340563217bf4890d76c3d6e5d762540dae)

## 12. Finition du design et formatage

`paintComponent(Graphics g)` a été redéfini pour personnaliser le dessin de l'écran et des boutons. `Graphics2D`, `fillRoundRect()` et l'anticrénelage permettent d'obtenir des coins arrondis.

La méthode `formaterNombre()` retire le suffixe `.0` lorsqu'il est présent. Par exemple, `20.0` devient `20`, mais `2.5` reste `2.5`.

[Commit : finition du design](https://github.com/Yasser645/Calculatrice-RMI/commit/af9b7246b2ece2ba1a2667e0fa62696cb4ec0613)

## 13. Ajout de la saisie au clavier

Pour utiliser le clavier physique, nous avons ajouté les Key Bindings de Swing. Le principe est de réutiliser le même `ActionListener` au lieu de réécrire la logique de chaque bouton.

```java
InputMap clavier = panel.getInputMap(JComponent.WHEN_IN_FOCUSED_WINDOW);
clavier.put(KeyStroke.getKeyStroke(texte.charAt(0)), texte);
```

La deuxième ligne est utilisée pour les chiffres et opérateurs ordinaires. `charAt(0)` récupère le premier caractère du texte du bouton. Par exemple, la chaîne `"7"` devient le caractère `'7'`.

```java
panel.getActionMap().put(texte, new AbstractAction() {
    public void actionPerformed(ActionEvent e) {
        bouton.doClick();
    }
});
```

```mermaid
flowchart TD
    A[Touche physique 7] --> B[InputMap : touche vers nom 7]
    B --> C[ActionMap : nom vers AbstractAction]
    C --> D[bouton.doClick]
    E[Clic souris sur 7] --> F[ActionListener]
    D --> F
    F --> G[Afficher le chiffre]
```

| Touche | Action |
|---|---|
| 0 à 9 | Saisie d'un chiffre |
| +, -, *, / | Choix de l'opération |
| . | Point décimal |
| Entrée ou = | Calcul du résultat |
| Échap | AC |
| Backspace | Effacer |
| B | Changer le signe |

Une lettre non associée, comme A, est ignorée. L'écran est un `JLabel`, pas un champ de texte éditable. `matches("[0-9]")` reconnaît ensuite les boutons numériques dans le listener. La gestion clavier se fait localement ; seul le calcul utilise RMI.

[Commit : saisie au clavier](https://github.com/Yasser645/Calculatrice-RMI/commit/9ec17393dcf49929f6210227072752b073b394a4) · [Documentation officielle Swing Key Bindings](https://docs.oracle.com/javase/tutorial/uiswing/misc/keybinding.html)

## 14. Simulations interactives

Le [cours interactif Calculatrice RMI — Learning Lab](docs/index.html) propose 11 chapitres en français. Explorez les sources Java, suivez les échanges avec le Registry et le serveur, puis testez les boucles, le clavier et la calculatrice avec ou sans connexion. Chaque simulation associe les étapes aux lignes du code Java.

Pour l'utiliser, télécharger ou cloner le dépôt puis ouvrir `docs/index.html` dans un navigateur. Il est aussi possible de publier cette page avec GitHub Pages (branche `main`, dossier `/docs`).

La simulation illustre les concepts en JavaScript ; elle n'exécute pas le véritable serveur Java. GitHub n'autorise pas l'exécution de JavaScript personnalisé directement dans un README.

## 15. Résultat final

| Interface | Exemple de calcul | Erreur de connexion |
| :---: | :---: | :---: |
| <img src="screenshots/interface.png" width="220" alt="Interface"> | <img src="screenshots/calcul.png" width="220" alt="Calcul"> | <img src="screenshots/deconnexion.png" width="220" alt="Déconnexion"> |

### Exécution

1. Installer un JDK et ouvrir les deux projets Java dans Eclipse ou VS Code.
2. Exécuter `Serveur.java` et vérifier le message `Serveur en attente`.
3. Laisser le serveur en cours d'exécution.
4. Exécuter `Client.java`.
5. Utiliser les boutons ou le clavier pour effectuer une opération.

Les deux programmes utilisent `localhost`. Si le port 1099 est occupé, arrêter l'ancien serveur avant de relancer le projet.

### Tests à effectuer

| Test | Résultat attendu |
|---|---|
| 12 + 8 | 20 |
| 7 - 10 | -3 |
| 6 * 4 | 24 |
| 10 / 4 | 2.5 |
| AC | 0 |
| 123 puis Backspace | 12 |
| 25 puis B | -25 |
| Lettre A | Aucun changement |
| Arrêter le serveur puis calculer | Erreur de connexion |
| 5 / 0 | Erreur (actuellement traitée comme RemoteException) |

## 16. Ce que ce TP permet d'apprendre

- Séparer une application en client et serveur.
- Définir un contrat avec une interface Java et l'implémenter.
- Comprendre `Remote`, `RemoteException`, `UnicastRemoteObject`, le Registry, le Stub, `rebind` et `lookup`.
- Construire une interface Swing avec des composants, des boucles et des événements.
- Gérer les états d'une opération, les conversions de types et les exceptions.
- Utiliser les Key Bindings et réutiliser un listener existant.
- Passer d'une maquette Figma à une interface Java.
- Organiser les fichiers et conserver les étapes du développement avec Git.

Le projet traite une opération à la fois. Les améliorations possibles sont notamment une meilleure distinction des erreurs, la reconnexion automatique et les opérations enchaînées.

[Historique complet des commits](https://github.com/Yasser645/Calculatrice-RMI/commits/main/)
