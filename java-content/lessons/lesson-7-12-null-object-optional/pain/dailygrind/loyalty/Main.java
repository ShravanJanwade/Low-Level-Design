package dailygrind.loyalty;

import java.util.List;
import java.util.Map;

/** Serves a member and a walk-in. Every class that touches a card checks for null first. */
public class Main {
    private static final long LATTE_CENTS = 450;

    public static void main(String[] args) {
        Map<String, Customer> byPhone = Map.of("555-0102", new Customer("Ben", new StampCard(3)));
        Checkout checkout = new Checkout();
        Receipt receipt = new Receipt();

        for (String phone : List.of("555-0102", "555-0199")) {
            Customer customer = byPhone.get(phone);
            if (customer == null) {
                customer = new Customer("Guest", null);
            }
            long total = checkout.totalCents(customer, LATTE_CENTS);
            System.out.println(total + " cents. " + receipt.footer(customer));
        }

        Customer guest = new Customer("Guest", null);
        try {
            System.out.println("order screen: " + guest.card().receiptLine()); // forgot the check
        } catch (NullPointerException e) {
            System.out.println("order screen: crashed with NullPointerException");
        }
    }
}
