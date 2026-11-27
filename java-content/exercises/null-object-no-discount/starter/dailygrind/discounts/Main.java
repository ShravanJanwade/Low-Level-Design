package dailygrind.discounts;

import java.util.List;

/** Places one order with a known promo code and one with a code the café does not accept. */
public class Main {
    private static final long SUBTOTAL_CENTS = 500;

    public static void main(String[] args) {
        PromoCodes codes = new PromoCodes(List.of(new PercentOff("STUDENT", 10)));
        OrderDesk desk = new OrderDesk(codes);
        Checkout checkout = new Checkout();
        Receipt receipt = new Receipt();

        for (String code : List.of("STUDENT", "FREEBIE")) {
            Order order = desk.place(SUBTOTAL_CENTS, code);
            long total = checkout.totalCents(order);
            System.out.println(code + ": " + total + " cents, " + receipt.discountLine(order));
        }
    }
}
