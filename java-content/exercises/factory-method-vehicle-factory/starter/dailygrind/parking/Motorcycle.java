package dailygrind.parking;

/** A motorcycle fits a small spot. */
public record Motorcycle(String plate) implements Vehicle {
    @Override
    public SpotSize spotSize() {
        return SpotSize.SMALL;
    }
}
