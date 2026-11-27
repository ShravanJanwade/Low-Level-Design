package dailygrind.reports;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

/** Exports the day's sales as comma-separated values for the accountant's spreadsheet. */
public final class CsvExporter {
    public String export(List<SalesLine> lines) {
        if (lines.isEmpty()) {
            throw new IllegalArgumentException("nothing to export");
        }
        List<SalesLine> sorted = new ArrayList<>(lines);
        sorted.sort(Comparator.comparing(SalesLine::product));
        List<String> out = new ArrayList<>();
        out.add("product,cups,cents");
        for (SalesLine line : sorted) {
            out.add(line.product() + "," + line.cups() + "," + line.cents());
        }
        return String.join("\n", out);
    }
}
