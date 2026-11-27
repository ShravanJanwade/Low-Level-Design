package dailygrind.numbers;

/** One café's tills. */
public final class Shop {
    private final Register register = new Register();
    private final Kiosk kiosk = new Kiosk();

    public Register register() {
        return register;
    }

    public Kiosk kiosk() {
        return kiosk;
    }
}
