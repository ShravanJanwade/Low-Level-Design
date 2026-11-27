package dailygrind.loyalty;

import java.util.List;
import java.util.Map;

/** Serves two members and a walk-in with the same code and no null checks. */
public class Main {
    private static final long LATTE_CENTS = 450;

    public static void main(String[] args) {
        Customers customers =
                new Customers(
                        Map.of(
                                "555-0101", new Customer("Ana", new StampCard(9)),
                                "555-0102", new Customer("Ben", new StampCard(3))));
        Checkout checkout = new Checkout();
        Receipt receipt = new Receipt();

        for (String phone : List.of("555-0101", "555-0102", "555-0199")) {
            Customer customer = customers.findByPhone(phone).orElseGet(Customer::walkIn);
            long total = checkout.totalCents(customer, LATTE_CENTS);
            String footer = receipt.footer(customer);
            System.out.println(customer.name() + " pays " + total + " cents. " + footer);
        }
    }
}
