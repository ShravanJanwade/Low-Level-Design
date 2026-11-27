package parkinglot;

import java.util.List;
import parkinglot.model.Ticket;
import parkinglot.repository.InMemoryTicketRepository;
import parkinglot.service.LotFullException;
import parkinglot.service.ParkingLot;
import parkinglot.service.UnknownTicketException;

/** The core flow, told as a story: fill the lot, turn a car away, free a spot, refuse a bad ticket. */
public final class Main {
    public static void main(String[] args) {
        ParkingLot lot = new ParkingLot(3, new InMemoryTicketRepository());
        for (String plate : List.of("KA-01", "KA-02", "KA-03", "KA-04")) {
            park(lot, plate);
        }
        lot.leave(2);
        System.out.println("Ticket 2 left");
        park(lot, "KA-04");
        try {
            lot.leave(9);
        } catch (UnknownTicketException e) {
            System.out.println("Ticket 9 refused: " + e.getMessage());
        }
        System.out.println("Free spots: " + lot.freeSpots());
    }

    private static void park(ParkingLot lot, String plate) {
        try {
            Ticket ticket = lot.park(plate);
            System.out.println("Parked " + plate + " in spot " + ticket.spot() + ", ticket " + ticket.number());
        } catch (LotFullException e) {
            System.out.println(plate + " turned away: " + e.getMessage());
        }
    }
}
