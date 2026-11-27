package dailygrind.parking;

import java.time.Duration;

/** Works out what one stay in the café car park costs. */
public interface ParkingFeeCalculator {
    /** The fee in cents. Stays count in whole minutes; a negative stay is an error. */
    long feeCents(Duration stay);
}
