package dailygrind.payroll;

import java.util.List;

/** The manager's payroll screen. Its pay rules are the oldest code in the café. */
public class Payroll {
    public long weeklyPayCents(List<Shift> shifts) {
        long p = 0;
        for (Shift s : shifts) {
            int h = s.hours();
            if (h > 8) {
                p += 8 * 1500 + (h - 8) * 1500 * 3 / 2;
            } else {
                p += h * 1500;
            }
            if (s.weekend()) {
                p += Math.min(h, 8) * 200;
            }
        }
        return p;
    }
}
