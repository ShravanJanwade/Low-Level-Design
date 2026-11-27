package dailygrind.accounts;

/** Acme Studio orders catering on account, tries to go over its limit, pays up and closes. */
public class Main {
    public static void main(String[] args) {
        Account acme = new Account("Acme Studio", 20_000);
        acme.charge(12_000);
        System.out.println("owed " + acme.owedCents() + ", credit left " + acme.availableCents());
        try {
            acme.charge(9_000);
        } catch (IllegalArgumentException e) {
            System.out.println("refused: " + e.getMessage());
        }
        acme.pay(12_000);
        acme.close();
        System.out.println("closed: " + acme.isClosed() + ", owed " + acme.owedCents());
    }
}
