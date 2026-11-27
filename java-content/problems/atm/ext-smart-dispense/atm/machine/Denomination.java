package atm.machine;

/** The notes an ATM holds, largest first: the order in which the dispensing chain asks for them. Leave this file as it is. */
public enum Denomination {
    FIFTY(5_000),
    TWENTY(2_000),
    TEN(1_000);

    private final long cents;

    Denomination(long cents) {
        this.cents = cents;
    }

    public long cents() {
        return cents;
    }

    @Override
    public String toString() {
        return "$" + cents / 100;
    }
}
