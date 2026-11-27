package dailygrind.numbers;

/** One café's tills, numbered by that café's counter. */
public final class Shop {
    private final Register register;
    private final Kiosk kiosk;

    public Shop(String name) {
        this.register = new Register(name);
        this.kiosk = new Kiosk(name);
    }

    public Register register() {
        return register;
    }

    public Kiosk kiosk() {
        return kiosk;
    }
}
