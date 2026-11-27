package dailygrind.receipts;

import java.util.List;

/** Finishes the same 450-cent order at the counter and in the app. */
public class Main {
    private static final long LATTE_CENTS = 450;

    public static void main(String[] args) {
        List<Checkout> checkouts = List.of(new CounterCheckout(), new AppCheckout("ana@example.com"));
        for (Checkout checkout : checkouts) {
            System.out.println(checkout.finish(LATTE_CENTS));
        }
    }
}
