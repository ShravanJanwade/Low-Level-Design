package dailygrind.counter;

/** Ana picks up a latte and Ben has a mocha delivered; the barista fetches a cup for each. */
public class Main {
    public static void main(String[] args) {
        Counter counter = new Counter();
        Barista barista = new Barista();
        Customer ana = new Customer("Ana", true, 12);
        Customer ben = new Customer("Ben", false, 2);
        System.out.println(counter.checkout(ana, "latte", "M", "", "", "") + " | " + barista.cupFor("M"));
        System.out.println(counter.checkout(ben, "mocha", "L", "12 Bean St", "Portland", "97201")
                + " | " + barista.cupFor("L"));
    }
}
