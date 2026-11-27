package dailygrind.payroll;

import java.util.List;

/** The barista app's payslip. It asks PayRules for the total, the same as Payroll. */
public class Payslip {
    private final PayRules rules = new PayRules();

    public String summary(String barista, List<Shift> shifts) {
        int hours = 0;
        for (Shift shift : shifts) {
            hours += shift.hours();
        }
        return barista + ": " + hours + " h, " + rules.weeklyPayCents(shifts) + " cents";
    }
}
