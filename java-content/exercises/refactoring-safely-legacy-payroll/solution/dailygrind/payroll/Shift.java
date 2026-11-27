package dailygrind.payroll;

/** One barista shift: how many hours, and whether it fell on a weekend. */
public record Shift(int hours, boolean weekend) {
    public Shift {
        if (hours < 0) {
            throw new IllegalArgumentException("hours must not be negative: " + hours);
        }
    }
}
