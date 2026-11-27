package dailygrind.equipment;

/** Anything on the closing checklist. Every item has to extend this class. */
public abstract class Cleanable {
    private final String name;

    protected Cleanable(String name) {
        this.name = name;
    }

    public String name() {
        return name;
    }

    public abstract String cleaningSteps();
}
