package dailygrind.drinks;

/** The milk that goes into a drink. */
public enum Milk {
    WHOLE("whole milk"),
    OAT("oat milk"),
    NONE("no milk");

    private final String label;

    Milk(String label) {
        this.label = label;
    }

    public String label() {
        return label;
    }
}
