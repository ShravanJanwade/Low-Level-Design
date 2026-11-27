package dailygrind.preorders;

import java.time.LocalTime;

/** The barista's screen. It guesses what went wrong from nulls and a catch-all. */
public class CounterScreen {
    private final PreOrderService service;

    public CounterScreen(PreOrderService service) {
        this.service = service;
    }

    public String place(String customer, String drink, LocalTime pickupAt) {
        try {
            PreOrder order = service.place(customer, drink, pickupAt);
            if (order == null) {
                return "Sold out. Offer a flat white instead.";
            }
            return "Ready at " + order.pickupAt() + ": " + order.id() + " " + order.drink() + " for " + order.customer();
        } catch (RuntimeException e) {
            if ("Too many orders".equals(e.getMessage())) {
                return "Three pre-orders already waiting. Collect one first.";
            }
            return "Something went wrong. Take the order by hand.";
        }
    }

    public String collect(String id) {
        PreOrder order = service.collect(id);
        if (order == null) {
            return "Nothing to hand over.";
        }
        return "Hand over " + order.id() + ": " + order.drink() + " for " + order.customer();
    }
}
