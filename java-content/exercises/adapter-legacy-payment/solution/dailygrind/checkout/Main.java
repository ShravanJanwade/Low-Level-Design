package dailygrind.checkout;

/** Takes two payments at the checkout through the old gateway. */
public class Main {
    public static void main(String[] args) {
        LegacyPaymentGateway gateway = new LegacyPaymentGateway();
        Checkout checkout = new Checkout(new LegacyGatewayAdapter(gateway));

        System.out.println(checkout.pay("tok_visa", 450));
        System.out.println(checkout.pay("tok_declined", 325));
        System.out.println("The gateway saw: " + gateway.journal());
    }
}
