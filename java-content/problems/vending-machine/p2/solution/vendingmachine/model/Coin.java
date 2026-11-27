package vendingmachine.model;

/** The coins the machine accepts, from smallest to largest. */
public enum Coin {
    NICKEL(5),
    DIME(10),
    QUARTER(25),
    DOLLAR(100);

    private final long cents;

    Coin(long cents) {
        this.cents = cents;
    }

    public long cents() {
        return cents;
    }
}
