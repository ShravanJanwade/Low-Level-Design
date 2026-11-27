package dailygrind.preorders;

import java.io.IOException;
import java.time.LocalTime;
import java.util.Set;

/** The café's network is down, so the till cannot be reached. The customer hears plain words; the log keeps the cause. */
public class Main {
    public static void main(String[] args) {
        TillConnection offline = row -> {
            throw new IOException("Connection refused: till.local");
        };
        PreOrderService service = new PreOrderService(new TillPreOrderRepository(offline), Set.of());
        try {
            service.place("Maya", "flat white", LocalTime.of(8, 30));
        } catch (PreOrderException e) {
            System.out.println("Customer sees: " + e.getMessage());
            System.out.println("Log keeps: " + e.getCause());
        }
    }
}
