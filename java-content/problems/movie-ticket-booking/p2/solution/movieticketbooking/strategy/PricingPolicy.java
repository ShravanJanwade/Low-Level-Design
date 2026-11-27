package movieticketbooking.strategy;

import java.util.List;
import movieticketbooking.model.Seat;
import movieticketbooking.model.Show;

/** Prices seats at a show. Leave this file as it is. */
public interface PricingPolicy {
    /** The total price of these seats at this show, in cents. */
    long priceCents(Show show, List<Seat> seats);
}
