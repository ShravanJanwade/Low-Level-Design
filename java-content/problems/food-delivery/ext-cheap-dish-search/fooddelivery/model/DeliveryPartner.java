package fooddelivery.model;

import java.util.Objects;

/** A rider who carries orders, and the zone of the city they work in. Leave this file as it is. */
public record DeliveryPartner(String id, String name, String zone) {
    public DeliveryPartner {
        Objects.requireNonNull(id, "id");
        Objects.requireNonNull(name, "name");
        Objects.requireNonNull(zone, "zone");
    }
}
