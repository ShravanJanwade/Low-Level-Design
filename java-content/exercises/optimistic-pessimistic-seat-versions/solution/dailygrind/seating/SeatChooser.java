package dailygrind.seating;

/** Picks a seat from a seat map, such as the lowest free seat. It may be asked more than once. */
@FunctionalInterface
public interface SeatChooser {
    int choose(Seats seats);
}
