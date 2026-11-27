package dailygrind.reports;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;

/** The fixed steps of every sales export. Each format fills in its own header and rows. */
public abstract class ReportExporter {
    /** The template method: the same steps, in the same order, for every format. */
    public final String export(List<SalesLine> lines) {
        if (lines.isEmpty()) {
            throw new IllegalArgumentException("nothing to export");
        }
        List<SalesLine> sorted = new ArrayList<>(lines);
        sorted.sort(Comparator.comparing(SalesLine::product));
        List<String> out = new ArrayList<>();
        out.add(header());
        long totalCents = 0;
        for (SalesLine line : sorted) {
            out.add(row(line));
            totalCents += line.cents();
        }
        footer(totalCents).ifPresent(out::add);
        return String.join("\n", out);
    }

    protected abstract String header();

    protected abstract String row(SalesLine line);

    /** Hook: a closing line, such as a total. Formats that need none keep this default. */
    protected Optional<String> footer(long totalCents) {
        return Optional.empty();
    }
}
