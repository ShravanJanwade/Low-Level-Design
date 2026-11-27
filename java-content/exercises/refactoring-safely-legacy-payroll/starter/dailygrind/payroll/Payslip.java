package dailygrind.payroll;

import java.util.List;

/** The barista app's payslip. Its pay rules were pasted from Payroll. */
public class Payslip {
    public String summary(String barista, List<Shift> shifts) {
        long total = 0;
        int hours = 0;
        for (Shift shift : shifts) {
            hours += shift.hours();
            if (shift.hours() > 8) {
                total += 8 * 1500 + (shift.hours() - 8) * 1500 * 3 / 2;
            } else {
                total += shift.hours() * 1500;
            }
            if (shift.weekend()) {
                total += Math.min(shift.hours(), 8) * 200;
            }
        }
        return barista + ": " + hours + " h, " + total + " cents";
    }
}
