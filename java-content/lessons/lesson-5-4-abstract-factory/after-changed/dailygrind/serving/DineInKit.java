package dailygrind.serving;

/** The parts for drinks enjoyed at a table: a mug on a saucer. */
public final class DineInKit implements ServingKit {
    @Override
    public Cup cup() {
        return new CeramicMug();
    }

    @Override
    public Cover cover() {
        return new Saucer();
    }
}
