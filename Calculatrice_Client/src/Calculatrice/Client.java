package Calculatrice;

import java.rmi.Naming;

public class Client{
    public static void main(String[] args) throws Exception{
        CalculatriceInf calc = (CalculatriceInf) Naming.lookup("rmi://localhost:1099/ref");
        System.out.println(calc.add(5,2));
        System.out.println(calc.sub(5,2));
        System.out.println(calc.mul(5,2));
        System.out.println(calc.div(5,2));
    }

}
