package dailygrind.menu;

/** A pastry on the menu, priced in cents. */
public record Pastry(String name, long priceCents) implements MenuItem {}
