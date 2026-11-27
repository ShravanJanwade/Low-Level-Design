package dailygrind.serving;

/** Two stations, one Barista class: each station is named by a code. */
public class Main {
    public static void main(String[] args) {
        Barista counter = new Barista("DINE_IN");
        Barista window = new Barista("TAKEAWAY");
        System.out.println(counter.serve("Latte"));
        System.out.println(window.serve("Mocha"));
    }
}
