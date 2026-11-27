package dailygrind.reports;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

/** Exports the day's sales as plain text for the shift manager, with a total at the end. */
public final class TextExporter {
    private static final int CENTS_PER_DOLLAR = 100;

    public String export(List<SalesLine> lines) {
        if (lines.isEmpty()) {
            throw new IllegalArgumentException("nothing to export");
        }
        List<SalesLine> sorted = new ArrayList<>(lines);
        sorted.sort(Comparator.comparing(SalesLine::product));
        List<String> out = new ArrayList<>();
        out.add("DAILY SALES");
        long totalCents = 0;
        for (SalesLine line : sorted) {
            out.add(line.product() + ": " + line.cups() + " cups, " + dollars(line.cents()));
            totalCents += line.cents();
        }
        out.add("Total: " + dollars(totalCents));
        return String.join("\n", out);
    }

    private static String dollars(long cents) {
        return String.format("$%d.%02d", cents / CENTS_PER_DOLLAR, cents % CENTS_PER_DOLLAR);
    }
}
