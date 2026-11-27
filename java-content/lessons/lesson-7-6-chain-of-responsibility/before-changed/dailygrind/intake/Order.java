package dailygrind.intake;

import java.util.List;

/** An order as it arrives from any channel: its number and the items asked for. */
public record Order(int number, List<String> items) {
    public Order {
        items = List.copyOf(items);
    }
}
