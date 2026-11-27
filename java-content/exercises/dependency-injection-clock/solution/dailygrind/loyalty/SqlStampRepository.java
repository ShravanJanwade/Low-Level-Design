package dailygrind.loyalty;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

/** Keeps stamps in the café's loyalty database, simulated in memory. */
public final class SqlStampRepository implements StampRepository {
    private final String url;
    private final List<Stamp> rows = new ArrayList<>();

    public SqlStampRepository(String url) {
        this.url = Objects.requireNonNull(url, "url");
    }

    @Override
    public void save(Stamp stamp) {
        rows.add(Objects.requireNonNull(stamp, "stamp"));
    }

    @Override
    public List<Stamp> findByCustomer(String customer) {
        return rows.stream().filter(stamp -> stamp.customer().equals(customer)).toList();
    }

    @Override
    public String toString() {
        return "stamps at " + url;
    }
}
