package dailygrind.serving;

/** A cup with a heat-sealed top, for drinks that travel with a courier. */
public final class SealedCup implements Cup {
    @Override
    public String fill(String drink) {
        return drink + " in a sealed delivery cup";
    }
}
