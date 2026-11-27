package dailygrind.orders;

import java.util.Objects;

/** The app's checkout screen: it asks the desk what is wrong before the customer taps the button. */
public class CheckoutScreen {
    private final OrderDesk desk;

    public CheckoutScreen(OrderDesk desk) {
        this.desk = Objects.requireNonNull(desk, "desk");
    }

    public String orderButton(Order order) {
        return desk.problemWith(order).map(problem -> "Can't order: " + problem).orElse("Place order");
    }
}
