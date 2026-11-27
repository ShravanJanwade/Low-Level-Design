package dailygrind.payments;

/** Both branches run the same Till and RefundDesk; only the terminal each is handed differs. */
public class Main {
    public static void main(String[] args) {
        CardTerminal highStreet = new AcmeTerminal();
        CardTerminal station = new ZappyTerminal();
        Till highStreetTill = new Till(highStreet);
        Till stationTill = new Till(station);

        highStreetTill.checkout(450);
        stationTill.checkout(450);
        stationTill.checkout(500);
        new RefundDesk().refund(station, "Z0001", 450);

        System.out.println("High Street approvals: " + highStreetTill.approvals());
        System.out.println("Station approvals: " + stationTill.approvals());
    }
}
