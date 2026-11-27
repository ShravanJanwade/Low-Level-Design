package dailygrind.loyalty;

/** Receipt helper. */
public class Receipt {
    public String prt(CustData d, long t) {
        int x = 10 - d.getN();
        return d.getNm() + " paid " + t + " cents. " + x + " more stamps to a free drink.";
    }
}
