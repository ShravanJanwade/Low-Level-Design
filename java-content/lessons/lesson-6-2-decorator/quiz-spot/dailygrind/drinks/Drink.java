package dailygrind.drinks;

/** Anything the register can price and describe: a plain drink or a drink with add-ons. */
public interface Drink {
    long priceCents();

    String description();
}
