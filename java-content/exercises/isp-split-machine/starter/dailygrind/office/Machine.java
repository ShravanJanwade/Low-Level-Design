package dailygrind.office;

/** Everything an office machine might do. Every machine must offer all three, whether it can or not. */
public interface Machine {
    String print(String text);

    String scan(String text);

    String fax(String text, String number);
}
