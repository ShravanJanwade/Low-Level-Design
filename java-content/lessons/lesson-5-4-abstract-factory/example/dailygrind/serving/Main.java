package dailygrind.serving;

/** Two stations, one Barista class: each station is handed its own kit. */
public class Main {
    public static void main(String[] args) {
        Barista counter = new Barista(new DineInKit());
        Barista window = new Barista(new TakeawayKit());
        System.out.println(counter.serve("Latte"));
        System.out.println(window.serve("Mocha"));
    }
}
