package dailygrind.menu;

/** The counter till. It rings up a drink and bumps the sales count. */
public class Till {
    public long ring(Drink drink) {
        Drink.sold++;
        return drink.priceCents;
    }
}
