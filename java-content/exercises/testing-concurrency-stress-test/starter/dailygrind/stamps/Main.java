package dailygrind.stamps;

/** One till adds three stamps. In this exercise the code under test is your stress test. */
public class Main {
    public static void main(String[] args) {
        StampCounter counter = Counters.counter();
        for (int visit = 0; visit < 3; visit++) {
            counter.increment();
        }

        System.out.println("Stamps after three visits: " + counter.count());
        System.out.println("Now write the test that proves eight tills at once lose none.");
    }
}
