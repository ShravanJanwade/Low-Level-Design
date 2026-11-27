package dailygrind.till;

/** Ana pays twice; the second time her wallet says no. */
public class Main {
    public static void main(String[] args) {
        Wallet wallet = new Wallet(500);
        Customer ana = new Customer("Ana", wallet);
        Till till = new Till();

        till.charge(ana, 450);
        System.out.println("Ana has " + wallet.balanceCents() + " cents left");

        try {
            till.charge(ana, 450);
        } catch (IllegalStateException e) {
            System.out.println("declined: " + e.getMessage());
        }
    }
}
