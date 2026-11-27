import java.util.ArrayList;
import java.util.List;

public class Main {
    interface OrderLog {
        void record(String line);
    }

    static final class Till {
        private final OrderLog log;

        Till(OrderLog log) {
            this.log = log;
        }

        void sell(String drink, long cents) {
            log.record(drink + " " + cents);
        }
    }

    public static void main(String[] args) {
        List<String> stallMemory = new ArrayList<>();
        Till stall = new Till(stallMemory::add);
        Till cafe = new Till(line -> System.out.println("SQL <- " + line));

        stall.sell("latte", 450);
        cafe.sell("mocha", 500);
        stall.sell("tea", 300);
        System.out.println("stall: " + stallMemory);
    }
}
