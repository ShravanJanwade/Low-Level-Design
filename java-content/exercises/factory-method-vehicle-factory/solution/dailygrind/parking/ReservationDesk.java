package dailygrind.parking;

/** Takes phone reservations and says which size of spot each vehicle will need. */
public final class ReservationDesk {
    public String reserve(String type, String plate) {
        Vehicle vehicle = VehicleFactory.create(type, plate);
        return "Reserved a " + vehicle.spotSize() + " spot for " + vehicle.plate();
    }
}
