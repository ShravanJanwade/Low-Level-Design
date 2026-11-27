package dailygrind.board;

import java.util.List;
import java.util.Objects;
import java.util.Queue;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentLinkedQueue;

/** Every customer's orders today, in the order the tills rang them up. */
public final class OrderHistory {
    private final ConcurrentHashMap<String, Queue<String>> orders = new ConcurrentHashMap<>();

    /** Adds a drink to the customer's history, starting one on their first order. */
    public void add(String customer, String drink) {
        Objects.requireNonNull(drink, "drink");
        orders.computeIfAbsent(customer, name -> new ConcurrentLinkedQueue<>()).add(drink);
    }

    /** A copy of the customer's orders so far; empty for a customer with none. */
    public List<String> ordersFor(String customer) {
        Queue<String> found = orders.get(Objects.requireNonNull(customer, "customer"));
        return found == null ? List.of() : List.copyOf(found);
    }
}
