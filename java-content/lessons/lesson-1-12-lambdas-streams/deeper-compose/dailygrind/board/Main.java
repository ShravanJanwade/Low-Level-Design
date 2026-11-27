package dailygrind.board;

import java.util.Comparator;
import java.util.List;
import java.util.function.Function;
import java.util.function.Predicate;

/** Small rules combined into bigger ones with and, negate, thenComparing and andThen. */
public class Main {
    public static void main(String[] args) {
        List<Order> orders = List.of(
                new Order("Ben", "oat latte", 2_400, false),
                new Order("Chloe", "mocha", 520, false),
                new Order("Ana", "oat latte", 450, true));

        Predicate<Order> paid = Order::paid;
        Predicate<Order> oatMilk = order -> order.drink().startsWith("oat");
        long unpaidOat = orders.stream().filter(oatMilk.and(paid.negate())).count();
        System.out.println("Unpaid oat-milk orders: " + unpaidOat);

        Comparator<Order> byDrinkThenTotal =
                Comparator.comparing(Order::drink).thenComparingLong(Order::totalCents);
        List<String> queue = orders.stream().sorted(byDrinkThenTotal).map(Order::customer).toList();
        System.out.println("By drink, then total: " + queue);

        Function<Order, String> name = Order::customer;
        Function<Order, String> shout = name.andThen(String::toUpperCase);
        System.out.println("Called out: " + shout.apply(orders.get(0)));
    }
}
