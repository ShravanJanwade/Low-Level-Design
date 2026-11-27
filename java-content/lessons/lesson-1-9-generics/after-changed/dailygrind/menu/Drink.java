package dailygrind.menu;

/** A drink on the menu, priced in cents. */
public record Drink(String name, long priceCents) implements MenuItem {}
