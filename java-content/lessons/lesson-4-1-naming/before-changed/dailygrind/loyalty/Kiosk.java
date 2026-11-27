package dailygrind.loyalty;

/** Kiosk screen. */
public class Kiosk {
    public String scr(CustData d) {
        return "Hi " + d.getNm() + ", " + (8 - d.getN()) + " stamps to go";
    }
}
