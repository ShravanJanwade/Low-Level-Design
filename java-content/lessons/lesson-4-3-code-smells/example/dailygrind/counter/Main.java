package dailygrind.counter;

/** Ana picks up a latte and Ben has a mocha delivered; the barista fetches a cup for each. */
public class Main {
    public static void main(String[] args) {
        Counter counter = new Counter();
        Barista barista = new Barista();
        Customer ana = new Customer("Ana", true, 12);
        Customer ben = new Customer("Ben", false, 2);
        Address bensOffice = new Address("12 Bean St", "Portland", "97201");
        System.out.println(counter.pickUp(ana, "latte", Size.MEDIUM) + " | " + barista.cupFor(Size.MEDIUM));
        System.out.println(counter.deliver(ben, "mocha", Size.LARGE, bensOffice) + " | " + barista.cupFor(Size.LARGE));
    }
}
