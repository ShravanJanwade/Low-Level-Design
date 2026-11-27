package dailygrind.parking;

/** Anything that can park: it has a plate and needs a spot of one size. */
public interface Vehicle {
    String plate();

    SpotSize spotSize();
}
