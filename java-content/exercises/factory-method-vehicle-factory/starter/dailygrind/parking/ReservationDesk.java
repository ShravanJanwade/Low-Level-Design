package dailygrind.parking;

/** Takes phone reservations and says which size of spot each vehicle will need. */
public final class ReservationDesk {
    public String reserve(String type, String plate) {
        Vehicle vehicle;
        if (type.equals("MOTORCYCLE")) {
            vehicle = new Motorcycle(plate);
        } else if (type.equals("CAR")) {
            vehicle = new Car(plate);
        } else if (type.equals("VAN")) {
            vehicle = new Van(plate);
        } else {
            throw new IllegalArgumentException("Unknown vehicle type: " + type);
        }
        return "Reserved a " + vehicle.spotSize() + " spot for " + vehicle.plate();
    }
}
