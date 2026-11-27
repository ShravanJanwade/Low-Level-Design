package fooddelivery.service;

import fooddelivery.exception.NoPartnerAvailableException;
import fooddelivery.model.DeliveryPartner;
import fooddelivery.model.Order;
import fooddelivery.model.Restaurant;
import fooddelivery.strategy.AssignmentStrategy;
import java.util.Comparator;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;

/**
 * Knows which partner carries which open order and asks the strategy to choose the next one. It is
 * not thread-safe on its own: FoodDeliveryService calls it only while holding its lock.
 */
final class Dispatcher {
    private final List<DeliveryPartner> partners;
    private final AssignmentStrategy strategy;
    private final Map<String, String> orderByPartner = new HashMap<>();

    Dispatcher(List<DeliveryPartner> partners, AssignmentStrategy strategy) {
        Set<String> ids = new HashSet<>();
        for (DeliveryPartner partner : Objects.requireNonNull(partners, "partners")) {
            if (!ids.add(partner.id())) {
                throw new IllegalArgumentException("Partner " + partner.id() + " is listed twice");
            }
        }
        this.partners = partners.stream().sorted(Comparator.comparing(DeliveryPartner::id)).toList();
        this.strategy = Objects.requireNonNull(strategy, "strategy");
    }

    /** The partners with no open order, by id. */
    List<DeliveryPartner> freePartners() {
        return partners.stream().filter(partner -> !orderByPartner.containsKey(partner.id())).toList();
    }

    /** Asks the strategy for a free partner, checks the answer, and marks the partner busy with the order. */
    DeliveryPartner assign(Order order, Restaurant restaurant) {
        List<DeliveryPartner> free = freePartners();
        DeliveryPartner partner = strategy.choose(order, restaurant, free)
                .orElseThrow(() -> new NoPartnerAvailableException(order.id()));
        if (!free.contains(partner)) {
            throw new IllegalStateException("The strategy chose " + partner.id() + ", who is not free");
        }
        orderByPartner.put(partner.id(), order.id());
        return partner;
    }

    /** The partner has finished with their order and can take another. */
    void release(String partnerId) {
        orderByPartner.remove(partnerId);
    }
}
