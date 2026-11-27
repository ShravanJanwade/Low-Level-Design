package dailygrind.fleet;

import java.util.List;

/** Prints the delivery fleet, built from parts: three engines and two tunings, one Car class. */
public class Main {
    public static void main(String[] args) {
        List<Car> fleet = List.of(
                new Car(new ElectricEngine(), Tuning.STANDARD),
                new Car(new PetrolEngine(), Tuning.STANDARD),
                new Car(new ElectricEngine(), Tuning.SPORTS),
                new Car(new PetrolEngine(), Tuning.SPORTS),
                new Car(new HybridEngine(), Tuning.SPORTS));
        for (Car car : fleet) {
            System.out.println(car.describe() + ": " + car.rangeKm() + " km, " + car.topSpeedKmh() + " km/h");
        }
    }
}
