package parkinglot.repository;

import java.util.Collection;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import parkinglot.model.Ticket;

/** Open tickets in a map keyed by ticket number, kept in the order they were issued. */
public final class InMemoryTicketRepository implements TicketRepository {
    private final Map<Integer, Ticket> byNumber = new LinkedHashMap<>();

    @Override
    public void save(Ticket ticket) {
        byNumber.put(Objects.requireNonNull(ticket, "ticket").number(), ticket);
    }

    @Override
    public Optional<Ticket> findByNumber(int number) {
        return Optional.ofNullable(byNumber.get(number));
    }

    @Override
    public void delete(int number) {
        byNumber.remove(number);
    }

    @Override
    public Collection<Ticket> findAll() {
        return List.copyOf(byNumber.values());
    }
}
