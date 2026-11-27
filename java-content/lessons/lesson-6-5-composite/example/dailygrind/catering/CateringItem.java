package dailygrind.catering;

/** Anything a catering order can hold: a single product or a box of other items. */
public interface CateringItem {
    String name();

    long priceCents();

    int itemCount();
}
