package dailygrind.preorders;

import java.time.LocalTime;

/** The customer's app. It repeats the same guesses in the customer's words. */
public class AppScreen {
    private final PreOrderService service;

    public AppScreen(PreOrderService service) {
        this.service = service;
    }

    public String place(String customer, String drink, LocalTime pickupAt) {
        try {
            PreOrder order = service.place(customer, drink, pickupAt);
            if (order == null) {
                return "Sorry, that drink has sold out today.";
            }
            return "Your " + order.drink() + " will be ready at " + order.pickupAt() + ".";
        } catch (RuntimeException e) {
            if ("Too many orders".equals(e.getMessage())) {
                return "Sorry: you already have three drinks waiting. Collect one first.";
            }
            return "Sorry, something went wrong. Please try again.";
        }
    }
}
