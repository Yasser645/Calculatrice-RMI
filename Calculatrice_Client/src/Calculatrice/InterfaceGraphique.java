package Calculatrice;

import javax.swing.*;
import java.awt.*;
import java.awt.event.*;

public class InterfaceGraphique extends JFrame {

    public CalculatriceInf calc;
    public JLabel resultat;
    public JLabel operation;

    // etat de l'operation
    public double premierNombre = 0;
    public String operateur = "";
    public boolean nouveauNombre = false;

    // etat de serveur 
    public JLabel voyant;
    public JLabel etatServeur;

    public InterfaceGraphique(CalculatriceInf calc) {

        this.calc = calc;
        setTitle("Calculatrice RMI");
        setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
        setResizable(false);

        JPanel panel = new JPanel();
        panel.setLayout(null);
        panel.setPreferredSize(new Dimension(360, 590));
        panel.setBackground(Color.decode("#0F1827"));

        JLabel titre = new JLabel("Calculatrice RMI");
        titre.setBounds(20, 20, 300, 50);
        titre.setForeground(Color.WHITE);
        titre.setFont(new Font("Inter",Font.PLAIN,22));

        panel.add(titre);

        JPanel ecran = new JPanel()
        {
            @Override
            protected void paintComponent(Graphics g)
            {
                super.paintComponent(g);

                Graphics2D g2 = (Graphics2D) g.create();
                g2.setRenderingHint(RenderingHints.KEY_ANTIALIASING, RenderingHints.VALUE_ANTIALIAS_ON);
                g2.setColor(getBackground());
                g2.fillRoundRect(0, 0, getWidth(), getHeight(), 28, 28);
                g2.dispose();
            }
        };
        ecran.setOpaque(false);
        ecran.setLayout(null);
        ecran.setBounds(20, 65, 320, 128);
        ecran.setBackground(Color.decode("#1E2938"));

        //Affichage de l'operation
        operation = new JLabel("", SwingConstants.RIGHT);
        operation.setBounds(20, 12, 280, 30);
        operation.setForeground(Color.decode("#94A3B8"));
        operation.setFont(new Font("Inter", Font.PLAIN, 20));

        //Affichage du resultat
        resultat = new JLabel("0", SwingConstants.RIGHT);
        resultat.setBounds(20, 45, 280, 65);
        resultat.setForeground(Color.WHITE);
        resultat.setFont(new Font("Inter", Font.PLAIN, 48));

        ecran.add(operation);
        ecran.add(resultat);

        panel.add(ecran);

        
        String[][] touches = 
        {
            {"AC", "Effacer", "±", "/"},
            {"7", "8", "9", "*"},
            {"4", "5", "6", "-"},
            {"1", "2", "3", "+"},
            {"0", "", ".", "="}
        };

        for (int i = 0; i < 5; i++) 
        {
            for (int j = 0; j < 4; j++) 
            {

                String texte = touches[i][j];

                if (texte.equals("")) 
                {
                    continue;
                }

                JButton bouton = new JButton(texte)
                {
                    @Override
                    protected void paintComponent(Graphics g)
                    {
                        Graphics2D g2 = (Graphics2D) g.create();
                        g2.setRenderingHint(RenderingHints.KEY_ANTIALIASING, RenderingHints.VALUE_ANTIALIAS_ON);
                        g2.setColor(getBackground());
                        g2.fillRoundRect(0, 0, getWidth(), getHeight(), 24, 24);
                        g2.dispose();

                        super.paintComponent(g);
                    }
                };

                int x = 20 + j * 82;
                int y = 209 + i * 66;
                int largeur = 74;

                if (texte.equals("0")) 
                {
                    largeur = 156;
                }

                bouton.setBounds(x, y, largeur, 56);
                bouton.setForeground(Color.WHITE);
                bouton.setBackground(Color.decode("#1E2938"));
                bouton.setFont(new Font("Inter", Font.PLAIN, 25));

                bouton.setContentAreaFilled(false);
                bouton.setOpaque(false);
                bouton.setBorderPainted(false);
                bouton.setMargin(new Insets(0, 0, 0, 0));
                bouton.setBorder(BorderFactory.createEmptyBorder());
                bouton.setFocusPainted(false);

                if (texte.equals("Effacer")) 
                {
                    bouton.setFont(new Font("Inter", Font.PLAIN, 14));
                }

                if (texte.equals("+") || texte.equals("-") ||
                    texte.equals("*") || texte.equals("/")) 
                {

                    bouton.setBackground(Color.decode("#465569"));
                }

                if (texte.equals("=")) 
                {
                    bouton.setBackground(Color.decode("#2463EB"));
                }

                // ActionListener pour les boutons
                bouton.addActionListener(e -> {

                    if (texte.matches("[0-9]")) 
                    {

                        if (nouveauNombre) 
                        {
                            resultat.setText("0");
                            operation.setText("");
                            nouveauNombre = false;
                        }

                        if (resultat.getText().equals("0")) 
                        {
                            resultat.setText(texte);
                        } 
                        else 
                        {
                            resultat.setText(resultat.getText() + texte);
                        }
                    }

                    if (texte.equals("AC")) 
                    {
                        resultat.setText("0");
                        operation.setText("");
                        premierNombre = 0;
                        operateur = "";
                        nouveauNombre = false;
                    }

                    if (texte.equals(".")) 
                    {

                        if (nouveauNombre) 
                        {
                            resultat.setText("0");
                            operation.setText("");
                            nouveauNombre = false;
                        }

                        if (!resultat.getText().contains(".")) 
                        {
                            resultat.setText(resultat.getText() + ".");
                        }
                    }
                    if (texte.equals("Effacer")) {

                        String nombre = resultat.getText();

                        if (nombre.length() > 1 && !nombre.equals("-0")) 
                        {
                            nombre = nombre.substring(0, nombre.length() - 1);

                            if (nombre.equals("-")) 
                            {
                                nombre = "0";
                            }

                            resultat.setText(nombre);
                        } 
                        else 
                        {
                            resultat.setText("0");
                        }
                    }
                    // Pour le botton +/-
                    if (texte.equals("±")) 
                    {

                        String nombre = resultat.getText();

                        if (nombre.startsWith("-")) {
                            resultat.setText(nombre.substring(1));
                        } 
                        else if (!nombre.equals("0")) 
                        {
                            resultat.setText("-" + nombre);
                        }
                    }
                    
                    if (texte.equals("+") || texte.equals("-") ||
                        texte.equals("*") || texte.equals("/")) 
                    {

                        if (operateur.equals("")) 
                            {

                            premierNombre = Double.parseDouble(resultat.getText());
                            operateur = texte;

                            operation.setText(resultat.getText() + " " + operateur);
                            resultat.setText("0");
                            nouveauNombre = false;
                        }
                    }

                    if (texte.equals("=") && !operateur.equals("")) 
                    {

                        double deuxiemeNombre = Double.parseDouble(resultat.getText());

                        double res = 0;

                        try {

                            switch (operateur) 
                            {

                                case "+":
                                    res = calc.add(premierNombre, deuxiemeNombre);
                                    break;

                                case "-":
                                    res = calc.sub(premierNombre, deuxiemeNombre);
                                    break;

                                case "*":
                                    res = calc.mul(premierNombre, deuxiemeNombre);
                                    break;

                                case "/":
                                    res = calc.div(premierNombre, deuxiemeNombre);
                                    break;
                            }

                            operation.setText(formaterNombre(premierNombre) + " " + operateur + " " + formaterNombre(deuxiemeNombre) + " =");

                            resultat.setText(formaterNombre(res));

                            majConnexion(true);

                        } catch (ArithmeticException ex) {

                            operation.setText("Division par zero");
                            resultat.setText("0");

                        } catch (java.rmi.RemoteException ex) {

                            operation.setText("Erreur de connexion");
                            resultat.setText("0");
                            majConnexion(false);
                        }

                        operateur = "";
                        nouveauNombre = true;
                    }

                });

                // au clavier
                InputMap clavier = panel.getInputMap(JComponent.WHEN_IN_FOCUSED_WINDOW);
                if(texte.equals("AC"))
                {
                    clavier.put(KeyStroke.getKeyStroke("ESCAPE"), texte);
                }
                
                else if (texte.equals("Effacer"))
                {
                    clavier.put(KeyStroke.getKeyStroke("BACK_SPACE"), texte);
                }
                else if (texte.equals("±"))
                {
                    clavier.put(KeyStroke.getKeyStroke("B"), texte);
                }
                else if (texte.equals("="))
                {
                    clavier.put(KeyStroke.getKeyStroke("ENTER"), texte);
                    clavier.put(KeyStroke.getKeyStroke('='), texte);
                }
                else
                {
                    clavier.put(KeyStroke.getKeyStroke(texte.charAt(0)), texte);
                }

                panel.getActionMap().put(texte, new AbstractAction()
                {
                    public void actionPerformed(ActionEvent e)
                    {
                        bouton.doClick();
                    }
                });

                panel.add(bouton);
            }
        }

        voyant = new JLabel("●");
        voyant.setBounds(20, 545, 20, 24);
        voyant.setForeground(Color.decode("#22C55E"));
        voyant.setFont(new Font("Inter", Font.PLAIN, 20));

        etatServeur = new JLabel("Serveur connecté");
        etatServeur.setBounds(42, 545, 280, 24);
        etatServeur.setForeground(Color.decode("#94A3B8"));
        etatServeur.setFont(new Font("Inter", Font.PLAIN, 16));

        panel.add(voyant);
        panel.add(etatServeur);

        setContentPane(panel);
        pack();
        setLocationRelativeTo(null);
        setVisible(true);


    }

    // mehtode l'etat du serveur
    public void majConnexion(boolean connecte) {

        if (connecte) 
        {
            voyant.setForeground(Color.decode("#22C55E"));
            etatServeur.setText("Serveur connecté");
        } 
        else 
        {
            voyant.setForeground(Color.decode("#EF4444"));
            etatServeur.setText("Serveur déconnecté");
        }
    }

    // format number suppremer .0
    public String formaterNombre(double nombre) 
    {

        String texte = String.valueOf(nombre);

        if (texte.endsWith(".0")) {
            texte = texte.substring(0, texte.length() - 2);
        }

        return texte;
    }

}
