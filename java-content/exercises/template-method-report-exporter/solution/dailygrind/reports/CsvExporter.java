package dailygrind.reports;

/** Exports the day's sales as comma-separated values for the accountant's spreadsheet. */
public final class CsvExporter extends ReportExporter {
    @Override
    protected String header() {
        return "product,cups,cents";
    }

    @Override
    protected String row(SalesLine line) {
        return line.product() + "," + line.cups() + "," + line.cents();
    }
}
