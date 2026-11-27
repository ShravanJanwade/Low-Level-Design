package dailygrind.happyhour;

import java.util.Objects;

/** Rings up sales with the menu, happy hour and printer it is given. It creates none of them. */
public final class Till {
    private final BreakfastMenu menu;
    private final HappyHour happyHour;
    private final ReceiptPrinter printer;

    public Till(BreakfastMenu menu, HappyHour happyHour, ReceiptPrinter printer) {
        this.menu = Objects.requireNonNull(menu, "menu");
        this.happyHour = Objects.requireNonNull(happyHour, "happyHour");
        this.printer = Objects.requireNonNull(printer, "printer");
    }

    public String ring(String item, long fullPriceCents) {
        if (!menu.isAvailable(item)) {
            throw new IllegalStateException(item + " is not on the menu right now");
        }
        return printer.print(item, happyHour.priceCents(fullPriceCents));
    }
}
