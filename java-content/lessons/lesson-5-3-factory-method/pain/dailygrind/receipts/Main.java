package dailygrind.receipts;

/** Finishes the same 450-cent order at the counter and in the app. */
public class Main {
    public static void main(String[] args) {
        Checkout checkout = new Checkout();
        System.out.println(checkout.finish(450, "COUNTER", null));
        System.out.println(checkout.finish(450, "APP", "ana@example.com"));
    }
}
