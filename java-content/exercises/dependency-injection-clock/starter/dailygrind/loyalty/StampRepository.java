package dailygrind.loyalty;

import java.util.List;

/** Where stamps are kept. StampService needs to save them and find a customer's stamps. */
public interface StampRepository {
    void save(Stamp stamp);

    List<Stamp> findByCustomer(String customer);
}
