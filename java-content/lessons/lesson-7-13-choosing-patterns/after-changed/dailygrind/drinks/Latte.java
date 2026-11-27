package dailygrind.drinks;

/** A latte, with its own price and caffeine. */
public record Latte() implements Drink {
    @Override
    public long priceCents() {
        return 450;
    }

    @Override
    public int caffeineMg() {
        return 130;
    }
}
