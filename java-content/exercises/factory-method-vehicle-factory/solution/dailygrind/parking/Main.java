package dailygrind.parking;

/** A morning at the drive-through lot: two arrivals and a phone reservation. */
public class Main {
    public static void main(String[] args) {
        EntryGate gate = new EntryGate(new ParkingLot(2, 4, 1));
        System.out.println(gate.admit("CAR", "DG-101"));
        System.out.println(gate.admit("VAN", "DG-202"));
        System.out.println(new ReservationDesk().reserve("MOTORCYCLE", "DG-303"));
    }
}
