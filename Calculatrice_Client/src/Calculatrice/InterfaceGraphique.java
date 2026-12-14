package Calculatrice;

import javax.swing.*;
import java.awt.*;

public class InterfaceGraphique extends JFrame {

    public CalculatriceInf calc;
    public JLabel resultat;
    public JLabel operation;

    public InterfaceGraphique(CalculatriceInf calc) {

        this.calc = calc;
        setTitle("Calculatrice RMI");
        setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
        setResizable(false);

        JPanel panel = new JPanel();
        panel.setLayout(null);
        panel.setPreferredSize(new Dimension(360, 590));
        panel.setBackground(Color.decode("#0F1827"));

        JLabel titre = new JLabel("Calcilatrice RMI");
        titre.setBounds(20, 20, 300, 50);
        titre.setForeground(Color.WHITE);
        titre.setFont(new Font("Inter",Font.PLAIN,22));

        panel.add(titre);

        JPanel ecran = new JPanel();
        ecran.setLayout(null);
        ecran.setBounds(20, 65, 320, 128);
        ecran.setBackground(Color.decode("#1E2938"));

        operation = new JLabel("", SwingConstants.RIGHT);
        operation.setBounds(20, 12, 280, 30);
        operation.setForeground(Color.decode("#94A3B8"));
        operation.setFont(new Font("Inter", Font.PLAIN, 20));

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

                JButton bouton = new JButton(texte);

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

                bouton.setOpaque(true);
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
                    }

                    if (texte.equals(".")) 
                    {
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

                });

                panel.add(bouton);
            }
        }

        setContentPane(panel);
        pack();
        setLocationRelativeTo(null);
        setVisible(true);


    }

}
