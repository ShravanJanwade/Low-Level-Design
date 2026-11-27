package dailygrind.payments;

/** A morning at the High Street café: two sales and one refund, all on the Acme reader. */
public class Main {
    public static void main(String[] args) {
        AcmeTerminal terminal = new AcmeTerminal();
        Till till = new Till(terminal);

        till.checkout(450);
        till.checkout(500);
        new RefundDesk().refund(terminal, "ACME-1", 450);

        System.out.println("Approvals: " + till.approvals());
        System.out.println("Acme log: " + terminal.log());
    }
}
