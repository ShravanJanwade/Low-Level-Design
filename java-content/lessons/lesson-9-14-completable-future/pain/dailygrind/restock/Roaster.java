package dailygrind.restock;

import java.util.concurrent.Future;

/** A roaster's ordering service. Each call returns a Future whose answer arrives later. */
public interface Roaster {
    Future<Quote> quote(String bean, int kilos);

    Future<String> order(Quote quote);
}
