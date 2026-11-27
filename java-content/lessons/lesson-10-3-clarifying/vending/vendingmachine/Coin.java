package vendingmachine;

/** The coins the machine accepts, as the interviewer listed them. Anything else cannot even be passed in. */
public enum Coin {
    NICKEL(5),
    DIME(10),
    QUARTER(25),
    DOLLAR(100);

    private final int cents;

    Coin(int cents) {
        this.cents = cents;
    }

    public int cents() {
        return cents;
    }
}
