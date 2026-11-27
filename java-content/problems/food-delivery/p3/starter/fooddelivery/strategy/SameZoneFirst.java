package fooddelivery.strategy;

import fooddelivery.model.DeliveryPartner;
import fooddelivery.model.Order;
import fooddelivery.model.Restaurant;
import java.util.List;
import java.util.Optional;

/** Prefers a free partner in the restaurant's own zone, then any free partner; ties go to the lowest id. */
public final class SameZoneFirst implements AssignmentStrategy {

    @Override
    public Optional<DeliveryPartner> choose(Order order, Restaurant restaurant, List<DeliveryPartner> freePartners) {
        throw new UnsupportedOperationException("Part 3: same zone first, then the lowest partner id");
    }
}
