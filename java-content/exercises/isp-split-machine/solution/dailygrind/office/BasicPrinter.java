package dailygrind.office;

/** The receipt printer at the counter. It prints, and it promises nothing else. */
public class BasicPrinter implements Printer {
    @Override
    public String print(String text) {
        return "printed " + text;
    }
}
