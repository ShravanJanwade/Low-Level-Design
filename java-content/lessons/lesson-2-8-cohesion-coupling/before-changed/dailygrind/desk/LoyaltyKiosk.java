package dailygrind.desk;

/** The loyalty kiosk: customers tap in for a stamp and see whether a free drink is due. */
public class LoyaltyKiosk {
    private final CafeDesk desk;

    public LoyaltyKiosk(CafeDesk desk) {
        this.desk = desk;
    }

    public String tapIn(String customer) {
        desk.addStamp(customer);
        return desk.freeDrinkDue(customer) ? "A free drink is waiting" : "Stamp added";
    }
}
