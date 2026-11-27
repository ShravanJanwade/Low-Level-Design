import java.util.List;

public class Main {
    interface PickupQueue {
        List<String> waiting();
    }

    interface TakingsReport {
        long takingsCents();
    }

    /** One store that plays both roles. */
    static final class Store implements PickupQueue, TakingsReport {
        @Override
        public List<String> waiting() {
            return List.of("latte", "mocha");
        }

        @Override
        public long takingsCents() {
            return 1050;
        }
    }

    static String screen(PickupQueue queue) {
        return "waiting: " + queue.waiting().size();
    }

    public static void main(String[] args) {
        Store store = new Store();
        PickupQueue queue = store;
        TakingsReport report = store;

        System.out.println(screen(queue));
        System.out.println(screen(() -> List.of("tea")));
        System.out.println(report.takingsCents());
        System.out.println(queue == report);
    }
}
