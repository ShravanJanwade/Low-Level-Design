package dailygrind.till;

/** Ana pays for a latte, then some other code helps itself to her wallet. */
public class Main {
    public static void main(String[] args) {
        Customer ana = new Customer("Ana", new Wallet(500));
        new Till().charge(ana, 450);
        System.out.println("Ana has " + ana.getWallet().getBalanceCents() + " cents left");

        ana.getWallet().setBalanceCents(-1000);
        System.out.println("Ana has " + ana.getWallet().getBalanceCents() + " cents left");
    }
}
