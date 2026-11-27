package dailygrind.drinks;

/** final: no class may extend Espresso. */
public final class Espresso extends Drink {
    public Espresso() {
        super("Espresso");
    }

    @Override
    public String steps() {
        return "grind, tamp, pull a shot";
    }
}
