package dailygrind.drinks;

/** Steamed milk with chocolate stirred in. */
public final class HotChocolate extends Drink {
    public HotChocolate() {
        super("Hot chocolate", 400);
    }

    @Override
    public String steps() {
        return "steam milk, stir in chocolate";
    }
}
