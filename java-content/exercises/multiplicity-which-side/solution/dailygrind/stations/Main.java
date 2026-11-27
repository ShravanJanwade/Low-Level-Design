package dailygrind.stations;

/** Moves Ana between stations, then prints two kitchen tickets. */
public class Main {
    public static void main(String[] args) {
        Station espresso = new Station("espresso");
        Station brew = new Station("brew bar");
        Barista ana = new Barista("Ana");
        espresso.assign(ana);
        brew.assign(ana);
        System.out.println("Ana works at: " + ana.station().map(Station::name).orElse("no station"));
        System.out.println("Espresso station: " + espresso.barista().map(Barista::name).orElse("nobody"));
        System.out.println(new Order(new Drink("Latte"), new Table(4)).ticket());
        System.out.println(new Order(new Drink("Mocha")).ticket());
    }
}
