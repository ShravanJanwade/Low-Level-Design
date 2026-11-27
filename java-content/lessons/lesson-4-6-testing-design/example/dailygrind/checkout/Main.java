package dailygrind.checkout;

/** The till uses the real terminal, a rehearsal uses the fake, and Checkout cannot tell. */
public class Main {
    public static void main(String[] args) {
        Checkout till = new Checkout(new CardTerminalGateway());
        System.out.println(till.pay(450));

        FakeGateway fake = new FakeGateway();
        fake.declineNextCharge();
        Checkout rehearsal = new Checkout(fake);
        System.out.println(rehearsal.pay(450));
        System.out.println("charges the fake recorded: " + fake.charges());
    }
}
