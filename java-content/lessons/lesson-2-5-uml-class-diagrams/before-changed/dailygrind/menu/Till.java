package dailygrind.menu;

/** The counter till. It rings up a drink and bumps that drink's sales count. */
public class Till {
    public long ring(Drink drink) {
        drink.sold++;
        return drink.priceCents;
    }
}
