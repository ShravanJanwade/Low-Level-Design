package dailygrind.parking;

import java.time.Duration;

/** Prints what a few stays in the café car park cost. */
public class Main {
    public static void main(String[] args) {
        ParkingFeeCalculator calculator = ParkingFees.calculator();
        for (int minutes : new int[] {30, 60, 61, 120, 121, 480}) {
            long fee = calculator.feeCents(Duration.ofMinutes(minutes));
            System.out.println(minutes + " min: " + fee + " cents");
        }
    }
}
