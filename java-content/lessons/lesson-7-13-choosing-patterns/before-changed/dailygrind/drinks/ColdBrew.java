package dailygrind.drinks;

/** A cold brew. Like every drink here, it needs a visit method in every visitor. */
public record ColdBrew() implements Drink {
    @Override
    public <R> R accept(DrinkVisitor<R> visitor) {
        return visitor.visit(this);
    }
}
