package dailygrind.serving;

/** A recyclable cup for drinks to go. */
public final class PaperCup implements Cup {
    @Override
    public String fill(String drink) {
        return drink + " in a paper cup";
    }
}
