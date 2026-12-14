package Calculatrice;

import java.rmi.Naming;

public class Client{
    public static void main(String[] args) throws Exception{
        
        CalculatriceInf calc = (CalculatriceInf) Naming.lookup("rmi://localhost:1099/ref");
        new InterfaceGraphique(calc);
    }

}
