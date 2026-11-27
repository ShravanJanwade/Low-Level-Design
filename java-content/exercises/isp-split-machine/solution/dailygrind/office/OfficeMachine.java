package dailygrind.office;

/** The back office's all-in-one machine: it really can print, scan and fax, so it plays all three roles. */
public class OfficeMachine implements Printer, Scanner, Fax {
    @Override
    public String print(String text) {
        return "printed " + text;
    }

    @Override
    public String scan(String text) {
        return "scanned " + text;
    }

    @Override
    public String fax(String text, String number) {
        return "faxed " + text + " to " + number;
    }
}
