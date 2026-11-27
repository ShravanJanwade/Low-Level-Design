import java.util.ArrayList;
import java.util.List;

public class Main {
    static class Order {
        private final List<Long> lineCents = new ArrayList<>();
        private long totalCents;

        void add(long cents) {
            lineCents.add(cents);
            totalCents += cents;
        }

        List<Long> getLines() {
            return lineCents;
        }

        long totalCents() {
            return totalCents;
        }
    }

    public static void main(String[] args) {
        Order order = new Order();
        order.add(380);
        order.getLines().add(420L); // another class adds a line directly
        System.out.println(order.getLines().size());
        System.out.println(order.totalCents());
    }
}
