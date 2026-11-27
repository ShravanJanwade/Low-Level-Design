package dailygrind.drinks;

/** A single shot of espresso. */
public final class Espresso extends Drink {
    public Espresso() {
        super("Espresso", 300);
    }

    @Override
    public String steps() {
        return "grind, tamp, pull a shot";
    }
}
