package dailygrind.pickup;

/** Two rooms, two announcers, one PickupCounter class. Only Main names the concrete classes. */
public class Main {
    public static void main(String[] args) {
        Loudspeaker speaker = new Loudspeaker();
        DisplayBoard board = new DisplayBoard();
        PickupCounter mainRoom = new PickupCounter(speaker);
        PickupCounter quietRoom = new PickupCounter(board);

        mainRoom.orderReady("Ana", "latte");
        quietRoom.orderReady("Ben", "mocha");
        quietRoom.orderReady("Caro", "tea");

        speaker.played().forEach(System.out::println);
        System.out.println("SCREEN: " + board.showing());
    }
}
