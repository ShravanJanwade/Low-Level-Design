package dailygrind.happyhour;

/** Rings up sales. It builds its own menu, happy hour and receipt printer. */
public class Till {
    private final BreakfastMenu menu = new BreakfastMenu();
    private final HappyHour happyHour = new HappyHour();
    private final ReceiptPrinter printer = new ReceiptPrinter();

    public String ring(String item, long fullPriceCents) {
        if (!menu.isAvailable(item)) {
            throw new IllegalStateException(item + " is not on the menu right now");
        }
        return printer.print(item, happyHour.priceCents(fullPriceCents));
    }
}
