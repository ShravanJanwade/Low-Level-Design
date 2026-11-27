package parkinglot.strategy;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import parkinglot.ManualClock;
import parkinglot.model.ParkingFloor;
import parkinglot.model.SpotSize;
import parkinglot.model.Ticket;
import parkinglot.model.Vehicle;
import parkinglot.model.VehicleType;
import parkinglot.service.ParkingLot;

@DisplayName("MonthlyPassFeeStrategy")
class MonthlyPassFeeStrategyTest {
    private static final Map<VehicleType, Long> RATES =
            Map.of(VehicleType.MOTORCYCLE, 100L, VehicleType.CAR, 200L, VehicleType.TRUCK, 400L);

    private final ManualClock clock = new ManualClock(Instant.parse("2026-03-02T09:00:00Z"));
    private final ParkingLot lot = new ParkingLot(
            List.of(ParkingFloor.of(1, SpotSize.COMPACT, SpotSize.COMPACT)),
            new BestFitAllocator(),
            new MonthlyPassFeeStrategy(Set.of("PASS-1"), new HourlyFeeStrategy(RATES)),
            clock);

    @Test
    @DisplayName("a pass holder leaves without paying")
    void passHolderPaysNothing() {
        Ticket ticket = lot.park(new Vehicle("PASS-1", VehicleType.CAR));
        clock.advance(Duration.ofHours(5));

        assertEquals(0, lot.unpark(ticket.id()).feeCents());
    }

    @Test
    @DisplayName("everyone else pays the hourly fee")
    void othersPayByTheHour() {
        Ticket ticket = lot.park(new Vehicle("CAR-9", VehicleType.CAR));
        clock.advance(Duration.ofMinutes(150));

        assertEquals(600, lot.unpark(ticket.id()).feeCents());
    }
}
