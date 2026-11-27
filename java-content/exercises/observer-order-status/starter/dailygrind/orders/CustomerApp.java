package dailygrind.orders;

import java.util.ArrayList;
import java.util.List;

/** The customer's phone app: the messages it has shown about their order. */
public final class CustomerApp implements OrderListener {
    private final List<String> messages = new ArrayList<>();

    @Override
    public void statusChanged(Order order, OrderStatus from, OrderStatus to) {
        throw new UnsupportedOperationException("Show a message when the order starts brewing and when it is ready");
    }

    public List<String> messages() {
        return List.copyOf(messages);
    }
}
