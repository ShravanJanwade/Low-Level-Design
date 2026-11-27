package dailygrind.reports;

import java.util.Optional;

/** Exports the day's sales as plain text for the shift manager, with a total at the end. */
public final class TextExporter extends ReportExporter {
    private static final int CENTS_PER_DOLLAR = 100;

    @Override
    protected String header() {
        return "DAILY SALES";
    }

    @Override
    protected String row(SalesLine line) {
        return line.product() + ": " + line.cups() + " cups, " + dollars(line.cents());
    }

    @Override
    protected Optional<String> footer(long totalCents) {
        return Optional.of("Total: " + dollars(totalCents));
    }

    private static String dollars(long cents) {
        return String.format("$%d.%02d", cents / CENTS_PER_DOLLAR, cents % CENTS_PER_DOLLAR);
    }
}
