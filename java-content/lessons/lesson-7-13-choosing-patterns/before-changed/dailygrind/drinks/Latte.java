package dailygrind.drinks;

/** A latte. It knows nothing about itself; the visitors know its price and caffeine. */
public record Latte() implements Drink {
    @Override
    public <R> R accept(DrinkVisitor<R> visitor) {
        return visitor.visit(this);
    }
}
