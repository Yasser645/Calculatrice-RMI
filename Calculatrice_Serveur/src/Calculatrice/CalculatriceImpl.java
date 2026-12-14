package Calculatrice;

import java.rmi.server.UnicastRemoteObject;
import java.rmi.RemoteException;

public class CalculatriceImpl extends UnicastRemoteObject implements CalculatriceInf{
    
    public CalculatriceImpl() throws RemoteException {
        super();
    }
    public double add(double a, double b) throws RemoteException {
        return a+b;
    }
    public double sub(double a, double b) throws RemoteException {
        return a-b;
    }
    public double mul(double a, double b) throws RemoteException {
        return a*b;
    }
    public double div(double a, double b) throws RemoteException {
        if(b == 0){
            throw new RemoteException("ERREUR");
        }
        else{
            return a/b;
        }
    }
}
