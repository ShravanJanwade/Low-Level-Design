package dailygrind.payroll;

import java.util.List;

/** The manager's payroll screen. The pay rules live in PayRules. */
public class Payroll {
    private final PayRules rules = new PayRules();

    public long weeklyPayCents(List<Shift> shifts) {
        return rules.weeklyPayCents(shifts);
    }
}
