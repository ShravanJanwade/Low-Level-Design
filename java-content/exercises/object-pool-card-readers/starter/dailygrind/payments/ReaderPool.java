package dailygrind.payments;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.concurrent.TimeUnit;

/** Lends the café's card readers to tills. It works for one till at a time; make it safe for many. */
public final class ReaderPool {
    private final List<CardReader> readers;
    private int next;

    public ReaderPool(List<CardReader> readers) {
        this.readers = new ArrayList<>(readers);
    }

    /** Hands out the next reader in turn. */
    public CardReader lease() throws InterruptedException {
        CardReader reader = readers.get(next % readers.size());
        next++;
        return reader;
    }

    public Optional<CardReader> tryLease(long timeout, TimeUnit unit) throws InterruptedException {
        return Optional.of(lease());
    }

    public void giveBack(CardReader reader) {
        // Nothing to do: the reader never left the list.
    }

    public int available() {
        return readers.size();
    }
}
