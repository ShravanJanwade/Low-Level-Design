package dailygrind.payroll;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

/** Pins what payroll pays today, odd rules included. These pass before and after the refactor. */
@DisplayName("What payroll pays today")
class PayCharacterizationTest {
    private final Payroll payroll = new Payroll();
    private final Payslip payslip = new Payslip();

    @Test
    @DisplayName("a 6-hour weekday shift pays 9,000 cents")
    void shortWeekdayShift() {
        assertEquals(9_000, payroll.weeklyPayCents(List.of(new Shift(6, false))));
    }

    @Test
    @DisplayName("hours after the eighth pay time and a half")
    void overtime() {
        assertEquals(16_500, payroll.weeklyPayCents(List.of(new Shift(10, false))));
    }

    @Test
    @DisplayName("a weekend shift adds 200 cents an hour, for the first 8 hours only")
    void weekendBonus() {
        assertEquals(18_100, payroll.weeklyPayCents(List.of(new Shift(10, true))));
    }

    @Test
    @DisplayName("a week's pay adds up its shifts")
    void weekAddsUp() {
        List<Shift> week = List.of(new Shift(6, false), new Shift(10, true));
        assertEquals(27_100, payroll.weeklyPayCents(week));
    }

    @Test
    @DisplayName("the payslip shows the hours and the same total")
    void payslipSummary() {
        List<Shift> week = List.of(new Shift(6, false), new Shift(10, true));
        assertEquals("Maya: 16 h, 27100 cents", payslip.summary("Maya", week));
    }
}
