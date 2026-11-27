package dailygrind.payroll;

import java.util.List;

/** Daily Grind's pay rules: an hourly rate, time and a half after 8 hours, a weekend bonus. */
public class PayRules {
    private static final long HOURLY_CENTS = 1500;
    private static final long OVERTIME_HOURLY_CENTS = HOURLY_CENTS * 3 / 2;
    private static final int REGULAR_HOURS = 8;
    private static final long WEEKEND_BONUS_CENTS = 200;

    public long weeklyPayCents(List<Shift> shifts) {
        long total = 0;
        for (Shift shift : shifts) {
            total += shiftPayCents(shift);
        }
        return total;
    }

    private long shiftPayCents(Shift shift) {
        return basePayCents(shift.hours()) + weekendBonusCents(shift);
    }

    private long basePayCents(int hours) {
        int regular = Math.min(hours, REGULAR_HOURS);
        int overtime = hours - regular;
        return regular * HOURLY_CENTS + overtime * OVERTIME_HOURLY_CENTS;
    }

    /** The bonus covers regular hours only, as it always has; overtime hours earn none. */
    private long weekendBonusCents(Shift shift) {
        if (!shift.weekend()) {
            return 0;
        }
        return Math.min(shift.hours(), REGULAR_HOURS) * WEEKEND_BONUS_CENTS;
    }
}
