import java.util.ArrayDeque;
import java.util.Deque;

public class Main {
    /** Pending orders. nextOrder() reads like a query, but it also removes the order. */
    static final class Orders {
        private final Deque<String> pending = new ArrayDeque<>();

        void add(String order) {
            pending.addLast(order);
        }

        String nextOrder() {
            return pending.pollFirst();
        }

        String peekNext() {
            return pending.peekFirst();
        }

        int size() {
            return pending.size();
        }
    }

    public static void main(String[] args) {
        Orders orders = new Orders();
        orders.add("latte");
        orders.add("mocha");
        orders.add("tea");
        System.out.println(orders.peekNext() + " " + orders.peekNext());
        System.out.println(orders.nextOrder() + " " + orders.nextOrder());
        System.out.println(orders.size() + " " + orders.peekNext());
    }
}
