package dailygrind.drinks;

/** A drink on the menu. Its kind decides the price and how a barista makes it. */
public class Drink {
    private final String kind;

    public Drink(String kind) {
        this.kind = kind;
    }

    public long priceCents() {
        if (kind.equals("espresso")) {
            return 300;
        } else if (kind.equals("latte")) {
            return 450;
        } else if (kind.equals("tea")) {
            return 280;
        } else if (kind.equals("hot chocolate")) {
            return 400;
        }
        throw new IllegalStateException("unknown drink: " + kind);
    }

    public String steps() {
        if (kind.equals("espresso")) {
            return "grind, tamp, pull a shot";
        } else if (kind.equals("latte")) {
            return "pull a shot, steam milk, pour";
        } else if (kind.equals("tea")) {
            return "boil water, steep for 4 minutes";
        } else if (kind.equals("hot chocolate")) {
            return "steam milk, stir in chocolate";
        }
        throw new IllegalStateException("unknown drink: " + kind);
    }
}
