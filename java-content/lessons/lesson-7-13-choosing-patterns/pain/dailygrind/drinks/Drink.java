package dailygrind.drinks;

/** A drink on the menu. Every question about it goes through a visitor. */
public interface Drink {
    <R> R accept(DrinkVisitor<R> visitor);
}
