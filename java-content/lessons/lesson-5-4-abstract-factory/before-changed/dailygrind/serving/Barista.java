package dailygrind.serving;

import java.util.Objects;

/** Makes drinks and serves them in the cup and cover that suit the station. */
public final class Barista {
    private final String station;

    public Barista(String station) {
        this.station = Objects.requireNonNull(station, "station");
    }

    public String serve(String drink) {
        return cupFor(station).fill(drink) + ", " + coverFor(station).fit();
    }

    private static Cup cupFor(String station) {
        return switch (station) {
            case "DINE_IN" -> new CeramicMug();
            case "TAKEAWAY" -> new PaperCup();
            case "DELIVERY" -> new SealedCup();
            default -> throw new IllegalArgumentException("Unknown station: " + station);
        };
    }

    private static Cover coverFor(String station) {
        return switch (station) {
            case "DINE_IN" -> new Saucer();
            case "DELIVERY" -> new TamperSeal();
            default -> new SipLid();
        };
    }
}
