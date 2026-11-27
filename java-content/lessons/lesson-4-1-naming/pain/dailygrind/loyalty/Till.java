package dailygrind.loyalty;

/** Does the till stuff. */
public class Till {
    public long ring(CustData d, int q, boolean s) {
        long total = q * 450L;
        if (s) {
            total -= total * 10 / 100;
        }
        d.proc(q);
        return total;
    }
}
