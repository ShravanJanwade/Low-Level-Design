package dailygrind.orders;

import java.util.Objects;

/** The end-of-day report. It only ever reads the day's numbers. */
public class BackOffice {
    private final TakingsReport report;

    public BackOffice(TakingsReport report) {
        this.report = Objects.requireNonNull(report, "report");
    }

    public String dailyReport() {
        return "Takings: " + report.takingsCents() + " cents from " + report.orderCount() + " orders";
    }
}
