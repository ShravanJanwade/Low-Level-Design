package dailygrind.payroll;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

/** More of today's behavior, pinned the same way. */
@DisplayName("What payroll pays today, hidden cases")
class PayCharacterizationHiddenTest {
    private final Payroll payroll = new Payroll();
    private final Payslip payslip = new Payslip();

    @Test
    @DisplayName("an 8-hour shift has no overtime")
    void eightHours() {
        assertEquals(12_000, payroll.weeklyPayCents(List.of(new Shift(8, false))));
    }

    @Test
    @DisplayName("a 9-hour weekend shift pays one overtime hour and 8 bonus hours")
    void nineHourWeekend() {
        assertEquals(15_850, payroll.weeklyPayCents(List.of(new Shift(9, true))));
    }

    @Test
    @DisplayName("a 12-hour weekday shift pays four overtime hours")
    void twelveHours() {
        assertEquals(21_000, payroll.weeklyPayCents(List.of(new Shift(12, false))));
    }

    @Test
    @DisplayName("a short weekend shift gets the bonus on every hour")
    void shortWeekend() {
        assertEquals(6_800, payroll.weeklyPayCents(List.of(new Shift(4, true))));
    }

    @Test
    @DisplayName("an empty week pays nothing")
    void emptyWeek() {
        assertEquals(0, payroll.weeklyPayCents(List.of()));
        assertEquals("Sam: 0 h, 0 cents", payslip.summary("Sam", List.of()));
    }

    @Test
    @DisplayName("the payslip agrees with payroll on a busy week")
    void busyWeek() {
        List<Shift> week = List.of(new Shift(9, true), new Shift(8, false), new Shift(11, false));
        assertEquals(46_600, payroll.weeklyPayCents(week));
        assertEquals("Ana: 28 h, 46600 cents", payslip.summary("Ana", week));
    }
}
