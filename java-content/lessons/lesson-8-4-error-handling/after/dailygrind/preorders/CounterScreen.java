package dailygrind.preorders;

import java.time.LocalTime;
import java.util.Objects;

/** The barista's screen: the one place that catches pre-order failures and words them for the counter. */
public final class CounterScreen {
    private final PreOrderService service;

    public CounterScreen(PreOrderService service) {
        this.service = Objects.requireNonNull(service, "service");
    }

    public String place(String customer, String drink, LocalTime pickupAt) {
        try {
            PreOrder order = service.place(customer, drink, pickupAt);
            return "Ready at " + order.pickupAt() + ": " + order.id() + " " + order.drink() + " for " + order.customer();
        } catch (InvalidPreOrderException e) {
            return "Check the order. " + e.getMessage();
        } catch (DrinkSoldOutException e) {
            return "Sold out: " + e.drink() + ". Offer a flat white instead.";
        } catch (PreOrderException e) {
            return "Cannot take it. " + e.getMessage();
        }
    }

    public String collect(String id) {
        try {
            PreOrder order = service.collect(id);
            return "Hand over " + order.id() + ": " + order.drink() + " for " + order.customer();
        } catch (PreOrderException e) {
            return "Cannot hand over. " + e.getMessage();
        }
    }
}
