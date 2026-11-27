package dailygrind.drinks;

/** Hot tea, steeped. */
public final class Tea extends Drink {
    public Tea() {
        super("Tea", 280);
    }

    @Override
    public String steps() {
        return "boil water, steep for 4 minutes";
    }
}
