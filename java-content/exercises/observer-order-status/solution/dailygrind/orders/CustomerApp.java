package dailygrind.orders;

import java.util.ArrayList;
import java.util.List;

/** The customer's phone app: the messages it has shown about their order. */
public final class CustomerApp implements OrderListener {
    private final List<String> messages = new ArrayList<>();

    @Override
    public void statusChanged(Order order, OrderStatus from, OrderStatus to) {
        if (to == OrderStatus.BREWING) {
            messages.add("Your " + order.drink() + " is being made");
        } else if (to == OrderStatus.READY) {
            messages.add("Order " + order.number() + " is ready at the counter");
        }
    }

    public List<String> messages() {
        return List.copyOf(messages);
    }
}
