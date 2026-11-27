package dailygrind.equipment;

/** Anything on the closing checklist. A promise any class can make, whatever it extends. */
public interface Cleanable {
    String name();

    String cleaningSteps();

    /** One line of the checklist. Every Cleanable gets it for free. */
    default String checklistLine() {
        return name() + ": " + cleaningSteps();
    }

    /** A Cleanable for things with no class of their own, such as the counter. */
    static Cleanable of(String name, String steps) {
        return new Cleanable() {
            @Override
            public String name() {
                return name;
            }

            @Override
            public String cleaningSteps() {
                return steps;
            }
        };
    }
}
