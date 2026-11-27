package parkinglot.repository;

import java.util.Collection;
import java.util.Optional;
import parkinglot.model.Ticket;

/** Where open tickets live. The interview version keeps them in memory; a database could implement this later. */
public interface TicketRepository {
    void save(Ticket ticket);

    Optional<Ticket> findByNumber(int number);

    void delete(int number);

    Collection<Ticket> findAll();
}
