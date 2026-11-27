package dailygrind.loyalty;

/** Identifies a Daily Grind loyalty member, such as "C-42". */
public class CustomerId {
    private final String value;

    public CustomerId(String value) {
        this.value = value;
    }

    public String value() {
        return value;
    }
}
