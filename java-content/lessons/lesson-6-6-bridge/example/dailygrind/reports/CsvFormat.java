package dailygrind.reports;

/** Comma-separated values for the accountant's spreadsheet. */
public final class CsvFormat implements ReportFormat {
    private static final String SEPARATOR = ",";

    @Override
    public String title(String name) {
        return "item" + SEPARATOR + "count"; // CSV has no title line: its first row names the columns
    }

    @Override
    public String row(String label, long count) {
        return label + SEPARATOR + count;
    }
}
