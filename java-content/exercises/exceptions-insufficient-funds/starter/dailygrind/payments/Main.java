package dailygrind.payments;

/** Two customers pay with prepaid cards; the second card is short. */
public class Main {
    public static void main(String[] args) {
        CheckoutService checkout = new CheckoutService();
        Till till = new Till(checkout);
        PrepaidCard ana = new PrepaidCard("P-01", 1_000);
        PrepaidCard ben = new PrepaidCard("P-02", 300);

        System.out.println(till.pay(ana, "latte", 450));
        System.out.println(till.pay(ben, "latte", 450));
        System.out.println("Balance on P-02: " + ben.balanceCents());
        System.out.println("Sales recorded: " + checkout.salesCount());
    }
}
