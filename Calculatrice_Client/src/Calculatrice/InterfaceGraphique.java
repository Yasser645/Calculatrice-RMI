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

        setContentPane(panel);
        pack();
        setLocationRelativeTo(null);
        setVisible(true);


    }

}
