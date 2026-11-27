package dailygrind.office;

/** The receipt printer at the counter. It only prints, but Machine forces it to pretend otherwise. */
public class BasicPrinter implements Machine {
    @Override
    public String print(String text) {
        return "printed " + text;
    }

    @Override
    public String scan(String text) {
        throw new UnsupportedOperationException("This printer cannot scan");
    }

    @Override
    public String fax(String text, String number) {
        throw new UnsupportedOperationException("This printer cannot fax");
    }
}
