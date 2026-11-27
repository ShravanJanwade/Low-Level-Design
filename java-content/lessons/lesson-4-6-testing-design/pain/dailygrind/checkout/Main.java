package dailygrind.checkout;

/** Two payments at the till. Any test of Checkout has to run exactly this, terminal and all. */
public class Main {
    public static void main(String[] args) {
        Checkout checkout = new Checkout();
        System.out.println(checkout.pay(450));
        System.out.println(checkout.pay(60_000));
    }
}
