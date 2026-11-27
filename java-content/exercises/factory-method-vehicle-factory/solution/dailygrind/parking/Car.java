package dailygrind.parking;

/** A car needs a medium spot. */
public record Car(String plate) implements Vehicle {
    @Override
    public SpotSize spotSize() {
        return SpotSize.MEDIUM;
    }
}
