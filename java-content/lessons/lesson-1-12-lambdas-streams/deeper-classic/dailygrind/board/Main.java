package dailygrind.board;

import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.List;
import java.util.function.Predicate;
import java.util.stream.Collectors;

/** The same rules as anonymous classes, and collect(Collectors.toList()) instead of toList(). */
public class Main {
    public static void main(String[] args) {
        List<Order> orders = List.of(
                new Order("Ana", "latte", 450, true),
                new Order("Ben", "oat latte", 2_400, false));

        Predicate<Order> unpaid = new Predicate<Order>() {
            @Override
            public boolean test(Order order) {
                return !order.paid();
            }
        };
        List<Order> toChase = orders.stream().filter(unpaid).collect(Collectors.toList());
        System.out.println("Unpaid orders: " + toChase.size());

        List<Order> sorted = new ArrayList<>(orders);
        Collections.sort(sorted, new Comparator<Order>() {
            @Override
            public int compare(Order a, Order b) {
                return Long.compare(b.totalCents(), a.totalCents());
            }
        });
        System.out.println("Biggest order: " + sorted.get(0).customer());
    }
}
