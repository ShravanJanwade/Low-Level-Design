package dailygrind.parking;

/** A delivery van needs a large spot. */
public record Van(String plate) implements Vehicle {
    @Override
    public SpotSize spotSize() {
        return SpotSize.LARGE;
    }
}
