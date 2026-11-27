package parkinglot.service;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import parkinglot.ManualClock;
import parkinglot.model.FreeSpots;
import parkinglot.model.ParkingFloor;
import parkinglot.model.SpotSize;
import parkinglot.model.Ticket;
import parkinglot.model.Vehicle;
import parkinglot.model.VehicleType;
import parkinglot.strategy.BestFitAllocator;

@DisplayName("DisplayBoard")
class DisplayBoardTest {
    private final ParkingLot lot = new ParkingLot(
            List.of(ParkingFloor.of(1, SpotSize.SMALL, SpotSize.COMPACT, SpotSize.LARGE)),
            new BestFitAllocator(),
            (ticket, exitTime) -> 0,
            new ManualClock(Instant.parse("2026-03-02T09:00:00Z")));

    @Test
    @DisplayName("the board shows the free spots as soon as it joins the lot")
    void showsCountsAtOnce() {
        DisplayBoard board = new DisplayBoard();

        lot.addListener(board);

        assertEquals("SMALL 1 | COMPACT 1 | LARGE 1", board.text());
    }

    @Test
    @DisplayName("the board changes when a car parks and again when it leaves")
    void followsParkAndExit() {
        DisplayBoard board = new DisplayBoard();
        lot.addListener(board);

        Ticket ticket = lot.park(new Vehicle("CAR-1", VehicleType.CAR));
        assertEquals("SMALL 1 | COMPACT 0 | LARGE 1", board.text());

        lot.unpark(ticket.id());
        assertEquals("SMALL 1 | COMPACT 1 | LARGE 1", board.text());
    }

    @Test
    @DisplayName("the board ignores an update older than the one it shows")
    void ignoresLateUpdates() {
        DisplayBoard board = new DisplayBoard();
        board.freeSpotsChanged(new FreeSpots(5, Map.of(SpotSize.COMPACT, 2)));

        board.freeSpotsChanged(new FreeSpots(4, Map.of(SpotSize.COMPACT, 3)));

        assertEquals("SMALL 0 | COMPACT 2 | LARGE 0", board.text());
    }
}
