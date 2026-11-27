package parkinglot.strategy;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.time.Duration;
import java.time.Instant;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import parkinglot.model.ParkingSpot;
import parkinglot.model.SpotSize;
import parkinglot.model.Ticket;
import parkinglot.model.Vehicle;
import parkinglot.model.VehicleType;

@DisplayName("BestFitAllocator and HourlyFeeStrategy, hidden cases")
class StrategiesHiddenTest {
    private static final Instant NINE_AM = Instant.parse("2026-03-02T09:00:00Z");
    private static final Map<VehicleType, Long> RATES =
            Map.of(VehicleType.MOTORCYCLE, 100L, VehicleType.CAR, 200L, VehicleType.TRUCK, 400L);
    private static final Vehicle CAR = new Vehicle("CAR-1", VehicleType.CAR);

    @Test
    @DisplayName("best fit chooses nothing when no free spot fits the vehicle")
    void nothingFits() {
        List<ParkingSpot> free = List.of(spot(1, 1, SpotSize.SMALL), spot(2, 1, SpotSize.SMALL));

        assertEquals(Optional.empty(), new BestFitAllocator().findSpot(CAR, free));
    }

    @Test
    @DisplayName("best fit prefers the lower floor between two spots of the same size")
    void lowerFloorFirst() {
        List<ParkingSpot> free = List.of(spot(2, 1, SpotSize.COMPACT), spot(1, 3, SpotSize.COMPACT));

        assertEquals(Optional.of(spot(1, 3, SpotSize.COMPACT)), new BestFitAllocator().findSpot(CAR, free));
    }

    @Test
    @DisplayName("best fit prefers the lower spot number on the same floor")
    void lowerNumberFirst() {
        List<ParkingSpot> free = List.of(spot(1, 3, SpotSize.COMPACT), spot(1, 2, SpotSize.COMPACT));

        assertEquals(Optional.of(spot(1, 2, SpotSize.COMPACT)), new BestFitAllocator().findSpot(CAR, free));
    }

    @Test
    @DisplayName("best fit puts a motorcycle in a small spot upstairs before a compact spot downstairs")
    void sizeBeatsFloor() {
        Vehicle bike = new Vehicle("MOTO-1", VehicleType.MOTORCYCLE);
        List<ParkingSpot> free = List.of(spot(1, 1, SpotSize.COMPACT), spot(3, 4, SpotSize.SMALL));

        assertEquals(Optional.of(spot(3, 4, SpotSize.SMALL)), new BestFitAllocator().findSpot(bike, free));
    }

    @Test
    @DisplayName("the hourly fee charges a ten-minute stay one full hour")
    void shortStay() {
        assertEquals(200, new HourlyFeeStrategy(RATES).feeCents(ticket(CAR), NINE_AM.plus(Duration.ofMinutes(10))));
    }

    @Test
    @DisplayName("the hourly fee charges a stay of exactly one hour as one hour")
    void exactHour() {
        assertEquals(200, new HourlyFeeStrategy(RATES).feeCents(ticket(CAR), NINE_AM.plus(Duration.ofHours(1))));
    }

    @Test
    @DisplayName("the hourly fee charges a stay one minute over an hour as two hours")
    void oneMinuteOver() {
        assertEquals(400, new HourlyFeeStrategy(RATES).feeCents(ticket(CAR), NINE_AM.plus(Duration.ofMinutes(61))));
    }

    @Test
    @DisplayName("the hourly fee uses the rate of the ticket's vehicle type")
    void ratePerType() {
        Vehicle bike = new Vehicle("MOTO-1", VehicleType.MOTORCYCLE);

        assertEquals(300, new HourlyFeeStrategy(RATES).feeCents(ticket(bike), NINE_AM.plus(Duration.ofHours(3))));
    }

    @Test
    @DisplayName("the hourly fee needs a rate for every vehicle type")
    void needsEveryRate() {
        Map<VehicleType, Long> noTrucks = new EnumMap<>(VehicleType.class);
        noTrucks.put(VehicleType.MOTORCYCLE, 100L);
        noTrucks.put(VehicleType.CAR, 200L);

        assertThrows(IllegalArgumentException.class, () -> new HourlyFeeStrategy(noTrucks));
    }

    @Test
    @DisplayName("the hourly fee rejects a negative rate")
    void negativeRate() {
        Map<VehicleType, Long> negative = new EnumMap<>(RATES);
        negative.put(VehicleType.CAR, -1L);

        assertThrows(IllegalArgumentException.class, () -> new HourlyFeeStrategy(negative));
    }

    @Test
    @DisplayName("the hourly fee keeps its own copy of the rates")
    void copiesRates() {
        Map<VehicleType, Long> rates = new EnumMap<>(RATES);
        HourlyFeeStrategy fees = new HourlyFeeStrategy(rates);

        rates.put(VehicleType.CAR, 9_999L);

        assertEquals(200, fees.feeCents(ticket(CAR), NINE_AM.plus(Duration.ofMinutes(30))));
    }

    @Test
    @DisplayName("the hourly fee rejects an exit before the entry")
    void exitBeforeEntry() {
        HourlyFeeStrategy fees = new HourlyFeeStrategy(RATES);

        assertThrows(IllegalArgumentException.class, () -> fees.feeCents(ticket(CAR), NINE_AM.minusSeconds(1)));
    }

    private static ParkingSpot spot(int floor, int number, SpotSize size) {
        return new ParkingSpot(floor, number, size);
    }

    private static Ticket ticket(Vehicle vehicle) {
        return new Ticket("T1", vehicle, "1-2", NINE_AM);
    }
}
