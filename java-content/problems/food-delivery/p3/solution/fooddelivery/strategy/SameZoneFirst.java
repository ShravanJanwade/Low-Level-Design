package fooddelivery.strategy;

import fooddelivery.model.DeliveryPartner;
import fooddelivery.model.Order;
import fooddelivery.model.Restaurant;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;

/** Prefers a free partner in the restaurant's own zone, then any free partner; ties go to the lowest id. */
public final class SameZoneFirst implements AssignmentStrategy {

    @Override
    public Optional<DeliveryPartner> choose(Order order, Restaurant restaurant, List<DeliveryPartner> freePartners) {
        Comparator<DeliveryPartner> sameZoneFirst = Comparator
                .comparing((DeliveryPartner partner) -> !partner.zone().equals(restaurant.zone()))
                .thenComparing(DeliveryPartner::id);
        return freePartners.stream().min(sameZoneFirst);
    }
}
