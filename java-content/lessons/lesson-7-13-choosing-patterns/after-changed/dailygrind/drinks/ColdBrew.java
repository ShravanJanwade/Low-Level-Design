package dailygrind.drinks;

/** A cold brew, with its own price and caffeine. Nothing else on the menu changes. */
public record ColdBrew() implements Drink {
    @Override
    public long priceCents() {
        return 425;
    }

    @Override
    public int caffeineMg() {
        return 200;
    }
}
