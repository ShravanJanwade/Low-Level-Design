package dailygrind.intake;

import java.util.List;
import java.util.Optional;
import java.util.function.Function;

/** The app's two checks as lambdas in a list instead of linked handler classes. */
public class Main {
    private static final int MAX_ITEMS = 6;

    public static void main(String[] args) {
        Function<Order, Optional<String>> size = order -> order.items().size() > MAX_ITEMS
                ? Optional.of("#" + order.number() + " rejected: more than " + MAX_ITEMS + " items")
                : Optional.empty();
        Function<Order, Optional<String>> stock = order -> order.items().contains("croissant")
                ? Optional.of("#" + order.number() + " rejected: croissant is sold out")
                : Optional.empty();
        List<Function<Order, Optional<String>>> mobile = List.of(size, stock);

        System.out.println(Rules.check(new Order(12, List.of("latte", "muffin")), mobile));
        System.out.println(Rules.check(new Order(13, List.of("latte", "croissant")), mobile));
    }
}
