package dailygrind.reports;

import java.util.Objects;

/** The abstraction side of the bridge: a report that writes itself through the format it holds. */
public abstract class Report {
    private final ReportFormat format;

    protected Report(ReportFormat format) {
        this.format = Objects.requireNonNull(format, "format");
    }

    /** The whole report, built only from the format's title and rows. */
    public abstract String render();

    /** The implementor this report writes through. Subclasses never learn which one it is. */
    protected final ReportFormat format() {
        return format;
    }
}
