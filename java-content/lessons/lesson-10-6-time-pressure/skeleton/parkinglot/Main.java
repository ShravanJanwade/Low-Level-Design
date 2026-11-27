package parkinglot;

import parkinglot.model.Ticket;
import parkinglot.repository.InMemoryTicketRepository;
import parkinglot.service.ParkingLot;

/** Runs the skeleton end to end: park two cars, let one leave, count the free spots. */
public final class Main {
    public static void main(String[] args) {
        ParkingLot lot = new ParkingLot(3, new InMemoryTicketRepository());
        Ticket first = lot.park("KA-01");
        System.out.println("Parked KA-01 in spot " + first.spot() + ", ticket " + first.number());
        Ticket second = lot.park("KA-02");
        System.out.println("Parked KA-02 in spot " + second.spot() + ", ticket " + second.number());
        lot.leave(first.number());
        System.out.println("Ticket " + first.number() + " left");
        System.out.println("Free spots: " + lot.freeSpots());
    }
}
