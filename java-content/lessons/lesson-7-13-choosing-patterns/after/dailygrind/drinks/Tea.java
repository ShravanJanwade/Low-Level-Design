package dailygrind.drinks;

/** A pot of tea, with its own price and caffeine. */
public record Tea() implements Drink {
    @Override
    public long priceCents() {
        return 300;
    }

    @Override
    public int caffeineMg() {
        return 40;
    }
}
