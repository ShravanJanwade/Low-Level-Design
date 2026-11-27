package dailygrind.reports;

import java.util.Locale;

/** Plain text for the till screen: a capitalized title and "label: count" rows. */
public final class PlainTextFormat implements ReportFormat {
    @Override
    public String title(String name) {
        return name.toUpperCase(Locale.ROOT);
    }

    @Override
    public String row(String label, long count) {
        return label + ": " + count;
    }
}
