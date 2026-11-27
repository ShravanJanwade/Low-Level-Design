package dailygrind.preorders;

import java.time.LocalTime;
import java.util.Set;

/** Friday morning at the counter: four pre-orders arrive, and one is collected twice. */
public class Main {
    public static void main(String[] args) {
        PreOrderService service = new PreOrderService(new InMemoryPreOrderRepository(), Set.of("pumpkin latte"));
        CounterScreen screen = new CounterScreen(service);

        System.out.println(screen.place("Maya", "flat white", LocalTime.of(8, 30)));
        System.out.println(screen.place(" ", "latte", LocalTime.of(8, 45)));
        System.out.println(screen.place("Sam", "mocha", LocalTime.of(21, 0)));
        System.out.println(screen.place("Priya", "pumpkin latte", LocalTime.of(9, 0)));
        System.out.println(screen.collect("P-1"));
        System.out.println(screen.collect("P-1"));
    }
}
