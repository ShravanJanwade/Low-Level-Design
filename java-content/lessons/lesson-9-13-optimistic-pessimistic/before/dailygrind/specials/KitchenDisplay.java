package dailygrind.specials;

import java.util.Objects;

/** The kitchen screen. It takes an item off the board the moment the last one sells. */
public final class KitchenDisplay {
    private final SpecialsBoard specials;

    public KitchenDisplay(SpecialsBoard specials) {
        this.specials = Objects.requireNonNull(specials, "specials");
    }

    public void markSoldOut(String item) {
        Board board = specials.checkOut("kitchen");
        specials.checkIn("kitchen", board.without(item));
    }
}
