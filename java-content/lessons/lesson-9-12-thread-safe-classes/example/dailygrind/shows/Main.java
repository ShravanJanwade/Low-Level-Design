package dailygrind.shows;

/** Two tills sell two shows at the same time; neither show waits for the other's lock. */
public class Main {
    public static void main(String[] args) throws InterruptedException {
        BoxOffice boxOffice = new BoxOffice();
        boxOffice.announce(new ShowInfo("jazz", "Friday jazz trio", 40, 1_200));
        boxOffice.announce(new ShowInfo("poetry", "Poetry night", 30, 800));

        Till front = new Till("Front till", boxOffice);
        Till web = new Till("Web shop", boxOffice);
        Thread frontThread = new Thread(() -> sellTen(front, "jazz", "Ana"));
        Thread webThread = new Thread(() -> sellTen(web, "poetry", "Ben"));
        frontThread.start();
        webThread.start();
        frontThread.join();
        webThread.join();

        System.out.println(front.name() + " sold " + front.sold() + " jazz seats");
        System.out.println(web.name() + " sold " + web.sold() + " poetry seats");
        System.out.println("Jazz seats left: " + boxOffice.seatsLeft("jazz"));
        System.out.println("Poetry seats left: " + boxOffice.seatsLeft("poetry"));
        System.out.println("Cy asks for jazz seat 3: " + boxOffice.book("jazz", 3, "Cy"));
        String holder = boxOffice.holderOf("jazz", 3).orElse("no one");
        System.out.println("Jazz seat 3 belongs to " + holder);
    }

    private static void sellTen(Till till, String showId, String customer) {
        for (int seat = 1; seat <= 10; seat++) {
            till.sell(showId, seat, customer);
        }
    }
}
