package fooddelivery.exception;

/** Thrown for a restaurant id the app does not list. */
public final class RestaurantNotFoundException extends RuntimeException {
    public RestaurantNotFoundException(String restaurantId) {
        super("No restaurant with id " + restaurantId);
    }
}
