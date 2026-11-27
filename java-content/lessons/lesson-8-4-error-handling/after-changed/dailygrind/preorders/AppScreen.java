package dailygrind.preorders;

import java.time.LocalTime;
import java.util.Objects;

/** The customer's app: it catches the same failures and words them for the customer. */
public final class AppScreen {
    private final PreOrderService service;

    public AppScreen(PreOrderService service) {
        this.service = Objects.requireNonNull(service, "service");
    }

    public String place(String customer, String drink, LocalTime pickupAt) {
        try {
            PreOrder order = service.place(customer, drink, pickupAt);
            return "Your " + order.drink() + " will be ready at " + order.pickupAt() + ".";
        } catch (DrinkSoldOutException e) {
            return "Sorry, " + e.drink() + " has sold out today.";
        } catch (PreOrderException e) {
            return "Sorry: " + e.getMessage() + ".";
        }
    }
}
