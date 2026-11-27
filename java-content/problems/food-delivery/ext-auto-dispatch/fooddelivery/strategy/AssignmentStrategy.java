package fooddelivery.strategy;

import fooddelivery.model.DeliveryPartner;
import fooddelivery.model.Order;
import fooddelivery.model.Restaurant;
import java.util.List;
import java.util.Optional;

/** Chooses which free partner carries an order, or none. Leave this file as it is. */
public interface AssignmentStrategy {
    Optional<DeliveryPartner> choose(Order order, Restaurant restaurant, List<DeliveryPartner> freePartners);
}
