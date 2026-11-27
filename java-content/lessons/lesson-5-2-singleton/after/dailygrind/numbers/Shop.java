package dailygrind.numbers;

/** One café's tills, wired to one counter that only they share. */
public final class Shop {
    private final Register register;
    private final Kiosk kiosk;

    public Shop() {
        OrderNumbers numbers = new OrderNumbers();
        this.register = new Register(numbers);
        this.kiosk = new Kiosk(numbers);
    }

    public Register register() {
        return register;
    }

    public Kiosk kiosk() {
        return kiosk;
    }
}
