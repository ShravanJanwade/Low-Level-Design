import java.util.ArrayList;
import java.util.List;
import java.util.function.Consumer;

public class Main {
    record Joined(String name) {}

    static class Bus {
        private final List<Consumer<Joined>> handlers = new ArrayList<>();

        void subscribe(Consumer<Joined> handler) {
            handlers.add(handler);
        }

        void publish(Joined event) {
            for (Consumer<Joined> handler : handlers) {
                try {
                    handler.accept(event);
                } catch (RuntimeException e) {
                    System.out.println("failed: " + e.getMessage());
                }
            }
        }
    }

    public static void main(String[] args) {
        Bus bus = new Bus();
        bus.subscribe(e -> System.out.println("mail " + e.name()));
        bus.subscribe(e -> {
            throw new IllegalStateException("printer jam");
        });
        bus.subscribe(e -> System.out.println("cookie " + e.name()));
        System.out.println("join");
        bus.publish(new Joined("Maya"));
        System.out.println("done");
    }
}
