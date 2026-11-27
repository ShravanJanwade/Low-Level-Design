package dailygrind.serving;

/** A reusable mug for drinks enjoyed at a table. */
public final class CeramicMug implements Cup {
    @Override
    public String fill(String drink) {
        return drink + " in a ceramic mug";
    }
}
