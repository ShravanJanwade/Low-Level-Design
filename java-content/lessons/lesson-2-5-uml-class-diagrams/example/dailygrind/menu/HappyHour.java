package dailygrind.menu;

/** Happy hour: 20% off, rounded down. */
public final class HappyHour implements Discount {
    @Override
    public long apply(long priceCents) {
        return priceCents * 80 / 100;
    }
}
