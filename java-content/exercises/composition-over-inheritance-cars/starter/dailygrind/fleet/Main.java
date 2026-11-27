package dailygrind.fleet;

import java.util.List;

/** Prints the delivery fleet: one subclass per engine and tuning. */
public class Main {
    public static void main(String[] args) {
        List<Car> fleet = List.of(new ElectricCar(), new PetrolCar(), new ElectricSportsCar(), new PetrolSportsCar());
        for (Car car : fleet) {
            System.out.println(car.describe() + ": " + car.rangeKm() + " km, " + car.topSpeedKmh() + " km/h");
        }
    }
}
