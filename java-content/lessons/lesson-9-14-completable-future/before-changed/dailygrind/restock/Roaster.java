package dailygrind.restock;

import java.util.concurrent.Future;

/** A roaster's price list. Each quote arrives later, through a Future. */
public interface Roaster {
    Future<Quote> quote(String bean, int kilos);
}
