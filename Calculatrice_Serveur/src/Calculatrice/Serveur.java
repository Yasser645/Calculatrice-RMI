package Calculatrice;

import java.rmi.Naming;
import java.rmi.registry.LocateRegistry;

public class Serveur {
    public static void main(String[] args) throws Exception{

        LocateRegistry.createRegistry(1099);

        CalculatriceImpl calc = new CalculatriceImpl();
        
        Naming.rebind("rmi://localhost:1099/ref", calc);
        
        System.out.println("Serveur en attente");
    }
}
