package dailygrind.discounts;

import java.util.List;

/** The composition root: the one place that decides which discounts the checkout uses. */
public class Main {
    public static void main(String[] args) {
        Order order =
                new Order(
                        List.of(
                                new OrderLine("latte", Category.DRINK, 450, 2),
                                new OrderLine("croissant", Category.PASTRY, 325, 1)));
        Checkout checkout =
                new Checkout(List.of(new StaffDiscount(), new HappyHourDiscount(), new MealDealDiscount()));

        checkout.discountLines(order).forEach(System.out::println);
        System.out.println("total: " + checkout.totalCents(order));
    }
}
