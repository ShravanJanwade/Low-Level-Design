import java.util.ArrayList;
import java.util.List;

public class Main {
    interface Listener {
        void changed(int level);
    }

    static final class Tank {
        private final List<Listener> listeners = new ArrayList<>();

        void subscribe(Listener listener) {
            listeners.add(listener);
        }

        void unsubscribe(Listener listener) {
            listeners.remove(listener);
        }

        void set(int level) {
            for (Listener listener : List.copyOf(listeners)) {
                listener.changed(level);
            }
        }
    }

    public static void main(String[] args) {
        Tank tank = new Tank();
        Listener logger = level -> System.out.println("log " + level);
        tank.subscribe(logger);
        tank.subscribe(level -> System.out.println("alarm " + level));
        tank.subscribe(logger);
        tank.set(3);
        tank.unsubscribe(logger);
        tank.set(1);
    }
}
