package dailygrind.drinks;

/** A pot of tea. It knows nothing about itself; the visitors know its price and caffeine. */
public record Tea() implements Drink {
    @Override
    public <R> R accept(DrinkVisitor<R> visitor) {
        return visitor.visit(this);
    }
}
