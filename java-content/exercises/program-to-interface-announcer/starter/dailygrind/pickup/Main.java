package dailygrind.pickup;

/** The main room calls two orders over the loudspeaker. */
public class Main {
    public static void main(String[] args) {
        Loudspeaker speaker = new Loudspeaker();
        PickupCounter counter = new PickupCounter(speaker);

        counter.orderReady("Ana", "latte");
        counter.orderReady("Ben", "mocha");
        speaker.played().forEach(System.out::println);
    }
}
