import static java.util.stream.Collectors.joining;

import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.function.Function;
import java.util.function.Predicate;

/** Lambdas, method references, streams and Optional over one morning's orders. */
public class Main {
    private static final long BIG_ORDER_CENTS = 1_000;
    private static final long LOYALTY_OFF_CENTS = 50;

    /** One order. */
    record Order(String customer, String drink, long cents) {}

    /** A price rule. It has one abstract method, so a lambda can implement it. */
    @FunctionalInterface
    interface PriceRule {
        long apply(long cents);
    }

    static Optional<Order> find(Map<String, Order> byCustomer, String customer) {
        return Optional.ofNullable(byCustomer.get(customer));
    }

    public static void main(String[] args) {
        List<Order> orders = List.of(
                new Order("Maya", "latte", 450),
                new Order("Ravi", "beans", 2_400),
                new Order("Ana", "mocha", 520),
                new Order("Maya", "scone", 325));
        Predicate<Order> big = order -> order.cents() >= BIG_ORDER_CENTS;
        Function<Order, String> receipt = order -> order.customer() + " paid " + order.cents();
        PriceRule loyalty = cents -> Math.max(0, cents - LOYALTY_OFF_CENTS);
        Comparator<Order> biggestFirst =
                Comparator.comparingLong(Order::cents).reversed().thenComparing(Order::customer);

        long bigOrders = orders.stream().filter(big).count();
        long takings = orders.stream().mapToLong(Order::cents).sum();
        List<String> names = orders.stream().map(Order::customer).sorted().toList();
        String everyone = names.stream().distinct().collect(joining(", "));
        boolean anyFree = orders.stream().anyMatch(order -> order.cents() == 0);
        List<String> ranked = orders.stream().sorted(biggestFirst).map(receipt).toList();

        names.forEach(System.out::println);
        System.out.println(bigOrders + " big order; takings " + takings + " cents");
        System.out.println("customers: " + everyone + "; any free: " + anyFree);
        System.out.println("biggest first: " + ranked);
        System.out.println("latte with loyalty: " + loyalty.apply(450) + " cents");

        Map<String, Order> byCustomer = Map.of("Ana", orders.get(2), "Ravi", orders.get(1));
        Order ana = find(byCustomer, "Ana").orElseThrow();
        String zoe = find(byCustomer, "Zoe").map(Order::drink).orElse("no order");
        System.out.println("Ana: " + ana.drink() + "; Zoe: " + zoe);
    }
}
