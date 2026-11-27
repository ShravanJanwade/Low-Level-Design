package dailygrind.payments;

/** Why the bank said no. A closed set, so a switch expression can cover every reason. */
public enum DeclineReason {
    INSUFFICIENT_FUNDS("not enough funds"),
    CARD_EXPIRED("card expired"),
    SUSPECTED_FRAUD("flagged by the bank");

    private final String description;

    DeclineReason(String description) {
        this.description = description;
    }

    public String description() {
        return description;
    }
}
