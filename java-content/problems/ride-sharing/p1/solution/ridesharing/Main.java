package ridesharing;

import ridesharing.exception.NoDriverAvailableException;
import ridesharing.model.Location;
import ridesharing.model.Trip;
import ridesharing.service.RideService;
import ridesharing.strategy.NearestDriverMatcher;

/** Runs part 1: three drivers, a tie broken by driver id, a driver who moves, and a rider turned away. */
public final class Main {
    public static void main(String[] args) {
        RideService rides = new RideService(new NearestDriverMatcher());
        addDriver(rides, "D1", new Location(2, 0));
        addDriver(rides, "D2", new Location(0, 2));
        addDriver(rides, "D3", new Location(6, 5));

        request(rides, "R1", new Location(0, 0), new Location(4, 5));
        rides.updateLocation("D3", new Location(1, 4));
        System.out.println("D3 moves to (1, 4)");
        request(rides, "R2", new Location(1, 3), new Location(8, 3));
        request(rides, "R3", new Location(9, 9), new Location(3, 3));
        request(rides, "R4", new Location(5, 5), new Location(0, 0));
        System.out.println("Free drivers: " + rides.availableDriverCount());
    }

    private static void addDriver(RideService rides, String driverId, Location location) {
        rides.addDriver(driverId, location);
        System.out.println(driverId + " is free at " + location);
    }

    private static void request(RideService rides, String riderId, Location pickup, Location dropoff) {
        try {
            Trip trip = rides.requestRide(riderId, pickup, dropoff);
            System.out.println(riderId + " at " + pickup + " is matched with " + trip.driverId()
                    + " on trip " + trip.id());
        } catch (NoDriverAvailableException none) {
            System.out.println(riderId + " at " + pickup + ": " + none.getMessage());
        }
    }
}
